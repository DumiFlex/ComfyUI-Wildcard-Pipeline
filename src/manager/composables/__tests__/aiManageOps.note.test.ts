import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../api/client", () => ({
  api: { ai: { config: vi.fn(), saveConfig: vi.fn() } },
  ApiError: class extends Error {},
}));
import { api } from "../../api/client";
import { applyManage, undoManage, type ManageOp } from "../aiManageOps";

const ai = api.ai as unknown as Record<string, ReturnType<typeof vi.fn>>;
let note = "";
const add: ManageOp = { op: "note", kind: "note", line: "No food", before: "Anime only", after: "Anime only\nNo food" };
const rewrite: ManageOp = { ...add, line: "", after: "Anime, no food" };

describe("Remember this", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    note = "Anime only";
    ai.config.mockReset().mockImplementation(async () => ({ library_note: note }));
    ai.saveConfig.mockReset().mockImplementation(async (p: { library_note: string }) => { note = p.library_note; return { library_note: note }; });
  });

  it("writes the line, and Undo gives the old note back", async () => {
    await applyManage(add);
    expect(note).toBe("Anime only\nNo food");
    expect(ai.saveConfig).toHaveBeenCalledWith({ library_note: note });
    await undoManage(add);
    expect(note).toBe("Anime only");
  });

  it("keeps what the user wrote since, both ways", async () => {
    note = "Anime only\nPony mostly";
    await applyManage(add);
    expect(note).toBe("Anime only\nPony mostly\nNo food");
    note += "\nShort prompts";
    await undoManage(add);
    expect(note).toBe("Anime only\nPony mostly\nShort prompts");
  });

  it("refuses a rewrite of a note that changed, and an undo it can't place", async () => {
    note = "Something else";
    await expect(applyManage(rewrite)).rejects.toThrow(/changed/);
    await expect(undoManage(rewrite)).rejects.toThrow(/changed/);
    expect(ai.saveConfig).not.toHaveBeenCalled();
  });

  it("never writes over a note it couldn't read", async () => {
    ai.config.mockRejectedValue(new Error("offline"));
    await expect(applyManage(add)).rejects.toThrow("offline");
    expect(ai.saveConfig).not.toHaveBeenCalled();
  });
});
