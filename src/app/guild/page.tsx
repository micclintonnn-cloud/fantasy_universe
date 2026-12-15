'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Award,
  Anchor,
  Copy,
  Check,
  Search,
  ShieldCheck,
  Trash2,
  Mail,
} from 'lucide-react';
import { CinematicNavbar } from '@/components/cinematic/CinematicNavbar';
import { CinematicFooter } from '@/components/cinematic/CinematicFooter';
import { VisaCardCanvas } from '@/components/visa/VisaCardCanvas';
import { SITE_CONFIG, UNIVERSE_NAME } from '@/config/site';
import type { VerifiedExplorerProfile } from '@/lib/lorviaService';

const LIFECYCLE_STAGES = [
  { step: 1, title: 'Applicant', desc: 'Registration initiated' },
  { step: 2, title: 'Verified applicant', desc: 'Email ownership confirmed' },
  { step: 3, title: 'Explorer', desc: 'Permanent Explorer ID allocated' },
  { step: 4, title: 'Founding Explorer', desc: 'First 100 recognition if eligible (FE-00001..FE-00100)' },
  { step: 5, title: 'Active Explorer', desc: 'Engagement and discovery activities' },
  { step: 6, title: 'Experienced Explorer', desc: 'Literary and exploration achievements' },
  { step: 7, title: 'Horizon Ambassador', desc: 'Separate selection & approval (not earned via XP)' },
];

function GuildContent() {
  const searchParams = useSearchParams();
  const [lookupInput, setLookupInput] = useState('');
  const [profile, setProfile] = useState<VerifiedExplorerProfile | null>(null);
  const [foundingStats, setFoundingStats] = useState<{ cap: number; claimed: number; remaining: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [privacyMsg, setPrivacyMsg] = useState<string | null>(null);

  const fetchProfile = async (query: { explorerId?: string; email?: string }) => {
    setError(null);
    const param = query.explorerId
      ? `explorerId=${encodeURIComponent(query.explorerId)}`
      : `email=${encodeURIComponent(query.email || '')}`;
    const res = await fetch(`/api/explorer/me?${param}`);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || 'Explorer not found.');
      setProfile(null);
      return;
    }
    const data = await res.json();
    setProfile(data.explorer as VerifiedExplorerProfile);
    try {
      window.localStorage.setItem('lorvia_explorer_id', data.explorer.explorerId);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetch('/api/stats/founding')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setFoundingStats(d))
      .catch(() => {});

    const urlId = searchParams.get('explorerId');
    if (urlId) {
      fetchProfile({ explorerId: urlId });
      return;
    }
    try {
      const saved = window.localStorage.getItem('lorvia_explorer_id');
      if (saved) fetchProfile({ explorerId: saved });
    } catch {
      // ignore
    }
  }, [searchParams]);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const val = lookupInput.trim();
    if (!val) return;
    if (val.includes('@')) {
      fetchProfile({ email: val });
    } else {
      fetchProfile({ explorerId: val });
    }
  };

  const handleCopyReferral = () => {
    if (!profile) return;
    const url = `${window.location.origin}/?ref=${profile.referralCode}#visa-to-lorvia`;
    navigator.clipboard?.writeText(url);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  const handleToggleDispatch = async () => {
    if (!profile) return;
    setPrivacyMsg(null);
    const res = await fetch('/api/explorer/privacy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        explorerId: profile.explorerId,
        horizonDispatchOptIn: !profile.horizonDispatchOptIn,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setProfile({ ...profile, horizonDispatchOptIn: !profile.horizonDispatchOptIn });
      setPrivacyMsg(data.message);
    }
  };

  const handleCloseAccount = async () => {
    if (!profile) return;
    const res = await fetch('/api/explorer/privacy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        explorerId: profile.explorerId,
        requestAccountClosure: true,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      try {
        window.localStorage.removeItem('lorvia_explorer_id');
      } catch {
        // ignore
      }
      setProfile(null);
      setPrivacyMsg(data.message);
    }
  };

  return (
    <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-12">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-lorvia-gold">
          Join the Adventure &bull; Explorers Guild
        </p>
        <h1 className="font-cinzel text-3xl sm:text-5xl font-bold text-lorvia-parchment">
          {UNIVERSE_NAME} Explorers Guild
        </h1>
        <p className="text-sm sm:text-base text-lorvia-parchment/85">
          View your verified Explorer Visa, Dawnreach Arrival stamp, XP progression, and
          non-monetary referral link.
        </p>
        {foundingStats && (
          <p className="inline-block px-4 py-1.5 rounded-full bg-lorvia-navyDeep border border-lorvia-gold/40 font-mono text-xs text-lorvia-gold">
            The First {foundingStats.cap} Explorers: {foundingStats.remaining} remaining ({foundingStats.claimed} claimed)
          </p>
        )}
      </div>

      {/* Explorer Lookup Bar */}
      <form
        onSubmit={handleLookup}
        className="max-w-xl mx-auto flex flex-col sm:flex-row gap-2.5"
      >
        <label htmlFor="guild-lookup" className="sr-only">
          Look up by Explorer ID or Email
        </label>
        <input
          id="guild-lookup"
          type="text"
          value={lookupInput}
          onChange={(e) => setLookupInput(e.target.value)}
          placeholder="Enter Explorer ID (e.g. LOR-E-00000001) or Email"
          className="flex-1 px-4 py-3 min-h-[44px] rounded-lg bg-lorvia-navyDeep border border-lorvia-gold/35 text-sm text-white placeholder-lorvia-parchment/45 focus:outline-none focus:border-lorvia-gold"
        />
        <button type="submit" className="btn-cinematic-primary gap-2">
          <Search className="w-4 h-4" />
          <span>Load Profile</span>
        </button>
      </form>

      {error && (
        <p role="alert" className="text-center text-xs text-amber-300">
          {error}
        </p>
      )}
      {privacyMsg && (
        <p className="text-center text-xs text-lorvia-stormlight">{privacyMsg}</p>
      )}

      {profile ? (
        <div className="space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Dashboard Metrics */}
            <div className="lg:col-span-5 lorvia-card p-6 rounded-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <p className="font-mono text-xs text-lorvia-stormlight">{profile.explorerId}</p>
                  <h2 className="font-cinzel text-xl font-bold text-white">
                    {profile.displayName}
                  </h2>
                </div>
                {profile.foundingNumber && (
                  <span className="px-2.5 py-1 rounded-full bg-lorvia-gold text-lorvia-navy font-mono text-xs font-bold">
                    {profile.foundingNumber}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl bg-lorvia-navyDeep border border-lorvia-gold/25">
                  <p className="font-cinzel text-xl font-bold text-lorvia-gold">{profile.xp}</p>
                  <p className="text-[11px] text-lorvia-parchment/75">Explorer XP</p>
                </div>
                <div className="p-3 rounded-xl bg-lorvia-navyDeep border border-lorvia-gold/25">
                  <p className="font-cinzel text-xl font-bold text-lorvia-gold">
                    {profile.stamps.length}
                  </p>
                  <p className="text-[11px] text-lorvia-parchment/75">Stamps</p>
                </div>
                <div className="p-3 rounded-xl bg-lorvia-navyDeep border border-lorvia-gold/25">
                  <p className="font-cinzel text-xl font-bold text-lorvia-gold">
                    {profile.referralsCount}
                  </p>
                  <p className="text-[11px] text-lorvia-parchment/75">Referrals</p>
                </div>
              </div>

              {/* Stamps */}
              <div className="p-4 rounded-xl bg-lorvia-navyDeep border border-white/10 space-y-2">
                <p className="text-xs font-mono uppercase text-lorvia-gold">
                  Digital Stamp Collection
                </p>
                <div className="flex flex-wrap gap-2">
                  {profile.stamps.map((stamp) => (
                    <span
                      key={stamp}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lorvia-teal/35 border border-lorvia-stormlight/40 text-xs text-lorvia-parchment"
                    >
                      <Anchor className="w-3 h-3 text-lorvia-gold" />
                      <span>{stamp}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Referral Link (WEB-011) */}
              <div className="p-4 rounded-xl bg-lorvia-navyDeep border border-white/10 space-y-2">
                <p className="text-xs font-mono uppercase text-lorvia-stormlight">
                  Explorer Referral Code (Non-Monetary)
                </p>
                <div className="flex items-center justify-between gap-2">
                  <code className="font-mono text-xs text-lorvia-goldLight">
                    {profile.referralCode}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyReferral}
                    className="px-3 py-1.5 rounded-lg border border-lorvia-gold/40 text-xs text-lorvia-parchment hover:bg-white/5 inline-flex items-center gap-1.5"
                  >
                    {copiedRef ? <Check className="w-3.5 h-3.5 text-lorvia-gold" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedRef ? 'Copied' : 'Copy Invite Link'}</span>
                  </button>
                </div>
                <p className="text-[11px] text-lorvia-parchment/65">
                  Self-referrals and duplicate accounts are blocked. Rewards are non-monetary XP
                  and community recognition only.
                </p>
              </div>

              {/* Privacy & Account Closure Controls */}
              <div className="pt-2 border-t border-white/10 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleToggleDispatch}
                  className="btn-cinematic-secondary w-full gap-2 text-xs"
                >
                  <Mail className="w-4 h-4 text-lorvia-gold" />
                  <span>
                    {profile.horizonDispatchOptIn
                      ? 'Unsubscribe from Horizon Dispatch'
                      : 'Opt In to Horizon Dispatch'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleCloseAccount}
                  className="min-h-[40px] px-4 py-2 rounded-lg border border-rose-500/40 text-xs text-rose-300 hover:bg-rose-950/40 inline-flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Request Account Closure &amp; Data Erasure</span>
                </button>
              </div>
            </div>

            {/* Personalised Visa */}
            <div className="lg:col-span-7">
              <VisaCardCanvas
                visa={{
                  explorerId: profile.explorerId,
                  foundingNumber: profile.foundingNumber,
                  visaSerial: profile.visaSerial,
                  displayName: profile.displayName,
                  arrivalPort: profile.arrivalPort,
                  issuedOnDisplay: profile.issuedOnDisplay,
                  status: profile.status,
                }}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="lorvia-card p-6 sm:p-8 rounded-2xl max-w-3xl mx-auto text-center space-y-4">
          <Award className="w-8 h-8 text-lorvia-gold mx-auto" />
          <h2 className="font-cinzel text-2xl font-bold text-white">
            Join the {UNIVERSE_NAME} Explorers Guild
          </h2>
          <p className="text-sm text-lorvia-parchment/80">
            Apply for your Explorer Visa and verify your email to unlock your personal Explorer ID,
            Dawnreach Arrival stamp, and First {SITE_CONFIG.foundingCohortCap} Explorers recognition.
          </p>
          <Link href="/#visa-to-lorvia" className="btn-cinematic-primary">
            Apply for Your Explorer Visa
          </Link>
        </div>
      )}

      {/* Lifecycle Reference */}
      <section className="lorvia-card p-6 rounded-2xl space-y-4">
        <div className="flex items-center gap-2 text-lorvia-gold">
          <ShieldCheck className="w-5 h-5" />
          <h2 className="font-cinzel text-xl font-bold text-white">
            Explorer Membership Lifecycle
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {LIFECYCLE_STAGES.map((stage) => (
            <div key={stage.step} className="p-3.5 rounded-xl bg-lorvia-navyDeep border border-white/10">
              <p className="font-mono text-[11px] text-lorvia-gold">Stage {stage.step}</p>
              <p className="text-sm font-semibold text-white mt-0.5">{stage.title}</p>
              <p className="text-xs text-lorvia-parchment/75 mt-1">{stage.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function GuildPage() {
  return (
    <main className="min-h-screen flex flex-col bg-lorvia-navy text-lorvia-parchment">
      <CinematicNavbar />
      <Suspense fallback={<div className="flex-1 pt-32 text-center">Loading Guild...</div>}>
        <GuildContent />
      </Suspense>
      <CinematicFooter />
    </main>
  );
}
