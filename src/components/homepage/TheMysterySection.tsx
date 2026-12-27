'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { UNIVERSE_NAME } from '@/config/site';
import { CinematicReveal } from '@/components/cinematic/CinematicReveal';

export const TheMysterySection: React.FC = () => {
  return (
    <section
      id="the-mystery"
      className="relative py-16 sm:py-24 lg:py-28 bg-lorvia-navyDeep/65 text-lorvia-parchment border-t border-lorvia-gold/25 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-center">
          {/* Artwork (5 cols) */}
          <CinematicReveal direction="left" className="lg:col-span-5 flex justify-center">
            <div className="group relative w-full max-w-xs sm:max-w-sm aspect-[4/5] rounded-2xl overflow-hidden border border-lorvia-gold/35 shadow-abyss-depth">
              <Image
                src="/images/ancient-ruins-deep.jpg"
                alt={`Submerged Ruins of ${UNIVERSE_NAME}`}
                fill
                sizes="(max-width: 1024px) 100vw, 380px"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-lorvia-navyDeep via-transparent to-transparent opacity-75" />
              <div className="absolute bottom-3 left-3 right-3 p-3.5 rounded-xl bg-lorvia-navyDeep/90 backdrop-blur-md border border-lorvia-gold/35">
                <p className="text-[11px] font-mono text-lorvia-gold uppercase tracking-wider">
                  Acoustic Anomaly
                </p>
                <p className="font-cinzel text-base sm:text-lg font-bold text-white">
                  The Singing Meridian
                </p>
              </div>
            </div>
          </CinematicReveal>

          {/* Copy (7 cols) */}
          <CinematicReveal direction="right" delayMs={100} className="lg:col-span-7 space-y-5 sm:space-y-6">
            <div>
              <p className="text-xs font-mono text-lorvia-gold tracking-widest uppercase mb-1.5">
                04 &bull; The Mystery
              </p>
              <h2 className="font-cinzel text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-lorvia-parchment">
                Every Tide Remembers
              </h2>
              <p className="text-sm sm:text-base lg:text-lg text-lorvia-stormlight mt-1 font-light">
                When the Stormlight Beacon Dims, the Deep Answers
              </p>
            </div>

            <div className="space-y-3.5 text-sm sm:text-base text-lorvia-parchment/85 font-light leading-relaxed">
              <p>
                For generations, the Sovereign Admiralty taught that the world ended at the Eastern
                Sea-Gates—that beyond the mapped archipelagos lay only empty salt and lethal storms.
              </p>
              <p>
                Five hundred fathoms beneath the surface, a drowned civilization is waking up, and the
                beacon above Dawnreach Harbour has begun to flicker.
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link href="/atlas" className="btn-cinematic-secondary gap-2">
                <span>Inspect the World Atlas</span>
                <ArrowRight className="w-4 h-4 text-lorvia-gold" />
              </Link>

              <Link
                href="/dawnreach-harbour"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg hover:bg-white/5 text-xs sm:text-sm text-lorvia-stormlight transition-colors"
              >
                <span>Arrive at Dawnreach Harbour</span>
              </Link>
            </div>
          </CinematicReveal>
        </div>
      </div>
    </section>
  );
};
