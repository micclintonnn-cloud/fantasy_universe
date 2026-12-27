'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Anchor } from 'lucide-react';
import { PROTAGONIST_NAME, VESSEL_NAME } from '@/config/site';
import { CinematicReveal } from '@/components/cinematic/CinematicReveal';

export const DiscoverVesselSection: React.FC = () => {
  return (
    <section
      id="stormrunner"
      className="relative py-16 sm:py-24 lg:py-28 bg-lorvia-navy/55 text-lorvia-parchment border-t border-lorvia-gold/25 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-center">
          {/* Narrative (7 cols) */}
          <CinematicReveal direction="left" className="lg:col-span-7 space-y-5 sm:space-y-6 order-2 lg:order-1">
            <div>
              <p className="text-xs font-mono text-lorvia-gold tracking-widest uppercase mb-1.5">
                03 &bull; The Flagship
              </p>
              <h2 className="font-cinzel text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-lorvia-parchment">
                Discover {VESSEL_NAME}
              </h2>
              <p className="text-sm sm:text-base lg:text-lg text-lorvia-stormlight mt-1 font-light">
                Built to Survive Where Maps Run Out
              </p>
            </div>

            <div className="space-y-3.5 text-sm sm:text-base text-lorvia-parchment/85 font-light leading-relaxed">
              <p>
                To sail where old empires fear to go, {PROTAGONIST_NAME} required a vessel unlike any
                standard war galleon. Fast, responsive, and crafted from petrified ironwood,{' '}
                <em>{VESSEL_NAME}</em> was built for the unknown.
              </p>
              <p>
                Her copper-sheathed hull shields the navigation compass from the magnetic distortions of
                abyssal rifts, while her shallow draft glides effortlessly across glowing coral reefs.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-lorvia-gold/20">
              <div className="lorvia-card lorvia-card-interactive p-3.5 rounded-xl">
                <p className="text-sm font-bold text-lorvia-goldLight">Petrified Keel</p>
                <p className="text-xs text-lorvia-parchment/75 mt-0.5">Withstands crushing hadal currents</p>
              </div>
              <div className="lorvia-card lorvia-card-interactive p-3.5 rounded-xl">
                <p className="text-sm font-bold text-lorvia-goldLight">Copper Hull</p>
                <p className="text-xs text-lorvia-parchment/75 mt-0.5">Shields against magnetic storms</p>
              </div>
              <div className="lorvia-card lorvia-card-interactive p-3.5 rounded-xl">
                <p className="text-sm font-bold text-lorvia-goldLight">Lateen Rig</p>
                <p className="text-xs text-lorvia-parchment/75 mt-0.5">Catches high twilight winds</p>
              </div>
            </div>

            <div className="pt-2">
              <Link href="/lore" className="btn-cinematic-secondary gap-2 w-full sm:w-auto">
                <span>Explore the Vessel &amp; Lore Archives</span>
                <ArrowRight className="w-4 h-4 text-lorvia-gold" />
              </Link>
            </div>
          </CinematicReveal>

          {/* Vessel Artwork (5 cols) */}
          <CinematicReveal direction="right" delayMs={100} className="lg:col-span-5 flex justify-center order-1 lg:order-2">
            <div className="group relative w-full max-w-xs sm:max-w-sm aspect-[4/5] rounded-2xl overflow-hidden border border-lorvia-gold/35 shadow-abyss-depth">
              <Image
                src="/images/discover-ocean-vista.jpg"
                alt={`${VESSEL_NAME} navigating bioluminescent archipelagos`}
                fill
                sizes="(max-width: 1024px) 100vw, 380px"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-lorvia-navyDeep via-transparent to-transparent opacity-75" />
              <div className="absolute bottom-3 left-3 right-3 p-3.5 rounded-xl bg-lorvia-navyDeep/90 backdrop-blur-md border border-lorvia-gold/35">
                <div className="flex items-center gap-2">
                  <Anchor className="w-4 h-4 text-lorvia-gold" />
                  <p className="text-[11px] font-mono text-lorvia-stormlight uppercase tracking-wider">
                    Explorer Caravel
                  </p>
                </div>
                <p className="font-cinzel text-base sm:text-lg font-bold text-white">
                  {VESSEL_NAME}
                </p>
              </div>
            </div>
          </CinematicReveal>
        </div>
      </div>
    </section>
  );
};
