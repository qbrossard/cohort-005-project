import { describe, it, expect } from "vitest";
import { MAX_NOTE_LENGTH } from "~/lib/notes";
import { describeDraft } from "../index";

const saved = {
  body: "Generics are type parameters",
  updatedAt: "2026-11-01T10:00:00Z",
};
const idle = { saving: false, error: undefined };

describe("describeDraft", () => {
  it("counts the characters the server would store, after trimming", () => {
    const draft = describeDraft({ draft: "  hello  ", saved: null, ...idle });
    expect(draft.length).toBe(5);
    expect(draft.max).toBe(MAX_NOTE_LENGTH);
  });

  it("is empty and cannot save before the Student writes anything", () => {
    const draft = describeDraft({ draft: "   ", saved: null, ...idle });
    expect(draft.status).toEqual({ kind: "empty" });
    expect(draft.canSave).toBe(false);
  });

  it("can save a new, non-empty draft and says it is unsaved", () => {
    const draft = describeDraft({ draft: "hello", saved: null, ...idle });
    expect(draft.canSave).toBe(true);
    expect(draft.status).toEqual({ kind: "unsaved" });
  });

  it("shows when the saved Note was last edited while the draft matches it", () => {
    const draft = describeDraft({ draft: `${saved.body}\n`, saved, ...idle });
    expect(draft.canSave).toBe(false);
    expect(draft.status).toEqual({ kind: "saved", updatedAt: saved.updatedAt });
  });

  it("flags an edited draft as unsaved", () => {
    const draft = describeDraft({ draft: "changed", saved, ...idle });
    expect(draft.canSave).toBe(true);
    expect(draft.status).toEqual({ kind: "unsaved" });
  });

  it("cannot save a saved Note cleared to blank, because the server rejects an empty body", () => {
    const draft = describeDraft({ draft: "  ", saved, ...idle });
    expect(draft.canSave).toBe(false);
    expect(draft.status).toEqual({ kind: "unsaved" });
  });

  it("cannot save a draft that is over the limit", () => {
    const draft = describeDraft({
      draft: "a".repeat(MAX_NOTE_LENGTH + 1),
      saved: null,
      ...idle,
    });
    expect(draft.tooLong).toBe(true);
    expect(draft.canSave).toBe(false);
  });

  it("can save a draft exactly at the limit", () => {
    const draft = describeDraft({
      draft: "a".repeat(MAX_NOTE_LENGTH),
      saved: null,
      ...idle,
    });
    expect(draft.tooLong).toBe(false);
    expect(draft.canSave).toBe(true);
  });

  it("cannot save again while a save is in flight", () => {
    const draft = describeDraft({
      draft: "hello",
      saved: null,
      saving: true,
      error: undefined,
    });
    expect(draft.canSave).toBe(false);
    expect(draft.status).toEqual({ kind: "saving" });
  });

  it("shows the server's error over every other status but saving", () => {
    const draft = describeDraft({
      draft: "hello",
      saved,
      saving: false,
      error: "Nope",
    });
    expect(draft.status).toEqual({ kind: "error", message: "Nope" });
  });
});
