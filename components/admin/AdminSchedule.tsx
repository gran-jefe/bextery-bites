'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import { AlertTriangle, CalendarDays, ChefHat, Loader2, PackageCheck, Printer } from 'lucide-react'
import { StockShortageError, updateOrderStatus } from '@/lib/storeService'
import { useCart } from '@/context/CartContext'
import { sectionHref } from '@/components/admin/AdminSidebar'
import { isPickupLabel } from '@/lib/delivery'
import { hasBalance, balanceDue } from '@/lib/payments'
import { formatNaira } from '@/lib/defaults'
import { bakeList, byNeeded, daysBetween, dueText, formatDay, isToBake, timeLabel, todayInNigeria } from '@/lib/schedule'
import type { Order, OrderStatus } from '@/types/store'

interface Props {
  orders: Order[]
  onRefresh: () => Promise<void>
}

type Range = 'today' | 'tomorrow' | 'week' | 'all'

const RANGES: { id: Range; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'tomorrow', label: 'Tomorrow' },
  { id: 'week', label: 'Next 7 days' },
  { id: 'all', label: 'Everything' },
]

function inRange(days: number, range: Range): boolean {
  // Anything overdue still has to be baked, so it stays on today's list.
  if (range === 'today') return days <= 0
  if (range === 'tomorrow') return days === 1
  if (range === 'week') return days <= 6
  return true
}

export function AdminSchedule({ orders, onRefresh }: Props) {
  const { showToast } = useCart()
  const [range, setRange] = useState<Range>('week')
  const [busyId, setBusyId] = useState<string | null>(null)
  const today = useMemo(() => todayInNigeria(), [orders]) // eslint-disable-line react-hooks/exhaustive-deps

  const toBake = orders.filter(isToBake)
  const undated = toBake.filter((o) => !o.neededOn)
  const dated = toBake.filter((o) => o.neededOn)
  const shown = dated.filter((o) => inRange(daysBetween(today, o.neededOn!), range)).sort(byNeeded)
  const unpaid = orders.filter(
    (o) => o.status === 'pending_verification' && o.neededOn && inRange(daysBetween(today, o.neededOn), range)
  )

  const days = new Map<string, Order[]>()
  for (const o of shown) days.set(o.neededOn!, [...(days.get(o.neededOn!) ?? []), o])

  async function advance(order: Order, next: OrderStatus, done: string) {
    if (busyId) return
    setBusyId(order.id)
    try {
      await updateOrderStatus(order, next, order.dispatchNote ?? '')
      await onRefresh()
      showToast(done)
    } catch (err) {
      showToast(
        err instanceof StockShortageError
          ? err.message
          : `Could not update ${order.orderCode}. Check your connection and try again.`,
        'error'
      )
    } finally {
      setBusyId(null)
    }
  }

  function orderRow(o: Order) {
    const pickup = isPickupLabel(o.deliveryZone) || isPickupLabel(o.address)
    const baking = o.status === 'processing'
    const busy = busyId === o.id
    const Icon = busy ? Loader2 : baking ? PackageCheck : ChefHat
    return (
      <li key={o.id} className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-3 break-inside-avoid">
        <div className="min-w-0 text-sm space-y-1">
          <p className="font-semibold text-[#4F4140]">
            {o.neededTime ? <span className="capitalize">{timeLabel(o.neededTime)}: </span> : null}
            {o.customerName}
            <span className="font-normal text-[#7A5340]"> · {o.orderCode} · {pickup ? 'Pickup' : 'Delivery'}</span>
          </p>
          <p className="text-[#4F4140]">
            {o.items.map((i) => `${i.quantity} × ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ''}`).join(', ')}
          </p>
          {o.notes && (
            <p className="text-[#7A5340] break-words">
              <strong className="text-[#4F4140]">Note:</strong> {o.notes}
            </p>
          )}
          {hasBalance(o) && <p className="font-semibold text-[#9A3412]">Balance to collect: {formatNaira(balanceDue(o))}</p>}
        </div>
        <button
          type="button"
          disabled={Boolean(busyId)}
          onClick={() =>
            baking
              ? advance(o, 'dispatched', `${o.orderCode} is ${pickup ? 'ready for pickup' : 'out for delivery'}.`)
              : advance(o, 'processing', `${o.orderCode} is now baking.`)
          }
          className={`print:hidden shrink-0 min-h-[44px] px-3.5 rounded-xl border text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60 ${
            baking
              ? 'border-[#4F4140] bg-[#4F4140] text-white hover:bg-[#3B2F2E]'
              : 'border-[#B89B95] bg-white text-[#4F4140] hover:border-[#BD4935]'
          }`}
        >
          <Icon className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} aria-hidden="true" />
          {baking ? (pickup ? 'Ready for pickup' : 'Out for delivery') : 'Start baking'}
        </button>
      </li>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#4F4140]">Baking schedule</h2>
          <p className="text-sm text-[#7A5340]">Paid orders by the day they&apos;re needed, with totals to bake.</p>
        </div>
        {shown.length > 0 && (
          <button
            type="button"
            onClick={() => window.print()}
            className="print:hidden min-h-[44px] px-4 rounded-xl border border-[#B89B95] bg-white hover:border-[#BD4935] text-sm font-semibold text-[#4F4140] inline-flex items-center gap-2 transition-colors"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            Print for the kitchen
          </button>
        )}
      </div>

      <div role="group" aria-label="Days to show" className="print:hidden flex flex-wrap gap-2">
        {RANGES.map((r) => {
          const count = dated.filter((o) => inRange(daysBetween(today, o.neededOn!), r.id)).length
          return (
            <button
              key={r.id}
              type="button"
              aria-pressed={range === r.id}
              onClick={() => setRange(r.id)}
              className={`min-h-[44px] px-4 rounded-xl border text-sm font-semibold transition-colors ${
                range === r.id
                  ? 'bg-[#4F4140] border-[#4F4140] text-white'
                  : 'bg-white border-[#D0B7B2] text-[#4F4140] hover:border-[#BD4935]'
              }`}
            >
              {r.label} ({count})
            </button>
          )
        })}
      </div>

      {unpaid.length > 0 && (
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-amber-50 border border-amber-300 text-sm text-amber-950">
          <p className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            {unpaid.length === 1
              ? '1 order for these days is not here yet, because its payment needs checking.'
              : `${unpaid.length} orders for these days are not here yet, because their payments need checking.`}
          </p>
          <Link href={sectionHref('orders')} scroll={false} className="min-h-[44px] inline-flex items-center font-semibold underline underline-offset-4">
            Check payments
          </Link>
        </div>
      )}

      {shown.length === 0 && (
        <div className="bg-white rounded-2xl border border-[#D0B7B2] p-8 sm:p-10 text-center space-y-3">
          <CalendarDays className="w-8 h-8 text-[#7A5340] mx-auto" aria-hidden="true" />
          <p className="font-display text-lg font-bold text-[#4F4140]">
            {dated.length === 0 ? 'Nothing to bake yet' : 'Nothing to bake for these days'}
          </p>
          <p className="text-sm text-[#7A5340]">
            {dated.length === 0
              ? 'Orders appear here once you confirm their payment.'
              : `You have ${dated.length} ${dated.length === 1 ? 'order' : 'orders'} on other days.`}
          </p>
          {dated.length > 0 ? (
            <button
              type="button"
              onClick={() => setRange('all')}
              className="min-h-[44px] px-4 rounded-xl bg-[#BD4935] hover:bg-[#3B2F2E] text-white text-sm font-semibold transition-colors"
            >
              Show everything
            </button>
          ) : (
            <Link
              href={sectionHref('orders')}
              scroll={false}
              className="min-h-[44px] px-4 rounded-xl bg-[#BD4935] hover:bg-[#3B2F2E] text-white text-sm font-semibold inline-flex items-center transition-colors"
            >
              Go to orders
            </Link>
          )}
        </div>
      )}

      {Array.from(days.entries()).map(([day, list]) => {
        const late = day < today
        return (
          <section key={day} aria-labelledby={`day-${day}`} className="bg-white rounded-2xl border border-[#D0B7B2] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 id={`day-${day}`} className="font-display text-xl font-bold text-[#4F4140]">
                {formatDay(day)}
              </h3>
              <span className={`text-sm font-semibold ${late ? 'text-[#B42318]' : 'text-[#7A5340]'}`}>
                {dueText(day)} · {list.length} {list.length === 1 ? 'order' : 'orders'}
              </span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <h4 className="text-sm font-semibold text-[#7A5340] mb-1">To bake</h4>
                <ul className="divide-y divide-[#F4E6E2]">
                  {bakeList(list).map((l) => (
                    <li key={l.key} className="py-2 flex gap-3 text-sm text-[#4F4140]">
                      <strong className="w-8 shrink-0 text-right tabular-nums text-base leading-5">{l.quantity}</strong>
                      <span>
                        {l.name}
                        {l.option && <span className="block text-[#7A5340]">{l.option}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lg:col-span-2">
                <h4 className="text-sm font-semibold text-[#7A5340]">Orders</h4>
                <ul className="divide-y divide-[#F4E6E2]">{list.map(orderRow)}</ul>
              </div>
            </div>
          </section>
        )
      })}

      {undated.length > 0 && (
        <section aria-labelledby="undated-title" className="bg-white rounded-2xl border border-[#D0B7B2] p-5 sm:p-6">
          <h3 id="undated-title" className="font-display text-xl font-bold text-[#4F4140]">No date set</h3>
          <p className="text-sm text-[#7A5340]">
            Ask these customers when they need their order, then set the date under More on the order.
          </p>
          <ul className="mt-2 divide-y divide-[#F4E6E2]">{undated.map(orderRow)}</ul>
        </section>
      )}
    </div>
  )
}
