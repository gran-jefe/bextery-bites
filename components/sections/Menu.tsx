'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { HeartPulse, ShoppingBag, MessageCircle, Cake, WifiOff } from 'lucide-react';
import type { Product, ProductVariant } from '@/types/store';
import { formatNaira } from '@/lib/defaults';
import { fetchProducts } from '@/lib/storeService';
import { useStoreInfo } from '@/lib/useStoreInfo';
import { useCatalog } from '@/lib/useCatalog';
import { sizeLabelFor, collectionName } from '@/lib/catalog';
import { hasVariants, uniqueOptions } from '@/lib/variants';
import { isOnSale, salePriceRange } from '@/lib/discounts';
import { useCart } from '@/context/CartContext';
import { ProductOptionsDialog } from '@/components/ProductOptionsDialog';
import { PriceTag } from '@/components/PriceTag';

const DEFAULT_GRADIENTS = [
  'from-[#BD4935] to-[#9A684D]',
  'from-[#9A684D] to-[#BD4935]',
  'from-[#4F4140] to-[#9A684D]',
  'from-emerald-800 to-teal-950',
];

export default function Menu() {
  const { addItem, setDrawerOpen } = useCart();
  const { catalog } = useCatalog();
  const { whatsappNumber } = useStoreInfo();
  // Only ever the bakery's real menu: sample products must never be offered for sale.
  const [productList, setProductList] = useState<Product[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [activeCategoryId, setActiveCategoryId] = useState<string>('bestseller');
  const [optionsProduct, setOptionsProduct] = useState<Product | null>(null);

  const load = useCallback(() => {
    fetchProducts(false).then(
      (live) => {
        setProductList(live);
        setStatus('ready');
      },
      (err) => {
        console.error('Menu could not be loaded', err);
        setStatus('error');
      }
    );
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // "/#clinical" links open the clinical tab, not just scroll to it.
  useEffect(() => {
    const openFromHash = () => {
      if (window.location.hash === '#clinical') setActiveCategoryId('clinical');
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, []);

  // Keep activeCategoryId valid if admin renames/replaces categories
  useEffect(() => {
    if (catalog.categories.length > 0 && !catalog.categories.some((c) => c.id === activeCategoryId)) {
      setActiveCategoryId(catalog.categories[0].id);
    }
  }, [catalog.categories, activeCategoryId]);

  const filteredProducts = productList.filter((p) => {
    if (!p.active) return false;
    if (activeCategoryId === 'all') return true;
    return (p.categoryId || 'bestseller') === activeCategoryId;
  });

  const handleOrderAction = (product: Product) => {
    if (product.stock <= 0) return;
    if (hasVariants(product)) {
      setOptionsProduct(product);
    } else {
      addItem(product, 1);
      setDrawerOpen(true);
    }
  };

  const handleAddVariant = (product: Product, variant: ProductVariant) => {
    addItem(product, 1, variant);
    setOptionsProduct(null);
    setDrawerOpen(true);
  };

  return (
    <section id="menu" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-brand-cream relative">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 sm:mb-10">
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-brand-dark">Our menu</h2>
          <p className="mt-2 text-base text-[#7A5340] font-body max-w-2xl leading-relaxed">
            Add what you like to your basket. You choose the day and time at checkout.
          </p>

          {/* Dynamic Category Tab Selector */}
          <div className="mt-6 flex flex-wrap gap-2">
            {catalog.categories.map((cat) => {
              const isClinical = cat.id === 'clinical';
              const isActive = activeCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  id={isClinical ? 'clinical' : undefined}
                  type="button"
                  onClick={() => setActiveCategoryId(cat.id)}
                  aria-pressed={isActive}
                  className={`flex items-center gap-2 min-h-[44px] px-5 rounded-full border text-sm font-semibold transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? isClinical
                        ? 'bg-emerald-800 border-emerald-800 text-white'
                        : 'bg-brand-red border-brand-red text-white'
                      : 'bg-white border-[#B89B95] text-brand-dark hover:border-brand-red'
                  }`}
                >
                  {isClinical && <HeartPulse className={`w-4 h-4 ${isActive ? 'text-emerald-300' : 'text-emerald-700'}`} aria-hidden="true" />}
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        {status === 'loading' ? (
          <div role="status" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <span className="sr-only">Loading the menu</span>
            {[0, 1, 2].map((i) => (
              <div key={i} aria-hidden="true" className="bg-white rounded-2xl border border-brand-rose/40 overflow-hidden animate-pulse">
                <div className="h-52 bg-[#EAD5CE]" />
                <div className="p-6 space-y-3">
                  <div className="h-4 w-1/3 rounded bg-[#F4E6E2]" />
                  <div className="h-4 w-full rounded bg-[#F4E6E2]" />
                  <div className="h-11 w-full rounded-xl bg-[#F4E6E2]" />
                </div>
              </div>
            ))}
          </div>
        ) : status === 'error' ? (
          <div role="alert" className="bg-white rounded-2xl border border-brand-rose p-8 sm:p-10 text-center space-y-4 max-w-xl mx-auto">
            <WifiOff className="w-8 h-8 text-brand-red mx-auto" aria-hidden="true" />
            <p className="font-display text-2xl font-bold text-brand-dark">We couldn&apos;t load the menu</p>
            <p className="text-sm text-[#7A5340]">Check your connection and try again, or order with us on WhatsApp.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setStatus('loading');
                  load();
                }}
                className="min-h-[44px] px-5 rounded-xl bg-brand-red hover:bg-[#3B2F2E] text-white text-sm font-semibold transition-colors"
              >
                Try again
              </button>
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-5 rounded-xl border border-[#B89B95] text-brand-dark text-sm font-semibold inline-flex items-center"
              >
                Message us
              </a>
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-brand-rose p-8 sm:p-10 text-center space-y-4 max-w-xl mx-auto">
            <Cake className="w-8 h-8 text-brand-red mx-auto" aria-hidden="true" />
            <p className="font-display text-2xl font-bold text-brand-dark">
              {productList.length === 0 ? 'Our menu is being updated' : 'Nothing in this section today'}
            </p>
            <p className="text-sm text-[#7A5340]">
              {productList.length === 0
                ? 'New bakes will be here soon. You can still order a custom cake.'
                : 'Try another section, or order a custom cake.'}
            </p>
            <Link
              href="/custom-order"
              className="min-h-[44px] px-5 rounded-xl bg-brand-red hover:bg-[#3B2F2E] text-white text-sm font-semibold inline-flex items-center transition-colors"
            >
              Order a custom cake
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product, index) => {
              const isClinical = product.categoryId === 'clinical';
              const soldOut = product.stock <= 0;
              const fallbackGradient =
                product.gradient ||
                (isClinical ? 'from-emerald-800 to-teal-950' : DEFAULT_GRADIENTS[index % 3]);
              const range = salePriceRange(product);
              const onSale = isOnSale(product);
              const flavors = hasVariants(product) ? uniqueOptions(product.variants, 'color') : [];
              const whatsappOrderUrl = `https://wa.me/${whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
                `Hello Bextery Bites! I have a question about "${product.name}".`
              )}`;

              return (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl overflow-hidden border border-brand-rose/60 flex flex-col justify-between"
                >
                  <div>
                    {/* Visual Header */}
                    <div
                      className={`w-full h-52 p-5 flex flex-col justify-between text-white relative overflow-hidden ${
                        !product.imageUrl ? `bg-gradient-to-br ${fallbackGradient}` : 'bg-gray-900'
                      }`}
                    >
                      {product.imageUrl && (
                        <div className="absolute inset-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/25" />
                        </div>
                      )}

                      <div className="flex justify-between items-start gap-2 relative z-10">
                        {product.tag ? (
                          <span className="text-xs font-semibold bg-black/55 px-2.5 py-1 rounded-md">
                            {product.tag}
                          </span>
                        ) : (
                          <span />
                        )}
                        <span className="text-xs font-semibold bg-black/55 px-2.5 py-1 rounded-md shrink-0">
                          {range.min === range.max
                            ? formatNaira(range.min)
                            : `From ${formatNaira(range.min)}`}
                        </span>
                      </div>

                      <div className="relative z-10">
                        <h3 className="text-2xl font-display font-bold leading-tight">
                          {product.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          {soldOut ? (
                            <span className="inline-block text-xs font-semibold bg-[#3B2F2E] text-white px-2.5 py-1 rounded-md">
                              Sold out today
                            </span>
                          ) : product.stock <= 3 ? (
                            <span className="inline-block text-xs font-semibold bg-amber-100 text-amber-950 px-2.5 py-1 rounded-md">
                              Only {product.stock} left today
                            </span>
                          ) : null}
                          {onSale && (
                            <span className="inline-block text-xs font-semibold bg-brand-red text-white px-2.5 py-1 rounded-md">
                              On sale
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Body Content */}
                    <div className="p-6 space-y-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <PriceTag
                          price={range.min}
                          listPrice={onSale ? range.listMin : undefined}
                          className="text-base font-bold text-brand-dark"
                        />
                        {product.priceNote && (
                          <span className="text-xs text-[#7A5340] font-medium truncate">
                            {product.priceNote}
                          </span>
                        )}
                      </div>

                      <p className="text-[#7A5340] font-body text-sm leading-relaxed">
                        {product.description}
                      </p>

                      {flavors.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          <div className="text-xs font-semibold text-brand-dark">
                            Flavours
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {flavors.map((flavor) => (
                              <span
                                key={flavor}
                                className="text-xs bg-brand-cream text-brand-dark px-2.5 py-1 rounded-md border border-brand-rose/30"
                              >
                                {flavor}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Footer Buttons */}
                  <div className="p-6 pt-0 flex items-center gap-2.5">
                    <button
                      type="button"
                      disabled={soldOut}
                      onClick={() => handleOrderAction(product)}
                      className={`flex-1 min-h-[46px] py-3 px-4 rounded-xl font-body font-semibold text-sm transition-colors duration-200 flex items-center justify-center gap-2 ${
                        soldOut
                          ? 'bg-[#F4E6E2] text-[#7A5340] cursor-not-allowed'
                          : isClinical
                          ? 'bg-emerald-800 text-white hover:bg-emerald-900 cursor-pointer'
                          : 'bg-brand-red text-white hover:bg-[#3B2F2E] cursor-pointer'
                      }`}
                    >
                      <ShoppingBag className="w-4 h-4" />
                      {soldOut
                        ? 'Sold out'
                        : hasVariants(product)
                        ? 'Choose options'
                        : 'Add to basket'}
                    </button>

                    <a
                      href={whatsappOrderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Ask about ${product.name} on WhatsApp`}
                      title="Ask on WhatsApp"
                      className="min-w-[46px] min-h-[46px] rounded-xl border border-brand-rose/50 bg-brand-cream/60 hover:bg-brand-cream text-brand-dark flex items-center justify-center transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-700" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-12 pt-8 border-t border-brand-rose flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="max-w-2xl">
            <h3 className="text-2xl font-display font-bold text-brand-dark">Planning a birthday, wedding or party?</h3>
            <p className="mt-1 text-sm sm:text-base text-[#7A5340] leading-relaxed">
              Tell us the date, size, flavour and message. We&apos;ll confirm the price on WhatsApp.
            </p>
          </div>
          <Link
            href="/custom-order"
            className="min-h-[48px] px-7 rounded-full border border-brand-red text-brand-red hover:bg-brand-red hover:text-white text-sm font-semibold inline-flex items-center justify-center transition-colors duration-200 shrink-0"
          >
            Order a custom cake
          </Link>
        </div>

        {/* Variant / Options Picker Dialog */}
        <ProductOptionsDialog
          product={optionsProduct}
          eyebrow={optionsProduct ? collectionName(optionsProduct, catalog) : undefined}
          sizeLabel={optionsProduct ? sizeLabelFor(optionsProduct, catalog) : 'Size / Pack'}
          onClose={() => setOptionsProduct(null)}
          onAdd={handleAddVariant}
        />
      </div>
    </section>
  );
}
