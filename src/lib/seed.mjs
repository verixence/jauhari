// Facts from the brief + default (seed) content. Everything under defaults() is editable in the admin and stored in Blob.
// Sample designs/images are illustrative only and are always labelled as such.
export const SITE = process.env.SITE_URL || "https://jauhari.vercel.app";
export const FACTS = {
  brand: "JAUHARI", tagline: "Crafted Just For You", company: "Azam Jewellers Pvt. Ltd.",
  founder: "Mr. Mirza Akbar Baig", management: "Mr. Mirza Azam Baig and team",
  est: 2015, formerName: "Nazakat Jewellers", rebrand: 2022, location: "Tolichowki, Hyderabad, Telangana",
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
export const NAV = [
  { label: "Home", href: "/" },
  { label: "Our Story", href: "/our-story" },
  { label: "Collections", href: "/collections" },
  { label: "Bridal Jewellery", href: "/bridal-jewellery" },
  { label: "Jewellery Gallery", href: "/gallery" },
  { label: "New Arrivals", href: "/new-arrivals" },
  { label: "Offers", href: "/offers" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Visit Our Showroom", href: "/visit-our-showroom" },
  { label: "Contact Us", href: "/contact" },
];
export const APPOINTMENT_TYPES = ["Bridal consultation", "Family jewellery shopping appointment", "Diamond jewellery consultation", "Custom jewellery consultation", "General showroom visit"];
export const OCCASIONS = ["Wedding", "Engagement", "Reception", "Eid", "Diwali", "Anniversary", "Birthday", "Gift", "Everyday wear", "Other"];
export const BUDGETS = ["Under ₹50,000", "₹50,000 – ₹1,00,000", "₹1,00,000 – ₹3,00,000", "₹3,00,000 – ₹5,00,000", "₹5,00,000 – ₹10,00,000", "Above ₹10,00,000", "Prefer to discuss"];
// CRM stages (brief section 18).
export const STAGES = ["New Enquiry", "Contacted", "Requirement Understood", "Quotation Shared", "Follow-Up", "Showroom Visit Scheduled", "Visited", "Purchase Completed", "Closed"];
export const GALLERY_SECTIONS = [
  ["bridal", "Bridal Gallery"], ["gold", "Gold Jewellery Gallery"], ["diamond", "Diamond Gallery"], ["traditional", "Traditional Jewellery Gallery"],
  ["designer", "Designer Jewellery Gallery"], ["model", "Model Photography Gallery"], ["video", "Jewellery Videography"], ["showroom", "Showroom Gallery"], ["exclusive", "Exclusive Collections"],
];
const cat = (key, slug, name, line, img, subs = []) => ({ key, slug, name, line, img, subs, active: true, intro: "" });
export function defaults() {
  return {
    v: 1, updatedAt: null,
    settings: {
      mobile: "+91 76748 43137", whatsapp: "917674843137", landline: "040 2930 3137", email: "azamjewellerspvt.ltd@gmail.com",
      address: "7 Tombs Road, Tolichowki, Hyderabad, Telangana – 500008",
      addressAlt: "Street Number 2, 9/4/131/1 B/205/A, Akbar Bagh, Neeraj Colony, Tolichowki, Hyderabad – 500008",
      hours: "", mapQuery: "JAUHARI Jewellery, 7 Tombs Road, Tolichowki, Hyderabad 500008",
      instagram: "", facebook: "", youtube: "", googleReview: "",
      confirmed: { address: false, whatsapp: false, hours: false, socials: false },
      app: { show: false, intro: "", appStore: "", googlePlay: "", services: "" },
      analytics: { ga4: "", metaPixel: "", adsId: "", adsLabel: "", gsc: "" },
    },
    hero: {
      eyebrow: "JAUHARI · Tolichowki, Hyderabad",
      title1: "Timeless Elegance.", title2: "Crafted Just For You.",
      sub: "Discover exquisite jewellery that celebrates your individuality, traditions and life’s most precious moments.",
      slides: [
        { img: "hero:1", label: "Bridal Jewellery" }, { img: "hero:2", label: "Diamond Jewellery" },
        { img: "hero:3", label: "Gifting Collections" }, { img: "hero:4", label: "Bridal Jewellery" },
      ],
      bar: { active: false, text: "", link: "" },
    },
    collections: [
      cat("gold", "gold-jewellery", "Gold Jewellery", "Necklaces, haar, bangles, jhumkas & more", "col-gold", ["Necklaces", "Long Haar", "Chokers", "Bangles", "Bracelets", "Earrings", "Jhumkas", "Rings", "Chains", "Pendants", "Mangalsutras", "Nose Pins", "Kadas"]),
      cat("diamond", "diamond-jewellery", "Diamond Jewellery", "Rings, necklaces, earrings & bridal sets", "col-diamond", ["Diamond Rings", "Diamond Necklaces", "Diamond Earrings", "Diamond Bracelets", "Diamond Pendants", "Diamond Bridal Sets"]),
      cat("platinum", "platinum-jewellery", "Platinum Jewellery", "Bands & modern essentials", "col-platinum"),
      cat("precious", "precious-stone-jewellery", "Precious Stone Jewellery", "Emerald, ruby & coloured stones", "col-precious"),
      cat("bridal", "bridal-jewellery", "Bridal Jewellery", "Complete sets for the big day", "col-bridal", ["Complete Bridal Sets", "Traditional Bridal Jewellery", "Hyderabadi Bridal Jewellery", "Reception Jewellery", "Engagement Jewellery", "Wedding Bangles", "Statement Necklaces"]),
      cat("traditional", "traditional-jewellery", "Traditional Jewellery", "Heritage forms, lovingly made", "col-traditional"),
      cat("contemporary", "contemporary-jewellery", "Contemporary Jewellery", "Clean lines, modern spirit", "col-contemporary"),
      cat("everyday", "everyday-jewellery", "Everyday Jewellery", "Light pieces for daily wear", "col-everyday"),
      cat("mens", "mens-jewellery", "Men’s Jewellery", "Chains, rings, bracelets & kadas", "col-mens", ["Gold Chains", "Rings", "Bracelets", "Kadas", "Platinum Jewellery"]),
      cat("gifting", "gifting-collections", "Gifting Collections", "For the moments that matter", "col-gifting"),
      cat("designer", "designer-collections", "Designer Collections", "Antique, kundan, polki & regional designs", "gx-goldset", ["Antique Jewellery", "Kundan Jewellery", "Polki Jewellery", "Turkish Designs", "Kuwaiti Designs", "Kolkata Designs", "Contemporary Designs", "Precious Stone Jewellery"]),
    ],
    signature: [
      { k: "royal-bridal", name: "The Royal Bridal Collection", line: "Statement sets, chokers and long haar for the bride who carries generations of tradition.", img: "sig-royal-bridal", bridal: true },
      { k: "hyderabadi", name: "The Hyderabadi Heritage Collection", line: "Chandbalis, jhumkas and classic forms inspired by the city’s timeless jewellery traditions.", img: "sig-hyderabadi" },
      { k: "diamond", name: "The Diamond Elegance Collection", line: "Brilliance in every facet — rings, pendants and earrings designed to catch the light.", img: "sig-diamond" },
      { k: "everyday", name: "The Everyday Luxury Collection", line: "Refined, wearable pieces that make every ordinary day feel a little precious.", img: "sig-everyday" },
      { k: "contemporary", name: "The Contemporary Collection", line: "Modern silhouettes and clean geometry for a confident, current style.", img: "sig-contemporary" },
      { k: "celebration", name: "The Celebration Collection", line: "Jewellery for festivals, anniversaries and every milestone worth remembering.", img: "sig-celebration" },
    ],
    products: [
      ["SAMPLE-01", "Pear-cut solitaire ring", "diamond", "Diamond Rings", ["na-01", "gal-1"], true],
      ["SAMPLE-02", "Fine gold chain necklace", "everyday", "", ["na-02", "gx-chain"], true],
      ["SAMPLE-03", "Diamond & emerald necklace set", "bridal", "Complete Bridal Sets", ["na-03", "col-diamond"], true],
      ["SAMPLE-04", "Gem-set gold bangles", "gold", "Bangles", ["na-04", "col-gold"], true],
      ["SAMPLE-05", "Ruby & diamond cocktail ring", "precious", "", ["na-05"], true],
      ["SAMPLE-06", "Sculpted gold hoops", "contemporary", "", ["na-06"], true],
      ["SAMPLE-07", "Emerald halo ring", "precious", "", ["col-precious"], false],
      ["SAMPLE-08", "Gold jhumka earrings", "gold", "Jhumkas", ["gx-jhumka", "col-traditional"], false],
      ["SAMPLE-09", "Traditional bridal necklace set", "bridal", "Traditional Bridal Jewellery", ["col-bridal", "gx-bridalbox"], false],
      ["SAMPLE-10", "Men’s bracelet stack", "mens", "Bracelets", ["col-mens"], false],
      ["SAMPLE-11", "Platinum wedding bands", "platinum", "", ["col-platinum"], false],
      ["SAMPLE-12", "Solitaire ring in a gift box", "gifting", "", ["gx-ringbox", "col-gifting"], false],
      ["SAMPLE-13", "Woven gold bangles", "traditional", "", ["gx-woven"], false],
      ["SAMPLE-14", "Gold set with necklace & earrings", "designer", "Contemporary Designs", ["gx-goldset"], false],
    ].map(([id, name, category, subcategory, images, na], i) => ({
      id, name, category, subcategory, images, newArrival: na, published: true, sample: true,
      metal: "", purity: "", grossWeight: "", netWeight: "", stones: "", diamond: "", description: "", video: "",
      price: "", availability: "", customisable: "", createdAt: `2026-12-0${(i % 8) + 1}T10:00:00.000Z`,
    })),
    gallery: [
      ["bridal", ["col-bridal", "gx-bangles-red", "gx-bridalbox", "na-03", "sig-royal-bridal", "sig-celebration"]],
      ["gold", ["col-gold", "na-04", "gx-woven", "gx-chain", "na-02", "gal-2", "reveal", "sig-everyday"]],
      ["diamond", ["col-diamond", "gal-3", "na-01", "gal-1", "sig-diamond", "gx-ringbox", "col-platinum", "gal-4"]],
      ["traditional", ["col-traditional", "gx-jhumka", "sig-hyderabadi", "na-06"]],
      ["designer", ["gx-goldset", "gx-charms", "gx-tassel", "col-contemporary", "sig-contemporary", "col-precious", "na-05"]],
      ["exclusive", ["col-gifting", "col-everyday", "col-mens", "gal-5"]],
    ].flatMap(([section, slugs]) => slugs.map((img) => ({ id: "G-" + img, img, section, title: "", design: "" }))),
    offers: [],
    goldRates: { k24: "", k22: "", k18: "", updatedAt: "", show: true },
    testimonials: [],
  };
}
export const waLink = (num, text) => `https://wa.me/${String(num || "917674843137").replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
