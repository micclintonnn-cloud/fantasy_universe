import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Anchor, Compass, ArrowRight, ShieldCheck } from 'lucide-react';
import { CinematicNavbar } from '@/components/cinematic/CinematicNavbar';
import { CinematicFooter } from '@/components/cinematic/CinematicFooter';
import { CinematicReveal } from '@/components/cinematic/CinematicReveal';
import { SITE_CONFIG, UNIVERSE_NAME } from '@/config/site';

export const metadata = {
  title: `Dawnreach Harbour — ${UNIVERSE_NAME}`,
  description: `Arrive at ${SITE_CONFIG.harbourName}, the threshold of the Kingdom of ${UNIVERSE_NAME}.`,
};

export default function DawnreachHarbourPage() {
  return (
    <main className="min-h-screen flex flex-col bg-lorvia-navy text-lorvia-parchment">
      <CinematicNavbar />

      <section className="relative pt-28 pb-16 sm:pb-24 overflow-hidden border-b border-lorvia-gold/20">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/horizon-celestial-dawn.jpg"
            alt="Dawnreach Harbour"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-45 animate-ken-burns"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-lorvia-navyDeep/85 via-lorvia-navy/75 to-lorvia-navy" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-lorvia-navyDeep/90 border border-lorvia-gold/40 mb-6">
            <Anchor className="w-3.5 h-3.5 text-lorvia-gold" />
            <span className="font-mono text-[11px] uppercase tracking-widest text-lorvia-gold">
              Arrival Port &bull; V105 Welcome Experience
            </span>
          </div>

          <h1 className="font-cinzel text-3xl sm:text-5xl lg:text-6xl font-bold text-lorvia-parchment mb-4">
            Welcome to {SITE_CONFIG.harbourName}
          </h1>
          <p className="font-serif italic text-lg sm:text-xl text-lorvia-goldLight mb-6">
            {SITE_CONFIG.taglines.signature}
          </p>
          <p className="text-sm sm:text-base text-lorvia-parchment/90 leading-relaxed max-w-2xl mx-auto mb-8">
            Where the Stormlight Beacon crowns the eastern cliffs and {SITE_CONFIG.vesselName} drops
            anchor before crossing into uncharted waters. Every Explorer Visa preview stamps your
            arrival at this harbour.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link href="/#visa-to-lorvia" className="btn-cinematic-primary gap-2 w-full sm:w-auto">
              <span>Preview Your Explorer Visa</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/atlas" className="btn-cinematic-secondary gap-2 w-full sm:w-auto">
              <Compass className="w-4 h-4 text-lorvia-gold" />
              <span>Open World Atlas</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="lorvia-card p-6 rounded-2xl space-y-2">
          <p className="font-mono text-xs text-lorvia-gold uppercase">Landmark 01</p>
          <h2 className="font-cinzel text-xl font-bold text-white">The Stormlight Beacon</h2>
          <p className="text-xs sm:text-sm text-lorvia-parchment/80 leading-relaxed">
            Built atop the harbour cliffs to guide returning ships—now flickering as the events of{' '}
            <em>{SITE_CONFIG.bookOneTitle}</em> unfold.
          </p>
        </div>

        <div className="lorvia-card p-6 rounded-2xl space-y-2">
          <p className="font-mono text-xs text-lorvia-stormlight uppercase">Landmark 02</p>
          <h2 className="font-cinzel text-xl font-bold text-white">The Outer Quays</h2>
          <p className="text-xs sm:text-sm text-lorvia-parchment/80 leading-relaxed">
            Berth of {SITE_CONFIG.vesselName} and gathering point for independent cartographers and
            explorers preparing to sail beyond imperial charts.
          </p>
        </div>

        <div className="lorvia-card p-6 rounded-2xl space-y-2">
          <p className="font-mono text-xs text-lorvia-gold uppercase">Collectible Note</p>
          <h2 className="font-cinzel text-xl font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-lorvia-gold" />
            <span>Fictional Setting</span>
          </h2>
          <p className="text-xs sm:text-sm text-lorvia-parchment/80 leading-relaxed">
            Dawnreach Harbour is a fictional setting in the {UNIVERSE_NAME} Universe. Arrival stamps
            are entertainment collectibles only.
          </p>
        </div>
      </section>

      <CinematicFooter />
    </main>
  );
}
