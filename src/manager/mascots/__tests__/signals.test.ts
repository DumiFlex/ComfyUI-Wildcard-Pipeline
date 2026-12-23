import { afterEach, describe, expect, it } from "vitest";
import { EMPTY_LIVE } from "../../composables/aiChatShell";
import { hostState, onMoment, watchRequest, working, type Moment } from "../signals";
import { say } from "../words";

const calm = { waits: false, packItems: [], working: 0, chatLoading: false, live: EMPTY_LIVE };

describe("hostState", () => {
  it("shows the one thing that matters most", () => {
    expect(hostState(calm).state).toBe("idle");
    expect(hostState({ ...calm, working: 1 }).state).toBe("tool");
    expect(hostState({ ...calm, chatLoading: true, working: 1 }).state).toBe("thinking");
    expect(hostState({ ...calm, chatLoading: true, live: { ...EMPTY_LIVE, text: "Hi" } }).state).toBe("writing");
    expect(hostState({ ...calm, chatLoading: true, live: { ...EMPTY_LIVE, text: "Hi", doingTool: "read" } }).state).toBe("tool");
    const pack = hostState({ ...calm, chatLoading: true, packItems: ["a", "b"] });
    expect(pack).toMatchObject({ state: "subagents", helpers: ["a", "b"], waiting: null });
    expect(hostState({ ...calm, waits: true, packItems: ["a"] })).toMatchObject({ state: "waiting", waiting: "chat" });
  });
});

describe("watchRequest", () => {
  let off: () => void = () => undefined;
  afterEach(() => off());
  function heard(path: string, method: string, ok = true): Moment[] {
    const got: Moment[] = [];
    off = onMoment((m) => got.push(m));
    watchRequest(path, method)(ok);
    off();
    return got;
  }

  it("cheers for saves that worked", () => {
    expect(heard("/wp/api/modules", "POST")).toEqual(["done"]);
    expect(heard("/wp/api/bundles/b0000001", "PUT")).toEqual(["done"]);
    expect(heard("/wp/api/import/commit", "POST")).toEqual(["done"]);
    expect(heard("/wp/api/modules", "POST", false)).toEqual([]);
  });

  it("ignores reads, look-ups, stars and deletes", () => {
    expect(heard("/wp/api/modules", "GET")).toEqual([]);
    expect(heard("/wp/api/modules/match", "POST")).toEqual([]);
    expect(heard("/wp/api/modules/b0000001/favorite", "POST")).toEqual([]);
    expect(heard("/wp/api/modules/b0000001", "DELETE")).toEqual([]);
  });

  it("counts a test run while it goes on, also when it fails", () => {
    const end = watchRequest("/wp/api/test/run", "POST");
    expect(working.value).toBe(1);
    end(false);
    expect(working.value).toBe(0);
    expect(heard("/wp/api/test/run", "POST")).toEqual(["tool"]);
  });
});

it("fills names into what they say", () => {
  expect(say("snack", { name: "Apple" })).toBe("I got a snack: Apple");
  expect(say("nothing")).toBe("nothing");
});
