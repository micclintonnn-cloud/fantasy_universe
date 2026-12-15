'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Anchor, ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { CinematicNavbar } from '@/components/cinematic/CinematicNavbar';
import { CinematicFooter } from '@/components/cinematic/CinematicFooter';
import { VisaCardCanvas } from '@/components/visa/VisaCardCanvas';
import type { VerifiedExplorerProfile } from '@/lib/lorviaService';
import { FICTIONAL_COLLECTIBLE_DISCLAIMER, SITE_CONFIG } from '@/config/site';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [explorer, setExplorer] = useState<VerifiedExplorerProfile | null>(null);
  const verifiedTokenRef = useRef<string | null>(null);

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setErrorMessage('Missing verification token in URL.');
      return;
    }

    if (verifiedTokenRef.current === token) return;
    verifiedTokenRef.current = token;

    fetch('/api/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          setStatus('error');
          setErrorMessage(data.error || 'Verification failed.');
          return;
        }
        const profile = data.explorer as VerifiedExplorerProfile;
        setExplorer(profile);
        setStatus('success');
        try {
          window.localStorage.setItem('lorvia_explorer_id', profile.explorerId);
        } catch {
          // ignore
        }
      })
      .catch(() => {
        setStatus('error');
        setErrorMessage('Network error while verifying email.');
      });
  }, [token]);

  return (
    <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-8">
      {status === 'loading' && (
        <div className="lorvia-card p-8 rounded-2xl text-center space-y-3">
          <p className="font-cinzel text-2xl text-lorvia-gold">Verifying Explorer Email...</p>
          <p className="text-sm text-lorvia-parchment/80">
            Allocating your unique Explorer ID and checking First 100 availability.
          </p>
        </div>
      )}

      {status === 'error' && (
        <div className="p-6 sm:p-8 rounded-2xl bg-lorvia-navyDeep border border-amber-400/40 space-y-4 text-center">
          <ShieldAlert className="w-10 h-10 text-amber-300 mx-auto" />
          <h1 className="font-cinzel text-2xl sm:text-3xl font-bold text-white">
            Verification Could Not Be Completed
          </h1>
          <p className="text-sm text-amber-200">{errorMessage}</p>
          <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
            <Link href="/#visa-to-lorvia" className="btn-cinematic-primary">
              Return to Application
            </Link>
            <Link href="/guild" className="btn-cinematic-secondary">
              Go to Explorers Guild
            </Link>
          </div>
        </div>
      )}

      {status === 'success' && explorer && (
        <div className="space-y-8">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-lorvia-teal/35 border border-lorvia-stormlight/40 text-xs font-mono text-lorvia-stormlight">
              <CheckCircle2 className="w-4 h-4 text-lorvia-gold" />
              <span>EMAIL VERIFIED &bull; WELCOME TO {SITE_CONFIG.harbourName.toUpperCase()}</span>
            </div>
            <h1 className="font-cinzel text-3xl sm:text-5xl font-bold text-lorvia-parchment">
              Welcome, {explorer.displayName}
            </h1>
            <p className="text-sm sm:text-base text-lorvia-parchment/85 max-w-2xl mx-auto">
              Your email is verified, your <strong>Dawnreach Arrival</strong> stamp has been awarded
              (+{explorer.xp} XP), and your personalised Explorer Visa is ready below.
            </p>
          </div>

          <VisaCardCanvas
            visa={{
              explorerId: explorer.explorerId,
              foundingNumber: explorer.foundingNumber,
              visaSerial: explorer.visaSerial,
              displayName: explorer.displayName,
              arrivalPort: explorer.arrivalPort,
              issuedOnDisplay: explorer.issuedOnDisplay,
              status: explorer.status,
            }}
          />

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href={`/guild?explorerId=${encodeURIComponent(explorer.explorerId)}`}
              className="btn-cinematic-secondary gap-2 w-full sm:w-auto"
            >
              <Anchor className="w-4 h-4 text-lorvia-gold" />
              <span>Open Explorer Dashboard</span>
              <ArrowRight className="w-4 h-4 text-lorvia-gold" />
            </Link>
            <Link href="/dawnreach-harbour" className="btn-cinematic-secondary w-full sm:w-auto">
              Explore Dawnreach Harbour
            </Link>
          </div>

          <p className="text-xs text-lorvia-parchment/65 text-center max-w-2xl mx-auto">
            {FICTIONAL_COLLECTIBLE_DISCLAIMER}
          </p>
        </div>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <main className="min-h-screen flex flex-col bg-lorvia-navy text-lorvia-parchment">
      <CinematicNavbar />
      <Suspense
        fallback={
          <div className="flex-1 max-w-4xl w-full mx-auto px-4 pt-32 text-center text-lorvia-parchment/80">
            Loading verification...
          </div>
        }
      >
        <VerifyEmailContent />
      </Suspense>
      <CinematicFooter />
    </main>
  );
}
