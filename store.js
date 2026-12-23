// EDIT THIS FILE to make the store yours.
const STORE = {
  name: "Fearnone", // also becomes the big headline
  tagline: "Heavy cotton and roomy cuts, made for dry wind and long nights.",
  whatsapp: "2349064095927", // your number with country code, digits only, e.g. "2348000000000"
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
  deliveryTime: "Orders arrive after a week.", // shown at checkout and on the Help page

  // Clothes on the washing line at the top of the home page, left to right.
  // hold: how far down the picture the line crosses (0 is the top). pegs: where the pegs sit (0 left, 1 right).
  line: [
    { id: 108, hold: 0.1, pegs: [0.33, 0.67] },
    { id: 103, hold: 0.1, pegs: [0.33, 0.67] },
    { id: 111, hold: 0.09, pegs: [0.4, 0.6] },
    { id: 110, hold: 0.1, pegs: [0.33, 0.67] },
  ],
};

// SIZES TO CONFIRM: the old store didn't list any, so these are a stand-in.
// Change them here for everything, or give one product its own list, e.g. sizes: ["30", "32", "34"]
const SIZES = ["S", "M", "L", "XL"];

// To add a product, put its photo in the products folder and copy one of these lines with a new id.
// imageBack is optional. cutout: true is only for pictures with a see-through background.
const PRODUCTS = [
  { id: 108, image: "products/108-front.webp", cutout: true, name: "Fearless tees", type: "Tops", price: 20999, sizes: SIZES, text: "White tee with a honey badger print and black collar." },
  { id: 103, image: "products/103-front.webp", cutout: true, name: "Fearless long sleeve", type: "Tops", price: 25999, sizes: SIZES, text: "Black long sleeve with leopard print sleeves." },
  { id: 111, image: "products/111-front.webp", cutout: true, name: "FN-JOGGERS", type: "Bottoms", price: 28999, sizes: SIZES, text: "Grey wide-leg joggers in heavy cotton, with script down the leg." },
  { id: 104, image: "products/104-front.webp", imageBack: "products/104-back.webp", cutout: true, name: "Classic leopard short sets", type: "Sets & bodycons", price: 25999, sizes: SIZES, text: "Leopard print top and matching shorts with a relaxed fit." },
  { id: 107, image: "products/107-front.webp", imageBack: "products/107-back.webp", cutout: true, name: "Fear none tees", type: "Tops", price: 22999, sizes: SIZES, text: "Black tee with star artwork on the front and back." },
  { id: 109, image: "products/109-front.webp", cutout: true, name: "Camo mixed jeans", type: "Bottoms", price: 30999, sizes: SIZES, text: "Patchwork camo and black denim with frayed hems." },
  { id: 105, image: "products/105-front.webp", imageBack: "products/105-back.webp", cutout: true, name: "Classic bodycon", type: "Sets & bodycons", price: 25999, sizes: SIZES, text: "Black zip-neck bodycon with pink lettering, front and back." },
  { id: 110, image: "products/110-front.webp", cutout: true, name: "Fearless tee", type: "Tops", price: 18999, sizes: SIZES, text: "White cotton tee with a winged statue print. Limited pieces." },
  { id: 101, image: "products/101-front.webp", cutout: true, name: "Shadow Bloom Top", type: "Tops", price: 15999, sizes: SIZES, text: "Dark leopard print long sleeve with a cut-out chest." },
  { id: 102, image: "products/102-front.webp", cutout: true, name: "Fear none Basic tee", type: "Tops", price: 23999, sizes: SIZES, text: "Fitted black polo with red trim and script lettering." },
  { id: 106, image: "products/106-front.webp", cutout: true, name: "Signature tee, white", type: "Tops", price: 15999, sizes: SIZES, text: "White tee with a bold black cross print." },
  { id: 116, image: "products/116-front.webp", cutout: true, name: "Signature tee, black", type: "Tops", price: 15999, sizes: SIZES, text: "Black tee with a bold white cross print." },
  { id: 112, image: "products/112-front.webp", cutout: true, name: "Fearless polo, black", type: "Tops", price: 25999, sizes: SIZES, text: "Black cotton polo with white trim and embroidered badges." },
  { id: 113, image: "products/113-front.webp", cutout: true, name: "Fearless polo, white", type: "Tops", price: 25999, sizes: SIZES, text: "White cotton polo with black trim and embroidered badges." },
  { id: 114, image: "products/114-front.webp", cutout: true, name: "FN FLARE JEAN", type: "Bottoms", price: 27999, sizes: SIZES, text: "Black flared jeans with studs down each leg." },
  { id: 115, image: "products/115-front.webp", cutout: true, name: "Leather", type: "Bottoms", price: 25999, sizes: SIZES, text: "Wide-leg black trousers in thick leather." },
];

// Full outfits: each lists the product ids that go together.
const LOOKS = [
  { name: "Last bus home", items: [108, 111] },
  { name: "Saturday, no plans", items: [107, 109] },
  { name: "Up before the sun", items: [103, 115] },
];
