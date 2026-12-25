import { Building2, CalendarHeart, Dumbbell, Hotel, Scissors, Sparkles, Store, UtensilsCrossed } from "lucide-react";
import type { Look } from "@/components/site/looks";

const LOOKS: Record<string, Look> = {
  restaurant: { icon: UtensilsCrossed, tone: "peach" },
  hotel: { icon: Hotel, tone: "sky" },
  salon: { icon: Scissors, tone: "rose" },
  shop: { icon: Store, tone: "green" },
  event: { icon: CalendarHeart, tone: "rose" },
  gym: { icon: Dumbbell, tone: "butter" },
  property: { icon: Building2, tone: "lilac" },
  other: { icon: Sparkles, tone: "green" },
};
export const kindLook = (kind: string): Look => LOOKS[kind] ?? LOOKS.other;
