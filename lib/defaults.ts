import type { Catalog, Product, StoreSettings } from '@/types/store'

/** Starting bakery structure until the admin saves their own in Admin › Catalogue. */
export const DEFAULT_CATALOG: Catalog = {
  categories: [
    { id: 'bestseller', name: 'Indulgence Bestsellers', sizeLabel: 'Size / Pack' },
    { id: 'clinical', name: 'Clinical & Therapeutic Diets', sizeLabel: 'Portion / Pack' },
  ],
  collections: [
    { id: 'daily-bakes', name: 'Daily Fresh Bakes', description: 'Baked fresh every morning in Ibadan.', live: true },
    { id: 'clinical-rx', name: 'Dietitian Rx Line', description: 'Low-GI, allergen-conscious, and nutrient-dense formulations.', live: true },
  ],
}

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'foil-cake',
    name: 'Gourmet Foil Cake',
    collection: 'Daily Fresh Bakes',
    categoryId: 'bestseller',
    collectionId: 'daily-bakes',
    price: 3500,
    priceNote: 'From ₦3,500',
    stock: 20,
    tag: 'Campus & Office Favorite',
    description:
      'Freshly baked single or sharing sponge in a sealed foil pan. Incredibly moist, stays fresh, and travel-safe across Ibadan.',
    imageUrl: '',
    gradient: 'from-[#BD4935] to-[#9A684D]',
    active: true,
    featured: true,
    variants: [
      { id: 'fc-choc', color: 'Rich Chocolate Fudge', size: 'Single Pan', stock: 6, price: 3500 },
      { id: 'fc-rv', color: 'Classic Red Velvet', size: 'Single Pan', stock: 6, price: 3500 },
      { id: 'fc-van', color: 'Vanilla Bean Swirl', size: 'Single Pan', stock: 4, price: 3500 },
      { id: 'fc-cc', color: 'Cookies & Cream', size: 'Single Pan', stock: 4, price: 4000 },
    ],
    createdAt: '2026-10-07T19:00:00.000Z',
    updatedAt: '2026-10-07T19:00:00.000Z',
  },
  {
    id: 'red-velvet',
    name: 'Signature Moist Red Velvet',
    collection: 'Daily Fresh Bakes',
    categoryId: 'bestseller',
    collectionId: 'daily-bakes',
    price: 8000,
    priceNote: 'From ₦8,000 (Bento) / ₦22,000 (8-inch)',
    stock: 10,
    tag: '#1 Crowd Favorite',
    description:
      'Our legendary deep red crumb balanced with real buttermilk and topped with silky, tangy cream cheese frosting.',
    imageUrl: '',
    gradient: 'from-[#9A684D] to-[#BD4935]',
    active: true,
    featured: true,
    variants: [
      { id: 'rv-bento', color: 'Classic Cream Cheese', size: 'Bento', stock: 5, price: 8000 },
      { id: 'rv-6in', color: 'Classic Cream Cheese', size: '6-inch', stock: 3, price: 15000 },
      { id: 'rv-8in', color: 'Classic Cream Cheese', size: '8-inch', stock: 2, price: 22000 },
    ],
    createdAt: '2026-10-07T19:00:00.000Z',
    updatedAt: '2026-10-07T19:00:00.000Z',
  },
  {
    id: 'chocolate-fudge',
    name: 'Decadent Fudgy Chocolate',
    collection: 'Daily Fresh Bakes',
    categoryId: 'bestseller',
    collectionId: 'daily-bakes',
    price: 8000,
    priceNote: 'From ₦8,000 (Bento) / ₦22,000 (8-inch)',
    stock: 9,
    tag: 'Pure Indulgence',
    description:
      'Rich dark cocoa sponge infused with coffee notes for maximum chocolate depth. Soft, velvety, and deeply satisfying.',
    imageUrl: '',
    gradient: 'from-[#4F4140] to-[#9A684D]',
    active: true,
    featured: false,
    variants: [
      { id: 'cf-bento', color: 'Dark Chocolate Ganache', size: 'Bento', stock: 4, price: 8000 },
      { id: 'cf-8in', color: 'Dark Chocolate Ganache', size: '8-inch', stock: 3, price: 22000 },
      { id: 'cf-nutella', color: 'Nutella Swirl', size: '8-inch', stock: 2, price: 24000 },
    ],
    createdAt: '2026-10-07T19:00:00.000Z',
    updatedAt: '2026-10-07T19:00:00.000Z',
  },
  {
    id: 'parfait',
    name: 'Layered Greek Yogurt Parfait',
    collection: 'Daily Fresh Bakes',
    categoryId: 'bestseller',
    collectionId: 'daily-bakes',
    price: 2500,
    priceNote: 'From ₦2,500 (Cup) / ₦4,500 (Jumbo)',
    stock: 18,
    tag: '100% Zero Food-Waste',
    description:
      'Creamy artisan Greek yogurt layered with house-toasted granola, fruit coulis, and moist Bextery cake crumbs.',
    imageUrl: '',
    gradient: 'from-[#BD4935] to-[#D0B7B2]',
    active: true,
    featured: true,
    variants: [
      { id: 'pf-straw-cup', color: 'Strawberry Coulis & Red Velvet', size: 'Cup', stock: 6, price: 2500 },
      { id: 'pf-straw-jumbo', color: 'Strawberry Coulis & Red Velvet', size: 'Jumbo', stock: 4, price: 4500 },
      { id: 'pf-mango-cup', color: 'Mango-Passionfruit & Vanilla', size: 'Cup', stock: 4, price: 2500 },
      { id: 'pf-blue-jumbo', color: 'Blueberry Crunch', size: 'Jumbo', stock: 4, price: 4500 },
    ],
    createdAt: '2026-10-07T19:00:00.000Z',
    updatedAt: '2026-10-07T19:00:00.000Z',
  },
  {
    id: 'celebration-bespoke',
    name: 'Custom Celebration Cake',
    collection: 'Daily Fresh Bakes',
    categoryId: 'bestseller',
    collectionId: 'daily-bakes',
    price: 25000,
    priceNote: 'Custom quote based on tiers',
    stock: 6,
    tag: 'Milestones & Events',
    description:
      'Multi-layer birthday, anniversary, and graduation cakes designed with precision, bespoke toppers, and clean finishes.',
    imageUrl: '',
    gradient: 'from-[#D0B7B2] to-[#4F4140]',
    active: true,
    featured: false,
    variants: [
      { id: 'cb-duo', color: 'Red Velvet + Chocolate Duo', size: '8-inch Double Layer', stock: 3, price: 25000 },
      { id: 'cb-van', color: 'Vanilla Caramel', size: '8-inch Double Layer', stock: 3, price: 25000 },
    ],
    createdAt: '2026-10-07T19:00:00.000Z',
    updatedAt: '2026-10-07T19:00:00.000Z',
  },
  {
    id: 'donuts-pastries',
    name: 'Glazed Donuts & Pastry Box',
    collection: 'Daily Fresh Bakes',
    categoryId: 'bestseller',
    collectionId: 'daily-bakes',
    price: 6000,
    priceNote: 'Box of 4 / Box of 6',
    stock: 12,
    tag: 'Snack & Share',
    description:
      'Soft, airy brioche-style donuts and curated snack boxes. Handcrafted in limited daily batches for optimal fluffiness.',
    imageUrl: '',
    gradient: 'from-[#9A684D] to-[#4F4140]',
    active: true,
    featured: false,
    variants: [
      { id: 'dp-4', color: 'Assorted Glaze & Dip', size: 'Box of 4', stock: 6, price: 6000 },
      { id: 'dp-6', color: 'Assorted Glaze & Dip', size: 'Box of 6', stock: 6, price: 8500 },
    ],
    createdAt: '2026-10-07T19:00:00.000Z',
    updatedAt: '2026-10-07T19:00:00.000Z',
  },
  {
    id: 'diabetic-sponge',
    name: 'Diabetic-Friendly Low-GI Sponge',
    collection: 'Dietitian Rx Line',
    categoryId: 'clinical',
    collectionId: 'clinical-rx',
    price: 12000,
    priceNote: 'Formulated to order',
    stock: 8,
    tag: 'Clinical Formulation (Rx)',
    description:
      'Formulated specifically for diabetics and elders. Zero refined sugar, sweetened with pure erythritol/monk fruit, low glycemic load.',
    imageUrl: '',
    gradient: 'from-emerald-800 to-teal-950',
    active: true,
    featured: true,
    variants: [
      { id: 'ds-almond', color: 'Almond Vanilla Bean', size: 'Standard Loaf', stock: 4, price: 12000 },
      { id: 'ds-cocoa', color: 'Pure Cocoa Fudge (Sugar-Free)', size: 'Standard Loaf', stock: 4, price: 12000 },
    ],
    createdAt: '2026-10-07T19:00:00.000Z',
    updatedAt: '2026-10-07T19:00:00.000Z',
  },
  {
    id: 'oat-tigernut-bread',
    name: 'High-Fiber Oat & Tigernut Loaf',
    collection: 'Dietitian Rx Line',
    categoryId: 'clinical',
    collectionId: 'clinical-rx',
    price: 4500,
    priceNote: 'Weekly batch bake',
    stock: 10,
    tag: 'Indigenous Agro-Grain',
    description:
      'Nutrient-packed artisanal loaf combining local tigernut (aya) natural prebiotic sweetness with rolled oat fiber. Heart-healthy and filling.',
    imageUrl: '',
    gradient: 'from-amber-800 to-stone-900',
    active: true,
    featured: false,
    variants: [
      { id: 'ot-classic', color: 'Classic Oat & Tigernut', size: 'Full Loaf', stock: 6, price: 4500 },
      { id: 'ot-honey', color: 'Golden Honey & Seed Blend', size: 'Full Loaf', stock: 4, price: 5000 },
    ],
    createdAt: '2026-10-07T19:00:00.000Z',
    updatedAt: '2026-10-07T19:00:00.000Z',
  },
  {
    id: 'gluten-allergen-safe',
    name: 'Gluten-Safe / Celiac Pastry Box',
    collection: 'Dietitian Rx Line',
    categoryId: 'clinical',
    collectionId: 'clinical-rx',
    price: 15000,
    priceNote: 'Custom dietary consult',
    stock: 6,
    tag: 'Allergen Conscious',
    description:
      'Baked in a dedicated allergen-conscious cycle for customers with gluten sensitivities, PCOS, or celiac requirements.',
    imageUrl: '',
    gradient: 'from-teal-900 to-stone-900',
    active: true,
    featured: false,
    variants: [
      { id: 'ga-muffins', color: 'Almond Flour Muffins', size: 'Box of 6', stock: 3, price: 15000 },
      { id: 'ga-brownies', color: 'Coconut Flour Brownies', size: 'Box of 6', stock: 3, price: 15000 },
    ],
    createdAt: '2026-10-07T19:00:00.000Z',
    updatedAt: '2026-10-07T19:00:00.000Z',
  },
]

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  brandName: 'Bextery Bites',
  tagline: 'Sumptuous feel in every nutritious bite',
  // Bank details start blank so checkout stays paused until the owner saves their verified account.
  bankName: '',
  accountName: '',
  accountNumber: '',
  whatsappNumber: '2347067436817',
  instagramHandle: '@_bexterybites',
  tiktokHandle: '@bextery.bites',
  deliveryZones: [
    { id: 'bodija-ui', label: 'Bodija / UI / Agbowo', fee: 1500, eta: 'Same day (2-4 hrs)' },
    { id: 'oluyole-ringroad', label: 'Oluyole Estate / Ring Road', fee: 2000, eta: 'Same day (3-5 hrs)' },
    { id: 'akobo-generalgas', label: 'Akobo / General Gas', fee: 2000, eta: 'Same day (3-5 hrs)' },
    { id: 'jericho-dugbe', label: 'Jericho / Onireke / Dugbe', fee: 1800, eta: 'Same day (2-4 hrs)' },
    { id: 'pickup', label: 'Bakery Pickup (Ibadan)', fee: 0, eta: 'Ready at scheduled slot' },
  ],
}

export const BESPOKE_CAKE_TYPES = [
  { id: 'bento', name: 'Custom Bento Cake', price: 8500 },
  { id: 'single-tier', name: '8-inch Celebration Cake', price: 25000 },
  { id: 'two-tier', name: '2-Tier Milestone Cake', price: 55000 },
  { id: 'clinical-rx', name: 'Clinical / Diabetic Formulation', price: 14000 },
  { id: 'event-box', name: 'Event Pastry & Parfait Tray', price: 30000 },
]

export const BESPOKE_FLAVORS = [
  { id: 'red-velvet', name: 'Signature Red Velvet', extra: 0, swatch: 'linear-gradient(135deg,#BD4935,#7A1B14)' },
  { id: 'chocolate-fudge', name: 'Decadent Chocolate Fudge', extra: 0, swatch: 'linear-gradient(135deg,#4F4140,#2C2221)' },
  { id: 'vanilla-caramel', name: 'Vanilla Bean & Salted Caramel', extra: 0, swatch: 'linear-gradient(135deg,#E7C8A0,#9A684D)' },
  { id: 'low-gi', name: 'Sugar-Free Low-GI Almond', extra: 3500, swatch: 'linear-gradient(135deg,#065F46,#0F766E)' },
]

/** Nigerian NUBAN account numbers are exactly 10 digits. */
export const NUBAN_PATTERN = /^\d{10}$/

/** True only when the owner has saved a complete, well-formed bank account. */
export function hasPaymentDetails(s: StoreSettings | null | undefined): s is StoreSettings {
  return Boolean(
    s &&
      s.bankName.trim().length >= 2 &&
      s.accountName.trim().length >= 2 &&
      NUBAN_PATTERN.test(s.accountNumber.trim())
  )
}

/** "2347067436817" → "+234 706 743 6817". Falls back to "+<digits>" for other shapes. */
export function formatNigerianPhone(international: string): string {
  const digits = international.replace(/\D/g, '')
  const m = /^234(\d{3})(\d{3})(\d{4})$/.exec(digits)
  return m ? `+234 ${m[1]} ${m[2]} ${m[3]}` : `+${digits}`
}

/** "@_bexterybites" → "https://www.instagram.com/_bexterybites/" */
export function instagramUrl(handle: string): string {
  return `https://www.instagram.com/${encodeURIComponent(handle.trim().replace(/^@/, ''))}/`
}

export function formatNaira(amount: number): string {
  return `₦${Number(amount || 0).toLocaleString('en-NG')}`
}
