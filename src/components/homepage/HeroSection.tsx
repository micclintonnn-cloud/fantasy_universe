'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowDown, Compass, BookOpen, Sparkles, Users, Waves } from 'lucide-react';
import { UNIVERSE_NAME, SITE_CONFIG } from '@/config/site';
import { CinematicReveal } from '@/components/cinematic/CinematicReveal';

const FIVE_PILLARS = [
  { label: 'Exploration', icon: Compass },
  { label: 'History', icon: BookOpen },
  { label: 'Mystery', icon: Sparkles },
  { label: 'Friendship', icon: Users },
  { label: 'A Higher Purpose', icon: Waves },
];

export const HeroSection: React.FC = () => {
  return (
    <section className="relative min-h-[94vh] flex items-center justify-center overflow-hidden bg-lorvia-navyDeep">
      {/* Background artwork with slow Ken Burns motion & atmospheric vignette */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <Image
          src="/images/hero-ocean-twilight.jpg"
          alt={`The Kingdom of ${UNIVERSE_NAME} — Dawnreach Harbour`}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-55 animate-ken-burns"
        />
        {/* Filmic Vignette & Way of Water Bioluminescent Horizon Glow */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-lorvia-navyDeep/80 via-lorvia-navy/45 to-lorvia-navy"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_75%_45%_at_50%_20%,rgba(56,226,216,0.18),transparent_70%)] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[560px] h-[560px] rounded-full bg-radial-gradient from-lorvia-gold/20 via-lorvia-stormlight/10 to-transparent blur-3xl animate-beacon-pulse pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-10 left-1/4 w-[320px] h-[320px] rounded-full bg-lorvia-stormlight/10 blur-3xl pointer-events-none"
        />
      </div>

      {/* Main Hero Container */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-28 pb-16 flex flex-col items-center">
        <CinematicReveal delayMs={40}>
          <p className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-lorvia-navyDeep/75 border border-lorvia-gold/35 backdrop-blur-md font-mono text-[11px] sm:text-xs tracking-[0.25em] uppercase text-lorvia-gold mb-5 shadow-gold-glow">
            <span>The Kingdom of {UNIVERSE_NAME}</span>
            <span aria-hidden="true">&bull;</span>
            <span>{SITE_CONFIG.taglines.secondary}</span>
          </p>
        </CinematicReveal>

        <CinematicReveal delayMs={140}>
          <h1 className="font-cinzel text-4xl sm:text-6xl lg:text-7xl font-bold tracking-wide text-lorvia-parchment leading-[1.08] mb-4 drop-shadow-[0_6px_28px_rgba(7,24,40,0.85)]">
            Visa to {UNIVERSE_NAME}
          </h1>
        </CinematicReveal>

        <CinematicReveal delayMs={230}>
          <p className="font-serif italic text-xl sm:text-3xl text-lorvia-goldLight mb-5">
            {SITE_CONFIG.taglines.primary}
          </p>
        </CinematicReveal>

        <CinematicReveal delayMs={310}>
          <p className="max-w-2xl text-sm sm:text-base lg:text-lg text-lorvia-parchment/90 font-light leading-relaxed mb-9">
            Step into the world of {UNIVERSE_NAME} — a maritime fantasy of explorers, ancient secrets,
            and a world shaped by connection. Apply for your free fictional Explorer Visa preview and
            arrive at {SITE_CONFIG.harbourName}.
          </p>
        </CinematicReveal>

        {/* Primary & Secondary CTAs */}
        <CinematicReveal delayMs={390} className="w-full sm:w-auto mb-12">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 w-full sm:w-auto">
            <a href="#visa-to-lorvia" className="btn-cinematic-primary w-full sm:w-auto">
              Apply for Your Explorer Visa
            </a>

            <Link href="/dawnreach-harbour" className="btn-cinematic-secondary w-full sm:w-auto gap-2">
              <span>Discover {SITE_CONFIG.harbourName}</span>
              <ArrowRight className="w-4 h-4 text-lorvia-gold" />
            </Link>
          </div>
        </CinematicReveal>

        {/* Five Pillars Strip (Image_011) */}
        <CinematicReveal delayMs={470} className="w-full max-w-3xl">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-6 border-t border-lorvia-gold/25">
            {FIVE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.label}
                  className="lorvia-card lorvia-card-interactive flex flex-col items-center justify-center gap-1.5 px-3 py-3 rounded-xl text-lorvia-parchment/90"
                >
                  <Icon className="w-4 h-4 text-lorvia-gold" />
                  <span className="text-[11px] font-medium tracking-wide">{pillar.label}</span>
                </div>
              );
            })}
          </div>
        </CinematicReveal>

        {/* Scroll cue */}
        <div className="mt-10">
          <a
            href="#meet-rilo"
            className="min-h-[44px] text-xs text-lorvia-stormlight/80 hover:text-lorvia-goldLight transition-colors inline-flex flex-col items-center justify-center gap-1.5"
            aria-label="Scroll to Meet Rilo"
          >
            <span className="tracking-widest uppercase text-[10px] font-mono">
              Explore the Universe
            </span>
            <ArrowDown className="w-4 h-4 animate-bounce text-lorvia-gold" />
          </a>
        </div>
      </div>
    </section>
  );
};
