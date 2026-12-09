"""Math blocks: ``{= expression }`` (schema v14).

The resolver first resolves the block's inside like any text (``$name``,
``$name.num``, ``@{…}``, ``{a|b}`` and nested ``{= … }`` all become
their text), then hands the result to :func:`evaluate`, which reads it as
arithmetic. So ``{= $width.num * 1.5 }`` with a slider at 512 reads
``512 * 1.5`` and prints ``768``.

The evaluator is a small precedence-climbing parser: no ``eval``, no names
but the functions below, bounded length, depth and size. Mirrored in TS at
``src/extension/math-expr.ts``; both run ``tests/fixtures/math-corpus.json``.

Grammar (loosest first)::

    expr    := compare ( "?" expr ":" expr )?
    compare := sum ( ("<" | "<=" | ">" | ">=" | "==" | "!=") sum )?
    sum     := product ( ("+" | "-") product )*
    product := unary ( ("*" | "/" | "%") unary )*
    unary   := ("-" | "+") unary | power
    power   := atom ( "^" unary )?          # right-assoc, -2^2 = -4
    atom    := number | name "(" args ")" | name | "(" expr ")"

A comparison gives 1 or 0; ``?:`` takes any non-zero as true. ``%`` keeps
the sign of the left number (like JS). Results print as plain decimals:
whole numbers without a point, others rounded half away from zero to
``DEFAULT_PLACES`` places with trailing zeros dropped, never ``-0``.
"""
from __future__ import annotations

import math
import re
from collections.abc import Callable
from decimal import ROUND_HALF_UP, Decimal, InvalidOperation

#: Longest expression (after its variables are filled in) we read.
MAX_LENGTH = 1000
#: Deepest nesting of brackets / operators.
MAX_DEPTH = 64
#: Largest magnitude a value may reach at any step.
MAX_MAGNITUDE = 1e15
#: Places a result keeps when no ``round`` says otherwise.
DEFAULT_PLACES = 6
#: Most places ``round(x, n)`` takes.
MAX_PLACES = 10

#: Function name -> (min args, max args or None for any).
FUNCTIONS: dict[str, tuple[int, int | None]] = {
    "round": (1, 2),
    "floor": (1, 1),
    "ceil": (1, 1),
    "abs": (1, 1),
    "min": (1, None),
    "max": (1, None),
    "clamp": (3, 3),
    "sqrt": (1, 1),
    "pow": (2, 2),
}
#: Named constants.
CONSTANTS: dict[str, float] = {"pi": math.pi, "e": math.e}


class MathError(ValueError):
    """An expression that can't be worked out. ``code`` is stable (tests,
    warnings); the message is for people."""

    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code


_NUMBER_RE = re.compile(r"(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?")
_NAME_RE = re.compile(r"[A-Za-z_][A-Za-z0-9_]*")
_OPS = ("<=", ">=", "==", "!=", "<", ">", "+", "-", "*", "/", "%", "^", "(", ")", ",", "?", ":")


def _tokens(src: str) -> list[tuple[str, str]]:
    """Split ``src`` into (kind, text) pairs: ``num``, ``name``, ``op``."""
    out: list[tuple[str, str]] = []
    i = 0
    n = len(src)
    while i < n:
        c = src[i]
        if c.isspace():
            i += 1
            continue
        m = _NUMBER_RE.match(src, i)
        if m:
            out.append(("num", m.group(0)))
            i = m.end()
            continue
        m = _NAME_RE.match(src, i)
        if m:
            out.append(("name", m.group(0)))
            i = m.end()
            continue
        for op in _OPS:
            if src.startswith(op, i):
                out.append(("op", op))
                i += len(op)
                break
        else:
            raise MathError("bad_character", f"can't read {c!r}")
    return out


def _check(x: float) -> float:
    if math.isnan(x) or math.isinf(x) or abs(x) > MAX_MAGNITUDE:
        raise MathError("too_big", "the result is too big or not a number")
    return x


def round_half_up(x: float, places: int) -> float:
    """``x`` rounded to ``places`` decimals, halves away from zero, read
    from its shortest decimal spelling (so ``2.675`` rounds to ``2.68``)."""
    try:
        d = Decimal(repr(x)).quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP)
    except InvalidOperation as exc:  # pragma: no cover - guarded by _check
        raise MathError("too_big", "the result is too big") from exc
    return float(d)


def format_number(x: float) -> str:
    """Print a result: whole numbers bare, others to ``DEFAULT_PLACES``
    places without trailing zeros, never ``-0``."""
    r = round_half_up(x, DEFAULT_PLACES)
    if r == 0:
        return "0"
    d = Decimal(repr(r)).quantize(Decimal(1).scaleb(-DEFAULT_PLACES), rounding=ROUND_HALF_UP)
    text = format(d, "f")
    if "." in text:
        text = text.rstrip("0").rstrip(".")
    return text


def _call(name: str, args: list[float]) -> float:
    lo, hi = FUNCTIONS[name]
    if len(args) < lo or (hi is not None and len(args) > hi):
        want = f"{lo}" if lo == hi else (f"{lo} or {hi}" if hi is not None else f"at least {lo}")
        raise MathError("bad_arguments", f"{name}() takes {want} number(s)")
    if name == "round":
        places = 0
        if len(args) == 2:
            if args[1] != int(args[1]) or not 0 <= args[1] <= MAX_PLACES:
                raise MathError("bad_arguments", f"round() places must be 0 to {MAX_PLACES}")
            places = int(args[1])
        return round_half_up(args[0], places)
    if name == "floor":
        return float(math.floor(args[0]))
    if name == "ceil":
        return float(math.ceil(args[0]))
    if name == "abs":
        return abs(args[0])
    if name == "min":
        return min(args)
    if name == "max":
        return max(args)
    if name == "clamp":
        x, a, b = args
        low, high = (a, b) if a <= b else (b, a)
        return min(max(x, low), high)
    if name == "sqrt":
        if args[0] < 0:
            raise MathError("bad_arguments", "sqrt() of a negative number")
        return math.sqrt(args[0])
    return _power(args[0], args[1])


def _power(a: float, b: float) -> float:
    if a == 0 and b < 0:
        raise MathError("divide_by_zero", "0 to a negative power")
    if a < 0 and b != int(b):
        raise MathError("bad_arguments", "a negative number to a fractional power")
    if abs(b) > 1024:
        raise MathError("too_big", "the power is too big")
    try:
        return _check(math.pow(a, b))
    except OverflowError as exc:
        raise MathError("too_big", "the result is too big") from exc


class _Parser:
    def __init__(self, toks: list[tuple[str, str]]) -> None:
        self.toks = toks
        self.i = 0
        self.depth = 0

    def peek(self) -> tuple[str, str] | None:
        return self.toks[self.i] if self.i < len(self.toks) else None

    def take_op(self, *ops: str) -> str | None:
        t = self.peek()
        if t is not None and t[0] == "op" and t[1] in ops:
            self.i += 1
            return t[1]
        return None

    def expect(self, op: str) -> None:
        if self.take_op(op) is None:
            t = self.peek()
            seen = "the end" if t is None else repr(t[1])
            raise MathError("syntax", f"expected {op!r} but found {seen}")

    def nested(self, fn: Callable[[], float]) -> float:
        self.depth += 1
        if self.depth > MAX_DEPTH:
            raise MathError("too_deep", "the expression is nested too deeply")
        try:
            return fn()
        finally:
            self.depth -= 1

    def expr(self) -> float:
        return self.nested(self._expr)

    def _expr(self) -> float:
        cond = self.compare()
        if self.take_op("?") is None:
            return cond
        yes = self.expr()
        self.expect(":")
        no = self.expr()
        return yes if cond != 0 else no

    def compare(self) -> float:
        left = self.sum()
        op = self.take_op("<=", ">=", "==", "!=", "<", ">")
        if op is None:
            return left
        right = self.sum()
        result = {
            "<": left < right, "<=": left <= right, ">": left > right,
            ">=": left >= right, "==": left == right, "!=": left != right,
        }[op]
        return 1.0 if result else 0.0

    def sum(self) -> float:
        value = self.product()
        while (op := self.take_op("+", "-")) is not None:
            rhs = self.product()
            value = _check(value + rhs if op == "+" else value - rhs)
        return value

    def product(self) -> float:
        value = self.unary()
        while (op := self.take_op("*", "/", "%")) is not None:
            rhs = self.unary()
            if op == "*":
                value = _check(value * rhs)
            elif rhs == 0:
                raise MathError("divide_by_zero", "division by zero")
            elif op == "/":
                value = _check(value / rhs)
            else:
                value = math.fmod(value, rhs)
        return value

    def unary(self) -> float:
        op = self.take_op("-", "+")
        if op is None:
            return self.power()
        value = self.nested(self.unary)
        return -value if op == "-" else value

    def power(self) -> float:
        base = self.atom()
        if self.take_op("^") is None:
            return base
        return _power(base, self.nested(self.unary))

    def atom(self) -> float:
        t = self.peek()
        if t is None:
            raise MathError("syntax", "the expression ends too early")
        kind, text = t
        if kind == "num":
            self.i += 1
            return _check(float(text))
        if kind == "name":
            self.i += 1
            low = text.lower()
            if low in FUNCTIONS and self.take_op("("):
                args: list[float] = []
                if self.take_op(")") is None:
                    args.append(self.expr())
                    while self.take_op(","):
                        args.append(self.expr())
                    self.expect(")")
                return _check(_call(low, args))
            if low in CONSTANTS:
                return CONSTANTS[low]
            if low in FUNCTIONS:
                raise MathError("syntax", f"{text}() needs brackets")
            nxt = self.peek()
            if nxt is not None and nxt == ("op", "("):
                raise MathError("unknown_function", f"there is no function {text}()")
            raise MathError("not_a_number", f"{text!r} is not a number")
        if self.take_op("("):
            value = self.expr()
            self.expect(")")
            return value
        raise MathError("syntax", f"unexpected {text!r}")


def evaluate(src: str) -> float:
    """Work out ``src`` (an expression with its variables already filled
    in). Raises :class:`MathError`."""
    if len(src) > MAX_LENGTH:
        raise MathError("too_long", f"the expression is longer than {MAX_LENGTH} characters")
    toks = _tokens(src)
    if not toks:
        raise MathError("empty", "the expression is empty")
    p = _Parser(toks)
    value = p.expr()
    if p.i < len(toks):
        raise MathError("syntax", f"unexpected {toks[p.i][1]!r}")
    return value


def has_math_block(text: str) -> bool:
    """Whether ``text`` holds a closed ``{= … }`` block anywhere (inside
    picks too). Mirror of TS ``hasMathBlock``; stamps schema v14."""
    i = text.find("{=")
    while i != -1:
        depth = 0
        for c in text[i:]:
            if c == "{":
                depth += 1
            elif c == "}":
                depth -= 1
                if depth == 0:
                    return True
        i = text.find("{=", i + 1)
    return False


def evaluate_text(src: str) -> str:
    """:func:`evaluate`, printed with :func:`format_number`."""
    return format_number(evaluate(src))


__all__ = [
    "CONSTANTS",
    "FUNCTIONS",
    "MathError",
    "evaluate",
    "evaluate_text",
    "format_number",
    "has_math_block",
    "round_half_up",
]
