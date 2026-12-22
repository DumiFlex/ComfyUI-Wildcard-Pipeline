import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ASK_FRESH_MS, ASK_KEY, ASK_WINDOW, askAssistant, takeAsk } from "./ask-assistant";

const ask = { name: "the last run", text: "3 steps", message: "" };

describe("ask the assistant from the canvas", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("leaves the report for the assistant's tab and loads the manager in a new one", () => {
    const tab = { location: { pathname: "blank", href: "about:blank" }, focus: vi.fn() };
    const open = vi.spyOn(window, "open").mockReturnValue(tab as unknown as Window);
    askAssistant(ask);
    expect(open).toHaveBeenCalledWith("", ASK_WINDOW);
    expect(tab.location.href).toContain("/wp/dashboard");
    expect(tab.focus).toHaveBeenCalled();
    expect(takeAsk()).toEqual(ask);
    expect(localStorage.getItem(ASK_KEY)).toBeNull();
  });

  it("never reloads a manager tab that is already open", () => {
    const tab = { location: { pathname: "/wp/wildcards/ab12cd34/edit", href: "keep" }, focus: vi.fn() };
    vi.spyOn(window, "open").mockReturnValue(tab as unknown as Window);
    askAssistant(ask);
    expect(tab.location.href).toBe("keep");
    expect(tab.focus).toHaveBeenCalled();
  });

  it("drops an ask that is old, empty or not one of ours", () => {
    localStorage.setItem(ASK_KEY, JSON.stringify({ ...ask, at: 1000 }));
    expect(takeAsk(1000 + ASK_FRESH_MS + 1)).toBeNull();
    localStorage.setItem(ASK_KEY, JSON.stringify({ ...ask, text: " ", at: 1000 }));
    expect(takeAsk(1000)).toBeNull();
    localStorage.setItem(ASK_KEY, "{nope");
    expect(takeAsk()).toBeNull();
    expect(takeAsk()).toBeNull();
  });
});
