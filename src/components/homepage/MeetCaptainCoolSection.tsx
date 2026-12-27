'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Compass } from 'lucide-react';
import { UNIVERSE_NAME, PROTAGONIST_NAME, VESSEL_NAME } from '@/config/site';
import { CinematicReveal } from '@/components/cinematic/CinematicReveal';

export const MeetCaptainCoolSection: React.FC = () => {
  return (
    <section
      id="meet-rilo"
      className="relative py-16 sm:py-24 lg:py-28 bg-lorvia-navyDeep/65 text-lorvia-parchment border-t border-lorvia-gold/25 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-center">
          {/* Portrait */}
          <CinematicReveal direction="left" className="lg:col-span-5 flex justify-center">
            <div className="group relative w-full max-w-xs sm:max-w-sm aspect-[4/5] rounded-2xl overflow-hidden border border-lorvia-gold/35 shadow-abyss-depth">
              <Image
                src="/images/protagonist-voyager.jpg"
                alt={`${PROTAGONIST_NAME} aboard ${VESSEL_NAME}`}
                fill
                sizes="(max-width: 1024px) 100vw, 380px"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-lorvia-navyDeep via-transparent to-transparent opacity-75" />
              <div className="absolute bottom-3 left-3 right-3 p-3.5 rounded-xl bg-lorvia-navyDeep/90 backdrop-blur-md border border-lorvia-gold/35">
                <p className="text-[11px] font-mono text-lorvia-gold uppercase tracking-wider">
                  The Central Voyager
                </p>
                <p className="font-cinzel text-base sm:text-lg font-bold text-white">
                  {PROTAGONIST_NAME}
                </p>
              </div>
            </div>
          </CinematicReveal>

          {/* Narrative */}
          <CinematicReveal direction="right" delayMs={100} className="lg:col-span-7 space-y-5 sm:space-y-6">
            <div>
              <p className="text-xs font-mono text-lorvia-gold tracking-widest uppercase mb-1.5">
                02 &bull; Explore the Universe
              </p>
              <h2 className="font-cinzel text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-lorvia-parchment">
                Meet {PROTAGONIST_NAME}
              </h2>
              <p className="text-sm sm:text-base lg:text-lg text-lorvia-stormlight mt-1 font-light">
                Navigator of the {UNIVERSE_NAME} Trilogy
              </p>
            </div>

            <blockquote className="border-l-2 border-lorvia-gold pl-4 py-1 font-serif text-lg sm:text-xl italic text-lorvia-parchment/95">
              &ldquo;The horizon isn&rsquo;t a boundary. It&rsquo;s an invitation to see what they were afraid to look at.&rdquo;
            </blockquote>

            <div className="space-y-3.5 text-sm sm:text-base text-lorvia-parchment/85 font-light leading-relaxed">
              <p>
                While the navies of the old kingdoms stay safe behind their fortified sea-gates,{' '}
                {PROTAGONIST_NAME} heads straight for the outer ocean. Armed with an acoustic lodestone
                and an unyielding curiosity, he sails {VESSEL_NAME} into waters where imperial maps run blank.
              </p>
              <p>
                His voyage isn&rsquo;t driven by conquest or treasure. It&rsquo;s a quest to understand
                why the Stormlight Beacon is darkening—and what truth was buried when the first world fell
                beneath the waves.
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link href="/characters/protagonist" className="btn-cinematic-secondary gap-2">
                <span>Read {PROTAGONIST_NAME}&apos;s Full Dossier</span>
                <ArrowRight className="w-4 h-4 text-lorvia-gold" />
              </Link>

              <Link
                href="/trilogy/book-1"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg hover:bg-white/5 text-xs sm:text-sm text-lorvia-stormlight transition-colors"
              >
                <Compass className="w-4 h-4 text-lorvia-gold" />
                <span>Book One: The Darkening of the Stormlight Beacon</span>
              </Link>
            </div>
          </CinematicReveal>
        </div>
      </div>
    </section>
  );
};
