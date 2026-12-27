'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, BookOpen, Mail } from 'lucide-react';
import { DEMO_TRILOGY } from '@/data/demo/trilogy';
import { SITE_CONFIG, UNIVERSE_NAME } from '@/config/site';

export const ReadTheStorySection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'sample' | 'editions'>('sample');
  const bookOne = DEMO_TRILOGY[0];
  const sample = bookOne.sampleExcerpt;

  return (
    <section
      id="read-the-story"
      className="relative py-16 sm:py-24 bg-lorvia-navyDeep/65 text-lorvia-parchment border-t border-lorvia-gold/20"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-mono text-lorvia-gold tracking-widest uppercase mb-2">
            06 &bull; Books
          </p>
          <h2 className="font-cinzel text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-lorvia-parchment mb-2">
            {SITE_CONFIG.bookOneTitle}
          </h2>
          <p className="font-serif italic text-lg text-lorvia-goldLight">
            {UNIVERSE_NAME} Trilogy &bull; Book One by {SITE_CONFIG.authorName}
          </p>
          <p className="text-xs sm:text-sm text-lorvia-parchment/75 mt-2">
            &ldquo;When the light fades, the adventure begins.&rdquo;
          </p>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3 mb-10 max-w-xs sm:max-w-none mx-auto">
          <button
            type="button"
            onClick={() => setActiveTab('sample')}
            className={`px-5 py-3 min-h-[44px] rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === 'sample'
                ? 'bg-lorvia-gold text-lorvia-navy shadow-gold-glow'
                : 'bg-lorvia-navy border border-lorvia-gold/30 text-lorvia-parchment hover:border-lorvia-gold'
            }`}
          >
            Read Prologue Sample
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('editions')}
            className={`px-5 py-3 min-h-[44px] rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === 'editions'
                ? 'bg-lorvia-gold text-lorvia-navy shadow-gold-glow'
                : 'bg-lorvia-navy border border-lorvia-gold/30 text-lorvia-parchment hover:border-lorvia-gold'
            }`}
          >
            Release &amp; Editions
          </button>
        </div>

        {activeTab === 'sample' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-4 flex flex-col items-center text-center">
              <div className="relative w-40 sm:w-48 aspect-[2/3] rounded-xl overflow-hidden border border-lorvia-gold/40 shadow-abyss-depth mb-4">
                <Image
                  src={bookOne.imageUrl}
                  alt={SITE_CONFIG.bookOneTitle}
                  fill
                  sizes="192px"
                  className="object-cover"
                />
              </div>
              <h3 className="font-cinzel text-base font-bold text-white">
                {SITE_CONFIG.bookOneTitle}
              </h3>
              <p className="text-xs text-lorvia-stormlight mb-4">
                By {SITE_CONFIG.authorName}
              </p>
              <Link href="/trilogy" className="btn-cinematic-secondary w-full max-w-[220px] text-xs">
                Explore All Books
              </Link>
            </div>

            <div className="md:col-span-8 p-5 sm:p-8 rounded-2xl bg-lorvia-navy border border-lorvia-gold/25 shadow-xl space-y-5">
              <div>
                <p className="text-xs font-mono text-lorvia-gold uppercase tracking-wider mb-1">
                  Sample Excerpt
                </p>
                <h4 className="font-cinzel text-xl sm:text-2xl font-bold text-white">
                  {sample?.title || 'Prologue: Beyond the Last Sea-Gate'}
                </h4>
              </div>

              {sample?.epigraph && (
                <p className="font-serif italic text-sm text-lorvia-stormlight border-l-2 border-lorvia-gold pl-3 py-1">
                  {sample.epigraph}
                </p>
              )}

              <div className="space-y-4 text-base sm:text-lg text-lorvia-parchment/90 leading-relaxed font-serif">
                {sample?.passage.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <span className="text-xs text-lorvia-parchment/65">
                  Spoiler-free preview excerpt.
                </span>
                <Link
                  href="/trilogy/book-1"
                  className="min-h-[44px] inline-flex items-center gap-1.5 text-xs text-lorvia-goldLight hover:underline"
                >
                  <span>Explore Book One Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'editions' && (
          <div className="p-6 sm:p-8 rounded-2xl bg-lorvia-navy border border-lorvia-gold/30 text-center max-w-2xl mx-auto space-y-4">
            <BookOpen className="w-8 h-8 text-lorvia-gold mx-auto" />
            <h3 className="font-cinzel text-2xl font-bold text-lorvia-parchment">
              Release Schedule &amp; Editions Pending
            </h3>
            <p className="text-sm text-lorvia-parchment/80 leading-relaxed">
              <em>{SITE_CONFIG.bookOneTitle}</em> by {SITE_CONFIG.authorName} is in active development.
              Publication dates, pricing, and retailer links will be announced through official channels
              once confirmed.
            </p>
            <div className="pt-2">
              <Link href="/dispatch" className="btn-cinematic-primary gap-2">
                <Mail className="w-4 h-4" />
                <span>Join The Horizon Dispatch for Release Updates</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
