'use client';

import { useState, useEffect } from 'react';
import { Sparkles, HeartPulse, ShoppingBag, MessageCircle, Cake, CheckCircle2, Loader2, X } from 'lucide-react';
import type { Product, ProductVariant } from '@/types/store';
import {
  BESPOKE_CAKE_TYPES,
  BESPOKE_FLAVORS,
  DEFAULT_PRODUCTS,
  DEFAULT_STORE_SETTINGS,
  formatNaira,
} from '@/lib/defaults';
import { fetchProducts, createBespokeRequest, fetchStoreSettings } from '@/lib/storeService';
import { useCatalog } from '@/lib/useCatalog';
import { sizeLabelFor, collectionName } from '@/lib/catalog';
import { hasVariants, uniqueOptions } from '@/lib/variants';
import { isOnSale, salePriceRange } from '@/lib/discounts';
import { useCart } from '@/context/CartContext';
import { ProductOptionsDialog } from '@/components/ProductOptionsDialog';
import { PriceTag } from '@/components/PriceTag';
import { PhoneField } from '@/components/PhoneField';
import { DEFAULT_COUNTRY, parsePhoneForCountry } from '@/lib/phone';

const DEFAULT_GRADIENTS = [
  'from-[#BD4935] to-[#9A684D]',
  'from-[#9A684D] to-[#BD4935]',
  'from-[#4F4140] to-[#9A684D]',
  'from-emerald-800 to-teal-950',
];

export default function Menu() {
  const { addItem, setDrawerOpen, showToast } = useCart();
  const { catalog } = useCatalog();
  const [productList, setProductList] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [activeCategoryId, setActiveCategoryId] = useState<string>('bestseller');
  const [optionsProduct, setOptionsProduct] = useState<Product | null>(null);
  const [whatsappNumber, setWhatsappNumber] = useState(DEFAULT_STORE_SETTINGS.whatsappNumber);

  // Custom Cake / Clinical Formulation Request Modal
  const [bespokeOpen, setBespokeOpen] = useState(false);
  const [bespokeName, setBespokeName] = useState('');
  const [bespokePhone, setBespokePhone] = useState('');
  const [bespokeCountry, setBespokeCountry] = useState(DEFAULT_COUNTRY);
  const [bespokeShape, setBespokeShape] = useState(BESPOKE_CAKE_TYPES[1].name);
  const [bespokeFlavor, setBespokeFlavor] = useState(BESPOKE_FLAVORS[0].name);
  const [bespokeNotes, setBespokeNotes] = useState('');
  const [bespokeSubmitting, setBespokeSubmitting] = useState(false);
  const [bespokeError, setBespokeError] = useState('');
  const [bespokeSubmitted, setBespokeSubmitted] = useState(false);

  // Fetch live products and WhatsApp number from Firestore (or local demo store)
  useEffect(() => {
    fetchProducts(false)
      .then((live) => {
        if (Array.isArray(live) && live.length > 0) {
          setProductList(live);
        }
      })
      .catch((err) => {
        console.warn('Using seeded bakery catalog:', err);
      });

    fetchStoreSettings()
      .then((cfg) => {
        if (cfg?.whatsappNumber) setWhatsappNumber(cfg.whatsappNumber);
      })
      .catch(() => {});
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

  const selectedBespokeType = BESPOKE_CAKE_TYPES.find((t) => t.name === bespokeShape);
  const selectedBespokeFlavor = BESPOKE_FLAVORS.find((f) => f.name === bespokeFlavor);
  const estimatedBespokePrice = (selectedBespokeType?.price ?? 0) + (selectedBespokeFlavor?.extra ?? 0);

  async function handleBespokeSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBespokeError('');
    if (!bespokeName.trim()) {
      setBespokeError('Please enter your name.');
      return;
    }
    const parsedPhone = parsePhoneForCountry(bespokeCountry, bespokePhone);
    if (!parsedPhone.ok) {
      setBespokeError(parsedPhone.error);
      return;
    }
    setBespokeSubmitting(true);
    try {
      await createBespokeRequest({
        customerName: bespokeName.trim(),
        customerPhone: parsedPhone.e164,
        shape: bespokeShape,
        beadColour: bespokeFlavor,
        estimatedPrice: estimatedBespokePrice,
        notes: bespokeNotes.trim(),
      });
      setBespokeSubmitted(true);
      showToast('Custom request sent! We will reach out shortly.');
    } catch {
      setBespokeError('Could not submit right now. Please try again or message us on WhatsApp.');
    } finally {
      setBespokeSubmitting(false);
    }
  }

  return (
    <section id="menu" className="py-24 px-4 sm:px-6 lg:px-8 bg-brand-cream relative">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="text-brand-brown font-body text-xs font-semibold tracking-widest uppercase mb-3">
            Crafted With Scientific Dexterity
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-brand-dark mb-4">
            Our Two-Wing Menu
          </h2>
          {/* Brand double line accent */}
          <div className="w-24 mx-auto space-y-1 my-4 opacity-75">
            <div className="h-0.5 w-full bg-brand-red" />
            <div className="h-0.5 w-full bg-brand-red" />
          </div>
          <p className="text-base sm:text-lg text-brand-brown font-body max-w-2xl mx-auto">
            Choose between our daily indulgence bestsellers and our dietitian-led clinical therapeutic line.
            Add directly to your basket for bank-transfer checkout or request a custom bake.
          </p>

          {/* Dynamic Category Tab Selector */}
          <div className="mt-8 inline-flex flex-wrap justify-center gap-1.5 p-1.5 rounded-full bg-white shadow-soft border border-brand-rose/30">
            {catalog.categories.map((cat) => {
              const isClinical = cat.id === 'clinical';
              const isActive = activeCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  id={isClinical ? 'clinical' : undefined}
                  type="button"
                  onClick={() => setActiveCategoryId(cat.id)}
                  className={`flex items-center gap-2 px-5 sm:px-6 py-3 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                    isActive
                      ? isClinical
                        ? 'bg-emerald-800 text-white shadow-sm'
                        : 'bg-brand-red text-white shadow-sm'
                      : isClinical
                      ? 'text-brand-dark hover:text-emerald-800'
                      : 'text-brand-dark hover:text-brand-red'
                  }`}
                >
                  {isClinical ? (
                    <HeartPulse className={`w-4 h-4 ${isActive ? 'text-emerald-300' : 'text-emerald-700'}`} />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-brand-rose/30 p-12 text-center space-y-4 max-w-xl mx-auto">
            <Cake className="w-10 h-10 text-brand-red mx-auto" />
            <p className="font-display text-2xl font-bold text-brand-dark">No bakes in this section yet</p>
            <p className="text-sm text-brand-brown">
              Check another menu tab or send us a custom cake / dietary request below.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
                `Hello Bextery Bites! I would like to inquire about "${product.name}".`
              )}`;

              return (
                <div
                  key={product.id}
                  className="bg-white rounded-3xl shadow-soft overflow-hidden border border-brand-rose/20 flex flex-col justify-between hover:shadow-warm transition-all duration-300 group"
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
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/25" />
                        </div>
                      )}

                      <div className="flex justify-between items-start gap-2 relative z-10">
                        {product.tag ? (
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-black/40 backdrop-blur-xs px-3 py-1 rounded-full border border-white/20">
                            {product.tag}
                          </span>
                        ) : (
                          <span />
                        )}
                        <span className="text-xs font-semibold bg-white/20 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-white/10 shrink-0">
                          {range.min === range.max
                            ? formatNaira(range.min)
                            : `From ${formatNaira(range.min)}`}
                        </span>
                      </div>

                      <div className="relative z-10">
                        <h3 className="text-2xl font-display font-bold leading-tight drop-shadow-xs">
                          {product.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          {soldOut ? (
                            <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-red-600/90 text-white px-2.5 py-0.5 rounded-md shadow-xs">
                              Sold Out For Today
                            </span>
                          ) : product.stock <= 3 ? (
                            <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-amber-500/90 text-white px-2.5 py-0.5 rounded-md shadow-xs">
                              Only {product.stock} left today
                            </span>
                          ) : null}
                          {onSale && (
                            <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-brand-red text-white px-2.5 py-0.5 rounded-md shadow-xs">
                              Special Offer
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
                          <span className="text-[11px] text-brand-brown font-medium truncate">
                            {product.priceNote}
                          </span>
                        )}
                      </div>

                      <p className="text-brand-brown font-body text-xs sm:text-sm leading-relaxed">
                        {product.description}
                      </p>

                      {flavors.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          <div className="text-[11px] font-semibold text-brand-dark uppercase tracking-wider">
                            Available Flavors / Formulations:
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {flavors.map((flavor) => (
                              <span
                                key={flavor}
                                className="text-[11px] bg-brand-cream text-brand-dark px-2.5 py-1 rounded-md border border-brand-rose/30"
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
                      className={`flex-1 min-h-[46px] py-3 px-4 rounded-xl font-body font-semibold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                        soldOut
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : isClinical
                          ? 'bg-emerald-800 text-white hover:bg-emerald-900 cursor-pointer shadow-xs'
                          : 'bg-brand-red text-white hover:bg-brand-brown cursor-pointer shadow-xs'
                      }`}
                    >
                      <ShoppingBag className="w-4 h-4" />
                      {soldOut
                        ? 'Out of Stock'
                        : hasVariants(product)
                        ? 'Choose & Order'
                        : 'Add to Basket'}
                    </button>

                    <a
                      href={whatsappOrderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Ask about ${product.name} on WhatsApp`}
                      title="Inquire on WhatsApp"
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

        {/* Custom Cake & Clinical Consultation CTA Banner */}
        <div className="mt-14 bg-white rounded-3xl p-6 sm:p-8 border border-brand-rose/30 shadow-soft flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-brand-red">
              <Cake className="w-3.5 h-3.5" />
              Bespoke Celebration &amp; Clinical Formulations
            </span>
            <h3 className="text-2xl sm:text-3xl font-display font-bold text-brand-dark">
              Need a custom tiered cake or tailored dietary bake?
            </h3>
            <p className="text-sm text-brand-brown leading-relaxed">
              Share your event date, cake theme, or diabetic/allergen-free dietary needs. Your request goes straight to our bakery desk for a tailored quote.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setBespokeSubmitted(false);
              setBespokeError('');
              setBespokeOpen(true);
            }}
            className="min-h-[48px] px-6 py-3 rounded-full bg-brand-dark hover:bg-brand-red text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm shrink-0 cursor-pointer"
          >
            Request Custom Bake
          </button>
        </div>

        {/* Variant / Options Picker Dialog */}
        <ProductOptionsDialog
          product={optionsProduct}
          eyebrow={optionsProduct ? collectionName(optionsProduct, catalog) : undefined}
          sizeLabel={optionsProduct ? sizeLabelFor(optionsProduct, catalog) : 'Size / Pack'}
          onClose={() => setOptionsProduct(null)}
          onAdd={handleAddVariant}
        />

        {/* Custom Cake / Clinical Request Modal */}
        {bespokeOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Request a custom bake"
            onClick={() => !bespokeSubmitting && setBespokeOpen(false)}
          >
            <div
              className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-2xl border border-brand-rose/30"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start border-b border-brand-rose/20 pb-4">
                <div>
                  <span className="text-[11px] font-bold text-brand-red uppercase tracking-wider">
                    Bextery Bites Custom Desk
                  </span>
                  <h3 className="text-2xl font-display font-bold text-brand-dark">
                    Custom Cake &amp; Dietary Request
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setBespokeOpen(false)}
                  aria-label="Close request form"
                  className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-brand-brown hover:text-brand-dark hover:bg-brand-cream"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {bespokeSubmitted ? (
                <div className="py-6 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="font-display text-2xl font-bold text-brand-dark">Request Received</h4>
                  <p className="text-sm text-brand-brown">
                    Thank you, <strong>{bespokeName}</strong>! Our team has logged your request and will message you on WhatsApp with confirmation and final pricing.
                  </p>
                  <button
                    type="button"
                    onClick={() => setBespokeOpen(false)}
                    className="min-h-[44px] px-6 rounded-full bg-brand-red text-white text-xs font-semibold uppercase tracking-wider"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleBespokeSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="bespoke-name" className="block text-xs font-bold uppercase tracking-wider text-brand-dark mb-1">
                      Your Name
                    </label>
                    <input
                      id="bespoke-name"
                      type="text"
                      required
                      value={bespokeName}
                      onChange={(e) => setBespokeName(e.target.value)}
                      placeholder="e.g. Amina Adeyemi"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-brand-rose/50 bg-brand-cream/40 text-sm text-brand-dark"
                    />
                  </div>

                  <PhoneField
                    id="bespoke-phone"
                    label="WhatsApp / Phone Number"
                    country={bespokeCountry}
                    value={bespokePhone}
                    onCountryChange={setBespokeCountry}
                    onChange={setBespokePhone}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="bespoke-type" className="block text-xs font-bold uppercase tracking-wider text-brand-dark mb-1">
                        Bake / Diet Type
                      </label>
                      <select
                        id="bespoke-type"
                        value={bespokeShape}
                        onChange={(e) => setBespokeShape(e.target.value)}
                        className="w-full min-h-[44px] px-3 rounded-xl border border-brand-rose/50 bg-brand-cream/40 text-sm text-brand-dark"
                      >
                        {BESPOKE_CAKE_TYPES.map((t) => (
                          <option key={t.id} value={t.name}>
                            {t.name} ({formatNaira(t.price)})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="bespoke-flavor" className="block text-xs font-bold uppercase tracking-wider text-brand-dark mb-1">
                        Flavor / Formulation
                      </label>
                      <select
                        id="bespoke-flavor"
                        value={bespokeFlavor}
                        onChange={(e) => setBespokeFlavor(e.target.value)}
                        className="w-full min-h-[44px] px-3 rounded-xl border border-brand-rose/50 bg-brand-cream/40 text-sm text-brand-dark"
                      >
                        {BESPOKE_FLAVORS.map((f) => (
                          <option key={f.id} value={f.name}>
                            {f.name}
                            {f.extra > 0 ? ` (+${formatNaira(f.extra)})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="bespoke-notes" className="block text-xs font-bold uppercase tracking-wider text-brand-dark mb-1">
                      Inscription, Event Date &amp; Dietary Notes
                    </label>
                    <textarea
                      id="bespoke-notes"
                      rows={3}
                      value={bespokeNotes}
                      onChange={(e) => setBespokeNotes(e.target.value)}
                      placeholder="e.g. Happy 30th Birthday! Delivery to Bodija on Saturday, sugar-free preferred..."
                      className="w-full p-3 rounded-xl border border-brand-rose/50 bg-brand-cream/40 text-sm text-brand-dark"
                    />
                  </div>

                  <div className="p-3.5 rounded-xl bg-brand-cream flex items-center justify-between text-sm">
                    <span className="text-brand-brown font-medium">Estimated starting price</span>
                    <span className="font-bold text-brand-dark">{formatNaira(estimatedBespokePrice)}</span>
                  </div>

                  {bespokeError && (
                    <p role="alert" className="text-xs font-semibold text-red-700">
                      {bespokeError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={bespokeSubmitting}
                    className="w-full min-h-[48px] rounded-xl bg-brand-red hover:bg-brand-brown text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    {bespokeSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {bespokeSubmitting ? 'Sending Request...' : 'Submit Custom Request'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
