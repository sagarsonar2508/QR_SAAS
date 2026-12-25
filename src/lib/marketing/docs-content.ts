import { TIERS } from "@/lib/billing/tiers";
import { MAX_BULK } from "@/lib/bulk";
import type { Block, Faq } from "./blocks";

export type DocPage = {
  slug: string;
  title: string;
  /** Meta description (~150 chars) and index-card summary. */
  description: string;
  group: string;
  blocks: Block[];
  faqs?: Faq[];
};

export const DOC_GROUPS = [
  "Getting started",
  "Creating QR codes",
  "Smart features",
  "For your business",
  "Account & billing",
] as const;

export const DOCS: DocPage[] = [
  // ────────────────────────────────────────────────────────────────
  {
    slug: "getting-started",
    title: "Getting started with QRVeda",
    description:
      "Create your first dynamic QR code in under two minutes — from signup to a print-ready download, step by step.",
    group: "Getting started",
    blocks: [
      {
        t: "p",
        text: "QRVeda is a **dynamic QR code platform**: the QR image you print stays the same forever, while where it sends people can be changed anytime from your dashboard. This guide takes you from a fresh account to a print-ready QR code.",
      },
      { t: "h2", text: "1. Create your account" },
      {
        t: "p",
        text: `Sign up with your email and a password. No card needed. The **Free plan** gives you ${TIERS.free.qrLimit} editable codes, which is enough to try it out before you print anything.`,
      },
      { t: "h2", text: "2. Create your first QR code" },
      {
        t: "ol",
        items: [
          "Press **New code**, or **Make a new code** on the home screen.",
          "Pick what people should be able to do: open your website, see your menu, leave a Google review and so on. They are all explained in [QR types](/docs/qr-types).",
          "Fill in the details it asks for, such as your link.",
          "Want your own colours or logo? Open **Change how it looks**. More in [Design & branding](/docs/design-and-branding).",
          "Press **Make my code**.",
        ],
      },
      {
        t: "tip",
        text: "The picture of your code changes as you type. What you see is what you download.",
      },
      { t: "h2", text: "3. Test it before printing" },
      {
        t: "p",
        text: "Open your phone camera and point it at the preview on screen. It should open your destination within a second. Test with at least one Android and one iPhone if you can — and always test again on the **printed** material at final size before a big print run.",
      },
      { t: "h2", text: "4. Download and print" },
      {
        t: "p",
        text: "Press **Print a sign** to print it at home. Or download a **picture**, a **large picture** for posters, or a **print shop file (SVG)**, which stays sharp at any size.",
      },
      {
        t: "ul",
        items: [
          "**Table tents / stickers:** 3×3 cm minimum. The normal picture is fine.",
          "**Posters:** use the large picture or the SVG, and keep the QR at least 5×5 cm.",
          "**Billboards / banners:** always SVG. Rule of thumb — scanning distance ÷ 10 = minimum QR width.",
        ],
      },
      { t: "h2", text: "5. Change the destination anytime" },
      {
        t: "p",
        text: "This is the whole point of dynamic QR codes: open the QR in your dashboard, edit the destination, hit save — and **every printed copy instantly points to the new destination**. No reprinting, ever. You can also switch a code off for a while and switch it on again later.",
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  {
    slug: "dynamic-vs-static",
    title: "Dynamic vs static QR codes",
    description:
      "What the difference between dynamic and static QR codes actually means — and when each one is the right choice.",
    group: "Getting started",
    blocks: [
      {
        t: "p",
        text: "Every QR code you create in QRVeda is either **dynamic** or **static**. Understanding the difference saves you from the most expensive QR mistake there is: printing thousands of copies of something you can never change.",
      },
      { t: "h2", text: "Dynamic QR codes" },
      {
        t: "p",
        text: "A dynamic QR encodes a **short link** (like `qrveda.com/Ab8K29x`), not your final destination. When someone scans it, our server looks up where that short link currently points and redirects them — typically in a few milliseconds. Because the lookup happens on our side, you can:",
      },
      {
        t: "ul",
        items: [
          "**Change the destination anytime** without touching the printed code.",
          "**Track every scan** — when, what device, which city (see [Analytics](/docs/analytics)).",
          "**Pause and resume** the code — useful for expired offers.",
          "Use **smart redirects** — different destinations by time of day or device (see [Smart redirects](/docs/smart-redirects)).",
        ],
      },
      { t: "h2", text: "Static QR codes" },
      {
        t: "p",
        text: "A static QR encodes the data **directly in the image itself** — there is no link and no server involved. QRVeda uses static codes for two types where this is the right behaviour: **WiFi** (the network name and password are in the code, so it works even with no internet) and **Contact Card / vCard** (the contact saves straight into the phone).",
      },
      {
        t: "warn",
        text: "Static QR codes cannot be edited after printing and don't produce scan analytics. We tell you on the screen before you make one.",
      },
      { t: "h2", text: "Which should you use?" },
      {
        t: "table",
        headers: ["You want to…", "Use"],
        rows: [
          ["Send people to a website, menu, form or payment", "Dynamic"],
          ["Update the destination later without reprinting", "Dynamic"],
          ["See how many people scanned, where and on what device", "Dynamic"],
          ["Share WiFi in a café or office", "Static (WiFi)"],
          ["Put your contact details on a business card", "Static (vCard)"],
        ],
      },
      {
        t: "tip",
        text: "When in doubt, choose dynamic. The ability to fix a typo'd URL after 5,000 flyers are printed pays for itself the first time you need it.",
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  {
    slug: "qr-types",
    title: "All QR code types explained",
    description:
      "Every QR type in QRVeda — Website, WhatsApp, UPI, PDF, Feedback and more — what each does, its fields, and when to use it.",
    group: "Creating QR codes",
    blocks: [
      {
        t: "p",
        text: "QRVeda has **14 QR types**. Eleven are editable and count scans. Three are fixed: UPI, WiFi and Contact Card.",
      },
      { t: "h2", text: "Website" },
      {
        t: "p",
        text: "The workhorse. Opens any URL — your site, a Google Form, an Instagram profile, a catalogue. **Fields:** the URL. **Use it for:** almost everything that has a web address. Combined with [Smart redirects](/docs/smart-redirects) it can point somewhere different by time of day or device.",
      },
      { t: "h2", text: "Business page" },
      {
        t: "p",
        text: "A simple page we host for you, with your name, hours and big buttons: menu, WhatsApp, phone, directions, booking, reviews and two of your own. **Fields:** a business name and at least one button. **Use it for:** any business without a website, or one sign that has to do several jobs.",
      },
      { t: "h2", text: "App download" },
      {
        t: "p",
        text: "iPhones open the App Store and Android phones open Google Play. **Fields:** either store link, or both, plus an optional link for computers.",
      },
      { t: "h2", text: "Map directions" },
      {
        t: "p",
        text: "Opens your place in Google Maps, ready for directions. **Fields:** an address, or a Google Maps link.",
      },
      { t: "h2", text: "WhatsApp" },
      {
        t: "p",
        text: "Opens a WhatsApp chat with your business number, optionally with a **prefilled message** like “Hi! I'd like to book a table”. **Fields:** phone number with country code, optional message. **Use it for:** order taking, enquiries and support, anywhere your customers already use WhatsApp.",
      },
      { t: "h2", text: "Phone Call" },
      {
        t: "p",
        text: "Dials your number the moment it's scanned (the phone shows the number and a call button). **Fields:** phone number. **Use it for:** service businesses where a call is the conversion — plumbers, clinics, delivery menus.",
      },
      { t: "h2", text: "Email" },
      {
        t: "p",
        text: "Opens the scanner's mail app with your address, and optionally a prefilled subject and body. **Fields:** email, optional subject and message. **Use it for:** B2B enquiries, CV submissions, support.",
      },
      { t: "h2", text: "Text message (SMS)" },
      {
        t: "p",
        text: "Opens the SMS composer with your number and an optional prefilled text. **Fields:** phone number, optional message. **Use it for:** keyword-based campaigns (“Text WIN to enter”) and audiences with patchy data connectivity.",
      },
      { t: "h2", text: "UPI Payment" },
      {
        t: "p",
        text: "Opens the scanner's UPI app (GPay, PhonePe, Paytm — whichever they use) with your **VPA and name prefilled**, and optionally a fixed amount and note. **Fields:** UPI ID, payee name, optional amount and note. **Use it for:** accepting payments at the counter, on invoices, at market stalls. The deep link uses the standard `upi://pay` format, so it works with every UPI app.",
      },
      { t: "h2", text: "Menu or PDF" },
      {
        t: "p",
        text: "Upload a PDF and the QR opens it directly — no website needed. **Fields:** the PDF file (up to 10 MB). **Use it for:** restaurant menus, brochures, price lists, manuals. Because it's dynamic, uploading a new PDF updates every printed code instantly — the classic “new season's menu” move.",
      },
      { t: "h2", text: "Photo or poster" },
      {
        t: "p",
        text: "Same as PDF but for a single image (poster, map, certificate). **Fields:** PNG/JPG/WebP/GIF file. **Use it for:** event maps, seating charts, offer posters.",
      },
      { t: "h2", text: "Feedback" },
      {
        t: "p",
        text: "Opens a **hosted star-rating page** we run for you. Customers rate 1–5 and can leave a private comment; afterwards every respondent is shown your Google review link. Ratings stay private to your dashboard. **Fields:** optional question text, optional Google review URL. **Use it for:** collecting honest feedback and growing Google reviews the policy-compliant way — see [Feedback & reviews](/docs/feedback-and-reviews).",
      },
      { t: "h2", text: "WiFi (static)" },
      {
        t: "p",
        text: "Scanning connects the phone to your network — no typing the password. **Fields:** network name, password, security type. **Use it for:** cafés, hotels, offices, waiting rooms. Works entirely offline; cannot be tracked or edited after printing.",
      },
      { t: "h2", text: "Contact Card / vCard (static)" },
      {
        t: "p",
        text: "Scanning offers to save a full contact — name, phone, email, company, website — straight into the phone. **Fields:** all optional except first name. **Use it for:** business cards, email signatures, conference badges.",
      },
      {
        t: "tip",
        text: "Menu, Instagram, Google Review or “link in bio” QRs are just Website / PDF types pointed at the right URL — you don't need a special type for them.",
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  {
    slug: "many-codes",
    title: "Many codes: Excel lists, groups and printing",
    description:
      "Make hundreds of QR codes from an Excel or CSV list, put them in groups, print them as stickers or signs, and download codes and scans.",
    group: "Creating QR codes",
    blocks: [
      { t: "h2", text: "Make codes from an Excel or CSV list" },
      { t: "p", text: "This comes with the Business and Agency plans." },
      {
        t: "ol",
        items: [
          "Open **My codes**, then **Create from Excel**, and download our Excel or CSV file.",
          "Write one code per row: a name, a link and, if you like, a group. You can leave our example rows in. They are skipped.",
          "Save the file and add it on the same page. You can also copy and paste the rows.",
          `Check the preview and press the button. Up to ${MAX_BULK.toLocaleString("en-US")} codes at a time, within your plan's limit.`,
        ],
      },
      { t: "p", text: "Rows without a working link are listed and left out. Every code made this way is a website code, so you can change its link later." },
      { t: "h2", text: "Groups" },
      { t: "p", text: "Keep codes together by client, branch or print job. Give the group a name when you make the codes, or on a code's own page. On the list, press a group to see only its codes. You can then print it, download it or get its scan report." },
      { t: "h2", text: "Print signs and stickers" },
      { t: "p", text: "Open a code and press **Print a sign**. Choose the words, colour and size: a poster, a counter sign, a table card or 12 stickers on a page. Your browser prints it or saves it as a PDF. Print one copy first and scan it." },
      { t: "h2", text: "Downloads" },
      {
        t: "ul",
        items: [
          "**Codes (ZIP):** every code as an SVG, with a list of names, short links and file names that a print shop can merge from.",
          "**Scans (CSV):** one row per scan with the time, type of phone, city and country. It opens in Excel and Google Sheets. The newest 50,000 scans are included.",
        ],
      },
    ],
  },
  {
    slug: "design-and-branding",
    title: "Design & branding your QR codes",
    description:
      "Colours, module shapes, logos, and photos: how to make a branded QR that still scans perfectly.",
    group: "Creating QR codes",
    blocks: [
      {
        t: "p",
        text: "A QR code doesn't have to be a black-and-white square. You can change its colours and shape, and add a logo or a photo.",
      },
      { t: "h2", text: "Colours" },
      {
        t: "p",
        text: "Set any foreground and background colour. Two rules keep codes scannable: **keep strong contrast** (dark modules on a light background — aim for the foreground to be much darker) and **never invert** (light modules on dark backgrounds confuse many scanners). Brand-dark-blue on white: great. Yellow on white: will fail.",
      },
      { t: "h2", text: "Module shapes" },
      {
        t: "p",
        text: "Six shapes: **Square**, **Round**, **Dots**, **Leaf**, **Soft leaf** and **Extra round**. Shape is only about looks. Pick the one you like and scan it once before you print.",
      },
      { t: "h2", text: "Logo overlay" },
      {
        t: "p",
        text: "Add your logo and it sits in the middle of the code. We make the rest of the code stronger automatically, so it still scans with the middle covered.",
      },
      { t: "h2", text: "Photo QR (halftone blend)" },
      {
        t: "p",
        text: "Our signature feature: blend an actual photo — your best-selling dish, your storefront, a product shot — **into the QR pattern itself**. The photo becomes the texture of the code while the functional patterns stay full-strength. Photo QRs use maximum error correction and override the shape setting.",
      },
      {
        t: "warn",
        text: "Always scan a printed copy at its final size before a large run. Paper, ink and light all matter.",
      },
      { t: "h2", text: "Print checklist" },
      {
        t: "ul",
        items: [
          "Leave a **quiet zone** — white margin around the code at least 4 modules wide (downloads include it; don't crop it off).",
          "Minimum size 2×2 cm for arm's-length scanning; bigger for posters.",
          "Matte finishes scan better than glossy under shop lighting.",
          "For a print shop, download the **print shop file (SVG)**. It stays sharp at any size.",
        ],
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  {
    slug: "smart-redirects",
    title: "Smart redirects: scheduling & device targeting",
    description:
      "Send scanners to different destinations by day, time of day (including overnight windows) or device — Android, iPhone, tablet, desktop.",
    group: "Smart features",
    blocks: [
      {
        t: "p",
        text: "By default a dynamic QR sends everyone to one destination. **Smart redirects** let a single printed code behave differently depending on **when** it's scanned and **what device** scans it. You'll find them under **Open different links at different times** when you make or change an editable code.",
      },
      { t: "h2", text: "Day & time schedule" },
      {
        t: "p",
        text: "Add up to 20 rules. Each rule has: the **days of the week** it applies to, a **start** and **end** time, and the **URL** to send scanners to while the rule is active. Outside every rule's window, scans go to the QR's normal destination — you never have to define a “default” rule.",
      },
      { t: "h3", text: "Example: a restaurant menu QR" },
      {
        t: "table",
        headers: ["Rule", "Days", "Time", "Destination"],
        rows: [
          ["Breakfast menu", "Every day", "07:00 → 11:30", "/breakfast.pdf"],
          ["Lunch specials", "Mon–Fri", "11:30 → 15:00", "/lunch.pdf"],
          ["Weekend brunch", "Sat–Sun", "11:30 → 15:00", "/brunch.pdf"],
          ["(no rule matches)", "—", "all other times", "regular menu (default)"],
        ],
      },
      { t: "h3", text: "Overnight windows (past midnight)" },
      {
        t: "p",
        text: "If a rule's end time is **earlier than or equal to its start time, the window rolls into the next day**. A rule set to Friday 18:00 → 02:00 is active Friday evening all the way until 2 AM Saturday. Setting start and end to the same time makes the rule cover the full 24 hours of the selected days. The editor shows a “runs past midnight” note whenever a rule wraps.",
      },
      { t: "h3", text: "Timezone" },
      {
        t: "p",
        text: "Every QR's schedule runs in a timezone you choose (taken from your browser). Your customers' location doesn't matter — “6 PM” means 6 PM **where your business is**.",
      },
      { t: "h2", text: "Device targeting" },
      {
        t: "p",
        text: "Set different destinations for **Android**, **iPhone**, **Tablet or iPad** and **Computer**. Leave any of them empty to fall back to the normal destination. The classic use: one printed “Download our app” QR that sends Android phones to the Play Store and iPhones to the App Store.",
      },
      {
        t: "ul",
        items: [
          "iPads use the **Tablet** rule if set, otherwise the **iOS** rule.",
          "Android tablets use **Tablet**, otherwise **Android**.",
          "Laptops and desktops (someone scanning from a webcam or opening the short link directly) use **Computer**.",
        ],
      },
      { t: "h2", text: "Priority: which rule wins?" },
      {
        t: "ol",
        items: [
          "**Device rule** — if the scanner's device has a URL set, it wins.",
          "**Schedule rule** — otherwise, the first schedule rule whose window covers the current moment.",
          "**Default destination** — otherwise, the QR's normal destination.",
        ],
      },
      {
        t: "tip",
        text: "Rules take effect on the very next scan — like every edit in QRVeda, nothing needs reprinting. Codes with rules say “Opens different links” in your list.",
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  {
    slug: "analytics",
    title: "Scan analytics explained",
    description:
      "Every metric on your QRVeda dashboard — total scans, daily trends, devices, locations, recent scans — what it means and how it's measured.",
    group: "Smart features",
    blocks: [
      {
        t: "p",
        text: "Every scan of a dynamic QR is recorded — after the visitor has already been redirected, so tracking never slows the scan down. Here's what each number on your dashboard means and how to read it.",
      },
      { t: "h2", text: "The dashboard at a glance" },
      {
        t: "ul",
        items: [
          "**Your codes**: how many codes you have, including any you switched off.",
          "**All scans**: every scan so far, across all your editable codes.",
          "**Scans today**: scans since midnight.",
          "**Most scanned**: the code people scanned most in the last 30 days.",
        ],
      },
      { t: "h2", text: "The 30-day scan chart" },
      {
        t: "p",
        text: "The line chart shows scans per day for the last 30 days — account-wide on the dashboard, per-code on each QR's page. What to look for: **spikes** (a campaign, a busy weekend), **decay** (a placement losing visibility — move the sticker), and **flat zeros** (the code may be damaged or the placement removed; test-scan it).",
      },
      { t: "h2", text: "Device, OS & browser split" },
      {
        t: "p",
        text: "Each scan records the device type (mobile / tablet / desktop), operating system (Android, iOS…) and browser. The pie chart on your dashboard shows the split. **How to use it:** if 95% of your scanners are on mobile, make sure the destination page is mobile-friendly; if Android dominates, prioritise the Play Store link in your [Smart redirects](/docs/smart-redirects) device rules.",
      },
      { t: "h2", text: "Locations" },
      {
        t: "p",
        text: "We work out the country and city from the internet connection. That is right to the **city, not the street**. We never see where the person is standing. If the place can't be worked out, it says “Unknown”.",
      },
      { t: "h2", text: "Recent scans table" },
      {
        t: "p",
        text: "Each QR's page lists its latest scans: timestamp, device, OS, browser and location. Use it to verify a placement is live (“did anyone scan the new poster yet?”) and to spot-check after changing a destination.",
      },
      { t: "h2", text: "Feedback analytics" },
      {
        t: "p",
        text: "Feedback QRs additionally show every rating and comment, plus the average score. Ratings are private to you — see [Feedback & reviews](/docs/feedback-and-reviews).",
      },
      { t: "h2", text: "Privacy: what we do and don't store" },
      {
        t: "ul",
        items: [
          "**Stored:** timestamp, device type, OS, browser, city/country (from headers), referrer.",
          "**Hashed:** the scanner's IP is one-way hashed — we can count unique-ish visitors but can't identify anyone.",
          "**Never collected:** names, phone numbers, GPS location, or anything typed on the destination page.",
        ],
      },
      {
        t: "warn",
        text: "Static QR codes (UPI, WiFi, Contact Card) never pass through our server, so they produce no analytics. If tracking matters, use a dynamic type.",
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  {
    slug: "business-sets",
    title: "Set up your whole business",
    description:
      "Make a QR code for every table, room or counter in one go, with feedback and Google review codes. Change the menu, guide or price list behind all of them at once.",
    group: "For your business",
    blocks: [
      {
        t: "p",
        text: "**Business** makes all the codes your place needs in one go. It works the same way for a restaurant, a hotel, a salon, a shop, a wedding, a gym or a property. Only the words change.",
      },
      { t: "h2", text: "Setting it up" },
      {
        t: "ol",
        items: [
          "Open **Business** and pick what you run.",
          "Type its name.",
          "Add your menu, price list or guide. A PDF, a photo or a link all work.",
          "Say how many tables, rooms or counters you have, or use the same code everywhere.",
          "Choose whether you want a feedback code and a Google review code.",
        ],
      },
      { t: "h2", text: "What it is good for" },
      {
        t: "table",
        headers: ["You run", "The codes open", "A code for each"],
        rows: [
          ["Restaurant or café", "The menu", "Table"],
          ["Hotel or holiday rental", "The guest guide", "Room"],
          ["Salon, spa or clinic", "The price list", "Chair"],
          ["Shop or market stall", "Prices or offers", "Counter"],
          ["Wedding or event", "The schedule", "Table"],
          ["Gym, school or class", "The timetable", "Room"],
          ["Property for sale or rent", "The property details", "Board"],
        ],
      },
      { t: "p", text: "You can use your own word for each place. If every item needs a different link, such as products or machines, use [many codes](/docs/many-codes) instead." },
      { t: "h2", text: "Changing the menu or guide" },
      { t: "p", text: "Open your business, choose the new file and you're done. **Every code shows it from the next scan**, and nothing needs reprinting." },
      { t: "h2", text: "Why each place gets its own code" },
      { t: "p", text: "You see which table or room scans most. A code that suddenly gets no scans may have fallen off." },
      { t: "h2", text: "Printing" },
      { t: "p", text: "Press **Print the codes** for a page of stickers, table cards or signs, each with its name on it. Print one page first and scan it." },
      {
        t: "tip",
        text: "Want breakfast and dinner menus from the same table code? Open that code and set up [different links at different times](/docs/smart-redirects).",
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  {
    slug: "feedback-and-reviews",
    title: "Feedback & Google reviews",
    description:
      "How QRVeda's feedback funnel collects honest private ratings and grows your Google reviews — without violating Google's review-gating policy.",
    group: "For your business",
    blocks: [
      {
        t: "p",
        text: "The Feedback QR opens a hosted page where customers rate their experience 1–5 stars and can leave a comment. It solves two problems at once: **hearing about problems privately** before they become public one-star reviews, and **making it effortless** for happy customers to review you on Google.",
      },
      { t: "h2", text: "How the funnel works" },
      {
        t: "ol",
        items: [
          "Customer scans the QR on the table, bill or counter.",
          "They pick a star rating and optionally write a comment — takes ten seconds, no login.",
          "The rating and comment are saved **privately** to your dashboard.",
          "On the thank-you screen, **every** respondent sees your Google review link (if you've added one).",
        ],
      },
      { t: "h2", text: "Why everyone sees the review link (important)" },
      {
        t: "p",
        text: "Some tools show the Google link only to 4–5 star raters. That's called **review gating, and Google's policy explicitly prohibits it** — businesses have had review profiles purged for it. QRVeda shows the link to every respondent. You still win: unhappy customers have already vented privately to you and rarely go on to Google, while happy ones get a one-tap path to a public review.",
      },
      { t: "h2", text: "Reading your feedback" },
      {
        t: "p",
        text: "The QR's detail page lists every rating with its comment and timestamp, plus your average score. Watch for **patterns, not individual scores** — three “slow service” comments on Saturday nights is an operations insight, not bad luck.",
      },
      { t: "h2", text: "Where to place feedback QRs" },
      {
        t: "ul",
        items: [
          "On the bill folder — the moment of maximum opinion.",
          "Table tents, next to (not instead of) the menu QR.",
          "At the exit / billing counter.",
          "On delivery packaging — feedback from customers you never see.",
        ],
      },
      {
        t: "tip",
        text: "Rate-limiting is built in: the same visitor can't spam ratings. Getting your Google review link: search your business on Google Maps → Reviews → Share — or use the link Google Business Profile gives you under “Ask for reviews”.",
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  {
    slug: "plans-and-billing",
    title: "Plans & billing",
    description:
      "How QRVeda plans, limits, upgrades, yearly billing, renewals and cancelling work, and what happens to your QR codes if you pick a smaller plan.",
    group: "Account & billing",
    blocks: [
      {
        t: "p",
        text: "QRVeda plans differ mainly in **how many QR codes you can have** and access to advanced features. Every plan includes unlimited scans — we never charge you for being successful.",
      },
      { t: "h2", text: "How quotas work" },
      {
        t: "p",
        text: "Your plan sets the number of QR codes your account can hold. When you hit the limit, creating another code prompts an upgrade — **existing codes keep working and keep tracking scans no matter what**. Deleting a code frees a slot.",
      },
      { t: "h2", text: "Upgrading" },
      {
        t: "p",
        text: "Go to **Plan**, pick a plan and pay. Payment is handled by PayPal in US dollars. In India it is handled by Razorpay in rupees, by UPI Autopay, card or netbanking. Monthly and annual billing are available — paying yearly costs less than twelve monthly payments. Your new quota applies immediately.",
      },
      { t: "h2", text: "Changing your plan" },
      { t: "p", text: "Open **Plan** and choose the new one. You see what you pay and when before you confirm." },
      {
        t: "ul",
        items: [
          "**A bigger plan** starts and is paid for straight away. The old plan stops at the same moment and isn't charged again. Days left on it aren't refunded.",
          "**A smaller plan, or a switch between monthly and yearly,** starts when the time you already paid for ends. Your first payment for it is on that day.",
          "If you have more codes than the smaller plan holds, they all keep working. You just can't add new ones.",
        ],
      },
      { t: "p", text: "Subscribed during an offer? You keep that price for as long as you stay on the plan. If you cancel or change plan, you pay the price shown at that time." },
      { t: "h2", text: "Cancelling" },
      {
        t: "ul",
        items: [
          "Cancel anytime from the Plan page — your plan stays active until the end of the period you've paid for.",
          "After that you move to the Free plan. **No QR codes are deleted** and every code keeps redirecting; you just can't create new ones beyond the Free quota.",
          "If a renewal payment fails, we retry; if it keeps failing the subscription pauses and you drop to Free the same way.",
        ],
      },
      { t: "h2", text: "Receipts" },
      {
        t: "p",
        text: "Payment receipts are emailed by the payment provider after each charge. For billing questions, contact support with your registered email.",
      },
      {
        t: "warn",
        text: "Deleting a QR code is permanent: printed copies stop working. If you might use it again, **switch it off** instead. You can switch it on again at any time.",
      },
    ],
  },
  // ────────────────────────────────────────────────────────────────
  {
    slug: "faq",
    title: "Frequently asked questions",
    description:
      "Quick answers about QRVeda: expiry, scan limits, changing destinations after printing, offline use, privacy and more.",
    group: "Account & billing",
    blocks: [
      {
        t: "p",
        text: "Short answers to the questions we hear most. If yours isn't here, the detailed guides in the sidebar go deeper on every feature.",
      },
    ],
    faqs: [
      {
        q: "Do QRVeda QR codes expire?",
        a: "No. Dynamic QR codes keep working as long as your account exists — including on the Free plan. A code you switch off can be switched on again.",
      },
      {
        q: "Is there a limit on scans?",
        a: "No. Every plan, including Free, has unlimited scans. Plans differ in the number of QR codes you can create, not how much they're used.",
      },
      {
        q: "Can I really change where a printed QR code points?",
        a: "Yes — that's the core of a dynamic QR. Edit the destination in your dashboard and every printed copy follows the new destination on the very next scan. Nothing is reprinted.",
      },
      {
        q: "Can one QR code go to different places at different times?",
        a: "Yes. Smart redirects let you add day-and-time rules (e.g. a lunch menu 11:30–15:00, a dinner menu 18:00–02:00 — overnight windows are supported) and device rules (Android → Play Store, iPhone → App Store). Outside every rule, scans go to the normal destination.",
      },
      {
        q: "Do the QR codes work without internet?",
        a: "Static types (WiFi, Contact Card) work fully offline, and a UPI code needs only the payment app. Dynamic types need the scanner to have a connection, since a redirect happens — that's what makes them editable and trackable.",
      },
      {
        q: "What analytics do I get?",
        a: "Per scan: time, device type, OS, browser, and city/country from network headers. Dashboards show totals, a 30-day trend, device split, top locations and per-QR breakdowns. IPs are hashed; we never collect personal data or GPS locations.",
      },
      {
        q: "Can I put my logo or a photo in the QR?",
        a: "Yes — upload a logo in the middle, or blend a full photo into the code pattern itself.",
      },
      {
        q: "What file formats can I download?",
        a: "A picture (PNG), a large picture for posters, and an SVG file for print shops.",
      },
      {
        q: "Is the feedback feature compliant with Google's review policy?",
        a: "Yes. Every respondent sees your Google review link regardless of their rating — there is no review gating, which Google prohibits.",
      },
      {
        q: "What happens to my QR codes if I stop paying?",
        a: "Nothing breaks. You drop to the Free plan, all existing codes keep redirecting and tracking; you just can't create new codes beyond the Free quota.",
      },
    ],
  },
];

export const docBySlug = (slug: string) => DOCS.find((d) => d.slug === slug);
