/**
 * Chart colour roles for the Bextery Bites admin dashboard.
 * Series colours follow the brand: online is brand red, offline is warm terracotta/amber.
 */
export const CHART = {
  /** Categorical slot 1: online sales, and the single-series bar colour. */
  online: '#BD4935',
  /** Categorical slot 2: offline / walk-in sales. */
  offline: '#9A684D',
  /** De-emphasis for folded "Other" rows. */
  other: '#A8948E',
  surface: '#FFFFFF',
  gridline: '#F2E5E1',
  baseline: '#D0B7B2',
  /** Text roles */
  ink: '#4F4140',
  inkSecondary: '#7A5340',
  axisText: '#8C624D',
  deltaUp: '#146C43',
  deltaDown: '#B42318',
} as const

export const SERIES_META = {
  online: { label: 'Online', color: CHART.online },
  offline: { label: 'Offline', color: CHART.offline },
} as const

export type SeriesKey = keyof typeof SERIES_META
