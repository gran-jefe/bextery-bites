'use client';

import { useState, useEffect } from 'react';
import { Menu, X, ShoppingBag, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useIsAdmin } from '@/lib/useIsAdmin';

const navLinks = [
  { label: 'Bestsellers', href: '/#menu' },
  { label: 'Clinical Nutrition', href: '/#clinical' },
  { label: 'Our Story', href: '/#about' },
  { label: 'Track Order', href: '/track' },
];

export default function Navbar() {
  const pathname = usePathname();
  const { totalCount, setDrawerOpen } = useCart();
  const isAdmin = useIsAdmin();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Do not render website navbar on admin dashboard pages
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const handleNavClick = () => {
    setIsMobileMenuOpen(false);
  };

  const isSubPage = pathname !== '/';

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 w-full z-50 transition-all duration-300 ${
          isScrolled || isSubPage
            ? 'bg-brand-cream/95 backdrop-blur-md shadow-soft border-b border-brand-rose/20'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Real Full Brand Logo with Icon & Text */}
            <Link
              href="/"
              className="flex items-center group transition-all"
            >
              <div className="h-10 sm:h-11 w-auto group-hover:scale-[1.02] transition-transform flex items-center">
                <Image
                  src="/brand-real-logo-colored.png"
                  alt="Bextery Bites"
                  width={180}
                  height={45}
                  className="h-9 sm:h-10 w-auto object-contain"
                  priority
                />
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-7">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="font-body text-xs font-semibold text-brand-dark uppercase tracking-wider hover:text-brand-red transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Right side CTAs */}
            <div className="hidden md:flex items-center gap-3">
              <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-100/80 px-3 py-1 rounded-full border border-emerald-300">
                100% Halal &amp; Tayyib
              </span>

              {isAdmin && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-brand-rose bg-white text-brand-dark hover:border-brand-red hover:text-brand-red text-xs font-semibold transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-red" />
                  Admin
                </Link>
              )}

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label={`Open order basket${totalCount > 0 ? `, ${totalCount} items` : ''}`}
                className="relative inline-flex items-center gap-2 px-5 py-2.5 bg-brand-red text-white text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-brand-brown transition-all shadow-sm cursor-pointer min-h-[44px]"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Basket</span>
                {totalCount > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-white text-brand-red text-[11px] font-bold inline-flex items-center justify-center tabular-nums">
                    {totalCount}
                  </span>
                )}
              </button>
            </div>

            {/* Mobile Right Controls: Basket + Menu Toggle */}
            <div className="flex md:hidden items-center gap-2">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label={`Open order basket${totalCount > 0 ? `, ${totalCount} items` : ''}`}
                className="relative min-w-[44px] min-h-[44px] rounded-full bg-brand-red text-white flex items-center justify-center shadow-xs"
              >
                <ShoppingBag className="w-4 h-4" />
                {totalCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-brand-dark text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {totalCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-brand-dark hover:text-brand-red transition-colors"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 top-20 z-40 bg-brand-cream md:hidden">
          <div className="p-6 space-y-6">
            <div className="flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={handleNavClick}
                  className="font-body text-base font-medium text-brand-dark uppercase tracking-wide hover:text-brand-red transition-colors block py-1"
                >
                  {link.label}
                </Link>
              ))}
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={handleNavClick}
                  className="font-body text-base font-semibold text-brand-red uppercase tracking-wide flex items-center gap-2 py-1"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin Dashboard
                </Link>
              )}
            </div>
            <div className="pt-2 space-y-3">
              <span className="inline-block text-[11px] font-semibold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300">
                100% Halal &amp; Pure (Tayyib)
              </span>
              <button
                type="button"
                onClick={() => {
                  handleNavClick();
                  setDrawerOpen(true);
                }}
                className="w-full min-h-[48px] text-center px-6 py-3 bg-brand-red text-white font-body font-semibold rounded-full hover:bg-brand-brown transition-colors text-sm uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                View Basket ({totalCount})
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
