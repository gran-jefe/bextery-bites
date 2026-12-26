import type { BakingRules, NeededTime, Order } from '@/types/store'

/** Used until the owner saves their own in Admin > Settings. */
export const DEFAULT_BAKING_RULES: BakingRules = {
  leadDays: 0,
  cutoffHour: 12,
  customLeadDays: 3,
  closedDays: [0],
}

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const TIME_SLOTS: { value: NeededTime; label: string; hours: string }[] = [
  { value: 'morning', label: 'Morning', hours: '8am to 12pm' },
  { value: 'afternoon', label: 'Afternoon', hours: '12pm to 4pm' },
  { value: 'evening', label: 'Evening', hours: '4pm to 8pm' },
]

/** How far ahead customers can book. */
export const MAX_DAYS_AHEAD = 180

const WAT_OFFSET_MS = 60 * 60 * 1000 // Africa/Lagos is UTC+1 all year
const DAY_MS = 24 * 60 * 60 * 1000
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

/** Today's date in Nigeria, whatever timezone the device is set to: "2026-12-26". */
export function todayInNigeria(now = Date.now()): string {
  return new Date(now + WAT_OFFSET_MS).toISOString().slice(0, 10)
}

function hourInNigeria(now: number): number {
  return new Date(now + WAT_OFFSET_MS).getUTCHours()
}

export function isDay(value: string | undefined): value is string {
  if (!value || !DAY_PATTERN.test(value)) return false
  const t = Date.parse(`${value}T00:00:00Z`)
  return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === value
}

export function addDays(day: string, n: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10)
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS)
}

export function weekdayOf(day: string): number {
  return new Date(`${day}T00:00:00Z`).getUTCDay()
}

/** Saved rules with anything missing or out of range replaced, so checkout can always offer a date. */
export function bakingRules(saved: Partial<BakingRules> | undefined): BakingRules {
  const whole = (v: unknown, min: number, max: number, fallback: number) =>
    typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max ? v : fallback
  const closed = Array.isArray(saved?.closedDays)
    ? Array.from(new Set(saved.closedDays.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)))
    : DEFAULT_BAKING_RULES.closedDays
  return {
    leadDays: whole(saved?.leadDays, 0, 30, DEFAULT_BAKING_RULES.leadDays),
    cutoffHour: whole(saved?.cutoffHour, 1, 24, DEFAULT_BAKING_RULES.cutoffHour),
    customLeadDays: whole(saved?.customLeadDays, 0, 60, DEFAULT_BAKING_RULES.customLeadDays),
    // Closed every day would leave customers with no date at all.
    closedDays: closed.length < 7 ? closed : DEFAULT_BAKING_RULES.closedDays,
  }
}

/** First date that can be offered: notice period, then today's cut-off, then closed days. */
export function earliestDay(rules: BakingRules, kind: 'menu' | 'custom', now = Date.now()): string {
  const lead = kind === 'custom' ? rules.customLeadDays : rules.leadDays
  const missedCutoff = hourInNigeria(now) >= rules.cutoffHour ? 1 : 0
  let day = addDays(todayInNigeria(now), lead + missedCutoff)
  while (rules.closedDays.includes(weekdayOf(day))) day = addDays(day, 1)
  return day
}

/** Why a date can't be used, in words a customer can act on. '' when it's fine. */
export function dayProblem(day: string, rules: BakingRules, kind: 'menu' | 'custom', now = Date.now()): string {
  if (!isDay(day)) return 'Choose the date you need your order.'
  const earliest = earliestDay(rules, kind, now)
  if (day < earliest) return `The earliest we can have this ready is ${formatDay(earliest)}.`
  if (rules.closedDays.includes(weekdayOf(day))) {
    return `We don't bake on ${WEEKDAYS[weekdayOf(day)]}s. Please choose another day.`
  }
  if (daysBetween(todayInNigeria(now), day) > MAX_DAYS_AHEAD) return 'Please choose a date within the next six months.'
  return ''
}

/** "Sat 27 Dec", with the year only when it isn't this year. */
export function formatDay(day: string, now = Date.now()): string {
  if (!isDay(day)) return day
  const sameYear = day.slice(0, 4) === todayInNigeria(now).slice(0, 4)
  const parts = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
    timeZone: 'UTC',
  }).format(new Date(`${day}T00:00:00Z`))
  return parts.replace(',', '')
}

export function timeLabel(slot: NeededTime | undefined): string {
  return TIME_SLOTS.find((s) => s.value === slot)?.label.toLowerCase() ?? ''
}

/** "Sat 27 Dec, morning" */
export function neededText(o: { neededOn?: string; neededTime?: NeededTime }): string {
  if (!o.neededOn) return ''
  const time = timeLabel(o.neededTime)
  return `${formatDay(o.neededOn)}${time ? `, ${time}` : ''}`
}

/** "Today", "Tomorrow", "In 4 days", "2 days late" */
export function dueText(day: string, now = Date.now()): string {
  const n = daysBetween(todayInNigeria(now), day)
  if (n === 0) return 'Today'
  if (n === 1) return 'Tomorrow'
  if (n < 0) return `${-n} ${n === -1 ? 'day' : 'days'} late`
  return `In ${n} days`
}

/** Paid for and still to be baked. */
export function isToBake(o: Pick<Order, 'status'>): boolean {
  return o.status === 'payment_confirmed' || o.status === 'processing'
}

const SLOT_ORDER: Record<string, number> = { morning: 0, afternoon: 1, evening: 2 }

/** Soonest first; orders with no date last. */
export function byNeeded(
  a: { neededOn?: string; neededTime?: NeededTime },
  b: { neededOn?: string; neededTime?: NeededTime }
): number {
  const day = (a.neededOn || '9999').localeCompare(b.neededOn || '9999')
  return day || (SLOT_ORDER[a.neededTime ?? ''] ?? 3) - (SLOT_ORDER[b.neededTime ?? ''] ?? 3)
}

export interface BakeLine {
  key: string
  name: string
  option: string
  quantity: number
}

/** Adds up identical items across orders. Custom cakes stay separate: each one is its own job. */
export function bakeList(orders: Order[]): BakeLine[] {
  const lines = new Map<string, BakeLine>()
  for (const o of orders) {
    o.items.forEach((item, i) => {
      const custom = item.productId === 'custom'
      const key = custom ? `custom|${o.id}|${i}` : `${item.productId}|${item.variantId ?? ''}`
      const line = lines.get(key)
      if (line) line.quantity += item.quantity
      else lines.set(key, { key, name: item.name, option: item.variantLabel ?? '', quantity: item.quantity })
    })
  }
  return Array.from(lines.values()).sort(
    (a, b) => b.quantity - a.quantity || a.name.localeCompare(b.name) || a.option.localeCompare(b.option)
  )
}
