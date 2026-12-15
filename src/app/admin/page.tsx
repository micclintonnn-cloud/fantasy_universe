'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Lock, ArrowLeft, RefreshCw, ShieldAlert, Users, Mail, FileText } from 'lucide-react';
import { CinematicNavbar } from '@/components/cinematic/CinematicNavbar';
import { CinematicFooter } from '@/components/cinematic/CinematicFooter';
import { UNIVERSE_NAME } from '@/config/site';

interface AdminOverview {
  founding: {
    cap: number;
    claimed: number;
    remaining: number;
    totalVerifiedExplorers: number;
  };
  funnel: {
    totalApplications: number;
    pendingVerification: number;
    verifiedExplorers: number;
    dispatchOptIns: number;
  };
  referrals: {
    total: number;
    verified: number;
    flagged: number;
  };
  recentExplorers: Array<{
    explorer_id: string | null;
    founding_number: string | null;
    display_name: string;
    status: string;
    xp: number;
    horizon_dispatch_opt_in: number;
    created_at: string;
  }>;
  grievances: Array<{
    case_reference: string;
    submitter_name: string;
    category: string;
    status: string;
    notes: string | null;
    created_at: string;
  }>;
}

export default function AdminPage() {
  const [adminKey, setAdminKey] = useState('lorvia-dev-admin');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadOverview = async (keyToUse: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { 'x-admin-key': keyToUse },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unauthorized');
        setOverview(null);
      } else {
        setOverview(data as AdminOverview);
      }
    } catch {
      setError('Failed to fetch admin overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview(adminKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUpdateGrievance = async (caseReference: string, status: string) => {
    await fetch('/api/admin/overview', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-key': adminKey,
      },
      body: JSON.stringify({ caseReference, status }),
    });
    loadOverview(adminKey);
  };

  return (
    <main className="min-h-screen flex flex-col bg-lorvia-navy text-lorvia-parchment">
      <CinematicNavbar />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-lorvia-stormlight hover:text-lorvia-goldLight mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Lorvia</span>
            </Link>
            <h1 className="font-cinzel text-3xl sm:text-4xl font-bold text-lorvia-parchment">
              {UNIVERSE_NAME} Administration Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-lorvia-parchment/75">
              WEB-010 Operations Console &bull; First 100 Burn-Down, Verification Funnel, Referrals &amp; LGL-010 Grievances
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="admin-key-input" className="sr-only">Admin Key</label>
            <input
              id="admin-key-input"
              type="password"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              placeholder="Admin key"
              className="px-3 py-2 rounded-lg bg-lorvia-navyDeep border border-lorvia-gold/35 text-xs font-mono text-white"
            />
            <button
              type="button"
              onClick={() => loadOverview(adminKey)}
              className="btn-cinematic-secondary py-2 px-4 text-xs gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-amber-950/60 border border-amber-400/40 text-xs text-amber-200 flex items-center gap-2">
            <Lock className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        {overview && (
          <>
            {/* Top KPI Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="lorvia-card p-5 rounded-xl space-y-1">
                <p className="text-xs font-mono text-lorvia-gold uppercase flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  <span>First 100 Burn-Down</span>
                </p>
                <p className="font-cinzel text-3xl font-bold text-white">
                  {overview.founding.claimed} / {overview.founding.cap}
                </p>
                <p className="text-xs text-lorvia-parchment/75">
                  {overview.founding.remaining} spots remaining
                </p>
              </div>

              <div className="lorvia-card p-5 rounded-xl space-y-1">
                <p className="text-xs font-mono text-lorvia-stormlight uppercase">
                  Verification Funnel
                </p>
                <p className="font-cinzel text-3xl font-bold text-white">
                  {overview.funnel.verifiedExplorers} / {overview.funnel.totalApplications}
                </p>
                <p className="text-xs text-lorvia-parchment/75">
                  {overview.funnel.pendingVerification} pending email verification
                </p>
              </div>

              <div className="lorvia-card p-5 rounded-xl space-y-1">
                <p className="text-xs font-mono text-lorvia-gold uppercase flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  <span>Horizon Dispatch Opt-In</span>
                </p>
                <p className="font-cinzel text-3xl font-bold text-white">
                  {overview.funnel.dispatchOptIns}
                </p>
                <p className="text-xs text-lorvia-parchment/75">
                  Separate optional marketing consents
                </p>
              </div>

              <div className="lorvia-card p-5 rounded-xl space-y-1">
                <p className="text-xs font-mono text-lorvia-stormlight uppercase flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Referral Integrity</span>
                </p>
                <p className="font-cinzel text-3xl font-bold text-white">
                  {overview.referrals.verified} verified
                </p>
                <p className="text-xs text-lorvia-parchment/75">
                  {overview.referrals.flagged} flagged/rejected
                </p>
              </div>
            </div>

            {/* Recent Explorers */}
            <section className="lorvia-card p-6 rounded-2xl space-y-4 overflow-x-auto">
              <h2 className="font-cinzel text-xl font-bold text-lorvia-goldLight">
                Recent Explorer Registrations
              </h2>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 font-mono text-lorvia-parchment/70 uppercase">
                  <tr>
                    <th className="py-2 pr-4">Explorer ID</th>
                    <th className="py-2 pr-4">Founding #</th>
                    <th className="py-2 pr-4">Display Name</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 pr-4">XP</th>
                    <th className="py-2">Dispatch</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {overview.recentExplorers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-4 text-lorvia-parchment/60">
                        No applications recorded yet.
                      </td>
                    </tr>
                  ) : (
                    overview.recentExplorers.map((ex, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 pr-4 font-mono text-lorvia-stormlight">
                          {ex.explorer_id || 'Pending'}
                        </td>
                        <td className="py-2.5 pr-4 font-mono text-lorvia-gold">
                          {ex.founding_number || '—'}
                        </td>
                        <td className="py-2.5 pr-4 font-medium text-white">{ex.display_name}</td>
                        <td className="py-2.5 pr-4 font-mono">{ex.status}</td>
                        <td className="py-2.5 pr-4 font-mono">{ex.xp}</td>
                        <td className="py-2.5 font-mono">
                          {ex.horizon_dispatch_opt_in ? 'Opted In' : 'No'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </section>

            {/* LGL-010 Grievance Management */}
            <section className="lorvia-card p-6 rounded-2xl space-y-4 overflow-x-auto">
              <div className="flex items-center gap-2 text-lorvia-gold">
                <FileText className="w-5 h-5" />
                <h2 className="font-cinzel text-xl font-bold text-white">
                  LGL-010 Grievance &amp; Privacy Cases
                </h2>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 font-mono text-lorvia-parchment/70 uppercase">
                  <tr>
                    <th className="py-2 pr-4">Case Ref</th>
                    <th className="py-2 pr-4">Submitter</th>
                    <th className="py-2 pr-4">Category</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2">Update Stage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {overview.grievances.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-4 text-lorvia-parchment/60">
                        No grievance cases submitted.
                      </td>
                    </tr>
                  ) : (
                    overview.grievances.map((g) => (
                      <tr key={g.case_reference}>
                        <td className="py-2.5 pr-4 font-mono text-lorvia-gold">{g.case_reference}</td>
                        <td className="py-2.5 pr-4 text-white">{g.submitter_name}</td>
                        <td className="py-2.5 pr-4">{g.category}</td>
                        <td className="py-2.5 pr-4 font-mono text-lorvia-stormlight">{g.status}</td>
                        <td className="py-2.5">
                          <select
                            aria-label={`Update status for ${g.case_reference}`}
                            value={g.status}
                            onChange={(e) => handleUpdateGrievance(g.case_reference, e.target.value)}
                            className="px-2.5 py-1 rounded bg-lorvia-navyDeep border border-lorvia-gold/35 text-xs text-white"
                          >
                            <option value="received">received</option>
                            <option value="registered">registered</option>
                            <option value="investigating">investigating</option>
                            <option value="responded">responded</option>
                            <option value="escalated">escalated</option>
                            <option value="closed">closed</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </section>
          </>
        )}
      </div>

      <CinematicFooter />
    </main>
  );
}
