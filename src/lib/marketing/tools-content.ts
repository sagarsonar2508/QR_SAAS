import type { MakerKey } from "@/lib/maker";
import type { Faq } from "./blocks";

export type ToolPage = {
  slug: string;
  maker: MakerKey;
  name: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  steps: string[];
  tips: { title: string; text: string }[];
  faqs: Faq[];
  updated: string;
};

const UPDATED = "2026-12-25";

export const TOOLS: ToolPage[] = [
  {
    slug: "google-review-qr-code",
    maker: "review",
    name: "Google review QR code",
    title: "Free Google review QR code maker",
    description:
      "Make a QR code that opens your Google review page. Free, no account needed. Download it with “Review us on Google” printed underneath.",
    h1: "Google review QR code",
    intro: "Paste your review link and get a code customers can scan at the counter. It opens the star rating box directly.",
    steps: [
      "Search for your business on Google while signed in to the account that manages it.",
      "Press “Ask for reviews” and copy the link Google shows you.",
      "Paste it above, then download the code.",
      "Scan it with your own phone before you print. You should land on the rating box.",
    ],
    tips: [
      { title: "Put it where people wait", text: "The bill, the counter next to the card machine, or the door on the way out. A code on a wall behind the till is hard to reach with a phone." },
      { title: "Ask out loud", text: "“If you have a minute, scan this and leave us a review” works better than the sign alone." },
      { title: "Never offer a reward", text: "Google does not allow discounts or gifts in exchange for reviews, and it does not allow you to ask only happy customers. Show the same code to everyone." },
    ],
    faqs: [
      { q: "Is the code free?", a: "Yes. You can download it here without an account, as a picture (PNG) or a print file (SVG)." },
      { q: "Will the code expire?", a: "The code you download here holds Google's own link, so it works for as long as Google keeps that link. It does not pass through QRVeda." },
      { q: "Why would I make it editable?", a: "An editable code lets you count scans and point the same printed sign at something else later, for example if you move or open a second branch and get a new Google profile." },
      { q: "Can people review without a Google account?", a: "No. Google asks everyone to sign in before they post a review." },
    ],
    updated: UPDATED,
  },
  {
    slug: "whatsapp-qr-code",
    maker: "whatsapp",
    name: "WhatsApp QR code",
    title: "Free WhatsApp QR code generator with a ready message",
    description:
      "Make a QR code that opens a WhatsApp chat with your number, with the first message already typed. Free, no account needed.",
    h1: "WhatsApp QR code",
    intro: "One scan opens a chat with you, and the first message is already written. The customer only has to press send.",
    steps: [
      "Type your WhatsApp number with the country code, for example +44 for the UK.",
      "Write the first message for them. Keep it short and specific.",
      "Download the code and test it from a phone that doesn't have your number saved.",
    ],
    tips: [
      { title: "Use the message to know where they came from", text: "Print “Hi, I saw your shop window” on one code and “Hi, I saw your flyer” on another. You can tell which one works without any reports." },
      { title: "Say what they will get", text: "“Scan to book on WhatsApp” gets more scans than a code with no words." },
      { title: "Use a business number", text: "Anyone who scans can see the number, so don't use your private one." },
    ],
    faqs: [
      { q: "Does the customer need to save my number?", a: "No. The chat opens straight away." },
      { q: "Does it work with WhatsApp Business?", a: "Yes. It uses WhatsApp's own wa.me link, which works for both kinds of account." },
      { q: "What if my number changes?", a: "A free download can't be changed after printing. If that might happen, press “Make it editable” first. Then you can change the number and keep the same print." },
    ],
    updated: UPDATED,
  },
  {
    slug: "wifi-qr-code",
    maker: "wifi",
    name: "WiFi QR code",
    title: "Free WiFi QR code generator for guests",
    description:
      "Let guests join your WiFi by scanning a code. No typing the password. Free, no account, and the details never leave your browser.",
    h1: "WiFi QR code",
    intro: "Guests scan it and join. Nobody has to read out the password again.",
    steps: [
      "Type the network name exactly as it appears on your phone, including capital letters.",
      "Type the password, or leave it empty for an open network.",
      "Download, print, and test it with a phone that has never joined the network.",
    ],
    tips: [
      { title: "Use your guest network", text: "Anyone who scans the code can read the password. Don't use the network your card machine or computers are on." },
      { title: "Reprint when the password changes", text: "The password is inside the code, so a new password needs a new code. That is true of every WiFi QR code, whoever makes it." },
      { title: "Two codes work well in a rental", text: "One for WiFi, and one editable code for the house guide." },
    ],
    faqs: [
      { q: "Do you see my WiFi password?", a: "No. This page makes the code inside your browser and does not send the details to us." },
      { q: "Does it work on iPhone and Android?", a: "Yes. The built-in camera on current iPhones and Android phones reads WiFi codes." },
      { q: "Can I count how many people joined?", a: "No. The phone joins the network directly, so there is nothing to count." },
    ],
    updated: UPDATED,
  },
  {
    slug: "instagram-qr-code",
    maker: "instagram",
    name: "Instagram QR code",
    title: "Free Instagram QR code maker",
    description: "Turn your Instagram username into a QR code for packaging, shop windows and business cards. Free, no account needed.",
    h1: "Instagram QR code",
    intro: "Type your username. The code opens your profile, ready to follow.",
    steps: [
      "Type your username, with or without the @.",
      "Change the words under the code if you like, for example “See our latest work”.",
      "Download it and scan it once to check it opens the right profile.",
    ],
    tips: [
      { title: "Give a reason to follow", text: "“New designs every Friday” beats “Follow us”." },
      { title: "Good places for it", text: "Thank-you cards in parcels, salon mirrors, market stalls and the back of business cards." },
      { title: "Think about next year", text: "If you might change your username, make it editable before you print 500 cards." },
    ],
    faqs: [
      { q: "Does it open the app?", a: "Usually, if the person has Instagram installed. Otherwise it opens in the browser." },
      { q: "Can it open one post or reel?", a: "Yes. Use the link code maker and paste the link to that post." },
    ],
    updated: UPDATED,
  },
  {
    slug: "contact-card-qr-code",
    maker: "contact",
    name: "Contact card QR code",
    title: "Free contact card (vCard) QR code generator",
    description: "Put your name, phone and email in a QR code. People scan it and save you to their contacts. Free, no account needed.",
    h1: "Contact card QR code",
    intro: "For business cards, badges and email signatures. One scan and your details are ready to save.",
    steps: [
      "Fill in your name and the details you want to share.",
      "Leave out anything you wouldn't print on a card.",
      "Download it and scan it once to check the spelling.",
    ],
    tips: [
      { title: "Keep it short", text: "More details make a denser code. On a small business card, name, phone and email are enough." },
      { title: "Print it at least 2 cm wide", text: "Contact codes hold more than link codes, so they need more room." },
      { title: "Changing jobs?", text: "These details can't be changed after printing. An editable link code to your profile page can." },
    ],
    faqs: [
      { q: "Do you keep my details?", a: "No. This page makes the code in your browser and does not send your details to us." },
      { q: "Does it work without internet?", a: "Yes. The details are inside the code." },
    ],
    updated: UPDATED,
  },
  {
    slug: "link-qr-code",
    maker: "link",
    name: "Link QR code",
    title: "Free QR code generator for any link, no sign-up",
    description: "Paste a link, download a QR code. No account, no trial, no expiry. Make it editable later if you want to change where it goes.",
    h1: "QR code for a link",
    intro: "Paste any web address and download the code. No account, no trial.",
    steps: [
      "Paste your link.",
      "Change the words, colour or shape if you want to.",
      "Download a PNG for documents, or an SVG for a print shop.",
      "Scan the printed copy once before you order the full run.",
    ],
    tips: [
      { title: "Decide before you print", text: "A plain code always opens the same link. If the page might move, make it editable first." },
      { title: "Size", text: "About 2 cm wide is fine in the hand. For a poster, make it roughly a tenth of the distance people scan from." },
      { title: "Dark on light", text: "Keep the code darker than its background and leave the white edge around it." },
    ],
    faqs: [
      { q: "Do the free codes expire?", a: "No. The code holds your link directly and does not pass through QRVeda, so there is nothing to switch off." },
      { q: "What is the difference with an editable code?", a: "An editable code holds a short qrveda.com link. We send the scanner on to your page, so you can change the page later and see how many people scanned." },
      { q: "Can I use them for my business?", a: "Yes, for anything legal. There is no watermark and no charge." },
    ],
    updated: UPDATED,
  },
  {
    slug: "upi-qr-code",
    maker: "upi",
    name: "UPI QR code",
    title: "Free UPI QR code generator with name and amount",
    description:
      "Make a UPI payment QR code with your UPI ID, name and a fixed amount. Works with any UPI app. Free, no account and no fees from us.",
    h1: "UPI QR code",
    intro: "Customers scan with any UPI app and your name is filled in. Add an amount if everyone pays the same price.",
    steps: [
      "Type your UPI ID, for example yourshop@okhdfcbank.",
      "Type the name you want customers to see.",
      "Add an amount only if it is always the same, such as a ticket or a delivery charge.",
      "Pay yourself ₹1 from another phone before you print it.",
    ],
    tips: [
      { title: "Make one code per fixed price", text: "A ₹50 entry code and a ₹200 workshop code save typing mistakes at a busy counter." },
      { title: "Check the money arrived", text: "Look at your own bank or UPI app, not at the customer's screen. Fake payment screenshots are common." },
      { title: "Check your sticker", text: "Look at it now and then, in case someone has stuck a different code on top." },
    ],
    faqs: [
      { q: "Do you take a cut?", a: "No. The money goes from their bank to yours. QRVeda is not part of the payment." },
      { q: "Does this show who paid?", a: "No. Your bank or UPI app shows your payments." },
      { q: "Can I change the UPI ID later?", a: "No. UPI apps read the details from the code itself, so a new UPI ID needs a new code." },
    ],
    updated: UPDATED,
  },
];

export const toolBySlug = (slug: string) => TOOLS.find((t) => t.slug === slug);
