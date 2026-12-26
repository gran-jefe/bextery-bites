'use client';

import { useState, useEffect } from 'react';
import { Menu, X, ShoppingBag, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { SectionLink } from '@/components/SectionLink';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useIsAdmin } from '@/lib/useIsAdmin';

const navLinks = [
  { label: 'Menu', href: '/#menu' },
  { label: 'Custom cakes', href: '/custom-order' },
  { label: 'Clinical bakes', href: '/#clinical' },
  { label: 'Our story', href: '/#about' },
  { label: 'Track order', href: '/track' },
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

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileMenuOpen]);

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
        className={`fixed top-0 left-0 right-0 w-full z-50 transition-colors duration-200 ${
          isScrolled || isSubPage
            ? 'bg-brand-cream border-b border-brand-rose/60'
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
                <SectionLink
                  key={link.href}
                  href={link.href}
                  className="inline-flex items-center min-h-[44px] font-body text-sm font-semibold text-brand-dark hover:text-brand-red transition-colors"
                >
                  {link.label}
                </SectionLink>
              ))}
            </div>

            {/* Right side CTAs */}
            <div className="hidden lg:flex items-center gap-3">

              {isAdmin && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-full border border-brand-rose bg-white text-brand-dark hover:border-brand-red hover:text-brand-red text-xs font-semibold transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-red" />
                  Admin
                </Link>
              )}

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label={`Open order basket${totalCount > 0 ? `, ${totalCount} items` : ''}`}
                className="relative inline-flex items-center gap-2 px-5 py-2.5 bg-brand-red text-white text-sm font-semibold rounded-full hover:bg-[#3B2F2E] transition-colors cursor-pointer min-h-[44px]"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Basket</span>
                {totalCount > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-white text-brand-red text-xs font-bold inline-flex items-center justify-center tabular-nums">
                    {totalCount}
                  </span>
                )}
              </button>
            </div>

            {/* Mobile Right Controls: Basket + Menu Toggle */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label={`Open order basket${totalCount > 0 ? `, ${totalCount} items` : ''}`}
                className="relative min-w-[44px] min-h-[44px] rounded-full bg-brand-red text-white flex items-center justify-center shadow-xs"
              >
                <ShoppingBag className="w-4 h-4" />
                {totalCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-brand-dark text-white text-xs font-bold flex items-center justify-center tabular-nums">
                    {totalCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-brand-dark hover:text-brand-red transition-colors"
                aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 top-20 z-40 bg-brand-cream lg:hidden overflow-y-auto">
          <div className="p-6 space-y-6">
            <div className="flex flex-col gap-4">
              {navLinks.map((link) => (
                <SectionLink
                  key={link.href}
                  href={link.href}
                  onClick={handleNavClick}
                  className="font-body text-lg font-medium text-brand-dark hover:text-brand-red transition-colors flex items-center min-h-[44px]"
                >
                  {link.label}
                </SectionLink>
              ))}
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={handleNavClick}
                  className="font-body text-lg font-semibold text-brand-red flex items-center gap-2 min-h-[44px]"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin
                </Link>
              )}
            </div>
            <div className="pt-2 space-y-3">
              <button
                type="button"
                onClick={() => {
                  handleNavClick();
                  setDrawerOpen(true);
                }}
                className="w-full min-h-[48px] text-center px-6 py-3 bg-brand-red text-white font-body font-semibold rounded-full hover:bg-brand-brown transition-colors text-sm flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                View basket ({totalCount})
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
