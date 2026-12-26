/** Canonical public origin. Set NEXT_PUBLIC_SITE_URL in production so canonical URLs, tracking links and documents point at the live domain. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://bexterybites.com.ng').replace(/\/$/, '')
export const SITE_NAME = 'Bextery Bites'
export const SITE_DESCRIPTION =
  'Artisanal cake shop and bakery in Ibadan. Order handcrafted celebration cakes, foil cakes, parfaits, and dietitian-formulated clinical pastries.'
