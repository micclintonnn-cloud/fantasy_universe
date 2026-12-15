'use client';

import React, { useState } from 'react';
import { Mail, BookOpen, Compass, ScrollText, Users, Sparkles, CheckCircle2 } from 'lucide-react';
import { CinematicNavbar } from '@/components/cinematic/CinematicNavbar';
import { CinematicFooter } from '@/components/cinematic/CinematicFooter';
import { UNIVERSE_NAME } from '@/config/site';

const DISPATCH_BENEFITS = [
  { label: 'Exclusive stories & lore', icon: BookOpen },
  { label: 'Worldbuilding insights', icon: Compass },
  { label: 'Development updates', icon: ScrollText },
  { label: 'Community highlights', icon: Users },
  { label: 'Behind-the-scenes & creator notes', icon: Sparkles },
];

export default function DispatchPage() {
  const [email, setEmail] = useState('');
  const [optInConfirmed, setOptInConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultNotice, setResultNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setResultNotice(null);
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/dispatch/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, optInConfirmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Subscription failed.');
      } else {
        setResultNotice(data.subscription?.notice || 'Opt-in recorded.');
        setEmail('');
        setOptInConfirmed(false);
      }
    } catch {
      setErrorMessage('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col bg-lorvia-navy text-lorvia-parchment">
      <CinematicNavbar />

      <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-10">
        <div className="text-center space-y-3">
          <p className="font-mono text-xs uppercase tracking-widest text-lorvia-gold">
            Join the Adventure &bull; Optional Communications
          </p>
          <h1 className="font-cinzel text-3xl sm:text-5xl font-bold text-lorvia-parchment">
            The Horizon Dispatch
          </h1>
          <p className="font-serif italic text-xl text-lorvia-goldLight">
            Letters from Beyond the Horizon
          </p>
          <p className="text-sm sm:text-base text-lorvia-parchment/85 max-w-2xl mx-auto">
            Promotional communications are completely optional and never required to participate in
            initial {UNIVERSE_NAME} explorer membership.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {DISPATCH_BENEFITS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="lorvia-card p-4 rounded-xl text-center flex flex-col items-center gap-2"
              >
                <Icon className="w-5 h-5 text-lorvia-gold" />
                <span className="text-xs font-medium text-lorvia-parchment/90">{item.label}</span>
              </div>
            );
          })}
        </div>

        <div className="p-6 sm:p-8 rounded-2xl bg-lorvia-navyDeep border border-lorvia-gold/30 max-w-xl mx-auto shadow-abyss-depth">
          {resultNotice ? (
            <div className="p-4 rounded-xl bg-lorvia-teal/30 border border-lorvia-stormlight/40 text-sm text-lorvia-parchment flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-lorvia-gold flex-shrink-0 mt-0.5" />
              <span>{resultNotice}</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="space-y-4">
              <div className="flex items-center gap-2 text-lorvia-gold">
                <Mail className="w-5 h-5" />
                <h2 className="font-cinzel text-lg font-bold text-white">
                  Subscribe to The Horizon Dispatch
                </h2>
              </div>

              <div>
                <label htmlFor="dispatch-email" className="block text-xs font-semibold mb-1.5">
                  Email Address
                </label>
                <input
                  id="dispatch-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="explorer@example.com"
                  required
                  className="w-full px-4 py-3 min-h-[44px] rounded-lg bg-lorvia-navy border border-lorvia-gold/35 text-white placeholder-lorvia-parchment/40 focus:outline-none focus:border-lorvia-gold text-sm"
                />
              </div>

              <label
                htmlFor="dispatch-opt-in"
                className="flex items-start gap-3 text-xs sm:text-sm text-lorvia-parchment/90 cursor-pointer"
              >
                <input
                  id="dispatch-opt-in"
                  type="checkbox"
                  checked={optInConfirmed}
                  onChange={(e) => setOptInConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-lorvia-gold/60 bg-lorvia-navy text-lorvia-gold focus:ring-lorvia-stormlight flex-shrink-0"
                />
                <span>
                  I would like to receive The Horizon Dispatch and Lorvia promotional updates.
                </span>
              </label>

              {errorMessage && (
                <p role="alert" className="text-xs text-amber-300">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-cinematic-primary w-full disabled:opacity-60"
              >
                {isSubmitting ? 'Recording Opt-In...' : 'Subscribe to The Horizon Dispatch'}
              </button>
            </form>
          )}
        </div>
      </div>

      <CinematicFooter />
    </main>
  );
}
