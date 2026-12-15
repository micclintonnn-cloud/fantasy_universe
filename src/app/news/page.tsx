import React from 'react';
import Link from 'next/link';
import { CheckCircle2, Clock, Lock, ArrowRight } from 'lucide-react';
import { CinematicNavbar } from '@/components/cinematic/CinematicNavbar';
import { CinematicFooter } from '@/components/cinematic/CinematicFooter';
import { SITE_CONFIG, UNIVERSE_NAME } from '@/config/site';

export const metadata = {
  title: `News & Updates — ${UNIVERSE_NAME}`,
  description: `Development milestones and feature readiness status for ${UNIVERSE_NAME}.`,
};

const V105_ITEMS = [
  'Responsive campaign homepage & Kingdom of Lorvia branding',
  'Explorer application interface with separate legal & marketing consent',
  'Personalised Explorer Visa preview & PNG export',
  'Dawnreach Harbour welcome experience',
  'Fictional collectible disclaimers & Cookie/Analytics preferences',
];

const V106_ITEMS = [
  'Email verification service & permanent Explorer ID allocation (LOR-E-...)',
  'The First 100 Explorers transactional allocation database (FE-00001 to FE-00100)',
  'Explorer Referral Programme (WEB-011 — non-monetary recognition with anti-abuse checks)',
  'Digital Explorer Passport & Stamps (P2) and Merchandise Store (P3)',
];

export default function NewsPage() {
  return (
    <main className="min-h-screen flex flex-col bg-lorvia-navy text-lorvia-parchment">
      <CinematicNavbar />

      <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-12">
        <div className="text-center space-y-3">
          <p className="font-mono text-xs uppercase tracking-widest text-lorvia-gold">
            Join the Adventure &bull; Readiness &amp; Roadmap
          </p>
          <h1 className="font-cinzel text-3xl sm:text-5xl font-bold text-lorvia-parchment">
            News &amp; Updates
          </h1>
          <p className="text-sm sm:text-base text-lorvia-parchment/85 max-w-2xl mx-auto">
            Features are enabled only when their respective readiness, technical, and legal approval
            requirements are satisfied.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="lorvia-card p-6 rounded-2xl space-y-4">
            <div className="flex items-center gap-2 text-lorvia-gold">
              <CheckCircle2 className="w-5 h-5" />
              <h2 className="font-cinzel text-xl font-bold text-white">
                V105 &bull; Active Preview Scope
              </h2>
            </div>
            <ul className="space-y-2.5 text-xs sm:text-sm text-lorvia-parchment/85">
              {V105_ITEMS.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="text-lorvia-gold mt-0.5">&bull;</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="lorvia-card p-6 rounded-2xl space-y-4">
            <div className="flex items-center gap-2 text-lorvia-stormlight">
              <Clock className="w-5 h-5" />
              <h2 className="font-cinzel text-xl font-bold text-white">
                V106 &amp; Beyond &bull; Pending Approval
              </h2>
            </div>
            <ul className="space-y-2.5 text-xs sm:text-sm text-lorvia-parchment/85">
              {V106_ITEMS.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Lock className="w-3.5 h-3.5 text-lorvia-stormlight flex-shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="p-6 rounded-2xl bg-lorvia-navyDeep border border-lorvia-gold/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-cinzel text-lg font-bold text-lorvia-goldLight">
              Book One: {SITE_CONFIG.bookOneTitle}
            </p>
            <p className="text-xs sm:text-sm text-lorvia-parchment/80">
              Written by {SITE_CONFIG.authorName} &bull; Sample prologue available now.
            </p>
          </div>
          <Link href="/trilogy" className="btn-cinematic-primary gap-2 w-full sm:w-auto">
            <span>View Books</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <CinematicFooter />
    </main>
  );
}
