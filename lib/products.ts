export type Size = 30 | 50 | 100;
export interface Product {
  slug: string;
  code: string;
  fragranceType: string;
  features: string[];
  name: string;
  family: string;
  img: string;
  color: string;
  notes: string;
  top: string;
  heart: string;
  base: string;
  desc: string;
  prices: Record<Size, number>;
  compareAt?: number;
  badge: string;
  pairs: string[];
  gender: string;
  concentration: string;
  season: string[];
  occasion: string[];
  longevity: string;
  longevityHours: number;
  sillage: string;
  projection: number;
  strength: number;
  rating: number;
  reviews: number;
}

/* Demo catalogue: researched note/performance profiles under VÉLORA's own
   names. Prices are concept/demo pricing, labelled as such in the UI. */
export const PRODUCTS: Product[] = [
  { slug: "amber-hours", code: "VLR-01", fragranceType: "Warm Amber", features: ["Long-lasting", "Premium glass bottle", "Fine mist spray", "Gift-ready box"], name: "Amber Hours", family: "Amber", img: "/images-v3/amber-hours.webp", color: "#d98a3d", notes: "Mandarin · Cinnamon · Amber", top: "Mandarin, Pink Pepper", heart: "Cinnamon, Jasmine, Labdanum", base: "Amber, Vanilla, Sandalwood", desc: "The signature of the house. Golden amber warmed with cinnamon, settling into oud and vanilla — composed for evenings that linger long after the light fades.", prices: { 30: 5450, 50: 8450, 100: 12450 }, badge: "Signature", pairs: ["velvet-spice", "oud-reserve"], gender: "Unisex", concentration: "Eau de Parfum", season: ["Autumn", "Winter"], occasion: ["Evening", "Special occasions"], longevity: "Approx. 8 hours (reference profile)", longevityHours: 8, sillage: "Strong", projection: 88, strength: 4, rating: 4.9, reviews: 412 },
  { slug: "oud-reserve", code: "VLR-02", fragranceType: "Woody Oud", features: ["Long-lasting", "Premium glass bottle", "Fine mist spray", "Gift-ready box"], name: "Oud Reserve", family: "Oud", img: "/images-v3/oud-reserve.webp", color: "#4a2c1c", notes: "Saffron · Rose · Oud", top: "Saffron, Cardamom", heart: "Turkish Rose, Patchouli", base: "Cambodian Oud, Amber, Musk", desc: "Dark, deliberate oud softened by cedar and a whisper of leather. Quiet confidence in every spray — the bottle reached for when the room matters.", prices: { 30: 7450, 50: 11950, 100: 15950 }, badge: "Bestseller", pairs: ["ember-wood", "amber-hours"], gender: "Unisex", concentration: "Extrait de Parfum", season: ["Autumn", "Winter"], occasion: ["Evening", "Special occasions"], longevity: "12+ hours (reference attar profile)", longevityHours: 12, sillage: "Very strong", projection: 96, strength: 5, rating: 4.9, reviews: 388 },
  { slug: "citrus-dawn", code: "VLR-03", fragranceType: "Fresh Citrus", features: ["Long-lasting", "Premium glass bottle", "Fine mist spray", "Gift-ready box"], name: "Citrus Dawn", family: "Fresh", img: "/images-v3/citrus-dawn.webp", color: "#b9c25e", notes: "Bergamot · Green Leaves · Musk", top: "Bergamot, Lemon, Green Leaves", heart: "Neroli, Freesia", base: "White Musk, Cedarwood", desc: "First light in a bottle. Bright bergamot and green leaves over a clean musk base — the fresh signature for mornings and long days.", prices: { 30: 4450, 50: 6450, 100: 9450 }, compareAt: 7450, badge: "", pairs: ["neroli-bloom", "silk-musk"], gender: "Unisex", concentration: "Eau de Parfum", season: ["Spring", "Summer"], occasion: ["Daytime", "Office"], longevity: "Approx. 6–8 hours (reference profile)", longevityHours: 7, sillage: "Moderate to strong", projection: 72, strength: 3, rating: 4.7, reviews: 264 },
  { slug: "jasmine-veil", code: "VLR-04", fragranceType: "White Floral", features: ["Long-lasting", "Premium glass bottle", "Fine mist spray", "Gift-ready box"], name: "Jasmine Veil", family: "Floral", img: "/images-v3/jasmine-veil.webp", color: "#e5a9b4", notes: "Jasmine · Rose · Sandalwood", top: "Pear, Green Leaves", heart: "Jasmine Sambac, Rose", base: "Sandalwood, Musk, Amber", desc: "Jasmine gathered at dusk, veiled in rose and warm sandalwood. Romantic without sweetness — a floral that stays close and stays remembered.", prices: { 30: 4950, 50: 7450, 100: 10950 }, badge: "Bestseller", pairs: ["neroli-bloom", "silk-musk"], gender: "Women", concentration: "Extrait de Parfum", season: ["Spring", "Summer"], occasion: ["Daytime", "Evening", "Weddings"], longevity: "Approx. 10 hours (reference profile)", longevityHours: 10, sillage: "Moderate to strong", projection: 82, strength: 4, rating: 4.8, reviews: 301 },
  { slug: "velvet-spice", code: "VLR-05", fragranceType: "Warm Spicy", features: ["Long-lasting", "Premium glass bottle", "Fine mist spray", "Gift-ready box"], name: "Velvet Spice", family: "Amber", img: "/images-v3/velvet-spice.webp", color: "#b9663a", notes: "Cardamom · Cinnamon · Tonka", top: "Cardamom, Pink Pepper", heart: "Cinnamon, Clove, Iris", base: "Tonka Bean, Leather, Amber", desc: "Warm spice wrapped in silk. Cardamom and cinnamon melt into tonka for a scent that feels like lamplight on skin.", prices: { 30: 5950, 50: 8950, 100: 12950 }, badge: "", pairs: ["amber-hours", "oud-reserve"], gender: "Men", concentration: "Eau de Parfum", season: ["Autumn", "Winter"], occasion: ["Evening", "Special occasions"], longevity: "Approx. 8–10 hours (reference profile)", longevityHours: 9, sillage: "Strong", projection: 90, strength: 5, rating: 4.8, reviews: 219 },
  { slug: "silk-musk", code: "VLR-06", fragranceType: "Soft Musk", features: ["Long-lasting", "Premium glass bottle", "Fine mist spray", "Gift-ready box"], name: "Silk Musk", family: "Musk", img: "/images-v3/silk-musk.webp", color: "#c9b18c", notes: "Aldehydes · Iris · White Musk", top: "Aldehydes, Bergamot", heart: "Iris, Cotton Flower", base: "White Musk, Sandalwood", desc: "Clean linen, soft skin, quiet luxury. A musky veil that never announces itself — it simply makes people lean closer.", prices: { 30: 4650, 50: 6950, 100: 9950 }, badge: "New", pairs: ["jasmine-veil", "citrus-dawn"], gender: "Women", concentration: "Extrait de Parfum", season: ["All year"], occasion: ["Daytime", "Evening"], longevity: "Up to 12 hours (reference attar profile)", longevityHours: 11, sillage: "Deep musky", projection: 68, strength: 3, rating: 4.7, reviews: 176 },
  { slug: "ember-wood", code: "VLR-07", fragranceType: "Smoky Woody", features: ["Long-lasting", "Premium glass bottle", "Fine mist spray", "Gift-ready box"], name: "Ember Wood", family: "Oud", img: "/images-v3/ember-wood.webp", color: "#6b3a22", notes: "Smoked Cedar · Vetiver · Amber", top: "Grapefruit, Cardamom", heart: "Smoked Cedar, Lavender", base: "Vetiver, Amber, Leather", desc: "Woodsmoke at golden hour. Smoked cedar and vetiver over deep amber — earthy, magnetic, and made for after dark.", prices: { 30: 6450, 50: 9950, 100: 13950 }, compareAt: 11450, badge: "", pairs: ["oud-reserve", "velvet-spice"], gender: "Men", concentration: "Eau de Parfum", season: ["Spring", "Autumn"], occasion: ["Daytime", "Evening"], longevity: "Approx. 6–7 hours (reference profile)", longevityHours: 6.5, sillage: "Strong, above average", projection: 80, strength: 4, rating: 4.6, reviews: 143 },
  { slug: "neroli-bloom", code: "VLR-08", fragranceType: "Citrus Floral", features: ["Long-lasting", "Premium glass bottle", "Fine mist spray", "Gift-ready box"], name: "Neroli Bloom", family: "Floral", img: "/images-v3/neroli-bloom.webp", color: "#eec27f", notes: "Neroli · Orange Blossom · Pear", top: "Pear, Bergamot, Petitgrain", heart: "Neroli, Orange Blossom, Jasmine", base: "White Musk, Amber", desc: "Orange blossom in full bloom, brightened with pear. Luminous and joyful — sunshine with a sophisticated finish.", prices: { 30: 4750, 50: 7250, 100: 10450 }, badge: "New", pairs: ["citrus-dawn", "jasmine-veil"], gender: "Women", concentration: "Extrait de Parfum", season: ["Spring", "Summer"], occasion: ["Daytime", "Office", "Social"], longevity: "Approx. 6–8 hours (reference profile)", longevityHours: 7, sillage: "Moderate to strong", projection: 76, strength: 3, rating: 4.7, reviews: 158 },
];

export const bySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);

export const FAMILIES = [
  { name: "Oud", slug: "oud", img: "/images-v3/oud-reserve.webp", desc: "Dark woods, resin and quiet power — the evening signatures." },
  { name: "Floral", slug: "floral", img: "/images-v3/jasmine-veil.webp", desc: "Jasmine, rose and orange blossom, gathered at their peak." },
  { name: "Fresh", slug: "fresh", img: "/images-v3/citrus-dawn.webp", desc: "Bergamot and green leaves — daylight, bottled." },
  { name: "Amber", slug: "amber", img: "/images-v3/amber-hours.webp", desc: "Golden resin, warm spice and vanilla warmth." },
  { name: "Musk", slug: "musk", img: "/images-v3/silk-musk.webp", desc: "Silk-soft skin scents that whisper, never shout." },
];

export const TIME_STOPS = [0, 1, 3, 5, 10, 30, 60, 180, 360, 480, 600];
export const TIME_LABELS = ["0", "1m", "3m", "5m", "10m", "30m", "1h", "3h", "6h", "8h", "10h"];

export interface Curve { hours: number; top: number[]; heart: number[]; base: number[]; proj: number[]; sillage: number[] }
export const FAMILY_CURVES: Record<string, Curve> = {
  Amber: { hours: 9, top: [100, 92, 84, 76, 68, 48, 38, 24, 12, 4, 0], heart: [34, 47, 57, 65, 73, 88, 92, 90, 78, 44, 20], base: [10, 14, 18, 22, 28, 42, 52, 66, 82, 90, 88], proj: [52, 76, 86, 93, 97, 100, 96, 88, 72, 38, 14], sillage: [44, 68, 78, 86, 91, 95, 92, 84, 66, 32, 12] },
  Oud: { hours: 12, top: [88, 80, 72, 64, 56, 38, 28, 16, 8, 2, 0], heart: [30, 42, 52, 60, 68, 82, 88, 90, 84, 58, 34], base: [22, 28, 34, 40, 47, 62, 72, 84, 94, 96, 94], proj: [38, 56, 68, 79, 87, 96, 100, 98, 90, 62, 30], sillage: [34, 50, 62, 74, 82, 92, 96, 95, 86, 56, 26] },
  Fresh: { hours: 5, top: [100, 98, 94, 88, 80, 58, 44, 26, 12, 3, 0], heart: [26, 38, 48, 56, 62, 70, 68, 56, 38, 16, 6], base: [6, 9, 12, 15, 19, 28, 34, 44, 56, 62, 58], proj: [82, 100, 98, 92, 85, 68, 55, 38, 22, 6, 2], sillage: [74, 92, 90, 84, 76, 58, 46, 30, 16, 5, 2] },
  Floral: { hours: 7, top: [96, 90, 82, 74, 66, 46, 36, 22, 10, 3, 0], heart: [40, 56, 68, 78, 86, 96, 94, 86, 70, 38, 16], base: [8, 12, 16, 20, 25, 38, 48, 62, 78, 84, 80], proj: [58, 78, 88, 94, 97, 92, 86, 74, 54, 24, 8], sillage: [50, 70, 80, 87, 90, 86, 80, 67, 46, 19, 7] },
  Musk: { hours: 8, top: [78, 70, 62, 54, 47, 32, 24, 14, 7, 2, 0], heart: [36, 48, 58, 66, 72, 82, 84, 82, 72, 48, 24], base: [26, 34, 42, 50, 57, 70, 78, 88, 94, 92, 90], proj: [30, 42, 50, 57, 62, 66, 63, 55, 42, 20, 8], sillage: [24, 34, 42, 48, 53, 56, 53, 45, 33, 15, 6] },
};

export const REVIEWS = [
  { text: "Amber Hours is the first perfume strangers have stopped me to ask about. Warm, expensive-smelling, and it lasts through the whole evening.", who: "Ayesha K.", meta: "Lahore · Amber Hours" },
  { text: "I engraved my father's name on Oud Reserve for his birthday. The box, the ribbon, the card — he has kept it on his dresser like a trophy.", who: "Bilal R.", meta: "Karachi · Oud Reserve" },
  { text: "Citrus Dawn is my daily signature now. Fresh in the morning, still softly there by Maghrib. The two samples in the box were a lovely surprise.", who: "Fatima S.", meta: "Islamabad · Citrus Dawn" },
  { text: "The gift box of three minis solved my Eid gifting. Beautifully packed, handwritten card, and every scent felt like a discovery.", who: "Hassan M.", meta: "Faisalabad · Gift Box" },
  { text: "Jasmine Veil smells like a garden after rain — romantic but never heavy. My husband noticed it before I said a word.", who: "Mahnoor A.", meta: "Rawalpindi · Jasmine Veil" },
  { text: "Silk Musk is exactly what the name promises. Clean, soft, close. It is the scent of a fresh white kurta and quiet confidence.", who: "Usman T.", meta: "Multan · Silk Musk" },
];

export const fmt = (n: number) => "Rs " + n.toLocaleString("en-US");
export const ENGRAVING_PRICE = 750;
export const MINI_PRICE = 1450;
export const BOX_PRICE = 950;
export const FREE_DELIVERY_OVER = 10000;
export const DELIVERY_FEE = 350;
