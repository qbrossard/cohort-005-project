import { describe, it, expect } from "vitest";
import { MAX_NOTE_LENGTH } from "~/lib/notes";
import {
  createCommentSchema,
  deleteCommentSchema,
  editCommentSchema,
  saveNoteSchema,
} from "../forms";

describe("saveNoteSchema", () => {
  it("trims the body", () => {
    expect(saveNoteSchema.parse({ body: "  hi  " })).toEqual({ body: "hi" });
  });

  it("rejects a blank body with a message the Student can act on", () => {
    const result = saveNoteSchema.safeParse({ body: "   " });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe(
      "Write something before saving your note."
    );
  });

  it("accepts a body at the limit and rejects one over it", () => {
    expect(
      saveNoteSchema.safeParse({ body: "a".repeat(MAX_NOTE_LENGTH) }).success
    ).toBe(true);
    const over = saveNoteSchema.safeParse({
      body: "a".repeat(MAX_NOTE_LENGTH + 1),
    });
    expect(over.error?.issues[0].message).toBe(
      "Your note is over 2,000 characters, so it was not saved."
    );
  });
});

describe("comment schemas", () => {
  it("coerces a reply's parent id and leaves a top-level comment without one", () => {
    expect(
      createCommentSchema.parse({
        intent: "create-comment",
        body: "Q",
        parentId: "7",
      })
    ).toEqual({ intent: "create-comment", body: "Q", parentId: 7 });
    expect(
      createCommentSchema.parse({ intent: "create-comment", body: "Q" })
    ).toEqual({ intent: "create-comment", body: "Q" });
  });

  it("rejects a form posted with a different intent", () => {
    expect(
      createCommentSchema.safeParse({ intent: "edit-comment", body: "Q" })
        .success
    ).toBe(false);
  });

  it("requires a whole-number comment id to edit or delete", () => {
    expect(
      editCommentSchema.parse({
        intent: "edit-comment",
        commentId: "3",
        body: "B",
      })
    ).toEqual({ intent: "edit-comment", commentId: 3, body: "B" });
    expect(
      deleteCommentSchema.safeParse({
        intent: "delete-comment",
        commentId: "1.5",
      }).success
    ).toBe(false);
  });

  it("accepts a delete only when it says it is a delete", () => {
    expect(
      deleteCommentSchema.parse({ intent: "delete-comment", commentId: "4" })
    ).toEqual({ intent: "delete-comment", commentId: 4 });
    expect(
      deleteCommentSchema.safeParse({ intent: "edit-comment", commentId: "4" })
        .success
    ).toBe(false);
  });
});
