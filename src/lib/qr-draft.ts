/** A code someone started on the public maker, kept in their browser so it is
 *  still there after they sign up and confirm their email. */
export type QrDraft = {
  type: string;
  name: string;
  payload: Record<string, string>;
  shape?: string;
  fgColor?: string;
};

const KEY = "qrveda:draft";

export function saveDraft(draft: QrDraft) {
  try {
    localStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // Private mode or storage full: they retype one link, nothing breaks.
  }
}

export function readDraft(): QrDraft | null {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return d && typeof d.type === "string" && d.payload && typeof d.payload === "object" ? d : null;
  } catch {
    return null;
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing stored, nothing to clear.
  }
}
