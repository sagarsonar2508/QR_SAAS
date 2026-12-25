/** A "set" is one document (menu, price list, guide…) shown by a code in each
 *  spot of a business, plus optional feedback and review codes. The kinds only
 *  change the words; every kind works the same way. Rows live in `suites`. */
export type SetKind = {
  label: string;
  line: string;
  /** Example business name. */
  example: string;
  /** What the codes open, as in "your menu". */
  doc: string;
  /** What each code is stuck on, as in "Table 1". */
  place: string;
  /** Suggested number of places. */
  places: number;
};

export const SET_KINDS: Record<string, SetKind> = {
  restaurant: { label: "Restaurant or café", line: "Your menu on every table", example: "Rosa's Kitchen", doc: "menu", place: "Table", places: 10 },
  hotel: { label: "Hotel or holiday rental", line: "Your guest guide in every room", example: "Sea View House", doc: "guest guide", place: "Room", places: 5 },
  salon: { label: "Salon, spa or clinic", line: "Your price list where people wait", example: "Glow Studio", doc: "price list", place: "Chair", places: 3 },
  shop: { label: "Shop or market stall", line: "Your prices or offers at the counter", example: "Hill Street Tailors", doc: "price list", place: "Counter", places: 2 },
  event: { label: "Wedding or event", line: "Your schedule on every table", example: "Maya and Sam's wedding", doc: "schedule", place: "Table", places: 10 },
  gym: { label: "Gym, school or class", line: "Your timetable in every room", example: "Northside Gym", doc: "timetable", place: "Room", places: 3 },
  property: { label: "Property for sale or rent", line: "The details on every board", example: "14 Park Road", doc: "property details", place: "Board", places: 2 },
  other: { label: "Something else", line: "Any page or file, in as many places as you like", example: "My business", doc: "page", place: "Spot", places: 3 },
};

export const setKind = (kind: string): SetKind => (Object.hasOwn(SET_KINDS, kind) ? SET_KINDS[kind] : SET_KINDS.other);

export const MAX_PLACES = 50;

const FILE = /^\/files\/[\w-]+\.(pdf|png|jpg|webp)$/;

/** How a code should open this address, or null if it isn't one we accept. */
export function docTarget(url: string, isFile: boolean): { type: string; payload: Record<string, string> } | null {
  if (!isFile) return /^https?:\/\/\S+$/i.test(url) ? { type: "website", payload: { url } } : null;
  const ext = FILE.exec(url)?.[1];
  return ext ? { type: ext === "pdf" ? "pdf" : "image", payload: { fileUrl: url } } : null;
}

export const DOC_FILES = "application/pdf,image/png,image/jpeg,image/webp";
