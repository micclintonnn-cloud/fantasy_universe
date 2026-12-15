'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import {
  COOKIE_CONSENT_STORAGE_KEY,
  CookiePreferences,
} from '@/lib/analytics';

export const CookieConsentBanner: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [optionalAnalytics, setOptionalAnalytics] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
      if (!saved) {
        setIsVisible(true);
      } else {
        const parsed = JSON.parse(saved) as Partial<CookiePreferences>;
        setOptionalAnalytics(Boolean(parsed.optionalAnalytics));
      }
    } catch {
      setIsVisible(true);
    }

    const handleOpenPreferences = () => {
      setShowPreferences(true);
      setIsVisible(true);
    };

    window.addEventListener('lorvia:open-cookie-preferences', handleOpenPreferences);
    return () =>
      window.removeEventListener('lorvia:open-cookie-preferences', handleOpenPreferences);
  }, []);

  const savePreferences = (allowOptionalAnalytics: boolean) => {
    const prefs: CookiePreferences = {
      essential: true,
      optionalAnalytics: allowOptionalAnalytics,
      updatedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage errors in restricted environments
    }
    setOptionalAnalytics(allowOptionalAnalytics);
    setIsVisible(false);
    setShowPreferences(false);
  };

  if (!isVisible) return null;

  return (
    <aside
      aria-label="Cookie and Analytics Notice"
      className="fixed bottom-4 left-4 right-4 z-50 max-w-3xl mx-auto rounded-2xl bg-lorvia-navyDeep/95 border border-lorvia-gold/40 shadow-abyss-depth backdrop-blur-xl p-4 sm:p-5 text-lorvia-parchment"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-lorvia-gold flex-shrink-0 mt-0.5" />
          <div className="space-y-1.5 text-xs sm:text-sm leading-relaxed">
            <p className="font-cinzel font-semibold text-lorvia-goldLight tracking-wide">
              Cookie &amp; Analytics Notice
            </p>
            <p className="text-lorvia-parchment/85">
              Lorvia uses essential browser storage to maintain website functionality and security.
              Initial explorer membership never requires consent to optional advertising or marketing tracking.{' '}
              <Link href="/legal#cookies" className="text-lorvia-stormlight underline hover:text-lorvia-goldLight">
                Read Cookie Notice
              </Link>
              .
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => savePreferences(false)}
          aria-label="Close and keep essential storage only"
          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-lorvia-parchment/70 hover:text-white hover:bg-white/5"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {showPreferences && (
        <div className="mt-4 pt-3 border-t border-lorvia-gold/20 space-y-3 text-xs">
          <div className="flex items-start justify-between gap-3 p-3 rounded-xl bg-lorvia-navy/80 border border-white/10">
            <div>
              <p className="font-semibold text-white">Essential Storage (Always Active)</p>
              <p className="text-lorvia-parchment/75">
                Required for core navigation, security, and saving your preference choices.
              </p>
            </div>
            <span className="font-mono text-[11px] text-lorvia-stormlight whitespace-nowrap">
              Required
            </span>
          </div>

          <label
            htmlFor="lorvia-optional-analytics-toggle"
            className="flex items-start justify-between gap-3 p-3 rounded-xl bg-lorvia-navy/80 border border-white/10 cursor-pointer"
          >
            <div>
              <span className="font-semibold text-white block">
                Optional Anonymous Usage Analytics
              </span>
              <span className="text-lorvia-parchment/75 block">
                Helps improve Lorvia without collecting personal names or emails. Off by default.
              </span>
            </div>
            <input
              id="lorvia-optional-analytics-toggle"
              type="checkbox"
              checked={optionalAnalytics}
              onChange={(e) => setOptionalAnalytics(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-lorvia-gold/60 bg-lorvia-navy text-lorvia-gold focus:ring-lorvia-stormlight"
            />
          </label>
        </div>
      )}

      <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={() => setShowPreferences(!showPreferences)}
          className="min-h-[40px] px-4 py-2 rounded-lg border border-lorvia-stormlight/40 text-xs font-medium text-lorvia-stormlight hover:bg-lorvia-teal/30 inline-flex items-center justify-center gap-1.5"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>{showPreferences ? 'Hide Preferences' : 'Manage Preferences'}</span>
        </button>

        {showPreferences ? (
          <button
            type="button"
            onClick={() => savePreferences(optionalAnalytics)}
            className="min-h-[40px] px-5 py-2 rounded-lg bg-lorvia-gold hover:bg-lorvia-goldLight text-lorvia-navy font-bold text-xs uppercase tracking-wider"
          >
            Save Preferences
          </button>
        ) : (
          <button
            type="button"
            onClick={() => savePreferences(false)}
            className="min-h-[40px] px-5 py-2 rounded-lg bg-lorvia-gold hover:bg-lorvia-goldLight text-lorvia-navy font-bold text-xs uppercase tracking-wider"
          >
            Essential Only
          </button>
        )}
      </div>
    </aside>
  );
};
