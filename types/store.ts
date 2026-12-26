export type OrderStatus =
  | 'pending_verification'
  | 'payment_confirmed'
  | 'processing'
  | 'dispatched'
  | 'delivered'
  | 'cancelled'

export type OrderChannel = 'online' | 'offline'

export type PaymentMethod = 'bank_transfer' | 'cash' | 'pos' | 'other'

export type BespokeStatus = 'new' | 'quoted' | 'in_progress' | 'completed' | 'declined'

/** Part of the day an order is needed. */
export type NeededTime = 'morning' | 'afternoon' | 'evening'

/** How much notice the bakery needs, set by the owner. */
export interface BakingRules {
  /** Days of notice for menu items. 0 = same day, before the cut-off. */
  leadDays: number
  /** Orders placed from this hour (0 to 24, Nigeria time) count as placed the next day. */
  cutoffHour: number
  /** Days of notice for custom cakes. */
  customLeadDays: number
  /** Weekdays with no pickup or delivery: 0 = Sunday. */
  closedDays: number[]
}

/** A price reduction: a percentage off, or a fixed Naira amount off. */
export interface Discount {
  type: 'percent' | 'amount'
  value: number
}

/**
 * A checkout code. Stored at coupons/{CODE}: anyone can look up a code they know, only admins can list them.
 */
export interface Coupon {
  /** Upper-case code, also the document id, e.g. "BEXTERY10". */
  code: string
  type: Discount['type']
  value: number
  active: boolean
  /** Items subtotal needed before the code applies. 0 = no minimum. */
  minSubtotal: number
  /** Last moment the code works (ms since epoch). Missing = no end date. */
  endsAt?: number
  createdAt: string
  updatedAt: string
}

/**
 * One buyable option of a product, e.g. "Red Velvet / Bento" or "Chocolate Fudge / 8-inch".
 * `color` represents the Flavor / Formulation, and `size` represents the Size / Pack.
 * A product with variants is sold only through them: each variant holds its own stock,
 * and Product.stock is kept as their sum.
 */
export interface ProductVariant {
  /** Stable id, kept across edits so carts and orders still point at the same option. */
  id: string
  /** Flavor or formulation shown to customers; '' when not applicable. */
  color: string
  /** Size or pack shown to customers; '' when not applicable. */
  size: string
  stock: number
  /** Overrides Product.price for this option when set. */
  price?: number
  /** Photo of this option; falls back to Product.imageUrl. */
  imageUrl?: string
}

export interface Product {
  id: string
  name: string
  collection: string
  price: number
  /** Units ready / daily batch capacity. For products with variants this is the sum of the variants' stock. */
  stock: number
  tag: string
  description: string
  /** Cover photo: shown first everywhere (cards, cart, receipts). Can be empty to use brand gradient fallback. */
  imageUrl: string
  /** More photos after the cover, in display order. */
  images?: string[]
  active: boolean
  featured: boolean
  /** CatalogCategory.id, e.g. "bestsellers", "clinical". */
  categoryId?: string
  /** CatalogCollection.id. `collection` keeps the display name for older readers. */
  collectionId?: string
  variants?: ProductVariant[]
  /** Sale on this product: the storefront shows the full price crossed out. */
  discount?: Discount
  /** Optional bakery visual gradient fallback when no photo is uploaded yet. */
  gradient?: string
  /** Optional human-readable pricing subtitle, e.g. "From ₦8,000 (Bento) / ₦22,000 (8-inch)". */
  priceNote?: string
  createdAt: string
  updatedAt: string
}

export interface CartItem {
  productId: string
  variantId?: string
  /** e.g. "Red Velvet / 8-inch", shown under the product name. */
  variantLabel?: string
  name: string
  /** What the customer pays per unit (after any product sale). */
  price: number
  /** Full price before the sale, only when the item is on sale. */
  listPrice?: number
  imageUrl: string
  quantity: number
  maxStock: number
}

export interface OrderItem {
  productId: string
  variantId?: string
  variantLabel?: string
  name: string
  price: number
  /** Full price before a product sale, only when the item was on sale. */
  listPrice?: number
  quantity: number
}

/** One payment received against an order (offline sales can be paid in instalments). */
export interface OrderPayment {
  amount: number
  method: PaymentMethod
  /** ISO date-time the money was received. */
  paidAt: string
  note?: string
}

export interface Order {
  id: string
  orderCode: string
  /** Running count across all orders (1, 2, 3…), shown as #00001. Missing on orders not numbered yet. */
  orderNumber?: number
  customerName: string
  customerPhone: string
  customerEmail?: string
  deliveryZone: string
  deliveryFee: number
  address: string
  notes?: string
  items: OrderItem[]
  subtotal: number
  /** Naira taken off the items subtotal (coupon, or an admin discount on offline sales). */
  discount?: number
  /** Coupon used at checkout, upper-case. */
  couponCode?: string
  /** total = subtotal - discount + deliveryFee */
  total: number
  receiptUrl: string
  status: OrderStatus
  channel?: OrderChannel
  paymentMethod?: PaymentMethod
  offlineSource?: string
  /**
   * Money received so far, oldest first. Missing means the order was paid in full in one go.
   */
  payments?: OrderPayment[]
  /** True while this order's items are deducted from stock. */
  stockDeducted?: boolean
  /** Set once the app has put this order's stock back (on cancel). */
  stockRestored?: boolean
  dispatchNote?: string
  /** Day the customer needs it, Nigeria time: "2026-12-26". Missing on older orders. */
  neededOn?: string
  neededTime?: NeededTime
  /**
   * What each line cost the business per unit, recorded when the order was paid (same order as
   * `items`). null = no cost price was set then. Admin-only data, never written by customers.
   */
  itemCosts?: (number | null)[]
  createdAt: string
  updatedAt: string
}

/**
 * What a product costs the business to bake/make, per unit. Kept apart from the product
 * because products are public and costs must stay private (admin-only `productCosts/{productId}`).
 */
export interface ProductCost {
  productId: string
  /** Cost of one unit; for products with options, the default for any option without its own. */
  cost?: number
  /** Option id → cost of one unit of that option. */
  variants?: Record<string, number>
  updatedAt: string
}

export interface OrderTrackingInfo {
  orderCode: string
  orderNumber?: number
  status: OrderStatus
  deliveryZone: string
  itemCount: number
  total: number
  dispatchNote?: string
  neededOn?: string
  neededTime?: NeededTime
  updatedAt: string
}

/** Custom cake or clinical nutrition formulation request. */
export interface BespokeRequest {
  id: string
  customerName: string
  customerPhone: string
  /** e.g. "2-tier cake". */
  cakeType: string
  /** e.g. "Red velvet". */
  flavor: string
  /** e.g. "Birthday". */
  occasion?: string
  /** Day it's needed: "2026-12-26". */
  eventDate?: string
  neededTime?: NeededTime
  /** e.g. "20 to 30 people". */
  servings?: string
  /** Words to write on the cake. */
  inscription?: string
  /** Allergies or dietary needs. */
  dietaryNeed?: string
  fulfilment?: 'pickup' | 'delivery'
  /** Area or address, for delivery. */
  deliveryArea?: string
  /** Starting price shown to the customer. */
  estimatedPrice: number
  /** Price the bakery agreed with the customer. Admin only. */
  quotedPrice?: number
  /** The order created from this request. Admin only. */
  orderId?: string
  orderCode?: string
  notes: string
  status: BespokeStatus
  createdAt: string
}

export interface DeliveryZone {
  id: string
  label: string
  fee: number
  eta: string
  /** false hides the option at checkout without deleting it. Missing = offered. */
  active?: boolean
  /** Items total (after coupon) at which this delivery becomes free. Missing or 0 = never free. */
  freeOver?: number
  /** Short extra detail shown under the option at checkout. */
  note?: string
  /** Customers collect from the bakery, so no address is needed. Missing = worked out from the name. */
  pickup?: boolean
}

export interface StoreSettings {
  brandName: string
  tagline: string
  bankName: string
  accountName: string
  accountNumber: string
  whatsappNumber: string
  instagramHandle: string
  tiktokHandle?: string
  deliveryZones: DeliveryZone[]
  /** Missing until the owner saves it; read through bakingRules(). */
  baking?: BakingRules
}

/** The stretch of time a cost covers. Analytics spreads the amount evenly across its days. */
export type ExpensePeriod = 'day' | 'month' | 'year'

export interface Expense {
  id: string
  description: string
  category: string
  /** Naira, for the whole period. */
  amount: number
  period: ExpensePeriod
  /** Which day, month or year it covers, Nigeria time: "2026-11-18", "2026-11" or "2026". */
  periodKey: string
  createdAt: string
  updatedAt: string
}

/** A kind of product customers browse by: Indulgence Bestsellers, Clinical Diets, etc. Order = display order. */
export interface CatalogCategory {
  id: string
  name: string
  /** What "size" means for this kind, e.g. "Cake size / Pack". Blank = "Size / Pack". */
  sizeLabel?: string
  /** Product whose photo represents this category on the storefront. Blank = picked automatically. */
  highlightProductId?: string
}

/** A themed range that can span categories: Daily Fresh Bakes, Dietitian Rx Line. */
export interface CatalogCollection {
  id: string
  name: string
  description?: string
  /** Running now: featured on the storefront. Off = campaign ended. */
  live?: boolean
}

/** Admin-managed shop structure, stored at settings/catalog and readable by everyone. */
export interface Catalog {
  categories: CatalogCategory[]
  collections: CatalogCollection[]
  updatedAt?: string
}
