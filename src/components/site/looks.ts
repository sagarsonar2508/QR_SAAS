import {
  Building2, CalendarHeart, Contact, FileText, Globe, Heart, Home, IndianRupee, Camera, Landmark, MapPin, MessageCircle,
  MessageSquare, Mail, Package, Phone, Printer, QrCode, Scissors, Smartphone, Star, Store, UtensilsCrossed, Wifi, Wrench, Image as Picture,
} from "lucide-react";
import type { Tone } from "./Tile";

export type Look = { icon: React.ComponentType<{ className?: string }>; tone: Tone };

/** One icon and colour per kind of code, the same everywhere. */
export const TYPE_LOOKS: Record<string, Look> = {
  website: { icon: Globe, tone: "sky" },
  link: { icon: Globe, tone: "sky" },
  page: { icon: Store, tone: "green" },
  pdf: { icon: FileText, tone: "peach" },
  image: { icon: Picture, tone: "peach" },
  review: { icon: Star, tone: "butter" },
  feedback: { icon: Heart, tone: "rose" },
  whatsapp: { icon: MessageCircle, tone: "green" },
  phone: { icon: Phone, tone: "sky" },
  sms: { icon: MessageSquare, tone: "lilac" },
  email: { icon: Mail, tone: "lilac" },
  instagram: { icon: Camera, tone: "rose" },
  wifi: { icon: Wifi, tone: "lilac" },
  location: { icon: MapPin, tone: "rose" },
  app: { icon: Smartphone, tone: "peach" },
  upi: { icon: IndianRupee, tone: "butter" },
  vcard: { icon: Contact, tone: "sky" },
  contact: { icon: Contact, tone: "sky" },
};
export const typeLook = (type: string): Look => TYPE_LOOKS[type] ?? { icon: QrCode, tone: "green" };

const USE_LOOKS: Record<string, Look> = {
  "/uses/restaurant-menus": { icon: UtensilsCrossed, tone: "peach" },
  "/uses/holiday-rentals": { icon: Home, tone: "sky" },
  "/uses/product-packaging": { icon: Package, tone: "butter" },
  "/uses/equipment-and-manuals": { icon: Wrench, tone: "lilac" },
  "/uses/print-shops": { icon: Printer, tone: "rose" },
  "/uses/shops-without-a-website": { icon: Store, tone: "green" },
  "/uses/signs-and-trails": { icon: Landmark, tone: "sky" },
  "/blog/qr-codes-for-real-estate": { icon: Building2, tone: "lilac" },
  "/blog/qr-codes-for-events-and-weddings": { icon: CalendarHeart, tone: "rose" },
  "/blog/qr-codes-for-salons-and-clinics": { icon: Scissors, tone: "green" },
  "/blog/app-download-qr-device-targeting": { icon: Smartphone, tone: "peach" },
};
export const useLook = (href: string): Look => USE_LOOKS[href] ?? { icon: QrCode, tone: "green" };
