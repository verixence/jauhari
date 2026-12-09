// All homepage copy & data. Phase 2: banners, offers, gold rates, products are served by /api/content (admin-editable).
export const SITE = process.env.SITE_URL || "https://jauhari.vercel.app";
export const BIZ = {
  brand: "JAUHARI", tagline: "Crafted Just For You", company: "Azam Jewellers Pvt. Ltd.",
  founder: "Mr. Mirza Akbar Baig", management: "Mr. Mirza Azam Baig and team",
  mobile: "+91 76748 43137", tel: "+917674843137", wa: "917674843137",
  landline: "040 2930 3137", landlineTel: "+914029303137",
  email: "azamjewellerspvt.ltd@gmail.com",
  address: "7 Tombs Road, Tolichowki, Hyderabad, Telangana – 500008",
  addressAlt: "Street Number 2, 9/4/131/1 B/205/A, Akbar Bagh, Neeraj Colony, Tolichowki, Hyderabad – 500008",
  hours: null, socials: null, // to confirm before launch
  mapQuery: "JAUHARI Jewellery, 7 Tombs Road, Tolichowki, Hyderabad 500008",
};
// Pre-filled WhatsApp messages — wording from the brief (section 9).
export const WA = {
  general: "Hello Jauhari Jewellery, I visited your website and would like to know more about your jewellery collections. Kindly assist me.",
  product: (name, id, link) => `Hello Jauhari Jewellery, I am interested in the following design:\n\nDesign Name: ${name}\nDesign ID: ${id}\nProduct Link: ${link}\n\nKindly share the latest price, weight, purity, making charges and availability.`,
  bridal: "Hello Jauhari Jewellery, I am looking for bridal jewellery for an upcoming wedding. Kindly share your latest bridal collections and help me schedule a showroom appointment.",
  offer: "Hello Jauhari Jewellery, I would like to know more about your latest offers and promotional collections. Kindly share the details and applicable terms.",
  custom: "Hello Jauhari Jewellery, I would like to enquire about a customised jewellery design. Kindly connect me with your jewellery consultant.",
  showroom: (n = "", d = "", t = "", r = "") => `Hello Jauhari Jewellery, I would like to schedule a showroom visit.\n\nName: ${n}\nPreferred Date: ${d}\nPreferred Time: ${t}\nJewellery Requirement: ${r}\n\nKindly confirm my appointment.`,
};
export const waLink = (text) => `https://wa.me/${BIZ.wa}?text=${encodeURIComponent(text)}`;
// Main navigation (brief section 4). `page` = the dedicated page arriving in phase 2; `href` = homepage anchor for now.
export const NAV = [
  { label: "Home", href: "#top", page: "/" },
  { label: "Our Story", href: "#heritage", page: "/our-story" },
  { label: "Collections", href: "#collections", page: "/collections" },
  { label: "Bridal Jewellery", href: "#signature", page: "/bridal-jewellery" },
  { label: "Jewellery Gallery", href: "#gallery", page: "/gallery" },
  { label: "New Arrivals", href: "#new-arrivals", page: "/new-arrivals" },
  { label: "Offers", href: "#offers", page: "/offers" },
  { label: "Testimonials", href: "#experiences", page: "/testimonials" },
  { label: "Visit Our Showroom", href: "#showroom", page: "/visit-our-showroom" },
  { label: "Contact Us", href: "#contact", page: "/contact" },
];
// Hero banner (admin-changeable in phase 2: weddings, festivals, new collections, campaigns).
export const BANNER = {
  eyebrow: "JAUHARI · Tolichowki, Hyderabad",
  title: ["Timeless Elegance.", "Crafted Just For You."],
  sub: "Discover exquisite jewellery that celebrates your individuality, traditions and life’s most precious moments.",
};
// Section B — categories (brief). Sample images only.
export const COLLECTIONS = [
  ["gold", "Gold Jewellery", "Necklaces, haar, bangles, jhumkas & more"],
  ["diamond", "Diamond Jewellery", "Rings, necklaces, earrings & bridal sets"],
  ["platinum", "Platinum Jewellery", "Bands & modern essentials"],
  ["precious", "Precious Stone Jewellery", "Emerald, ruby & coloured stones"],
  ["bridal", "Bridal Jewellery", "Complete sets for the big day"],
  ["traditional", "Traditional Jewellery", "Heritage forms, lovingly made"],
  ["contemporary", "Contemporary Jewellery", "Clean lines, modern spirit"],
  ["everyday", "Everyday Jewellery", "Light pieces for daily wear"],
  ["mens", "Men’s Jewellery", "Chains, rings, bracelets & kadas"],
  ["gifting", "Gifting Collections", "For the moments that matter"],
].map(([k, name, line]) => ({ k, name, line, img: `col-${k}` }));
// Section D — proposed names (brief: can be modified per management approval).
export const SIGNATURE = [
  { k: "royal-bridal", name: "The Royal Bridal Collection", line: "Statement sets, chokers and long haar for the bride who carries generations of tradition.", wa: "bridal", id: "bridal" },
  { k: "hyderabadi", name: "The Hyderabadi Heritage Collection", line: "Chandbalis, jhumkas and classic forms inspired by the city’s timeless jewellery traditions." },
  { k: "diamond", name: "The Diamond Elegance Collection", line: "Brilliance in every facet — rings, pendants and earrings designed to catch the light." },
  { k: "everyday", name: "The Everyday Luxury Collection", line: "Refined, wearable pieces that make every ordinary day feel a little precious." },
  { k: "contemporary", name: "The Contemporary Collection", line: "Modern silhouettes and clean geometry for a confident, current style." },
  { k: "celebration", name: "The Celebration Collection", line: "Jewellery for festivals, anniversaries and every milestone worth remembering." },
];
// Section E — SAMPLE designs (illustrative only; not actual stock). Admin uploads real designs in phase 2.
export const NEW_ARRIVALS = [
  { id: "SAMPLE-01", name: "Pear-cut solitaire ring", cat: "Diamond Jewellery", img: "na-01" },
  { id: "SAMPLE-02", name: "Fine gold chain necklace", cat: "Everyday Jewellery", img: "na-02" },
  { id: "SAMPLE-03", name: "Diamond & emerald necklace set", cat: "Bridal Jewellery", img: "na-03" },
  { id: "SAMPLE-04", name: "Gem-set gold bangles", cat: "Gold Jewellery", img: "na-04" },
  { id: "SAMPLE-05", name: "Ruby & diamond cocktail ring", cat: "Precious Stone Jewellery", img: "na-05" },
  { id: "SAMPLE-06", name: "Sculpted gold hoops", cat: "Contemporary Jewellery", img: "na-06" },
];
// Section F — wording from the brief.
export const WHY = [
  ["Established jewellery business since 2015", ""],
  ["BIS-hallmarked gold jewellery, as applicable", "confirm"],
  ["Traditional and contemporary designs", ""],
  ["Personalised customer assistance", ""],
  ["Gold, diamond and platinum collections", ""],
  ["Exchange and buyback options, subject to approved terms", ""],
  ["Premium showroom experience", ""],
];
// Section G / 11 — managed in admin (phase 2). Nothing is published until approved by Jauhari management.
export const OFFERS = [];
export const GOLD_RATES = { updated: null, rates: [["24K", null], ["22K", null], ["18K", null]] };
export const APPOINTMENT_TYPES = ["Bridal consultation", "Family jewellery shopping appointment", "Diamond jewellery consultation", "Custom jewellery consultation", "General showroom visit"];
export const GALLERY_TEASER = ["gal-1", "gal-3", "gal-2", "gal-4", "gal-5"];

// Hero slideshow (Pexels sample photographs; credits in CREDITS.md). css = per-slide Ken Burns / framing variables.
export const HERO_SLIDES = [
  { n: 1, label: "Bridal Jewellery", css: "--kx0:0%;--ky0:0%;--kx1:-1.5%;--ky1:-1%;--to:60% 55%;--opd:28% 50%" },
  { n: 2, label: "Diamond Jewellery", css: "--kx0:2%;--ky0:0%;--kx1:-2%;--ky1:-1.5%;--to:50% 40%" },
  { n: 3, label: "Gifting Collections", css: "--kx0:-1.5%;--ky0:1%;--kx1:1.5%;--ky1:-1%;--to:62% 55%" },
  { n: 4, label: "Bridal Jewellery", css: "--kx0:1.5%;--ky0:-1%;--kx1:-1.5%;--ky1:1%;--to:55% 55%" },
];
