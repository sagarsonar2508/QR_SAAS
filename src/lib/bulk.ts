import { toUrl } from "./qr-types";

// Shared between server and client: no server-only imports.

/** Most codes one list can make. The whole Agency plan in one go. */
export const MAX_BULK = 1000;

export type BulkRow = { name: string; url: string; label: string };

/** The rows that come with our ready-made file. */
const isExample = (url: string) => /^(www\.)?example\.com$/i.test(new URL(url).hostname);

/** Turns a list into codes. With our headings (Name, Link, Group) each column is
 *  known. Without them, the first cell that holds a link is the link. */
export function toBulkRows(table: string[][]) {
  const rows: BulkRow[] = [];
  const bad: { line: number; text: string }[] = [];
  let examples = 0;

  const head = (table[0] ?? []).map((c) => c.trim().toLowerCase());
  const col = (...names: string[]) => head.findIndex((h) => names.includes(h));
  const link = col("link", "links", "url", "website");
  const headed = link !== -1;
  const name = col("name", "names", "title");
  const group = col("group", "groups", "label");

  table.forEach((cells, i) => {
    if (!cells.some(Boolean) || (headed && i === 0)) return;
    const at = headed ? link : cells.findIndex((c) => toUrl(c));
    const url = toUrl(cells[at] ?? "");
    if (!url) {
      // Without our headings, row 1 may be someone's own.
      if (headed || i > 0) bad.push({ line: i + 1, text: cells.filter(Boolean).join(", ").slice(0, 60) });
      return;
    }
    if (isExample(url)) return void examples++;
    const rest = cells.filter((_, j) => j !== at);
    rows.push({
      url,
      name: (headed ? cells[name] : rest[0]) ?? "",
      label: (headed ? cells[group] : rest[1]) ?? "",
    });
  });
  return { rows, bad, examples };
}
