/** Uploads one file from the browser. Returns its /files/ path, or throws an
 *  Error whose message can be shown to the user as it is. */
export async function uploadFile(file: File): Promise<string> {
  if (file.size > 10 * 1024 * 1024) throw new Error("That file is larger than 10 MB.");
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/uploads", { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // nginx answers 413 itself, with an HTML page, before the app sees the file.
    throw new Error(
      data.error ?? (res.status === 413 ? "That file is too large to upload." : "Upload failed. Please try again.")
    );
  }
  return data.url as string;
}
