'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { AlertTriangle, CakeSlice, CheckCircle2, Loader2, MessageCircle } from 'lucide-react'
import { updateBespokeRequest } from '@/lib/storeService'
import { formatNaira } from '@/lib/defaults'
import { useCart } from '@/context/CartContext'
import { OfflineSaleModal, type SalePrefill } from '@/components/admin/OfflineSaleModal'
import { sectionHref } from '@/components/admin/AdminSidebar'
import { byNeeded, daysBetween, dueText, neededText, todayInNigeria } from '@/lib/schedule'
import { formatPhone, whatsappDigits } from '@/lib/phone'
import type { BespokeRequest, BespokeStatus, Order, Product } from '@/types/store'

interface Props {
  requests: BespokeRequest[]
  products: Product[]
  onRefresh: () => Promise<void>
}

const STATUS: Record<BespokeStatus, { label: string; badge: string }> = {
  new: { label: 'New', badge: 'bg-amber-100 text-amber-900' },
  quoted: { label: 'Price sent', badge: 'bg-sky-100 text-sky-900' },
  in_progress: { label: 'Confirmed', badge: 'bg-emerald-100 text-emerald-900' },
  completed: { label: 'Completed', badge: 'bg-[#F4E6E2] text-[#4F4140]' },
  declined: { label: 'Declined', badge: 'bg-red-100 text-[#912018]' },
}

type Filter = 'open' | 'confirmed' | 'closed'

const FILTERS: { id: Filter; label: string; statuses: BespokeStatus[]; empty: string }[] = [
  { id: 'open', label: 'To answer', statuses: ['new', 'quoted'], empty: 'No requests are waiting for you.' },
  { id: 'confirmed', label: 'Confirmed', statuses: ['in_progress'], empty: 'No custom cakes are confirmed yet.' },
  { id: 'closed', label: 'Completed and declined', statuses: ['completed', 'declined'], empty: 'Nothing here yet.' },
]

function quoteMessage(req: BespokeRequest, price: number): string {
  const lines = [
    `Hello ${req.customerName.split(/\s+/)[0]}, thank you for your custom order request.`,
    '',
    `Cake: ${req.cakeType}${req.flavor ? `, ${req.flavor}` : ''}`,
  ]
  if (req.eventDate) lines.push(`Needed: ${neededText({ neededOn: req.eventDate, neededTime: req.neededTime })}`)
  if (req.inscription) lines.push(`Message on the cake: ${req.inscription}`)
  lines.push(
    `Price: ${formatNaira(price)}`,
    '',
    'If you are happy with this, reply here and we will send our account details for the deposit. Your date is held once the deposit is in.'
  )
  return lines.join('\n')
}

function toPrefill(req: BespokeRequest, price: number): SalePrefill {
  return {
    customerName: req.customerName,
    customerPhone: req.customerPhone,
    itemName: `${req.cakeType}${req.flavor ? ` (${req.flavor})` : ''}`,
    price: price > 0 ? String(price) : '',
    neededOn: req.eventDate ?? '',
    neededTime: req.neededTime ?? 'morning',
    address: req.fulfilment === 'delivery' ? req.deliveryArea ?? '' : req.fulfilment === 'pickup' ? 'Customer will pick up' : '',
    // Everything the kitchen needs, on the order itself.
    notes: [
      req.inscription && `Message on cake: ${req.inscription}`,
      req.dietaryNeed && `Diet or allergy: ${req.dietaryNeed}`,
      req.servings && `Serves: ${req.servings}`,
      req.occasion && `Occasion: ${req.occasion}`,
      req.notes,
    ]
      .filter(Boolean)
      .join('. ')
      .slice(0, 1000),
  }
}

export function AdminBespoke({ requests, products, onRefresh }: Props) {
  const { showToast } = useCart()
  const [filter, setFilter] = useState<Filter>('open')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [prices, setPrices] = useState<Record<string, string>>({})
  const [priceErrors, setPriceErrors] = useState<Record<string, string>>({})
  const [confirming, setConfirming] = useState<{ request: BespokeRequest; prefill: SalePrefill } | null>(null)
  const [today] = useState(() => todayInNigeria())

  const current = FILTERS.find((f) => f.id === filter)!
  const shown = requests
    .filter((r) => current.statuses.includes(r.status))
    .sort((a, b) =>
      filter === 'closed'
        ? b.createdAt.localeCompare(a.createdAt)
        : byNeeded({ neededOn: a.eventDate, neededTime: a.neededTime }, { neededOn: b.eventDate, neededTime: b.neededTime })
    )

  const priceText = (r: BespokeRequest) => prices[r.id] ?? String(r.quotedPrice ?? (r.estimatedPrice || ''))

  /** The typed price, or null after showing what's wrong with it. */
  function readPrice(r: BespokeRequest): number | null {
    const n = Math.round(Number(priceText(r)))
    if (priceText(r).trim() && Number.isFinite(n) && n > 0) return n
    setPriceErrors((e) => ({ ...e, [r.id]: 'Enter a price above ₦0.' }))
    document.getElementById(`price-${r.id}`)?.focus()
    return null
  }

  async function save(r: BespokeRequest, patch: Parameters<typeof updateBespokeRequest>[1], done: string) {
    setBusyId(r.id)
    try {
      await updateBespokeRequest(r.id, patch)
      await onRefresh()
      showToast(done)
    } catch {
      showToast('Could not update this request. Check your connection and try again.', 'error')
    } finally {
      setBusyId(null)
    }
  }

  function sendPrice(r: BespokeRequest) {
    const price = readPrice(r)
    if (price === null) return
    const wa = whatsappDigits(r.customerPhone)
    // Opened straight from the click, or the browser would block it as a pop-up.
    if (wa) window.open(`https://wa.me/${wa}?text=${encodeURIComponent(quoteMessage(r, price))}`, '_blank', 'noopener')
    save(r, { quotedPrice: price, status: 'quoted' }, wa ? 'Price saved. Send the message in WhatsApp.' : 'Price saved.')
  }

  function startConfirm(r: BespokeRequest) {
    const price = readPrice(r)
    if (price !== null) setConfirming({ request: r, prefill: toPrefill(r, price) })
  }

  async function linkOrder(order: Order) {
    if (!confirming) return
    const agreed = order.items[0]?.price
    await save(
      confirming.request,
      { status: 'in_progress', orderId: order.id, orderCode: order.orderCode, ...(agreed ? { quotedPrice: agreed } : {}) },
      `${order.orderCode} is on your baking schedule.`
    )
  }

  const secondary =
    'min-h-[44px] px-3.5 rounded-xl border border-[#B89B95] bg-white hover:border-[#BD4935] text-sm font-semibold text-[#4F4140] inline-flex items-center gap-1.5 transition-colors disabled:opacity-60'

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#4F4140]">Custom orders</h2>
        <p className="text-sm text-[#7A5340]">
          Send a price, take the deposit, then confirm the order to put it on your baking schedule.
        </p>
      </div>

      <div role="group" aria-label="Show custom orders" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const count = requests.filter((r) => f.statuses.includes(r.status)).length
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`min-h-[44px] px-4 rounded-xl border text-sm font-semibold transition-colors ${
                filter === f.id
                  ? 'bg-[#4F4140] border-[#4F4140] text-white'
                  : 'bg-white border-[#D0B7B2] text-[#4F4140] hover:border-[#BD4935]'
              }`}
            >
              {f.label} ({count})
            </button>
          )
        })}
      </div>

      {shown.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#D0B7B2] p-8 sm:p-10 text-center space-y-3">
          <CakeSlice className="w-8 h-8 text-[#7A5340] mx-auto" aria-hidden="true" />
          <p className="font-display text-lg font-bold text-[#4F4140]">{current.empty}</p>
          <p className="text-sm text-[#7A5340]">Customers send requests from the custom cake page on your website.</p>
          <Link href="/custom-order" target="_blank" className={secondary}>
            View the custom cake page
          </Link>
        </div>
      ) : (
        <ul className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {shown.map((r) => {
            const open = r.status === 'new' || r.status === 'quoted'
            const busy = busyId === r.id
            const wa = whatsappDigits(r.customerPhone)
            const soon = open && r.eventDate ? daysBetween(today, r.eventDate) <= 3 : false
            const details: [string, string | undefined][] = [
              ['Occasion', r.occasion],
              ['Serves', r.servings],
              ['Message on cake', r.inscription],
              ['Diet or allergy', r.dietaryNeed],
              [
                'Getting it',
                r.fulfilment === 'delivery' ? `Delivery to ${r.deliveryArea || 'an address to confirm'}` : r.fulfilment === 'pickup' ? 'Pickup' : undefined,
              ],
              ['Starting price shown', r.estimatedPrice > 0 ? formatNaira(r.estimatedPrice) : undefined],
              ['Details', r.notes || undefined],
            ]
            return (
              <li key={r.id} className="bg-white rounded-2xl border border-[#D0B7B2] p-5 space-y-4 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-bold text-[#4F4140] break-words">
                      {r.cakeType}
                      {r.flavor ? `, ${r.flavor}` : ''}
                    </h3>
                    <p className="text-sm text-[#7A5340]">
                      {r.customerName} · {formatPhone(r.customerPhone)}
                    </p>
                  </div>
                  <span className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-md ${STATUS[r.status].badge}`}>
                    {STATUS[r.status].label}
                  </span>
                </div>

                <p className={`text-sm font-semibold flex items-center gap-1.5 ${soon ? 'text-[#9A3412]' : 'text-[#4F4140]'}`}>
                  {soon && <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  {r.eventDate
                    ? `Needed ${neededText({ neededOn: r.eventDate, neededTime: r.neededTime })}${
                        r.status === 'completed' || r.status === 'declined' ? '' : ` · ${dueText(r.eventDate)}`
                      }`
                    : 'No date given. Ask the customer.'}
                </p>

                <dl className="text-sm divide-y divide-[#F4E6E2] flex-1">
                  {details
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k} className="py-1.5 grid grid-cols-[8.5rem_1fr] gap-3">
                        <dt className="text-[#7A5340]">{k}</dt>
                        <dd className="text-[#4F4140] break-words">{v}</dd>
                      </div>
                    ))}
                </dl>

                {open ? (
                  <div className="space-y-3 pt-1">
                    <div>
                      <label htmlFor={`price-${r.id}`} className="block text-xs font-bold text-[#4F4140] mb-1">
                        Your price (₦)
                      </label>
                      <input
                        id={`price-${r.id}`}
                        type="number"
                        inputMode="numeric"
                        min="1"
                        value={priceText(r)}
                        onChange={(e) => {
                          setPrices((p) => ({ ...p, [r.id]: e.target.value }))
                          setPriceErrors((er) => ({ ...er, [r.id]: '' }))
                        }}
                        aria-invalid={Boolean(priceErrors[r.id])}
                        aria-describedby={priceErrors[r.id] ? `price-${r.id}-error` : undefined}
                        className={`w-full sm:w-48 min-h-[44px] px-3 rounded-xl border bg-[#FAF3F1] text-sm font-semibold tabular-nums ${
                          priceErrors[r.id] ? 'border-[#B42318]' : 'border-[#B89B95]'
                        }`}
                      />
                      {priceErrors[r.id] && (
                        <p id={`price-${r.id}-error`} className="mt-1 text-xs text-[#B42318]">
                          {priceErrors[r.id]}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {/* The next step leads: send a price first, then confirm once the deposit is in. */}
                      {(r.status === 'new' ? (['price', 'confirm'] as const) : (['confirm', 'price'] as const)).map((action, i) => {
                        const cls =
                          i === 0
                            ? 'min-h-[44px] px-4 rounded-xl bg-[#BD4935] hover:bg-[#3B2F2E] text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-60'
                            : secondary
                        const Icon = busy && i === 0 ? Loader2 : action === 'price' ? MessageCircle : CheckCircle2
                        return (
                          <button
                            key={action}
                            type="button"
                            disabled={busy}
                            onClick={() => (action === 'price' ? sendPrice(r) : startConfirm(r))}
                            className={cls}
                          >
                            <Icon className={`w-4 h-4 ${busy && i === 0 ? 'animate-spin' : ''}`} aria-hidden="true" />
                            {action === 'price' ? (r.status === 'new' ? 'Send price' : 'Send price again') : 'Confirm order'}
                          </button>
                        )
                      })}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => save(r, { status: 'declined' }, 'Request declined. You can reopen it under Completed and declined.')}
                        className="min-h-[44px] px-3 rounded-xl text-sm font-semibold text-[#B42318] hover:bg-red-50 transition-colors disabled:opacity-60"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {r.quotedPrice ? <span className="text-sm text-[#7A5340] mr-auto">Agreed price: <strong className="text-[#4F4140]">{formatNaira(r.quotedPrice)}</strong></span> : null}
                    {r.orderCode && (
                      <Link href={sectionHref('orders')} scroll={false} className={secondary}>
                        Order {r.orderCode}
                      </Link>
                    )}
                    {wa && (
                      <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className={secondary}>
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        WhatsApp
                      </a>
                    )}
                    {!r.orderId && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => save(r, { status: r.quotedPrice ? 'quoted' : 'new' }, 'Request reopened.')}
                        className={secondary}
                      >
                        {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                        Reopen
                      </button>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <OfflineSaleModal
        open={Boolean(confirming)}
        prefill={confirming?.prefill}
        products={products}
        onClose={() => setConfirming(null)}
        // linkOrder refreshes once the request points at its order.
        onSaved={async () => {}}
        onCreated={linkOrder}
      />
    </div>
  )
}
