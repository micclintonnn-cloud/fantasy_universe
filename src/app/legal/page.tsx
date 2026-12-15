'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { CinematicNavbar } from '@/components/cinematic/CinematicNavbar';
import { CinematicFooter } from '@/components/cinematic/CinematicFooter';
import {
  FICTIONAL_COLLECTIBLE_DISCLAIMER,
  LEGAL_CONFIG,
  SITE_CONFIG,
  UNIVERSE_NAME,
} from '@/config/site';

export default function LegalPage() {
  const openCookiePreferences = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('lorvia:open-cookie-preferences'));
    }
  };

  return (
    <main className="min-h-screen flex flex-col bg-lorvia-navy text-lorvia-parchment">
      <CinematicNavbar />

      <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-10">
        <div className="space-y-3 border-b border-lorvia-gold/25 pb-6">
          <p className="font-mono text-xs uppercase tracking-widest text-lorvia-gold">
            Governance &amp; Compliance &bull; Version {LEGAL_CONFIG.termsVersion}
          </p>
          <h1 className="font-cinzel text-3xl sm:text-5xl font-bold text-lorvia-parchment">
            {UNIVERSE_NAME} Legal, Privacy &amp; Collectible Terms
          </h1>
          <p className="text-xs sm:text-sm text-amber-200/90">
            Effective Date: {LEGAL_CONFIG.effectiveDate}. Operator, registered office, corporate ID,
            and grievance officer details are draft placeholders pending verification before publication.
          </p>
        </div>

        {/* Fictional Collectible Notice */}
        <section id="collectibles" className="p-5 sm:p-6 rounded-2xl bg-lorvia-navyDeep border border-lorvia-gold/40 space-y-3">
          <div className="flex items-center gap-2 text-lorvia-gold">
            <ShieldCheck className="w-5 h-5" />
            <h2 className="font-cinzel text-xl font-bold text-white">
              Fictional Collectible &amp; Digital Collectible Terms
            </h2>
          </div>
          <p className="text-sm text-lorvia-parchment/90 leading-relaxed">
            {FICTIONAL_COLLECTIBLE_DISCLAIMER}
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-lorvia-parchment/80">
            <li>Digital visas, stamps, certificates, badges, and achievement records are provided for personal, non-commercial enjoyment.</li>
            <li>They do not transfer copyright or ownership of underlying Lorvia characters, artwork, stories, or trademarks.</li>
            <li>The initial programme does not support collectible trading, paid random rewards, or secondary marketplaces.</li>
          </ul>
        </section>

        {/* Website Terms of Use */}
        <section id="terms" className="lorvia-card p-6 rounded-2xl space-y-3 text-xs sm:text-sm text-lorvia-parchment/85 leading-relaxed">
          <h2 className="font-cinzel text-xl font-bold text-lorvia-goldLight">
            1. Website Terms of Use (Draft v0.1)
          </h2>
          <p><strong>Website Operator:</strong> Subject to confirmation of ownership and corporate authorisation, this website is proposed to be operated by {LEGAL_CONFIG.operatorName}.</p>
          <p><strong>Eligibility:</strong> Registered membership is initially restricted to individuals aged 18 years or above. Public content may be accessed without registration.</p>
          <p><strong>Acceptable Use:</strong> Visitors must not impersonate others, submit fraudulent applications, interfere with website operations, distribute malicious content, or misuse Lorvia intellectual property.</p>
          <p><strong>Applicable Law:</strong> {LEGAL_CONFIG.governingLaw}.</p>
          <p><strong>Contact:</strong> {LEGAL_CONFIG.contactEmail} &bull; {LEGAL_CONFIG.registeredOffice} &bull; {LEGAL_CONFIG.corporateId}</p>
        </section>

        {/* Explorers Guild & Founding 10,000 */}
        <section id="guild-terms" className="lorvia-card p-6 rounded-2xl space-y-3 text-xs sm:text-sm text-lorvia-parchment/85 leading-relaxed">
          <h2 className="font-cinzel text-xl font-bold text-lorvia-goldLight">
            2. Explorers Guild Membership Terms
          </h2>
          <p>Explorer membership is a voluntary fictional entertainment and community experience. Initial membership and digital Explorer Visa issuance are free.</p>
          <p>Applicants must meet published eligibility requirements and complete email verification (activating in V106). Membership identifiers are not government identity numbers and have no monetary value.</p>
          <p>Promotional communications are optional and subject to separate preferences. Members may request account closure and applicable personal data erasure via <Link href="/contact" className="text-lorvia-stormlight underline">Contact Lorvia</Link>.</p>

          <h3 id="founding" className="font-cinzel text-lg font-bold text-white pt-3">
            The First {SITE_CONFIG.foundingCohortCap} Explorers
          </h3>
          <p>A maximum of {SITE_CONFIG.foundingCohortCap} founding recognition numbers (FE-00001 to FE-00100) is allocated atomically upon email verification. Founding recognition is free, non-transferable (cannot be sold, auctioned, or traded), and does not represent shares, securities, investment interests, or entitlement to financial returns. No fabricated membership counters or misleading scarcity claims are used.</p>
        </section>

        {/* Referral Programme */}
        <section id="referrals" className="lorvia-card p-6 rounded-2xl space-y-3 text-xs sm:text-sm text-lorvia-parchment/85 leading-relaxed">
          <h2 className="font-cinzel text-xl font-bold text-lorvia-goldLight">
            3. Explorer Referral Programme (Gated Pending Approval)
          </h2>
          <p>Eligible explorers may voluntarily invite others using authorised referral links or codes once activated. The programme will be activated only after its technical controls, eligibility requirements, and final terms have been approved.</p>
          <p>Self-referrals, duplicate accounts, automated registrations, unsolicited mass messaging, and misleading promotional claims are prohibited. Initial referral rewards consist of non-monetary recognition, digital badges, or approved community achievements—not employment, payment, or commercial representation rights.</p>
        </section>

        {/* Privacy Notice (Draft) */}
        <section id="privacy" className="lorvia-card p-6 rounded-2xl space-y-3 text-xs sm:text-sm text-lorvia-parchment/85 leading-relaxed">
          <h2 className="font-cinzel text-xl font-bold text-lorvia-goldLight">
            4. Privacy Notice (Draft Summary — Pending Legal Review)
          </h2>
          <p>Personal information submitted for Explorer membership, Horizon Dispatch, or grievance requests is processed strictly for administering the requested experience, fraud prevention, and legal compliance.</p>
          <p>Required membership acknowledgements are stored separately from optional Horizon Dispatch / promotional marketing consent, with timestamps and policy versions recorded.</p>
          <p>To request access, correction, or erasure of personal data, please submit a Privacy Request on the <Link href="/contact" className="text-lorvia-stormlight underline">Contact &amp; Grievance page</Link> or email {LEGAL_CONFIG.contactEmail}.</p>
        </section>

        {/* Cookie & Analytics Notice */}
        <section id="cookies" className="lorvia-card p-6 rounded-2xl space-y-4 text-xs sm:text-sm text-lorvia-parchment/85 leading-relaxed">
          <h2 className="font-cinzel text-xl font-bold text-lorvia-goldLight">
            5. Cookie &amp; Analytics Notice
          </h2>
          <p>Lorvia uses essential browser storage to maintain website functionality, authentication, and security. Optional analytics or marketing technologies are disabled by default and never required for initial explorer membership.</p>
          <button
            type="button"
            onClick={openCookiePreferences}
            className="btn-cinematic-secondary gap-2"
          >
            <SlidersHorizontal className="w-4 h-4 text-lorvia-gold" />
            <span>Manage Cookie &amp; Analytics Preferences</span>
          </button>
        </section>
      </div>

      <CinematicFooter />
    </main>
  );
}
