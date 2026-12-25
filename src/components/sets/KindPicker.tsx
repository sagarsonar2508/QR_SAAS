import Link from "next/link";
import { Package } from "lucide-react";
import { SET_KINDS } from "@/lib/sets";
import Tile from "@/components/site/Tile";
import { kindLook } from "./kindLooks";

export default function KindPicker() {
  // "Something else" reads best as the last choice.
  const { other, ...known } = SET_KINDS;
  const cards = [
    ...Object.entries(known).map(([key, k]) => ({ href: `/sets/new?kind=${key}`, label: k.label, line: k.line, look: kindLook(key) })),
    { href: "/qrcodes/bulk", label: "Products, machines or signs", line: "A list in Excel, a code for each row. On Business and Agency", look: { icon: Package, tone: "butter" as const } },
    { href: "/sets/new?kind=other", label: other.label, line: other.line, look: kindLook("other") },
  ];
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((c) => (
        <li key={c.href}>
          <Link href={c.href} className="card flex h-full items-center gap-4 p-4 sm:p-5">
            <Tile {...c.look} />
            <span>
              <span className="block text-lg font-bold leading-snug">{c.label}</span>
              <span className="text-gray-600">{c.line}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
