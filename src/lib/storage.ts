import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/** Where uploads live: a private Google Cloud Storage bucket when
 *  UPLOADS_BUCKET is set, otherwise the uploads/ folder (local development).
 *
 *  The server runs on Google Cloud, so it gets a short-lived access token from
 *  the machine itself. There is no key to store, leak or rotate. */
const BUCKET = process.env.UPLOADS_BUCKET;
const FOLDER_IN_BUCKET = "uploads/";
const FOLDER = path.join(process.cwd(), "uploads");
const API = "https://storage.googleapis.com";
const TIMEOUT_MS = 20_000;

export const FILE_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
};

const NAME = /^[\w-]+\.(pdf|png|jpg|webp|gif)$/;

let token: { value: string; until: number } | null = null;

async function accessToken(): Promise<string> {
  if (token && Date.now() < token.until) return token.value;
  const res = await fetch(
    "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token",
    { headers: { "Metadata-Flavor": "Google" }, cache: "no-store", signal: AbortSignal.timeout(3000) }
  );
  if (!res.ok) throw new Error(`No Google access token (${res.status})`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  // Renewed a minute early, so a request never starts with a token about to end.
  token = { value: data.access_token, until: Date.now() + (data.expires_in - 60) * 1000 };
  return token.value;
}

async function google(url: string, init: RequestInit = {}) {
  return fetch(`${API}${url}`, {
    ...init,
    headers: { ...init.headers, Authorization: `Bearer ${await accessToken()}` },
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

const typeOf = (name: string) => FILE_TYPES[name.slice(name.lastIndexOf(".") + 1)];

export async function saveFile(name: string, data: Buffer): Promise<void> {
  if (!NAME.test(name)) throw new Error("Bad file name");
  if (!BUCKET) {
    await mkdir(FOLDER, { recursive: true });
    return writeFile(path.join(FOLDER, name), data);
  }
  const res = await google(`/upload/storage/v1/b/${BUCKET}/o?uploadType=media&name=${FOLDER_IN_BUCKET}${name}`, {
    method: "POST",
    headers: { "Content-Type": typeOf(name) },
    body: new Uint8Array(data),
  });
  if (!res.ok) throw new Error(`Bucket refused the upload (${res.status})`);
}

export async function deleteFile(name: string): Promise<void> {
  if (!NAME.test(name)) throw new Error("Bad file name");
  if (!BUCKET) return rm(path.join(FOLDER, name), { force: true });
  const res = await google(`/storage/v1/b/${BUCKET}/o/${encodeURIComponent(FOLDER_IN_BUCKET + name)}`, {
    method: "DELETE",
  });
  if (!res.ok && res.status !== 404) throw new Error(`Bucket refused the delete (${res.status})`);
}

/** The file and its type, or null if there is no such file. Throws when the
 *  bucket can't be reached, so that is never mistaken for a missing file. */
export async function loadFile(name: string): Promise<{ data: Buffer; type: string } | null> {
  if (!NAME.test(name)) return null;
  if (!BUCKET) {
    const data = await readFile(path.join(FOLDER, name)).catch(() => null);
    return data && { data, type: typeOf(name) };
  }
  const res = await google(`/storage/v1/b/${BUCKET}/o/${encodeURIComponent(FOLDER_IN_BUCKET + name)}?alt=media`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Bucket refused the download (${res.status})`);
  return { data: Buffer.from(await res.arrayBuffer()), type: typeOf(name) };
}
