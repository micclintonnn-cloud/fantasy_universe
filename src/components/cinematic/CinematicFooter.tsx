'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Compass, ArrowUp, CheckCircle2 } from 'lucide-react';
import {
  UNIVERSE_NAME,
  PROTAGONIST_NAME,
  VESSEL_NAME,
  SITE_CONFIG,
  LEGAL_CONFIG,
  FICTIONAL_COLLECTIBLE_DISCLAIMER,
} from '@/config/site';

export const CinematicFooter: React.FC = () => {
  const [email, setEmail] = useState('');
  const [optInConfirmed, setOptInConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/dispatch/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, optInConfirmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Could not record subscription.');
      } else {
        setStatusMessage(
          data.subscription?.notice ||
            'Your Horizon Dispatch opt-in has been recorded.'
        );
        setEmail('');
        setOptInConfirmed(false);
      }
    } catch {
      setErrorMessage('Network error while submitting. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCookiePreferences = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('lorvia:open-cookie-preferences'));
    }
  };

  return (
    <footer className="relative bg-lorvia-navyDeep text-lorvia-parchment pt-16 pb-12 border-t border-lorvia-gold/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Prominent Fictional Collectible Notice (LGL-004) */}
        <div className="mb-12 p-4 sm:p-5 rounded-xl bg-lorvia-navy border border-lorvia-gold/30 text-xs text-lorvia-parchment/85 leading-relaxed">
          <p className="font-cinzel text-lorvia-gold font-semibold tracking-wider uppercase mb-1">
            Fictional Collectible Notice
          </p>
          <p>{FICTIONAL_COLLECTIBLE_DISCLAIMER}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b border-white/10">
          {/* Brand Info (4 cols) */}
          <div className="md:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3 group min-w-0">
              <div className="w-10 h-10 rounded-xl bg-lorvia-navyLight border border-lorvia-gold/40 flex items-center justify-center text-lorvia-gold flex-shrink-0">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <span className="font-cinzel text-xl font-bold tracking-widest text-white block">
                  {UNIVERSE_NAME.toUpperCase()}
                </span>
                <span className="text-[11px] font-serif italic text-lorvia-goldLight">
                  {SITE_CONFIG.taglines.secondary}
                </span>
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-lorvia-parchment/80 leading-relaxed max-w-sm">
              A maritime fantasy universe of explorers, ancient secrets, and a world shaped by connection.
            </p>
            <p className="text-xs font-mono text-lorvia-stormlight">
              Contact: {LEGAL_CONFIG.contactEmail}
            </p>
          </div>

          {/* Explore the Universe (2 cols) */}
          <div className="md:col-span-2 space-y-3">
            <p className="text-xs font-mono text-lorvia-gold uppercase tracking-wider">
              Explore the Universe
            </p>
            <ul className="space-y-1.5 text-xs sm:text-sm text-lorvia-parchment/80">
              <li><Link href="/" className="hover:text-lorvia-goldLight block py-1">Discover {UNIVERSE_NAME}</Link></li>
              <li><Link href="/characters/protagonist" className="hover:text-lorvia-goldLight block py-1">Meet {PROTAGONIST_NAME}</Link></li>
              <li><Link href="/#stormrunner" className="hover:text-lorvia-goldLight block py-1">{VESSEL_NAME}</Link></li>
              <li><Link href="/dawnreach-harbour" className="hover:text-lorvia-goldLight block py-1">Dawnreach Harbour</Link></li>
              <li><Link href="/trilogy" className="hover:text-lorvia-goldLight block py-1">Books</Link></li>
            </ul>
          </div>

          {/* Join & Legal (2 cols) */}
          <div className="md:col-span-2 space-y-3">
            <p className="text-xs font-mono text-lorvia-gold uppercase tracking-wider">
              Join &amp; Governance
            </p>
            <ul className="space-y-1.5 text-xs sm:text-sm text-lorvia-parchment/80">
              <li><Link href="/#visa-to-lorvia" className="hover:text-lorvia-goldLight block py-1">Visa to Lorvia</Link></li>
              <li><Link href="/guild" className="hover:text-lorvia-goldLight block py-1">Explorers Guild</Link></li>
              <li><Link href="/news" className="hover:text-lorvia-goldLight block py-1">News &amp; Updates</Link></li>
              <li><Link href="/contact" className="hover:text-lorvia-goldLight block py-1">Contact &amp; Grievance</Link></li>
              <li><Link href="/legal" className="hover:text-lorvia-goldLight block py-1">Terms &amp; Privacy</Link></li>
            </ul>
          </div>

          {/* Horizon Dispatch (4 cols) */}
          <div className="md:col-span-4 space-y-3">
            <p className="text-xs font-mono text-lorvia-stormlight uppercase tracking-wider">
              The Horizon Dispatch
            </p>
            <p className="text-xs text-lorvia-parchment/80 leading-relaxed">
              Optional letters from beyond the horizon: exclusive stories, worldbuilding insights, and creator notes.
            </p>

            {statusMessage ? (
              <div className="p-3 rounded-xl bg-lorvia-teal/30 border border-lorvia-stormlight/40 text-xs text-lorvia-parchment flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-lorvia-gold flex-shrink-0 mt-0.5" />
                <span>{statusMessage}</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-2.5">
                <div className="flex flex-col sm:flex-row gap-2">
                  <label htmlFor="footer-dispatch-email" className="sr-only">
                    Email address for The Horizon Dispatch
                  </label>
                  <input
                    id="footer-dispatch-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="explorer@example.com"
                    required
                    className="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-lg bg-lorvia-navy border border-lorvia-gold/30 text-xs text-white placeholder-lorvia-parchment/45 focus:outline-none focus:border-lorvia-gold"
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2.5 min-h-[44px] rounded-lg bg-lorvia-gold hover:bg-lorvia-goldLight text-lorvia-navy font-bold text-xs tracking-wider uppercase transition-colors disabled:opacity-60"
                  >
                    {isSubmitting ? 'Saving...' : 'Subscribe'}
                  </button>
                </div>

                <label
                  htmlFor="footer-dispatch-optin"
                  className="flex items-start gap-2 text-[11px] text-lorvia-parchment/80 cursor-pointer"
                >
                  <input
                    id="footer-dispatch-optin"
                    type="checkbox"
                    checked={optInConfirmed}
                    onChange={(e) => setOptInConfirmed(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-lorvia-gold/50 bg-lorvia-navy text-lorvia-gold focus:ring-lorvia-stormlight"
                  />
                  <span>
                    Optional: I would like to receive The Horizon Dispatch and Lorvia promotional updates.
                  </span>
                </label>

                {errorMessage && (
                  <p role="alert" className="text-[11px] text-amber-300">
                    {errorMessage}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-lorvia-parchment/65 gap-4 text-center sm:text-left">
          <div className="space-y-1">
            <p>
              &copy; {new Date().getFullYear()} {UNIVERSE_NAME} Universe &bull; {LEGAL_CONFIG.operatorName}.
            </p>
            <p className="text-[11px] text-lorvia-parchment/50">
              V105 Campaign Preview &bull; Draft legal notices pending verification before publication.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openCookiePreferences}
              className="min-h-[44px] px-3 py-2 rounded-lg hover:text-lorvia-goldLight hover:bg-white/5 transition-colors underline"
            >
              Cookie Preferences
            </button>
            <button
              type="button"
              onClick={scrollToTop}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg hover:text-white hover:bg-white/5 transition-colors"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5 text-lorvia-gold" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
