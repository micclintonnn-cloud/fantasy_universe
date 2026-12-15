'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Compass, Menu, X, ChevronDown } from 'lucide-react';
import { UNIVERSE_NAME, PROTAGONIST_NAME, VESSEL_NAME } from '@/config/site';

export interface CinematicNavbarProps {
  onOpenExplore?: () => void;
}

const EXPLORE_LINKS = [
  { name: `Discover ${UNIVERSE_NAME}`, href: '/' },
  { name: `Meet ${PROTAGONIST_NAME}`, href: '/characters/protagonist' },
  { name: VESSEL_NAME, href: '/#stormrunner' },
  { name: 'Dawnreach Harbour', href: '/dawnreach-harbour' },
  { name: 'Books', href: '/trilogy' },
];

const JOIN_LINKS = [
  { name: 'Visa to Lorvia', href: '/#visa-to-lorvia' },
  { name: 'Explorers Guild', href: '/guild' },
  { name: 'Horizon Dispatch', href: '/dispatch' },
  { name: 'News & Updates', href: '/news' },
  { name: 'Contact Lorvia', href: '/contact' },
];

export const CinematicNavbar: React.FC<CinematicNavbarProps> = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 36);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-lorvia-navyDeep/95 backdrop-blur-md border-b border-lorvia-gold/25 py-3 shadow-lg'
          : 'bg-lorvia-navyDeep/70 backdrop-blur-sm border-b border-lorvia-gold/10 py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group min-w-0">
          <div className="w-9 h-9 rounded-lg bg-lorvia-navyLight border border-lorvia-gold/50 flex items-center justify-center text-lorvia-gold group-hover:border-lorvia-goldLight transition-colors flex-shrink-0">
            <Compass className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="font-cinzel text-base sm:text-lg font-bold tracking-widest text-lorvia-parchment group-hover:text-lorvia-goldLight transition-colors block truncate">
              {UNIVERSE_NAME.toUpperCase()}
            </span>
            <span className="text-[10px] font-mono tracking-wider text-lorvia-stormlight hidden sm:block">
              LORVIA.IN
            </span>
          </div>
        </Link>

        {/* Desktop Sitemap Navigation */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6">
          {/* Explore the Universe Dropdown */}
          <div className="relative group">
            <button
              type="button"
              className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-lorvia-parchment/90 hover:text-lorvia-goldLight py-2"
            >
              <span>Explore the Universe</span>
              <ChevronDown className="w-3.5 h-3.5 text-lorvia-gold" />
            </button>
            <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-all absolute left-0 top-full pt-2 w-56">
              <div className="rounded-xl bg-lorvia-navyDeep border border-lorvia-gold/30 shadow-abyss-depth py-2">
                {EXPLORE_LINKS.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    className="block px-4 py-2.5 text-xs font-medium text-lorvia-parchment hover:bg-lorvia-teal/40 hover:text-lorvia-goldLight transition-colors"
                  >
                    {link.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Join the Adventure Dropdown */}
          <div className="relative group">
            <button
              type="button"
              className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-lorvia-parchment/90 hover:text-lorvia-goldLight py-2"
            >
              <span>Join the Adventure</span>
              <ChevronDown className="w-3.5 h-3.5 text-lorvia-gold" />
            </button>
            <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-all absolute left-0 top-full pt-2 w-56">
              <div className="rounded-xl bg-lorvia-navyDeep border border-lorvia-gold/30 shadow-abyss-depth py-2">
                {JOIN_LINKS.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    className="block px-4 py-2.5 text-xs font-medium text-lorvia-parchment hover:bg-lorvia-teal/40 hover:text-lorvia-goldLight transition-colors"
                  >
                    {link.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <Link
            href="/atlas"
            className="text-xs font-medium text-lorvia-stormlight hover:text-lorvia-parchment transition-colors py-2"
          >
            World Atlas
          </Link>
          <Link
            href="/legal"
            className="text-xs font-medium text-lorvia-parchment/80 hover:text-lorvia-goldLight transition-colors py-2"
          >
            Legal &amp; Terms
          </Link>
        </nav>

        {/* Action Button */}
        <div className="hidden sm:flex items-center gap-3">
          <Link
            href="/#visa-to-lorvia"
            className="px-4 py-2.5 min-h-[40px] rounded-lg bg-lorvia-gold hover:bg-lorvia-goldLight text-lorvia-navy font-bold text-xs tracking-wider uppercase transition-all shadow-gold-glow inline-flex items-center justify-center"
          >
            Visa to Lorvia
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="w-11 h-11 flex items-center justify-center text-lorvia-parchment hover:text-lorvia-goldLight border border-lorvia-gold/35 rounded-lg bg-lorvia-navyLight transition-colors"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-lorvia-gold/25 bg-lorvia-navyDeep/98 backdrop-blur-xl px-4 sm:px-6 py-5 space-y-5 shadow-2xl max-h-[80vh] overflow-y-auto">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest text-lorvia-stormlight mb-2">
              Explore the Universe
            </p>
            <div className="space-y-1">
              {EXPLORE_LINKS.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-sm font-medium text-lorvia-parchment hover:text-lorvia-goldLight py-2 border-b border-white/5"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest text-lorvia-gold mb-2">
              Join the Adventure
            </p>
            <div className="space-y-1">
              {JOIN_LINKS.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-sm font-medium text-lorvia-parchment hover:text-lorvia-goldLight py-2 border-b border-white/5"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <Link
              href="/legal"
              onClick={() => setMobileMenuOpen(false)}
              className="text-xs font-medium text-lorvia-stormlight py-2"
            >
              Legal, Privacy &amp; Collectible Terms
            </Link>
            <Link
              href="/#visa-to-lorvia"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-3 min-h-[44px] rounded-lg bg-lorvia-gold hover:bg-lorvia-goldLight text-lorvia-navy font-bold text-xs tracking-wider uppercase"
            >
              Apply for Explorer Visa
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
