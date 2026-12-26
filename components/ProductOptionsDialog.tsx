'use client'

import { ProductGallery, productPhotos } from '@/components/ProductGallery'
import React, { useEffect, useMemo, useState } from 'react'
import { Cake, X } from 'lucide-react'
import { formatNaira } from '@/lib/defaults'
import { useDialogFocus } from '@/lib/useDialogFocus'
import { uniqueOptions } from '@/lib/variants'
import { listPriceOf, salePriceOf } from '@/lib/discounts'
import { PriceTag } from '@/components/PriceTag'
import type { Product, ProductVariant } from '@/types/store'

interface Props {
  product: Product | null
  /** Small line above the name, e.g. "Daily fresh bakes". */
  eyebrow?: string
  /** What size means for this product, e.g. "Cake size". */
  sizeLabel?: string
  onClose: () => void
  onAdd: (product: Product, variant: ProductVariant) => void
}

/** Picks the first in-stock option so the sheet never opens on something unbuyable. */
function initialSelection(variants: ProductVariant[]): { color: string; size: string } {
  const first = variants.find((v) => v.stock > 0) ?? variants[0]
  return { color: first?.color ?? '', size: first?.size ?? '' }
}

/** Numeric sizes (31, 32, 32.5) in number order; anything else keeps the admin's order. */
function orderSizes(sizes: string[]): string[] {
  const numeric = sizes.every((s) => /^\d+(\.\d+)?$/.test(s))
  return numeric ? [...sizes].sort((a, b) => Number(a) - Number(b)) : sizes
}

export function ProductOptionsDialog({ product, eyebrow, sizeLabel = 'Size', onClose, onAdd }: Props) {
  const open = Boolean(product)
  const panelRef = useDialogFocus<HTMLDivElement>(open)
  const variants = useMemo(() => product?.variants ?? [], [product])
  const colors = useMemo(() => uniqueOptions(variants, 'color'), [variants])
  const sizes = useMemo(() => orderSizes(uniqueOptions(variants, 'size')), [variants])

  const [color, setColor] = useState('')
  const [size, setSize] = useState('')

  useEffect(() => {
    if (!product) return
    const init = initialSelection(variants)
    setColor(init.color)
    setSize(init.size)
  }, [product, variants])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!product) return null

  const match = (c: string, s: string) => variants.find((v) => v.color.trim() === c && v.size.trim() === s)
  const selected = match(color, size)
  /** True when, for the chosen flavour, sizes don't all cost the same. */
  const pricesVaryBySize =
    sizes.length > 1 &&
    new Set(
      sizes
        .map((s) => match(colors.length > 0 ? color : '', s))
        .filter((v): v is ProductVariant => Boolean(v))
        .map((v) => salePriceOf(product, v))
    ).size > 1

  const colorInStock = (c: string) => variants.some((v) => v.color.trim() === c && v.stock > 0)
  const sizeInStock = (s: string) => {
    const v = match(colors.length > 0 ? color : '', s)
    return Boolean(v && v.stock > 0)
  }

  function chooseColor(c: string) {
    setColor(c)
    // Keep the size if it exists in the new flavour; otherwise move to the first size that does.
    if (sizes.length > 0) {
      const keep = variants.find((v) => v.color.trim() === c && v.size.trim() === size && v.stock > 0)
      if (!keep) {
        const next = variants.find((v) => v.color.trim() === c && v.stock > 0) ?? variants.find((v) => v.color.trim() === c)
        if (next) setSize(next.size.trim())
      }
    }
  }

  const photo = (selected?.imageUrl || variants.find((v) => v.color.trim() === color && v.imageUrl)?.imageUrl) ?? product.imageUrl
  const price = salePriceOf(product, selected)
  const listPrice = listPriceOf(product, selected)
  const stock = selected?.stock ?? 0
  const canAdd = Boolean(selected && stock > 0)

  const chip = (active: boolean, available: boolean) =>
    `min-h-[44px] px-4 rounded-full border text-sm transition-colors duration-150 inline-flex items-center gap-2 ${
      active
        ? 'bg-[#4F4140] border-[#4F4140] text-white font-semibold'
        : available
        ? 'bg-white border-[#D0B7B2] text-[#4F4140] hover:border-[#BD4935] font-medium'
        : 'bg-[#F4E6E2] border-[#D0B7B2] text-[#8C624D] line-through font-medium'
    }`

  return (
    <div
      className="fixed inset-0 z-50 bg-[#3B2F2E]/55 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="options-title"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FAF3F1] w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl shadow-2xl"
      >
        <div className="sm:grid sm:grid-cols-2">
          <div className="relative aspect-[4/3] sm:aspect-auto sm:min-h-full bg-[#EAD5CE]">
            {!photo ? (
              <div className={`absolute inset-0 grid place-items-center bg-gradient-to-br ${product.gradient || 'from-[#BD4935] to-[#9A684D]'}`}>
                <Cake className="w-14 h-14 text-white" aria-hidden="true" />
              </div>
            ) : photo === product.imageUrl && productPhotos(product).length > 1 ? (
              // No option-specific photo: let the customer browse every angle.
              <div className="absolute inset-0">
                <ProductGallery photos={productPhotos(product)} alt={product.name} lazy={false} />
              </div>
            ) : (
              <img
                src={photo}
                alt={selected ? `${product.name}, ${[selected.color, selected.size].filter(Boolean).join(' / ')}` : product.name}
                width={600}
                height={750}
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close options"
              className="absolute top-3 right-3 sm:hidden min-w-[44px] min-h-[44px] rounded-full bg-[#FAF3F1]/95 text-[#4F4140] grid place-items-center"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="p-5 sm:p-7 flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <div>
                {(eyebrow || product.collection) && (
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5340]">
                    {eyebrow || product.collection}
                  </p>
                )}
                <h2 id="options-title" className="mt-2 font-display font-medium text-2xl leading-tight text-[#3B2F2E]">
                  {product.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close options"
                className="hidden sm:grid min-w-[44px] min-h-[44px] -mr-2 -mt-2 rounded-full text-[#4F4140] hover:bg-[#F4E6E2] place-items-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-2 text-lg font-semibold text-[#BD4935]" aria-live="polite">
              <PriceTag price={price} listPrice={listPrice} />
            </p>

            {colors.length > 0 && (
              <fieldset className="mt-6">
                <legend className="text-sm text-[#7A5340]">
                  Flavour: <span className="font-semibold text-[#4F4140]">{color}</span>
                </legend>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {colors.map((c) => {
                    const available = colorInStock(c)
                    const thumb = variants.find((v) => v.color.trim() === c && v.imageUrl)?.imageUrl
                    return (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={c === color}
                        aria-label={available ? c : `${c}, sold out`}
                        onClick={() => chooseColor(c)}
                        className={`${chip(c === color, available)} ${thumb ? 'pl-1.5' : ''}`}
                      >
                        {thumb && (
                          <img src={thumb} alt="" width={32} height={32} className="w-8 h-8 rounded-full object-cover" />
                        )}
                        {c}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            )}

            {sizes.length > 0 && (
              <fieldset className="mt-5">
                <legend className="text-sm text-[#7A5340]">
                  {sizeLabel}: <span className="font-semibold text-[#4F4140]">{size}</span>
                </legend>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {sizes.map((s) => {
                    const available = sizeInStock(s)
                    const v = match(colors.length > 0 ? color : '', s)
                    const sizePrice = v ? salePriceOf(product, v) : null
                    return (
                      <button
                        key={s}
                        type="button"
                        aria-pressed={s === size}
                        aria-label={`${s}${sizePrice !== null && pricesVaryBySize ? `, ${formatNaira(sizePrice)}` : ''}${
                          available ? '' : ', not available in this flavour'
                        }`}
                        onClick={() => setSize(s)}
                        className={`${chip(s === size, available)} ${pricesVaryBySize ? 'flex-col !gap-0 py-1.5 leading-tight' : ''}`}
                      >
                        <span>{s}</span>
                        {/* Bigger sizes can cost more: show each size's price right on it. */}
                        {pricesVaryBySize && sizePrice !== null && (
                          <span className={`text-xs tabular-nums no-underline ${s === size ? 'text-white/80' : 'text-[#7A5340]'}`}>
                            {formatNaira(sizePrice)}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            )}

            <p className="mt-5 text-sm min-h-[20px]" aria-live="polite">
              {!selected ? (
                <span className="text-[#B42318]">This combination isn&apos;t made. Choose another option.</span>
              ) : stock <= 0 ? (
                <span className="text-[#B42318]">Sold out in this option.</span>
              ) : stock <= 2 ? (
                <span className="font-medium text-[#8A6A12]">Only {stock} left</span>
              ) : (
                <span className="text-[#7A5340]">Available to order</span>
              )}
            </p>

            {product.description && (
              <p className="mt-4 text-sm text-[#7A5340] leading-relaxed">{product.description}</p>
            )}

            <div className="mt-auto pt-6">
            <button
              type="button"
              disabled={!canAdd}
              onClick={() => selected && onAdd(product, selected)}
              className="w-full min-h-[48px] px-6 rounded-xl bg-[#BD4935] hover:bg-[#3B2F2E] active:bg-[#2C2221] text-white text-sm font-semibold tracking-wide transition-colors duration-150 disabled:bg-[#EAD5CE] disabled:text-[#8C624D] disabled:cursor-not-allowed"
            >
              {canAdd ? `Add to basket · ${formatNaira(price)}` : 'Unavailable'}
            </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
