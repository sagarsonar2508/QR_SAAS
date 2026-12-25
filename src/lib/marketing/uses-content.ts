import { TIERS } from "@/lib/billing/tiers";
import type { Block, Faq } from "./blocks";

const { free, starter, business, agency } = TIERS;

export type UsePage = {
  slug: string;
  name: string;
  /** One plain line for lists. */
  line: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  /** Words on the sample sticker. */
  sticker: string;
  /** What the same code opens as things change. */
  changes: { when: string; opens: string }[];
  blocks: Block[];
  faqs: Faq[];
  updated: string;
};

const UPDATED = "2026-12-25";

export const USES: UsePage[] = [
  {
    slug: "restaurant-menus",
    name: "Restaurant menus",
    line: "Change prices on every table by uploading one PDF.",
    title: "QR code menus you can change without reprinting",
    description:
      "One code per table. Upload a new PDF menu and every table shows it from the next scan. Collect private feedback and print the sticker sheet yourself.",
    h1: "Change your menu without reprinting the stickers",
    intro: "Upload your menu once and print a code for each table. When a price changes, upload the new PDF and every table is up to date.",
    sticker: "Scan for the menu",
    changes: [
      { when: "This week", opens: "Your current menu PDF" },
      { when: "Prices go up", opens: "The new PDF, on every table at once" },
      { when: "Holiday week", opens: "A special menu, then the usual one again" },
    ],
    blocks: [
      { t: "h2", text: "What you get" },
      {
        t: "ul",
        items: [
          "A separate code for each table, so you can see which tables scan and which sticker has come off.",
          "A feedback code. Guests give stars and a comment that only you see, and everyone is offered your Google review link.",
          "An A4 sheet with every table sticker, ready to print.",
        ],
      },
      { t: "h2", text: "Setting it up" },
      {
        t: "ol",
        items: [
          "Type the restaurant's name and upload the menu PDF.",
          "Say how many tables you have.",
          "Choose whether you want feedback and Google review codes.",
          "Print the sheet and stick the codes on.",
        ],
      },
      {
        t: "tip",
        text: "Keep a few printed menus. Some guests have no battery, and some simply prefer paper.",
      },
      { t: "p", text: `The free plan covers ${free.qrLimit} codes, which is enough to try it on two tables. Starter covers ${starter.qrLimit} and Business ${business.qrLimit}. More ideas are in our [restaurant guide](/blog/qr-codes-for-restaurants).` },
    ],
    faqs: [
      { q: "What if I stop paying?", a: "Your table codes keep opening your menu, and you can still upload a new one. You can't add more codes than the free plan allows." },
      { q: "Do guests need an app?", a: "No. The phone's camera opens the menu in the browser." },
      { q: "Can guests order from it?", a: "Not inside QRVeda. The code can open any ordering page or a WhatsApp chat you already use." },
    ],
    updated: UPDATED,
  },
  {
    slug: "holiday-rentals",
    name: "Holiday rentals",
    line: "One sign for the house guide. Update it from anywhere.",
    title: "QR codes for Airbnb hosts and holiday rentals",
    description:
      "Put one sign in your rental that opens the house guide, and update it from anywhere. Plus a free WiFi code guests can scan.",
    h1: "One sign in the flat that is never out of date",
    intro: "Checkout rules, the bin day, the café that closed. Change the guide from home and the sign on the fridge stays right.",
    sticker: "House guide",
    changes: [
      { when: "Summer", opens: "Pool rules and beach parking" },
      { when: "Winter", opens: "How the heating works" },
      { when: "Boiler breaks", opens: "What to do and who to call" },
    ],
    blocks: [
      { t: "h2", text: "The two codes to print" },
      {
        t: "ul",
        items: [
          "**WiFi.** Make it free with the [WiFi code maker](/tools/wifi-qr-code). It has no account and nothing to cancel.",
          "**House guide.** An editable code that opens a shared document, a web page or a PDF you upload.",
        ],
      },
      { t: "h2", text: "What to put in the guide" },
      {
        t: "ul",
        items: [
          "Checkout time and the few things you really need done.",
          "How to use the oven, heating and TV.",
          "Bins, parking and quiet hours.",
          "Your phone number and the emergency number.",
          "Three places to eat that you would go to yourself.",
        ],
      },
      { t: "warn", text: "Don't put door codes or alarm codes behind a QR code on the wall. Anyone who has stayed can open it again." },
      { t: "h2", text: "More than one property" },
      { t: "p", text: "Give each property its own code. Scan counts show whether guests open the guide at all, which tells you if the sign is in the right place." },
    ],
    faqs: [
      { q: "Where should the sign go?", a: "By the kettle or on the fridge. Guests look there first. Put the WiFi code by the sofa." },
      { q: "Do I need a website?", a: "No. A shared Google Doc or a PDF is enough." },
      { q: "Is the free plan enough?", a: `For up to ${free.qrLimit} properties with one guide each, yes. Starter covers ${starter.qrLimit}.` },
    ],
    updated: UPDATED,
  },
  {
    slug: "product-packaging",
    name: "Product packaging",
    line: "Print 500 boxes today and decide the link next month.",
    title: "QR codes for product packaging and small makers",
    description:
      "Boxes are printed months before you know what the link should be. Use an editable QR code so the same packaging can open instructions, reorders or a new shop.",
    h1: "Order the boxes now. Decide the link later.",
    intro: "Packaging lasts longer than web pages. An editable code means a new shop address doesn't turn your stock of boxes into waste.",
    sticker: "How to use this",
    changes: [
      { when: "Launch", opens: "A thank-you page with care instructions" },
      { when: "Three months later", opens: "A video of the most asked question" },
      { when: "You leave Etsy", opens: "Your own shop" },
    ],
    blocks: [
      { t: "h2", text: "What is worth putting behind the code" },
      {
        t: "ul",
        items: [
          "Care or setup instructions, with a short video.",
          "A reorder page for things that run out, such as candles, soap or coffee.",
          "Batch details or ingredients that don't fit on the label.",
          "Your Instagram, if new designs are why people come back.",
        ],
      },
      { t: "h2", text: "Before you send it to the printer" },
      {
        t: "ol",
        items: [
          "Make the code editable. The page behind it can be a placeholder for now.",
          "Download the SVG. Printers prefer it because it stays sharp at any size.",
          "Print it at least 2 cm wide and keep the white edge.",
          "Scan a real proof, not the screen. Curved, shiny or textured surfaces are harder to read.",
        ],
      },
      { t: "tip", text: "Use a separate code for each product. Then the scan count shows which product makes people curious or confused." },
      { t: "warn", text: "Marketplaces such as Etsy and Amazon have their own rules about what sellers may put in a parcel. Check them before you link to your own shop." },
    ],
    faqs: [
      { q: "What happens to my boxes if I cancel?", a: "The code keeps working and you can still change its link." },
      { q: "Can one code open different pages in different months?", a: "Yes. Change the link whenever you like, or set day and time rules." },
      { q: "Which plan do I need?", a: `Up to ${free.qrLimit} products fit on the free plan. Starter covers ${starter.qrLimit} and Business ${business.qrLimit}.` },
    ],
    updated: UPDATED,
  },
  {
    slug: "equipment-and-manuals",
    name: "Equipment and manuals",
    line: "Stick the right manual on every machine.",
    title: "QR codes for equipment, manuals and maintenance logs",
    description:
      "Put a QR code on each machine that opens its manual, service form or safety sheet. Replace the document later without touching the sticker.",
    h1: "The right manual, stuck on the machine",
    intro: "Nobody can find the binder when the machine stops. A code on the side opens the current manual, and you can replace the file without replacing the label.",
    sticker: "Manual and faults",
    changes: [
      { when: "New machine", opens: "The setup guide" },
      { when: "After training", opens: "The daily checklist" },
      { when: "New version of the manual", opens: "The new PDF, same sticker" },
    ],
    blocks: [
      { t: "h2", text: "Good first uses" },
      {
        t: "ul",
        items: [
          "Manuals and safety sheets, as an uploaded PDF.",
          "A “report a fault” form, such as a Google Form with the machine's name already filled in.",
          "Instructions for shared equipment in a gym, a school lab or an office kitchen.",
          "A WhatsApp chat with the person who fixes it.",
        ],
      },
      { t: "h2", text: "Making labels that last" },
      {
        t: "ol",
        items: [
          "Name each code after the machine and its location, for example “Laser cutter, room 2”.",
          "Print on polyester or vinyl labels. Paper doesn't survive cleaning.",
          "Write the machine's name next to the code, so people know what they are scanning.",
          "Check the scan list every few months. A machine with no scans may have lost its label.",
        ],
      },
      { t: "warn", text: "Anyone who scans the label can open the file. Don't upload anything confidential." },
    ],
    faqs: [
      { q: "Does this replace maintenance software?", a: "No. It opens documents and forms. It doesn't schedule work or keep service records." },
      { q: "Do people need to log in?", a: "No. The document opens in the phone's browser." },
      { q: "Can I make many codes at once?", a: "Yes, on Business and Agency. Fill in our Excel or CSV file with names and links, and you get a code for every row." },
    ],
    updated: UPDATED,
  },
  {
    slug: "print-shops",
    name: "Print shops and designers",
    line: "Give clients a code that can be fixed after printing.",
    title: "Editable QR codes for print shops and designers",
    description:
      "Put editable QR codes on your clients' flyers, menus and cards. When a link breaks, fix it in seconds instead of reprinting the job.",
    h1: "Fix a client's QR code after it has been printed",
    intro: "The client sends the wrong link, or changes their website a month later. With an editable code you correct it in seconds and nobody reprints anything.",
    sticker: "Scan for details",
    changes: [
      { when: "Proof stage", opens: "A placeholder, so the job isn't held up" },
      { when: "Print day", opens: "The client's page" },
      { when: "A year later", opens: "Their new website" },
    ],
    blocks: [
      { t: "h2", text: "How shops use it" },
      {
        t: "ul",
        items: [
          "Send the job to print before the client's page is finished.",
          "Offer an “editable code” as a small paid extra on menus, flyers and signs.",
          "Tell the client how many people scanned. It is a good reason to call them about the next job.",
        ],
      },
      { t: "h2", text: "What to know first" },
      {
        t: "ul",
        items: [
          "All codes live in your account. Clients don't get their own login.",
          "Scans pass through a qrveda.com link. Your own domain isn't available.",
          "Put each client in a group. You can then print, download or report on their codes separately.",
        ],
      },
      { t: "p", text: "For a client who only needs a fixed code, use the [free maker](/tools/link-qr-code). It gives you a clean SVG with no watermark." },
    ],
    faqs: [
      { q: "Can I charge my clients for this?", a: "Yes. You set your own price and we never contact them." },
      { q: "What if I close my account?", a: "Tell your clients first. The codes keep working while your account exists, even on the free plan." },
      { q: "How many codes can I have?", a: `${free.qrLimit} on Free, ${starter.qrLimit} on Starter, ${business.qrLimit} on Business and ${agency.qrLimit.toLocaleString("en-US")} on Agency.` },
    ],
    updated: UPDATED,
  },
  {
    slug: "shops-without-a-website",
    name: "Shops without a website",
    line: "One page with your phone, WhatsApp, price list, map and reviews.",
    title: "A QR code page for shops without a website",
    description:
      "Put your price list, WhatsApp, phone, directions and Google reviews on one simple page, opened by one QR code. No website needed. Free to start.",
    h1: "One QR code for everything about your shop",
    intro: "Type your phone number, add your price list and your address, and you get a simple page with big buttons. Customers scan one code and pick what they need.",
    sticker: "Scan for prices",
    changes: [
      { when: "Opening day", opens: "Phone, WhatsApp and directions" },
      { when: "A month later", opens: "The same page, now with a price list" },
      { when: "Sale week", opens: "A new button for the offer" },
    ],
    blocks: [
      { t: "h2", text: "What can go on the page" },
      {
        t: "ul",
        items: [
          "Your name, logo, opening hours and a line about what you do.",
          "A menu or price list, as a PDF or a photo.",
          "Buttons for WhatsApp, phone, directions, booking, Instagram and Google reviews.",
          "Two extra buttons with your own words, for ordering or an offer.",
        ],
      },
      { t: "h2", text: "Setting it up" },
      {
        t: "ol",
        items: [
          "Make a free account and choose “Show everything about my business”.",
          "Fill in only what you have. Empty boxes don't show.",
          "Press “Print a sign”, pick a size and print it at home.",
        ],
      },
      { t: "p", text: "It suits salons, tailors, repair shops, tutors, home bakers, market stalls and clinics. Anyone who answers the same three questions all day." },
    ],
    faqs: [
      { q: "Can I share the page without the code?", a: "Yes. Every code has a short link you can send on WhatsApp or put in your Instagram profile." },
      { q: "Will it show up on Google?", a: "No. The page is for people who scan or open your link. For Google, fill in your free Google Business Profile too." },
      { q: "Is your name on my page?", a: "On the free plan there is one small line at the bottom. Paid plans don't have it." },
    ],
    updated: UPDATED,
  },
  {
    slug: "signs-and-trails",
    name: "Signs, museums and trails",
    line: "Update what a sign says without replacing the sign.",
    title: "QR codes for museum labels, trails and public signs",
    description:
      "Make one editable QR code per sign, or all of them from an Excel list. Fix facts, add audio or change opening times later. See which signs people really scan.",
    h1: "Update the story without replacing the sign",
    intro: "A good sign lasts ten years. The page behind it can improve every season, and the scan counts show you which stops people care about.",
    sticker: "Scan to hear the story",
    changes: [
      { when: "At opening", opens: "A short text about this stop" },
      { when: "Next season", opens: "The same stop, with an audio guide" },
      { when: "During repairs", opens: "Which path to take instead" },
    ],
    blocks: [
      { t: "h2", text: "Making a code for every stop" },
      {
        t: "ol",
        items: [
          "Open **Create from Excel** and download our file. It comes with Business and Agency.",
          "Fill in one row per stop, with a name and a link, and add the file.",
          "Print the group, or download every code as an SVG for the sign maker.",
        ],
      },
      { t: "h2", text: "On the sign itself" },
      {
        t: "ul",
        items: [
          "Check the phone signal at each spot. Without it, a code opens nothing.",
          "Keep the most important facts printed on the sign for people who don't scan.",
          "Mount the code between waist and eye height, away from strong glare.",
        ],
      },
      { t: "warn", text: "For a plaque meant to last decades, use a fixed code with a web address you own. An editable code depends on us staying online." },
    ],
    faqs: [
      { q: "Can visitors choose a language?", a: "Point the code at a page of yours that offers the languages, or make a business page with a button for two of them." },
      { q: "Can I see which signs are used?", a: "Yes. Each code has its own count, and you can download all scans as a spreadsheet." },
      { q: "How many codes can I make at once?", a: `${business.qrLimit} on Business and ${agency.qrLimit.toLocaleString("en-US")} on Agency, from one Excel or CSV file. On the other plans you make them one by one.` },
    ],
    updated: UPDATED,
  },
];

export const useBySlug = (slug: string) => USES.find((u) => u.slug === slug);

/** Guides on the blog that cover other businesses, listed beside the pages above. */
export const MORE_USES = [
  { name: "Real estate boards", href: "/blog/qr-codes-for-real-estate", line: "The same board shows the next listing." },
  { name: "Weddings and events", href: "/blog/qr-codes-for-events-and-weddings", line: "The schedule changed. The card didn't." },
  { name: "Salons and clinics", href: "/blog/qr-codes-for-salons-and-clinics", line: "Bookings, price lists and reviews." },
  { name: "App downloads", href: "/blog/app-download-qr-device-targeting", line: "iPhone and Android from one code." },
];
