// EDIT THIS FILE to make the store yours.
const STORE = {
  name: "Fearnone", // also becomes the big headline
  tagline: "Heavy cotton and roomy cuts, made for dry wind and long nights.",
  whatsapp: "", // your number with country code, digits only, e.g. "2348000000000"
  email: "", // shown on the Help page
  instagram: "", // your username without the @
  currency: "₦",

  // PAYMENTS. The checkout only offers what you fill in here.
  // Paystack: copy the PUBLIC key from your dashboard (Settings > API Keys). It starts with pk_
  // Never put the secret key (sk_) here: anyone can read this file.
  paystackPublicKey: "",
  // Direct bank transfer
  bank: { name: "", accountName: "", accountNumber: "" },
  // Delivery choices, e.g. [{ name: "Lagos", fee: 3000 }, { name: "Outside Lagos", fee: 5000 }]
  // Leave empty to agree the delivery fee with each customer.
  delivery: [],

  // Clothes on the washing line at the top of the home page, left to right.
  // hold: how far down the picture the line crosses (0 is the top). pegs: where the pegs sit (0 left, 1 right).
  line: [
    { id: 5, hold: 0.17, pegs: [0.3, 0.7] },
    { id: 7, hold: 0.07, pegs: [0.44, 0.56] },
    { id: 3, hold: 0.1, pegs: [0.35, 0.65] },
    { id: 2, hold: 0.17, pegs: [0.3, 0.7] },
  ],
};

// Sample products. To use your own photos, put them in this folder and change
//   image: "front.jpg", imageBack: "back.jpg"   (imageBack is optional)
// cutout: true is only for pictures with a see-through background. Remove it for normal photos.
const PRODUCTS = [
  { id: 1, image: "art/1-front.webp", imageBack: "art/1-back.webp", cutout: true, name: "Night Market Hoodie", type: "Tops", price: 42000, sizes: ["M", "L", "XL"], text: "Brushed fleece with a double-layer hood and a gust print across the back." },
  { id: 2, image: "art/2-front.webp", imageBack: "art/2-back.webp", cutout: true, name: "Dust Line Tee", type: "Tops", price: 18000, sizes: ["S", "M", "L", "XL"], text: "Heavy cotton, boxy cut, dropped shoulder." },
  { id: 3, image: "art/3-front.webp", imageBack: "art/3-back.webp", cutout: true, name: "Loading Bay Cargos", type: "Bottoms", price: 36000, sizes: ["30", "32", "34", "36"], text: "Wide leg, deep side pockets, tough twill." },
  { id: 4, image: "art/4-front.webp", cutout: true, name: "Flyover Cap", type: "Headwear", price: 12000, sizes: ["One size"], text: "Six panels, curved peak, adjustable strap." },
  { id: 5, image: "art/5-front.webp", imageBack: "art/5-back.webp", cutout: true, name: "Third Shift Tee", type: "Tops", price: 18000, sizes: ["S", "M", "L", "XL"], text: "The same boxy cut in bone white with a cobalt print." },
  { id: 6, image: "art/6-front.webp", imageBack: "art/6-back.webp", cutout: true, name: "Slow Traffic Pants", type: "Bottoms", price: 32000, sizes: ["S", "M", "L"], text: "Washed slate cotton with a loose, straight fall." },
  { id: 7, image: "art/7-front.webp", imageBack: "art/7-back.webp", cutout: true, name: "Early Bus Hoodie", type: "Tops", price: 42000, sizes: ["S", "M", "L", "XL"], text: "Midweight fleece in washed morning blue." },
  { id: 8, image: "art/8-front.webp", cutout: true, name: "Rooftop Cap", type: "Headwear", price: 12000, sizes: ["One size"], text: "Low profile cap in cobalt cotton." },
];

// Full outfits: each lists product ids as [headwear, top, bottom].
const LOOKS = [
  { name: "Last bus home", items: [8, 1, 6] },
  { name: "Saturday, no plans", items: [4, 5, 3] },
  { name: "Up before the sun", items: [8, 7, 6] },
];
