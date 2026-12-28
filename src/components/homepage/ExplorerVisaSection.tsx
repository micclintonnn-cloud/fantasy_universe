'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  MailCheck,
  RotateCcw,
  ArrowRight,
  Users,
  ShieldCheck,
  Search,
  Download,
} from 'lucide-react';
import {
  UNIVERSE_NAME,
  SITE_CONFIG,
  FICTIONAL_COLLECTIBLE_DISCLAIMER,
} from '@/config/site';
import { analytics } from '@/lib/analytics';
import { CinematicReveal } from '@/components/cinematic/CinematicReveal';
import { VisaCardCanvas, type VisaCardData } from '@/components/visa/VisaCardCanvas';

interface FoundingStats {
  cohortName: string;
  cap: number;
  claimed: number;
  remaining: number;
  totalVerifiedExplorers: number;
}

interface ApplicationResponse {
  explorerRowId: number;
  displayName: string;
  emailMasked: string;
  status: string;
  verificationSent: boolean;
  consentRecordId: string;
  devVerificationUrl?: string;
}

export const ExplorerVisaSection: React.FC = () => {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [referralCode, setReferralCode] = useState('');

  // 4 independent mandatory LGL-011 acknowledgements
  const [age18Confirmed, setAge18Confirmed] = useState(false);
  const [fictionalAcknowledged, setFictionalAcknowledged] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  // Separate optional marketing consent (unchecked by default)
  const [horizonDispatchOptIn, setHorizonDispatchOptIn] = useState(false);

  const [foundingStats, setFoundingStats] = useState<FoundingStats | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [application, setApplication] = useState<ApplicationResponse | null>(null);

  // Redownload existing visa state
  const [mode, setMode] = useState<'apply' | 'redownload'>('apply');
  const [lookupInput, setLookupInput] = useState('');
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [retrievedVisa, setRetrievedVisa] = useState<VisaCardData | null>(null);

  useEffect(() => {
    fetch('/api/stats/founding', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setFoundingStats(data);
      })
      .catch(() => {});

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get('ref');
      if (ref) setReferralCode(ref.toUpperCase());
    }
  }, []);

  const allRequiredChecked =
    age18Confirmed && fictionalAcknowledged && termsAccepted && privacyAccepted;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!allRequiredChecked) {
      setErrorMessage(
        'Please complete all four required acknowledgements before submitting your Explorer Visa application.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName,
          email,
          age18Confirmed,
          fictionalCollectibleAcknowledged: fictionalAcknowledged,
          membershipTermsAccepted: termsAccepted,
          privacyNoticeAccepted: privacyAccepted,
          horizonDispatchOptIn,
          referralCode: referralCode.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Could not process your application.');
      } else {
        setApplication(data.application as ApplicationResponse);
        analytics.trackVisaApplication('live');
      }
    } catch {
      setErrorMessage('Network error while submitting your application.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setApplication(null);
    setErrorMessage(null);
  };

  const handleLookupVisa = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = lookupInput.trim();
    if (!val) return;
    setLookupError(null);
    setIsLookingUp(true);
    try {
      const param = val.includes('@')
        ? `email=${encodeURIComponent(val)}`
        : `explorerId=${encodeURIComponent(val)}`;
      const res = await fetch(`/api/explorer/me?${param}`);
      const data = await res.json();
      if (!res.ok || !data.explorer) {
        setLookupError(data.error || 'No verified Explorer Visa found for that ID or email.');
        setRetrievedVisa(null);
      } else {
        setRetrievedVisa({
          explorerId: data.explorer.explorerId,
          foundingNumber: data.explorer.foundingNumber,
          visaSerial: data.explorer.visaSerial,
          displayName: data.explorer.displayName,
          arrivalPort: data.explorer.arrivalPort,
          issuedOnDisplay: data.explorer.issuedOnDisplay,
          status: data.explorer.status,
        });
      }
    } catch {
      setLookupError('Network error while looking up your Explorer Visa.');
    } finally {
      setIsLookingUp(false);
    }
  };

  return (
    <section
      id="visa-to-lorvia"
      className="relative py-16 sm:py-24 bg-lorvia-navy/55 text-lorvia-parchment border-t border-lorvia-gold/25"
    >
      <div id="explorer-visa" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <CinematicReveal>
          <div className="text-center mb-8 sm:mb-10">
            <p className="text-xs font-mono text-lorvia-gold tracking-widest uppercase mb-2">
              05 &bull; Join the Adventure
            </p>
            <h2 className="font-cinzel text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-lorvia-parchment mb-3">
              Visa to {UNIVERSE_NAME}
            </h2>
            <p className="text-sm sm:text-base text-lorvia-parchment/85 font-light leading-relaxed max-w-2xl mx-auto">
              Apply for your free fictional Explorer Visa, verify your email to receive your
              unique Explorer ID, and arrive at {SITE_CONFIG.harbourName}.
            </p>
          </div>
        </CinematicReveal>

        {/* Real First 100 Explorers Availability Counter (Never Fabricated) */}
        <div className="mb-8 p-4 rounded-xl bg-lorvia-teal/25 border border-lorvia-stormlight/35 text-xs sm:text-sm text-lorvia-parchment/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Users className="w-5 h-5 text-lorvia-gold flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-lorvia-goldLight">
                The First {SITE_CONFIG.foundingCohortCap} Explorers &bull; Free Founding Recognition
              </p>
              <p className="text-xs text-lorvia-parchment/80 mt-0.5">
                Founding numbers (FE-00001 to FE-00100) are allocated atomically upon email
                verification. Restricted to individuals aged 18+.
              </p>
            </div>
          </div>
          {foundingStats && (
            <div className="px-3.5 py-2 rounded-lg bg-lorvia-navyDeep border border-lorvia-gold/40 font-mono text-xs text-center flex-shrink-0">
              <span className="text-lorvia-gold font-bold text-sm">
                {foundingStats.remaining}
              </span>{' '}
              <span className="text-lorvia-parchment/80">/ {foundingStats.cap} spots remaining</span>
            </div>
          )}
        </div>

        {!application ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 p-5 sm:p-8 rounded-2xl bg-lorvia-navyDeep border border-lorvia-gold/30 shadow-abyss-depth">
              {/* Mode Toggle: New Application vs Redownload Existing Visa */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-lorvia-navy border border-lorvia-gold/25 mb-6">
                <button
                  type="button"
                  onClick={() => setMode('apply')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                    mode === 'apply'
                      ? 'bg-lorvia-gold text-lorvia-navyDeep shadow'
                      : 'text-lorvia-parchment/80 hover:text-white'
                  }`}
                >
                  Apply for Visa
                </button>
                <button
                  type="button"
                  onClick={() => setMode('redownload')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all inline-flex items-center justify-center gap-1.5 ${
                    mode === 'redownload'
                      ? 'bg-lorvia-gold text-lorvia-navyDeep shadow'
                      : 'text-lorvia-parchment/80 hover:text-white'
                  }`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Redownload Visa</span>
                </button>
              </div>

              {mode === 'redownload' ? (
                <div className="space-y-5">
                  <div className="pb-4 border-b border-lorvia-gold/20 text-center">
                    <p className="font-cinzel text-sm font-bold tracking-widest text-lorvia-gold uppercase">
                      Redownload Your Explorer Visa
                    </p>
                    <p className="text-xs text-lorvia-parchment/75 mt-1">
                      Already verified? Enter your Explorer ID or Email Address to retrieve and redownload your Visa PNG.
                    </p>
                  </div>

                  <form onSubmit={handleLookupVisa} className="space-y-4">
                    <div>
                      <label
                        htmlFor="visa-lookup-input"
                        className="block text-xs font-semibold text-lorvia-parchment mb-1.5"
                      >
                        Explorer ID or Email Address
                      </label>
                      <input
                        id="visa-lookup-input"
                        type="text"
                        value={lookupInput}
                        onChange={(e) => setLookupInput(e.target.value)}
                        placeholder="LOR-2026-00001 or explorer@example.com"
                        required
                        className="w-full px-4 py-3 min-h-[44px] rounded-lg bg-lorvia-navy border border-lorvia-gold/35 text-white placeholder-lorvia-parchment/40 focus:outline-none focus:border-lorvia-gold text-sm"
                      />
                    </div>

                    {lookupError && (
                      <div
                        role="alert"
                        className="p-3 rounded-lg bg-amber-950/60 border border-amber-400/40 text-xs text-amber-200"
                      >
                        {lookupError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isLookingUp}
                      className="btn-cinematic-primary w-full gap-2 disabled:opacity-60"
                    >
                      <Search className="w-4 h-4" />
                      <span>{isLookingUp ? 'Retrieving Visa...' : 'Find & Redownload Visa'}</span>
                    </button>
                  </form>

                  <div className="pt-3 border-t border-white/10 text-center">
                    <Link
                      href="/guild"
                      className="text-xs text-lorvia-stormlight hover:text-lorvia-goldLight underline"
                    >
                      Or open the Explorers Guild Portal &rarr;
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mb-6 pb-4 border-b border-lorvia-gold/20 text-center">
                    <p className="font-cinzel text-sm font-bold tracking-widest text-lorvia-gold uppercase">
                      Your Explorer Application
                    </p>
                    <p className="text-xs text-lorvia-parchment/70 mt-1">
                      Required legal acknowledgements are separated from optional communications.
                    </p>
                  </div>

            <form onSubmit={handleRegister} className="space-y-5">
              <div>
                <label
                  htmlFor="visa-display-name"
                  className="block text-xs font-semibold text-lorvia-parchment mb-1.5"
                >
                  Explorer Display Name
                </label>
                <input
                  id="visa-display-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Sample Explorer"
                  required
                  minLength={2}
                  maxLength={48}
                  className="w-full px-4 py-3 min-h-[44px] rounded-lg bg-lorvia-navy border border-lorvia-gold/35 text-white placeholder-lorvia-parchment/40 focus:outline-none focus:border-lorvia-gold text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="visa-email"
                  className="block text-xs font-semibold text-lorvia-parchment mb-1.5"
                >
                  Email Address (for verification &amp; Explorer ID allocation)
                </label>
                <input
                  id="visa-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="explorer@example.com"
                  required
                  className="w-full px-4 py-3 min-h-[44px] rounded-lg bg-lorvia-navy border border-lorvia-gold/35 text-white placeholder-lorvia-parchment/40 focus:outline-none focus:border-lorvia-gold text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="visa-referral-code"
                  className="block text-xs font-semibold text-lorvia-parchment/80 mb-1.5"
                >
                  Referral Code (Optional)
                </label>
                <input
                  id="visa-referral-code"
                  type="text"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                  placeholder="e.g. LOR-REF-XXXXXX"
                  className="w-full px-4 py-2.5 min-h-[44px] rounded-lg bg-lorvia-navy border border-lorvia-gold/25 text-white font-mono text-xs placeholder-lorvia-parchment/40 focus:outline-none focus:border-lorvia-gold"
                />
              </div>

              {/* Required Acknowledgements — 4 Independent Checkboxes (LGL-011) */}
              <fieldset className="space-y-3 pt-2 border-t border-white/10">
                <legend className="text-xs font-bold uppercase tracking-wider text-lorvia-gold mb-2">
                  Required acknowledgements
                </legend>

                <label
                  htmlFor="req-age-18"
                  className="flex items-start gap-3 text-xs sm:text-sm text-lorvia-parchment/90 cursor-pointer"
                >
                  <input
                    id="req-age-18"
                    type="checkbox"
                    checked={age18Confirmed}
                    onChange={(e) => setAge18Confirmed(e.target.checked)}
                    aria-required="true"
                    className="mt-0.5 h-4 w-4 rounded border-lorvia-gold/60 bg-lorvia-navy text-lorvia-gold focus:ring-lorvia-stormlight flex-shrink-0"
                  />
                  <span>I confirm that I am at least 18 years old.</span>
                </label>

                <label
                  htmlFor="req-fictional"
                  className="flex items-start gap-3 text-xs sm:text-sm text-lorvia-parchment/90 cursor-pointer"
                >
                  <input
                    id="req-fictional"
                    type="checkbox"
                    checked={fictionalAcknowledged}
                    onChange={(e) => setFictionalAcknowledged(e.target.checked)}
                    aria-required="true"
                    className="mt-0.5 h-4 w-4 rounded border-lorvia-gold/60 bg-lorvia-navy text-lorvia-gold focus:ring-lorvia-stormlight flex-shrink-0"
                  />
                  <span>
                    I understand that my Explorer Visa is a fictional collectible and not a real
                    travel document.
                  </span>
                </label>

                <label
                  htmlFor="req-terms"
                  className="flex items-start gap-3 text-xs sm:text-sm text-lorvia-parchment/90 cursor-pointer"
                >
                  <input
                    id="req-terms"
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    aria-required="true"
                    className="mt-0.5 h-4 w-4 rounded border-lorvia-gold/60 bg-lorvia-navy text-lorvia-gold focus:ring-lorvia-stormlight flex-shrink-0"
                  />
                  <span>
                    I accept the{' '}
                    <Link href="/legal#guild-terms" className="text-lorvia-stormlight underline hover:text-lorvia-goldLight">
                      Explorer Membership Terms
                    </Link>
                    .
                  </span>
                </label>

                <label
                  htmlFor="req-privacy"
                  className="flex items-start gap-3 text-xs sm:text-sm text-lorvia-parchment/90 cursor-pointer"
                >
                  <input
                    id="req-privacy"
                    type="checkbox"
                    checked={privacyAccepted}
                    onChange={(e) => setPrivacyAccepted(e.target.checked)}
                    aria-required="true"
                    className="mt-0.5 h-4 w-4 rounded border-lorvia-gold/60 bg-lorvia-navy text-lorvia-gold focus:ring-lorvia-stormlight flex-shrink-0"
                  />
                  <span>
                    I have read the{' '}
                    <Link href="/legal#privacy" className="text-lorvia-stormlight underline hover:text-lorvia-goldLight">
                      Privacy Notice
                    </Link>{' '}
                    and consent to the specified processing necessary to administer my membership.
                  </span>
                </label>
              </fieldset>

              {/* Optional Communications */}
              <fieldset className="space-y-2.5 pt-3 border-t border-white/10">
                <legend className="text-xs font-bold uppercase tracking-wider text-lorvia-stormlight mb-1">
                  Optional communications
                </legend>
                <label
                  htmlFor="opt-horizon-dispatch"
                  className="flex items-start gap-3 text-xs sm:text-sm text-lorvia-parchment/85 cursor-pointer"
                >
                  <input
                    id="opt-horizon-dispatch"
                    type="checkbox"
                    checked={horizonDispatchOptIn}
                    onChange={(e) => setHorizonDispatchOptIn(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-lorvia-stormlight/60 bg-lorvia-navy text-lorvia-gold focus:ring-lorvia-stormlight flex-shrink-0"
                  />
                  <span>
                    I would like to receive The Horizon Dispatch and Lorvia promotional updates.
                  </span>
                </label>
              </fieldset>

              {errorMessage && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-amber-950/60 border border-amber-400/40 text-xs text-amber-200"
                >
                  {errorMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-cinematic-primary w-full disabled:opacity-60"
              >
                {isSubmitting ? 'Submitting Application...' : 'Apply for Your Explorer Visa'}
              </button>

              <p className="text-[11px] text-lorvia-parchment/65 text-center leading-relaxed">
                {FICTIONAL_COLLECTIBLE_DISCLAIMER}
              </p>
            </form>
                </>
              )}
          </div>

          {/* Live Ancient Visa Preview / Retrieved Visa for Redownload */}
          <div className="lg:col-span-7 space-y-3">
            {mode === 'redownload' && retrievedVisa ? (
              <>
                <div className="flex items-center justify-between px-1">
                  <p className="text-xs font-mono uppercase tracking-widest text-lorvia-gold">
                    Verified Explorer Visa
                  </p>
                  <p className="text-[11px] text-lorvia-stormlight">
                    Ready to download or redownload
                  </p>
                </div>
                <VisaCardCanvas visa={retrievedVisa} />
              </>
            ) : (
              <>
                <div className="flex items-center justify-between px-1">
                  <p className="text-xs font-mono uppercase tracking-widest text-lorvia-gold">
                    Live Ancient Visa Preview
                  </p>
                  <p className="text-[11px] text-lorvia-parchment/70">
                    Verify your email to mint &amp; download PNG
                  </p>
                </div>
                <VisaCardCanvas
                  isPreview
                  visa={{
                    explorerId: 'LOR-PREVIEW-001',
                    foundingNumber: 'FE-00001',
                    visaSerial: 'VISA-LOR-ANCIENT-01',
                    displayName: displayName.trim() || 'Sample Explorer',
                    arrivalPort: SITE_CONFIG.harbourName,
                    issuedOnDisplay: 'Upon Email Verification',
                    status: 'PREVIEW',
                  }}
                />
              </>
            )}
          </div>
        </div>
        ) : (
          /* Email Verification Sent State */
          <div className="p-6 sm:p-8 rounded-2xl bg-lorvia-navyDeep border-2 border-lorvia-gold/50 shadow-abyss-depth max-w-xl mx-auto text-center space-y-5">
            <MailCheck className="w-10 h-10 text-lorvia-gold mx-auto" />
            <h3 className="font-cinzel text-2xl font-bold text-lorvia-parchment">
              Verify Your Email to Receive Your Visa
            </h3>
            <p className="text-sm text-lorvia-parchment/85 leading-relaxed">
              We have recorded your consent (<span className="font-mono text-lorvia-stormlight">{application.consentRecordId}</span>)
              and dispatched a verification link to{' '}
              <strong className="text-white">{application.emailMasked}</strong>.
            </p>
            <div className="p-3.5 rounded-xl bg-lorvia-navy border border-white/10 text-xs text-lorvia-parchment/80 flex items-start gap-2 text-left">
              <ShieldCheck className="w-4 h-4 text-lorvia-gold flex-shrink-0 mt-0.5" />
              <span>
                Your unique Explorer ID, Visa Serial, and First 100 Explorer allocation (if spots
                remain) will be assigned atomically once you verify your email.
              </span>
            </div>

            {application.devVerificationUrl && (
              <div className="p-4 rounded-xl bg-lorvia-teal/30 border border-lorvia-stormlight/40 space-y-3">
                <p className="text-[11px] font-mono uppercase text-lorvia-stormlight">
                  Development Email Outbox Link
                </p>
                <Link
                  href={application.devVerificationUrl.replace(/^https?:\/\/[^/]+/, '')}
                  className="btn-cinematic-primary w-full gap-2"
                >
                  <span>Complete Email Verification Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs text-lorvia-parchment/70 hover:text-white py-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Submit another application</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
