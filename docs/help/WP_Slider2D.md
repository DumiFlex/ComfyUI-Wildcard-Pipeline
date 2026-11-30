# WP Slider 2D

One XY pad: drag a point to set two numbers at once, X across and Y up. Each axis writes `$its_variable` like a WP Slider slider (the number, your text, or a word per range), `$its_variable.num` reads its number, and each axis has its own `INT` or `FLOAT` output, `x` and `y`.

<!-- video:start -->
<!-- video:end -->

<!-- fields:start -->
## On the node

- **upstream (in)** `context`: Optional Context to extend. Only nodes after this one see the pad's variables.
- **Pad**: Drag the point (or click anywhere on the pad) to set both numbers at once: X grows to the right, Y grows upward. Shift while dragging lands on finer values; Ctrl (⌘ on a Mac) skips every snap: steps, dots and the Size lines. With the point focused, the arrow keys move it one step (Shift: ten), Home and End put X at its ends.
- **X and Y**: Above the pad: each axis's name, its $variable (with the picked word in Words mode) and its number now. Hover one for its whole name and what its variable gets. In the edit strip each has a pencil and a globe that keeps its variable internal (for rules only, never printed).
- **Pencil (toolbar)**: Select the node and the pencil in ComfyUI's selection toolbar shows the edit strip: a pencil on each axis, the pad's style, shape, size and looks, Swap and Done.
- **Style**: Edit strip. Pad is the plain pad. Size is for a picture size: the box from the bottom-left corner to the point is shaded, dashed lines mark 1:1, 4:3, 3:4, 16:9 and 9:16, and the corner reads Width × Height; a drag near a line lands on that ratio. Stick is round with zero in the middle and keeps the point inside the circle. On a new pad (X and Y still untouched) Size fills Width and Height 512 to 2048 in steps of 64 with the Auto shape, and Stick fills Left / right and Down / up from -1 to 1. An old pad saved with the Map style opens as Pad with Show words on.
- **Shape and size**: Edit strip. Square, Wide (3:2), Tall (2:3) or Auto, which follows the two ranges (0–1024 across and 0–1344 up is a 3:4 pad). S, M or L sets how wide the pad is; L fills the node.
- **Dots and Snap to dots**: Edit strip. Dots empty (Auto) puts a dot on every step of each axis, spread over the steps past 16; a number puts up to that many per side (at most 64), always on steps; 0 hides them. Snap to dots makes the point land on a dot (or an edge), and the arrow keys walk dot to dot.
- **Show words, Colours, Area, Lines**: Edit strip. Show words writes each Words axis's words on the pad as sections, the one the point is in highlighted, in the Pad and Size styles (it needs an axis in Words mode; the round Stick has no sections, so it hides Show words and Colours); Colours (while Show words is on, on by default) gives each section its own soft colour, the point's one a little stronger. Area shades the box from the bottom-left corner to the point (Size always does; Stick has none); Lines draws lines through the point.
- **Template**: Edit strip. + Template adds one line under the axes that joins them into one $variable ($pad_text), starting as $x, $y with your axes' variables, like $width, $mood. Type its wording right in the line ($mood light at $width px); the result shows under it. Its pencil opens the window for its variable, wording and negative (empty, it carries the negatives of the variables it reads), the globe keeps it internal and the bin removes it. It is a Text value and has no output.
- **Swap**: Edit strip. Swaps the two axes' settings: X's go up, Y's go across. The outputs stay where they are.
- **Zones (mute and bypass)**: Edit strip, + Zone. A part of the pad that mutes or bypasses other nodes while the point is in it: a range on each axis (from and to, inclusive; an empty end reaches the axis's own end, an axis left empty is any value), Mute or Bypass, and optional canvas groups. So one zone says "X high AND Y low", which a level on one slider can't. Each zone has its own dot at the node's left, named after it, beside its line under the pad: wire a node (or a WP Node Group) into it. Inside the zone that node and the zone's groups take its mode; outside they run. Untick Wire dot to drive only groups. The pad tints each zone (amber mutes, violet bypasses), stronger while the point is in it, and the zone's icon shows what it drives now (click to glide there). When several zones, sliders or toggles drive one node, Mute beats Bypass beats Run. Up to 8 zones.
- **Zone words**: Edit strip, the Zone words box. The pad also writes a variable (`$pad_zone` by default, rename it in the strip) that holds the word of the zone the point is in, or the Elsewhere word outside every zone. Each zone then gets a Word and an optional Negative (filed under that variable, so the Assembler's negative takes it when the template uses the word). Its number (`$pad_zone.num`) is the zone's place in the list, 0 outside them. A zone set to Words only writes its word and has no dot; Mute or Bypass zones write their word too. The globe keeps the variable inside the node (only templates on the node read it). Templates read it like any slider: `$pad_zone, $mood`.
- **context (out)** `context`: The Context with both axis variables added, and the numbers $name.num reads.
- **x / y (out)** `any`: Each axis's number, named after the axis: an INT or a FLOAT (by default an INT when the axis writes 0 decimals, else a FLOAT; the axis window can pick either), so it wires into width and height, cfg and steps, or any number input.

## Editing

- **Axis window**: An axis's pencil opens the same window as a WP Slider slider, with the axis drawn on top as a slider: Name, Variable, Range, Snap to step, Value (Number, Text or Words, with $name.num), Negative and Looks work the same way. Match X (or Y) beside Range copies the other axis's range, step, decimals, snap, marks and words; Swap with X trades every setting with it, each keeping its output.
- **Output**: Auto, INT or FLOAT for the axis's output. An axis always has its output.
<!-- fields:end -->
