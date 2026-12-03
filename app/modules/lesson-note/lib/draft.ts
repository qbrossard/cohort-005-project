import { MAX_NOTE_LENGTH } from "~/lib/notes";

export type SavedNote = { body: string; updatedAt: string } | null;

export type NoteStatus =
  | { kind: "saving" }
  | { kind: "error"; message: string }
  | { kind: "unsaved" }
  | { kind: "saved"; updatedAt: string }
  | { kind: "empty" };

export type NoteDraft = {
  length: number;
  max: number;
  tooLong: boolean;
  canSave: boolean;
  status: NoteStatus;
};

export function describeDraft({
  draft,
  saved,
  saving,
  error,
}: {
  draft: string;
  saved: SavedNote;
  saving: boolean;
  error: string | undefined;
}): NoteDraft {
  // The server trims before it stores, so compare like with like.
  const body = draft.trim();
  const tooLong = body.length > MAX_NOTE_LENGTH;
  const changed = body !== (saved?.body ?? "");

  return {
    length: body.length,
    max: MAX_NOTE_LENGTH,
    tooLong,
    canSave: !saving && changed && body.length > 0 && !tooLong,
    status: statusOf({ saving, error, changed, saved }),
  };
}

function statusOf({
  saving,
  error,
  changed,
  saved,
}: {
  saving: boolean;
  error: string | undefined;
  changed: boolean;
  saved: SavedNote;
}): NoteStatus {
  if (saving) return { kind: "saving" };
  if (error) return { kind: "error", message: error };
  if (changed) return { kind: "unsaved" };
  if (saved) return { kind: "saved", updatedAt: saved.updatedAt };
  return { kind: "empty" };
}
