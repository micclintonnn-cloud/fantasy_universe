import crypto from 'crypto';
import { getDb } from '@/lib/db';
import { sendEmail } from '@/lib/emailService';
import { LEGAL_CONFIG, SITE_CONFIG } from '@/config/site';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const rateBucket = new Map<string, number[]>();

export function checkRateLimit(key: string, maxRequests = 15, windowMs = 60_000): boolean {
  const now = Date.now();
  const hits = (rateBucket.get(key) || []).filter((ts) => now - ts < windowMs);
  if (hits.length >= maxRequests) {
    rateBucket.set(key, hits);
    return false;
  }
  hits.push(now);
  rateBucket.set(key, hits);
  return true;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(normalizeEmail(email));
}

export function maskEmail(email: string): string {
  const [local, domain] = normalizeEmail(email).split('@');
  if (!local || !domain) return '***';
  return `${local.slice(0, Math.min(2, local.length))}***@${domain}`;
}

function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

let writeChain: Promise<unknown> = Promise.resolve();

async function withWriteRetry<T>(fn: () => Promise<T>, maxRetries = 10): Promise<T> {
  const run = async (): Promise<T> => {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        const isBusy = msg.includes('SQLITE_BUSY') || msg.includes('database is locked');
        if (!isBusy || attempt === maxRetries) {
          throw err;
        }
        await new Promise((r) => setTimeout(r, 15 + Math.floor(Math.random() * 35)));
      }
    }
    throw new Error('Write retry exhausted');
  };

  const next = writeChain.then(run, run);
  writeChain = next.catch(() => {});
  return next;
}

export interface ApplyInput {
  displayName: string;
  email: string;
  age18Confirmed: boolean;
  fictionalCollectibleAcknowledged: boolean;
  membershipTermsAccepted: boolean;
  privacyNoticeAccepted: boolean;
  horizonDispatchOptIn?: boolean;
  referralCode?: string;
  clientIp?: string;
}

export interface ApplyResult {
  explorerRowId: number;
  displayName: string;
  emailMasked: string;
  status: string;
  verificationSent: boolean;
  consentRecordId: string;
  devVerificationUrl?: string;
  devToken?: string;
}

export async function registerExplorerApplication(
  input: ApplyInput
): Promise<{ ok: true; data: ApplyResult } | { ok: false; status: number; error: string }> {
  const displayName = input.displayName?.trim() || '';
  const email = normalizeEmail(input.email || '');
  const referralCodeInput = input.referralCode?.trim().toUpperCase() || null;

  if (displayName.length < 2 || displayName.length > 48) {
    return {
      ok: false,
      status: 400,
      error: 'Explorer display name must be between 2 and 48 characters.',
    };
  }
  if (!isValidEmail(email)) {
    return { ok: false, status: 400, error: 'Please provide a valid email address.' };
  }

  if (!input.age18Confirmed) {
    return { ok: false, status: 400, error: 'You must confirm that you are at least 18 years old.' };
  }
  if (!input.fictionalCollectibleAcknowledged) {
    return {
      ok: false,
      status: 400,
      error: 'You must acknowledge that the Explorer Visa is a fictional collectible and not a real travel document.',
    };
  }
  if (!input.membershipTermsAccepted) {
    return { ok: false, status: 400, error: 'You must accept the Explorer Membership Terms.' };
  }
  if (!input.privacyNoticeAccepted) {
    return {
      ok: false,
      status: 400,
      error: 'You must acknowledge the Privacy Notice for membership processing.',
    };
  }

  if (input.clientIp && !checkRateLimit(`apply:${input.clientIp}`, 30, 60_000)) {
    return { ok: false, status: 429, error: 'Too many requests. Please wait a moment and try again.' };
  }

  const db = await getDb();
  const nowIso = new Date().toISOString();

  const existingRes = await db.execute({
    sql: 'SELECT id, explorer_id, status FROM explorers WHERE email = ?',
    args: [email],
  });
  const existing = existingRes.rows[0] as unknown as
    | { id: number; explorer_id: string | null; status: string }
    | undefined;

  if (existing && existing.status === 'closed') {
    return {
      ok: false,
      status: 409,
      error: 'This email is associated with a closed account.',
    };
  }

  if (existing && existing.status !== 'applicant') {
    return {
      ok: false,
      status: 409,
      error: `An Explorer account (${existing.explorer_id}) is already verified for this email.`,
    };
  }

  let validReferrerRowId: number | null = null;
  if (referralCodeInput) {
    const refRes = await db.execute({
      sql: 'SELECT id, email, status FROM explorers WHERE referral_code = ?',
      args: [referralCodeInput],
    });
    const referrer = refRes.rows[0] as unknown as
      | { id: number; email: string; status: string }
      | undefined;

    if (!referrer) {
      return { ok: false, status: 400, error: 'The provided referral code is invalid.' };
    }
    if (referrer.email === email) {
      return { ok: false, status: 400, error: 'Self-referrals are not permitted.' };
    }
    if (referrer.status === 'suspended' || referrer.status === 'closed') {
      return { ok: false, status: 400, error: 'Referrer account is not eligible.' };
    }
    validReferrerRowId = Number(referrer.id);
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const consentRecordId = `CNS-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const optIn = input.horizonDispatchOptIn ? 1 : 0;

  const explorerRowId = await withWriteRetry(async () => {
    const tx = await db.transaction('write');
    try {
      let rowId: number;
      if (existing) {
        rowId = Number(existing.id);
        await tx.execute({
          sql: 'UPDATE explorers SET display_name = ?, horizon_dispatch_opt_in = ?, referred_by_code = COALESCE(?, referred_by_code) WHERE id = ?',
          args: [displayName, optIn, referralCodeInput, rowId],
        });
      } else {
        const insertRes = await tx.execute({
          sql: `INSERT INTO explorers (display_name, email, referred_by_code, status, xp, stamps_json, horizon_dispatch_opt_in, created_at)
                VALUES (?, ?, ?, 'applicant', 0, '[]', ?, ?)`,
          args: [displayName, email, referralCodeInput, optIn, nowIso],
        });
        rowId = Number(insertRes.lastInsertRowid);
      }

      await tx.execute({
        sql: `INSERT INTO consent_records (
          record_id, explorer_row_id, terms_version, privacy_version,
          age_18_confirmed, fictional_collectible_acknowledged,
          membership_terms_accepted, privacy_notice_accepted,
          horizon_dispatch_opt_in, recorded_at
        ) VALUES (?, ?, ?, ?, 1, 1, 1, 1, ?, ?)`,
        args: [
          consentRecordId,
          rowId,
          LEGAL_CONFIG.termsVersion,
          LEGAL_CONFIG.termsVersion,
          optIn,
          nowIso,
        ],
      });

      await tx.execute({
        sql: `INSERT INTO email_verifications (explorer_row_id, token_hash, expires_at, created_at)
              VALUES (?, ?, ?, ?)`,
        args: [rowId, tokenHash, expiresAt, nowIso],
      });

      if (validReferrerRowId && referralCodeInput) {
        const existingRef = await tx.execute({
          sql: 'SELECT id FROM referrals WHERE referee_explorer_row_id = ?',
          args: [rowId],
        });
        if (existingRef.rows.length === 0) {
          await tx.execute({
            sql: `INSERT INTO referrals (referral_code, referrer_explorer_row_id, referee_explorer_row_id, status, created_at)
                  VALUES (?, ?, ?, 'pending', ?)`,
            args: [referralCodeInput, validReferrerRowId, rowId, nowIso],
          });
        }
      }

      await tx.commit();
      return rowId;
    } catch (err) {
      await tx.rollback();
      throw err;
    }
  });

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const verificationUrl = `${baseUrl}/verify-email?token=${rawToken}`;

  await sendEmail({
    to: email,
    subject: `Verify your Explorer Visa application — Kingdom of ${SITE_CONFIG.universeName}`,
    text: [
      `Greetings ${displayName},`,
      '',
      `Confirm your email address to complete your ${SITE_CONFIG.universeName} Explorers Guild verification and receive your fictional Explorer Visa:`,
      verificationUrl,
      '',
      'Note: Your Explorer Visa is a fictional entertainment collectible, not a real travel document.',
    ].join('\n'),
    verificationUrl,
  });

  const exposeDevToken = process.env.NODE_ENV !== 'production';

  return {
    ok: true,
    data: {
      explorerRowId,
      displayName,
      emailMasked: maskEmail(email),
      status: 'applicant',
      verificationSent: true,
      consentRecordId,
      ...(exposeDevToken ? { devVerificationUrl: verificationUrl, devToken: rawToken } : {}),
    },
  };
}

export interface VerifiedExplorerProfile {
  explorerId: string;
  foundingNumber: string | null;
  foundingSeq: number | null;
  visaSerial: string;
  displayName: string;
  emailMasked: string;
  status: string;
  xp: number;
  stamps: string[];
  referralCode: string;
  referralsCount: number;
  horizonDispatchOptIn: boolean;
  arrivalPort: string;
  issuedOnDisplay: string;
  verifiedAt: string;
}

export async function verifyExplorerEmail(
  rawToken: string
): Promise<{ ok: true; data: VerifiedExplorerProfile } | { ok: false; status: number; error: string }> {
  const token = rawToken?.trim();
  if (!token) {
    return { ok: false, status: 400, error: 'Verification token is required.' };
  }

  const db = await getDb();
  const tokenHash = hashToken(token);
  const nowIso = new Date().toISOString();

  return withWriteRetry(async () => {
    const tx = await db.transaction('write');
    try {
      const verRes = await tx.execute({
        sql: `SELECT id, explorer_row_id, expires_at, consumed_at
              FROM email_verifications
              WHERE token_hash = ?`,
        args: [tokenHash],
      });
      const verification = verRes.rows[0] as unknown as
        | { id: number; explorer_row_id: number; expires_at: string; consumed_at: string | null }
        | undefined;

      if (!verification) {
        await tx.rollback();
        return { ok: false, status: 404, error: 'Invalid or unknown verification token.' };
      }

      if (new Date(verification.expires_at).getTime() < Date.now() && !verification.consumed_at) {
        await tx.rollback();
        return { ok: false, status: 410, error: 'This verification link has expired.' };
      }

      const expRes = await tx.execute({
        sql: 'SELECT * FROM explorers WHERE id = ?',
        args: [verification.explorer_row_id],
      });
      const explorer = expRes.rows[0] as unknown as
        | {
            id: number;
            explorer_id: string | null;
            founding_number: string | null;
            founding_seq: number | null;
            visa_serial: string | null;
            display_name: string;
            email: string;
            referral_code: string | null;
            status: string;
            xp: number;
            stamps_json: string;
            horizon_dispatch_opt_in: number;
            verified_at: string | null;
          }
        | undefined;

      if (!explorer) {
        await tx.rollback();
        return { ok: false, status: 404, error: 'Explorer record not found.' };
      }

      if (explorer.status === 'closed') {
        await tx.rollback();
        return { ok: false, status: 409, error: 'This explorer account has been closed.' };
      }

      if (!verification.consumed_at) {
        await tx.execute({
          sql: 'UPDATE email_verifications SET consumed_at = ? WHERE id = ?',
          args: [nowIso, verification.id],
        });
      }

      let explorerId = explorer.explorer_id;
      let visaSerial = explorer.visa_serial;
      let foundingSeq = explorer.founding_seq !== null ? Number(explorer.founding_seq) : null;
      let foundingNumber = explorer.founding_number;
      let referralCode = explorer.referral_code;
      let status = explorer.status;
      let xp = Number(explorer.xp);
      let stamps: string[] = JSON.parse(explorer.stamps_json || '[]');
      const verifiedAt = explorer.verified_at || nowIso;

      if (!explorerId) {
        const paddedId = String(explorer.id).padStart(8, '0');
        explorerId = `LOR-E-${paddedId}`;
        visaSerial = `LOR-V-2027-${paddedId}`;
        referralCode = `LOR-REF-${crypto
          .createHash('sha256')
          .update(`${explorerId}:${explorer.email}`)
          .digest('hex')
          .slice(0, 6)
          .toUpperCase()}`;

        const capRes = await tx.execute(
          'SELECT COUNT(*) AS cnt, COALESCE(MAX(founding_seq), 0) AS max_seq FROM explorers WHERE founding_seq IS NOT NULL'
        );
        const capRow = capRes.rows[0] as unknown as { cnt: number; max_seq: number };
        const cnt = Number(capRow.cnt);
        const maxSeq = Number(capRow.max_seq);

        if (cnt < SITE_CONFIG.foundingCohortCap) {
          foundingSeq = maxSeq + 1;
          foundingNumber = `FE-${String(foundingSeq).padStart(5, '0')}`;
          status = 'founding_explorer';
        } else {
          foundingSeq = null;
          foundingNumber = null;
          status = 'explorer';
        }

        xp = 100;
        if (!stamps.includes('Dawnreach Arrival')) {
          stamps = ['Dawnreach Arrival', ...stamps];
        }

        await tx.execute({
          sql: `UPDATE explorers
                SET explorer_id = ?, founding_number = ?, founding_seq = ?, visa_serial = ?,
                    referral_code = ?, status = ?, xp = ?, stamps_json = ?, verified_at = ?
                WHERE id = ?`,
          args: [
            explorerId,
            foundingNumber,
            foundingSeq,
            visaSerial,
            referralCode,
            status,
            xp,
            JSON.stringify(stamps),
            verifiedAt,
            explorer.id,
          ],
        });

        const pendingRes = await tx.execute({
          sql: 'SELECT id, referrer_explorer_row_id FROM referrals WHERE referee_explorer_row_id = ? AND status = ?',
          args: [explorer.id, 'pending'],
        });
        const pendingRef = pendingRes.rows[0] as unknown as
          | { id: number; referrer_explorer_row_id: number }
          | undefined;

        if (pendingRef) {
          if (Number(pendingRef.referrer_explorer_row_id) === Number(explorer.id)) {
            await tx.execute({
              sql: 'UPDATE referrals SET status = ?, abuse_flag = ? WHERE id = ?',
              args: ['rejected', 'self_referral', pendingRef.id],
            });
          } else {
            const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
            const recentRes = await tx.execute({
              sql: 'SELECT COUNT(*) AS cnt FROM referrals WHERE referrer_explorer_row_id = ? AND status = ? AND verified_at >= ?',
              args: [pendingRef.referrer_explorer_row_id, 'verified', dayAgo],
            });
            const recentCnt = Number((recentRes.rows[0] as unknown as { cnt: number }).cnt);

            if (recentCnt >= 20) {
              await tx.execute({
                sql: 'UPDATE referrals SET status = ?, abuse_flag = ? WHERE id = ?',
                args: ['rejected', 'burst_limit_exceeded', pendingRef.id],
              });
            } else {
              await tx.execute({
                sql: 'UPDATE referrals SET status = ?, verified_at = ? WHERE id = ?',
                args: ['verified', nowIso, pendingRef.id],
              });
              await tx.execute({
                sql: 'UPDATE explorers SET xp = xp + 50 WHERE id = ?',
                args: [pendingRef.referrer_explorer_row_id],
              });
            }
          }
        }
      }

      const refCountRes = await tx.execute({
        sql: 'SELECT COUNT(*) AS cnt FROM referrals WHERE referrer_explorer_row_id = ? AND status = ?',
        args: [explorer.id, 'verified'],
      });
      const referralsCount = Number((refCountRes.rows[0] as unknown as { cnt: number }).cnt);

      await tx.commit();

      return {
        ok: true,
        data: {
          explorerId: explorerId!,
          foundingNumber,
          foundingSeq,
          visaSerial: visaSerial!,
          displayName: explorer.display_name,
          emailMasked: maskEmail(explorer.email),
          status,
          xp,
          stamps,
          referralCode: referralCode!,
          referralsCount,
          horizonDispatchOptIn: Number(explorer.horizon_dispatch_opt_in) === 1,
          arrivalPort: SITE_CONFIG.harbourName,
          issuedOnDisplay: new Date(verifiedAt).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          }),
          verifiedAt,
        },
      };
    } catch (err) {
      await tx.rollback();
      throw err;
    }
  });
}

export async function getFoundingStats() {
  const db = await getDb();
  const claimedRes = await db.execute(
    'SELECT COUNT(*) AS claimed FROM explorers WHERE founding_seq IS NOT NULL'
  );
  const verifiedRes = await db.execute(
    "SELECT COUNT(*) AS total FROM explorers WHERE status NOT IN ('applicant', 'closed')"
  );

  const claimed = Number((claimedRes.rows[0] as unknown as { claimed: number }).claimed);
  const totalVerifiedExplorers = Number((verifiedRes.rows[0] as unknown as { total: number }).total);
  const cap = SITE_CONFIG.foundingCohortCap;

  return {
    cohortName: 'The First 100 Explorers',
    cap,
    claimed,
    remaining: Math.max(0, cap - claimed),
    totalVerifiedExplorers,
  };
}

export async function getExplorerProfile(params: {
  explorerId?: string;
  email?: string;
}): Promise<VerifiedExplorerProfile | null> {
  const db = await getDb();
  let res;

  if (params.explorerId) {
    res = await db.execute({
      sql: "SELECT * FROM explorers WHERE explorer_id = ? AND status != 'closed'",
      args: [params.explorerId.trim().toUpperCase()],
    });
  } else if (params.email) {
    res = await db.execute({
      sql: "SELECT * FROM explorers WHERE email = ? AND status != 'closed'",
      args: [normalizeEmail(params.email)],
    });
  }

  const row = res?.rows[0] as unknown as
    | {
        id: number;
        explorer_id: string | null;
        founding_number: string | null;
        founding_seq: number | null;
        visa_serial: string | null;
        display_name: string;
        email: string;
        referral_code: string | null;
        status: string;
        xp: number;
        stamps_json: string;
        horizon_dispatch_opt_in: number;
        verified_at: string | null;
      }
    | undefined;

  if (!row || !row.explorer_id || !row.visa_serial || !row.verified_at) {
    return null;
  }

  const refCountRes = await db.execute({
    sql: 'SELECT COUNT(*) AS cnt FROM referrals WHERE referrer_explorer_row_id = ? AND status = ?',
    args: [row.id, 'verified'],
  });
  const referralsCount = Number((refCountRes.rows[0] as unknown as { cnt: number }).cnt);

  return {
    explorerId: row.explorer_id,
    foundingNumber: row.founding_number,
    foundingSeq: row.founding_seq !== null ? Number(row.founding_seq) : null,
    visaSerial: row.visa_serial,
    displayName: row.display_name,
    emailMasked: maskEmail(row.email),
    status: row.status,
    xp: Number(row.xp),
    stamps: JSON.parse(row.stamps_json || '[]'),
    referralCode: row.referral_code || '',
    referralsCount,
    horizonDispatchOptIn: Number(row.horizon_dispatch_opt_in) === 1,
    arrivalPort: SITE_CONFIG.harbourName,
    issuedOnDisplay: new Date(row.verified_at).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    verifiedAt: row.verified_at,
  };
}

export async function updateExplorerPrivacy(input: {
  explorerId: string;
  horizonDispatchOptIn?: boolean;
  requestAccountClosure?: boolean;
}): Promise<{ ok: true; message: string; status: string } | { ok: false; status: number; error: string }> {
  const db = await getDb();
  const expRes = await db.execute({
    sql: "SELECT id, status FROM explorers WHERE explorer_id = ? AND status != 'closed'",
    args: [input.explorerId.trim().toUpperCase()],
  });
  const explorer = expRes.rows[0] as unknown as { id: number; status: string } | undefined;

  if (!explorer) {
    return { ok: false, status: 404, error: 'Explorer account not found.' };
  }

  const nowIso = new Date().toISOString();

  if (input.requestAccountClosure) {
    const anonEmail = `closed-${explorer.id}-${Date.now()}@erased.lorvia.invalid`;
    await db.execute({
      sql: `UPDATE explorers
            SET display_name = 'Closed Explorer', email = ?, status = 'closed',
                horizon_dispatch_opt_in = 0, closed_at = ?
            WHERE id = ?`,
      args: [anonEmail, nowIso, explorer.id],
    });

    return {
      ok: true,
      status: 'closed',
      message: 'Account closed and personal profile details erased.',
    };
  }

  if (typeof input.horizonDispatchOptIn === 'boolean') {
    const optIn = input.horizonDispatchOptIn ? 1 : 0;
    const recordId = `CNS-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    await db.execute({
      sql: 'UPDATE explorers SET horizon_dispatch_opt_in = ? WHERE id = ?',
      args: [optIn, explorer.id],
    });
    await db.execute({
      sql: `INSERT INTO consent_records (
        record_id, explorer_row_id, terms_version, privacy_version,
        age_18_confirmed, fictional_collectible_acknowledged,
        membership_terms_accepted, privacy_notice_accepted,
        horizon_dispatch_opt_in, recorded_at
      ) VALUES (?, ?, ?, ?, 1, 1, 1, 1, ?, ?)`,
      args: [recordId, explorer.id, LEGAL_CONFIG.termsVersion, LEGAL_CONFIG.termsVersion, optIn, nowIso],
    });

    return {
      ok: true,
      status: explorer.status,
      message: input.horizonDispatchOptIn
        ? 'Subscribed to The Horizon Dispatch.'
        : 'Unsubscribed from The Horizon Dispatch.',
    };
  }

  return { ok: false, status: 400, error: 'No privacy update specified.' };
}

export async function subscribeDispatch(emailInput: string, optInConfirmed: boolean) {
  const email = normalizeEmail(emailInput || '');
  if (!isValidEmail(email)) {
    return { ok: false as const, error: 'Please enter a valid email address.' };
  }
  if (!optInConfirmed) {
    return {
      ok: false as const,
      error: 'Please check the opt-in box to receive The Horizon Dispatch.',
    };
  }

  const db = await getDb();
  const nowIso = new Date().toISOString();
  const existingRes = await db.execute({
    sql: 'SELECT subscription_id, recorded_at FROM dispatch_subscribers WHERE email = ?',
    args: [email],
  });
  const existing = existingRes.rows[0] as unknown as
    | { subscription_id: string; recorded_at: string }
    | undefined;

  if (existing) {
    return {
      ok: true as const,
      data: {
        subscriptionId: existing.subscription_id,
        emailMasked: maskEmail(email),
        recordedAt: existing.recorded_at,
        mode: 'live' as const,
        notice: 'Your Horizon Dispatch opt-in is active.',
      },
    };
  }

  const subscriptionId = `DSP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  await db.execute({
    sql: 'INSERT INTO dispatch_subscribers (subscription_id, email, opt_in_confirmed, recorded_at) VALUES (?, ?, 1, ?)',
    args: [subscriptionId, email, nowIso],
  });

  return {
    ok: true as const,
    data: {
      subscriptionId,
      emailMasked: maskEmail(email),
      recordedAt: nowIso,
      mode: 'live' as const,
      notice: 'Your Horizon Dispatch opt-in has been recorded.',
    },
  };
}

export async function registerGrievance(input: {
  name: string;
  email: string;
  category: string;
  description: string;
}) {
  const name = input.name?.trim() || '';
  const email = normalizeEmail(input.email || '');
  const category = input.category?.trim() || '';
  const description = input.description?.trim() || '';

  if (name.length < 2) {
    return { ok: false as const, error: 'Please provide your name.' };
  }
  if (!isValidEmail(email)) {
    return { ok: false as const, error: 'Please provide a valid email address for case updates.' };
  }
  if (!category) {
    return { ok: false as const, error: 'Please select a grievance or inquiry category.' };
  }
  if (description.length < 15 || description.length > 2000) {
    return {
      ok: false as const,
      error: 'Please provide between 15 and 2,000 characters describing your request.',
    };
  }

  const db = await getDb();
  const nowIso = new Date().toISOString();
  const year = new Date().getFullYear();
  const caseReference = `LOR-GRV-${year}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

  const expRes = await db.execute({
    sql: 'SELECT id FROM explorers WHERE email = ?',
    args: [email],
  });
  const explorer = expRes.rows[0] as unknown as { id: number } | undefined;

  await db.execute({
    sql: `INSERT INTO grievances (
      case_reference, explorer_row_id, submitter_name, submitter_email,
      category, description, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, 'registered', ?, ?)`,
    args: [
      caseReference,
      explorer?.id ?? null,
      name,
      email,
      category,
      description,
      nowIso,
      nowIso,
    ],
  });

  await sendEmail({
    to: email,
    subject: `Grievance / Request Registered (${caseReference}) — ${SITE_CONFIG.universeName}`,
    text: `Your request (${category}) has been registered with reference ${caseReference}. Our team will investigate and respond via ${LEGAL_CONFIG.contactEmail}.`,
  });

  return {
    ok: true as const,
    data: {
      caseReference,
      category,
      status: 'registered',
      receivedAt: nowIso,
      workflowStages: ['Receive', 'Register', 'Investigate', 'Respond', 'Escalate', 'Close'],
      contactEmail: LEGAL_CONFIG.contactEmail,
      notice:
        'Case registered in the LGL-010 Grievance Redressal queue. Final Grievance Officer details remain subject to pre-publication verification.',
    },
  };
}

export async function getAdminOverview() {
  const db = await getDb();
  const stats = await getFoundingStats();

  const countsRes = await db.execute(
    `SELECT
       COUNT(*) AS total_applications,
       SUM(CASE WHEN status = 'applicant' THEN 1 ELSE 0 END) AS pending_verification,
       SUM(CASE WHEN status NOT IN ('applicant', 'closed') THEN 1 ELSE 0 END) AS verified_explorers,
       SUM(CASE WHEN horizon_dispatch_opt_in = 1 AND status != 'closed' THEN 1 ELSE 0 END) AS dispatch_opt_ins
     FROM explorers`
  );
  const counts = countsRes.rows[0] as unknown as {
    total_applications: number;
    pending_verification: number;
    verified_explorers: number;
    dispatch_opt_ins: number;
  };

  const refRes = await db.execute(
    `SELECT
       COUNT(*) AS total,
       SUM(CASE WHEN status = 'verified' THEN 1 ELSE 0 END) AS verified,
       SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS flagged
     FROM referrals`
  );
  const referralCounts = refRes.rows[0] as unknown as {
    total: number;
    verified: number;
    flagged: number;
  };

  const recentExplorersRes = await db.execute(
    `SELECT explorer_id, founding_number, display_name, status, xp, horizon_dispatch_opt_in, created_at, verified_at
     FROM explorers
     ORDER BY id DESC
     LIMIT 25`
  );

  const grievancesRes = await db.execute(
    `SELECT case_reference, submitter_name, category, status, notes, created_at, updated_at
     FROM grievances
     ORDER BY id DESC
     LIMIT 25`
  );

  return {
    founding: stats,
    funnel: {
      totalApplications: Number(counts.total_applications || 0),
      pendingVerification: Number(counts.pending_verification || 0),
      verifiedExplorers: Number(counts.verified_explorers || 0),
      dispatchOptIns: Number(counts.dispatch_opt_ins || 0),
    },
    referrals: {
      total: Number(referralCounts.total || 0),
      verified: Number(referralCounts.verified || 0),
      flagged: Number(referralCounts.flagged || 0),
    },
    recentExplorers: recentExplorersRes.rows,
    grievances: grievancesRes.rows,
  };
}

export async function updateGrievanceStatus(input: {
  caseReference: string;
  status: string;
  notes?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const allowed = ['received', 'registered', 'investigating', 'responded', 'escalated', 'closed'];
  if (!allowed.includes(input.status)) {
    return { ok: false, error: 'Invalid grievance status.' };
  }
  const db = await getDb();
  const res = await db.execute({
    sql: 'UPDATE grievances SET status = ?, notes = COALESCE(?, notes), updated_at = ? WHERE case_reference = ?',
    args: [input.status, input.notes ?? null, new Date().toISOString(), input.caseReference.trim()],
  });

  if (res.rowsAffected === 0) {
    return { ok: false, error: 'Grievance case not found.' };
  }
  return { ok: true };
}
