'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AlertCircle, CheckCircle2, Loader2, MessageCircle } from 'lucide-react'
import { NeededFields } from '@/components/NeededFields'
import { PhoneField } from '@/components/PhoneField'
import { useCart } from '@/context/CartContext'
import {
  CUSTOM_CAKE_TYPES,
  CUSTOM_FLAVOURS,
  CUSTOM_OCCASIONS,
  CUSTOM_SERVINGS,
  formatNaira,
} from '@/lib/defaults'
import { DEFAULT_COUNTRY, parsePhoneForCountry } from '@/lib/phone'
import { dayProblem, neededText } from '@/lib/schedule'
import { createBespokeRequest } from '@/lib/storeService'
import { useStoreInfo } from '@/lib/useStoreInfo'
import type { BespokeRequest, NeededTime } from '@/types/store'

const INPUT = 'w-full min-h-[44px] px-3.5 rounded-xl border bg-[#FAF3F1] text-base sm:text-sm text-[#4F4140]'
const OK_BORDER = 'border-[#B89B95]'
const BAD_BORDER = 'border-[#B42318] ring-1 ring-[#B42318]'
const LABEL = 'block text-xs font-bold text-[#4F4140] mb-1'

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={`${id}-error`} className="mt-1 flex items-start gap-1.5 text-xs text-[#B42318]">
      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-px" aria-hidden="true" />
      {message}
    </p>
  )
}

export function CustomOrderForm() {
  const { showToast } = useCart()
  const { whatsappNumber, rules, loadedAt } = useStoreInfo()

  const [cakeType, setCakeType] = useState(CUSTOM_CAKE_TYPES[1].name)
  const [flavor, setFlavor] = useState(CUSTOM_FLAVOURS[0].name)
  const [occasion, setOccasion] = useState(CUSTOM_OCCASIONS[0])
  const [servings, setServings] = useState(CUSTOM_SERVINGS[0])
  const [inscription, setInscription] = useState('')
  const [dietaryNeed, setDietaryNeed] = useState('')
  const [notes, setNotes] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [neededTime, setNeededTime] = useState<NeededTime>('morning')
  const [fulfilment, setFulfilment] = useState<'pickup' | 'delivery'>('pickup')
  const [deliveryArea, setDeliveryArea] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [phone, setPhone] = useState('')
  const [country, setCountry] = useState(DEFAULT_COUNTRY)

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState<BespokeRequest | null>(null)
  const sentHeading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (sent) sentHeading.current?.focus()
  }, [sent])

  const estimate =
    (CUSTOM_CAKE_TYPES.find((t) => t.name === cakeType)?.price ?? 0) +
    (CUSTOM_FLAVOURS.find((f) => f.name === flavor)?.extra ?? 0)

  function clearError(field: string) {
    setErrors((prev) => {
      if (!prev[field] && !prev.submit) return prev
      const next = { ...prev }
      delete next[field]
      delete next.submit
      return next
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (submitting) return
    const next: Record<string, string> = {}
    const problem = dayProblem(eventDate, rules, 'custom')
    if (problem) next.eventDate = problem
    if (fulfilment === 'delivery' && deliveryArea.trim().length < 3) {
      next.deliveryArea = 'Tell us the area or address, so we can price the delivery.'
    }
    if (customerName.trim().length < 2) next.customerName = 'Please enter your name.'
    const parsed = parsePhoneForCountry(country, phone)
    if (!parsed.ok) next.customerPhone = parsed.error
    setErrors(next)
    const first = ['eventDate', 'deliveryArea', 'customerName', 'customerPhone'].find((k) => next[k])
    if (first) {
      document.getElementById(first)?.focus()
      return
    }
    if (!parsed.ok) return

    setSubmitting(true)
    try {
      const saved = await createBespokeRequest({
        customerName,
        customerPhone: parsed.e164,
        cakeType,
        flavor,
        occasion,
        servings,
        inscription,
        dietaryNeed,
        eventDate,
        neededTime,
        fulfilment,
        deliveryArea: fulfilment === 'delivery' ? deliveryArea : '',
        estimatedPrice: estimate,
        notes,
      })
      setSent(saved)
      showToast('Custom order request sent.')
    } catch (err) {
      console.error(err)
      setErrors({
        submit: 'We could not send your request. Check your connection and try again. Your answers are still here.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (sent) {
    const message = [
      `Hello Bextery Bites, I just sent a custom order request on your website.`,
      `Name: ${sent.customerName}`,
      `Cake: ${sent.cakeType}, ${sent.flavor}`,
      `Needed: ${neededText({ neededOn: sent.eventDate, neededTime: sent.neededTime })}`,
      '',
      'Here is a photo of the design I like:',
    ].join('\n')
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-2xl border border-[#D0B7B2] p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <CheckCircle2 className="w-10 h-10 text-[#146C43]" aria-hidden="true" />
            <h1 ref={sentHeading} tabIndex={-1} className="font-display text-3xl font-bold text-[#3B2F2E] outline-none">
              We have your request, {sent.customerName.split(/\s+/)[0]}
            </h1>
            <p className="text-sm text-[#7A5340] leading-relaxed">
              We&apos;ll message you on WhatsApp with the final price. Your date is held once you agree the price and pay a deposit.
            </p>
          </div>
          <dl className="divide-y divide-[#F4E6E2] text-sm">
            {[
              ['Cake', `${sent.cakeType}, ${sent.flavor}`],
              ['Needed', neededText({ neededOn: sent.eventDate, neededTime: sent.neededTime })],
              ['Starting price', formatNaira(sent.estimatedPrice)],
            ].map(([k, v]) => (
              <div key={k} className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#7A5340]">{k}</dt>
                <dd className="font-semibold text-[#4F4140] text-right">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-[48px] px-5 rounded-xl bg-[#BD4935] hover:bg-[#3B2F2E] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              Send a design photo
            </a>
            <Link
              href="/#menu"
              className="flex-1 min-h-[48px] px-5 rounded-xl border border-[#B89B95] text-[#4F4140] hover:bg-[#FAF3F1] text-sm font-bold inline-flex items-center justify-center transition-colors"
            >
              Back to the menu
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const border = (field: string) => (errors[field] ? BAD_BORDER : OK_BORDER)
  const a11y = (field: string) => ({
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': errors[field] ? `${field}-error` : undefined,
  })
  const section = 'space-y-4 pt-6 border-t border-[#D0B7B2] first:pt-0 first:border-t-0'
  const heading = 'font-display text-xl font-bold text-[#4F4140]'

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#3B2F2E]">Order a custom cake</h1>
        <p className="text-sm sm:text-base text-[#7A5340] leading-relaxed">
          Tell us what you need and when. We&apos;ll confirm the price on WhatsApp before you pay anything.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="bg-white rounded-2xl border border-[#D0B7B2] p-5 sm:p-7 space-y-6">
        <section className={section}>
          <h2 className={heading}>The cake</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cakeType" className={LABEL}>Type and size *</label>
              <select id="cakeType" value={cakeType} onChange={(e) => setCakeType(e.target.value)} className={`${INPUT} ${OK_BORDER}`}>
                {CUSTOM_CAKE_TYPES.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name} (from {formatNaira(t.price)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="flavor" className={LABEL}>Flavour *</label>
              <select id="flavor" value={flavor} onChange={(e) => setFlavor(e.target.value)} className={`${INPUT} ${OK_BORDER}`}>
                {CUSTOM_FLAVOURS.map((f) => (
                  <option key={f.id} value={f.name}>
                    {f.name}
                    {f.extra > 0 ? ` (+${formatNaira(f.extra)})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="occasion" className={LABEL}>Occasion *</label>
              <select id="occasion" value={occasion} onChange={(e) => setOccasion(e.target.value)} className={`${INPUT} ${OK_BORDER}`}>
                {CUSTOM_OCCASIONS.map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="servings" className={LABEL}>How many people? *</label>
              <select id="servings" value={servings} onChange={(e) => setServings(e.target.value)} className={`${INPUT} ${OK_BORDER}`}>
                {CUSTOM_SERVINGS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="inscription" className={LABEL}>
              Message on the cake <span className="font-normal text-[#7A5340]">(optional)</span>
            </label>
            <input
              id="inscription"
              type="text"
              maxLength={120}
              value={inscription}
              onChange={(e) => setInscription(e.target.value)}
              placeholder="e.g. Happy 30th birthday, Tolu"
              className={`${INPUT} ${OK_BORDER}`}
            />
          </div>
          <div>
            <label htmlFor="dietaryNeed" className={LABEL}>
              Allergies or dietary needs <span className="font-normal text-[#7A5340]">(optional)</span>
            </label>
            <input
              id="dietaryNeed"
              type="text"
              maxLength={200}
              value={dietaryNeed}
              onChange={(e) => setDietaryNeed(e.target.value)}
              placeholder="e.g. Nut allergy, or no added sugar"
              className={`${INPUT} ${OK_BORDER}`}
            />
          </div>
          <div>
            <label htmlFor="notes" className={LABEL}>
              Design details <span className="font-normal text-[#7A5340]">(optional)</span>
            </label>
            <textarea
              id="notes"
              rows={3}
              maxLength={1000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Colours, theme, toppers. You can send photos on WhatsApp in the next step."
              className={`${INPUT} py-2.5 ${OK_BORDER}`}
            />
          </div>
        </section>

        <section className={section}>
          <h2 className={heading}>When and where</h2>
          <NeededFields
            id="eventDate"
            label="Date you need it *"
            day={eventDate}
            time={neededTime}
            onDayChange={(d) => {
              setEventDate(d)
              clearError('eventDate')
            }}
            onTimeChange={setNeededTime}
            rules={rules}
            kind="custom"
            now={loadedAt}
            error={errors.eventDate}
          />
          <fieldset>
            <legend className={LABEL}>Pickup or delivery *</legend>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['pickup', 'I’ll pick it up'],
                  ['delivery', 'Deliver it to me'],
                ] as const
              ).map(([value, text]) => (
                <label
                  key={value}
                  className={`min-h-[44px] px-3 rounded-xl border text-sm font-semibold text-[#4F4140] text-center flex items-center justify-center cursor-pointer transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#BD4935] ${
                    fulfilment === value ? 'border-[#BD4935] bg-[#FDF3F0]' : 'border-[#B89B95] bg-[#FAF3F1] hover:border-[#BD4935]'
                  }`}
                >
                  <input
                    type="radio"
                    name="fulfilment"
                    value={value}
                    checked={fulfilment === value}
                    onChange={() => {
                      setFulfilment(value)
                      clearError('deliveryArea')
                    }}
                    className="sr-only"
                  />
                  {text}
                </label>
              ))}
            </div>
          </fieldset>
          {fulfilment === 'delivery' && (
            <div>
              <label htmlFor="deliveryArea" className={LABEL}>Delivery area or address *</label>
              <input
                id="deliveryArea"
                type="text"
                maxLength={200}
                value={deliveryArea}
                onChange={(e) => {
                  setDeliveryArea(e.target.value)
                  clearError('deliveryArea')
                }}
                placeholder="e.g. Bodija, near the market"
                {...a11y('deliveryArea')}
                className={`${INPUT} ${border('deliveryArea')}`}
              />
              <FieldError id="deliveryArea" message={errors.deliveryArea} />
            </div>
          )}
        </section>

        <section className={section}>
          <h2 className={heading}>Your contact</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="customerName" className={LABEL}>Your name *</label>
              <input
                id="customerName"
                type="text"
                autoComplete="name"
                maxLength={120}
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value)
                  clearError('customerName')
                }}
                placeholder="e.g. Amina Yusuf"
                {...a11y('customerName')}
                className={`${INPUT} ${border('customerName')}`}
              />
              <FieldError id="customerName" message={errors.customerName} />
            </div>
            <PhoneField
              id="customerPhone"
              label="WhatsApp number *"
              country={country}
              value={phone}
              onCountryChange={(iso) => {
                setCountry(iso)
                clearError('customerPhone')
              }}
              onChange={(v) => {
                setPhone(v)
                clearError('customerPhone')
              }}
              error={errors.customerPhone}
              hint="We'll send your price here."
            />
          </div>
        </section>

        <div className="pt-6 border-t border-[#D0B7B2] space-y-4">
          <div className="flex items-baseline justify-between gap-4" aria-live="polite">
            <span className="text-sm text-[#7A5340]">Starting price, before design extras and delivery</span>
            <strong className="font-display text-2xl text-[#4F4140] tabular-nums shrink-0">{formatNaira(estimate)}</strong>
          </div>
          {errors.submit && (
            <p role="alert" className="text-sm text-[#B42318] bg-red-50 border border-red-200 p-3 rounded-xl">
              {errors.submit}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting || !loadedAt}
            className="w-full min-h-[48px] px-5 rounded-xl bg-[#BD4935] hover:bg-[#3B2F2E] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            {submitting ? 'Sending your request…' : 'Send custom order request'}
          </button>
        </div>
      </form>
    </div>
  )
}
