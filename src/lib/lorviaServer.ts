import crypto from 'crypto';
import { LEGAL_CONFIG, READINESS_GATES, SITE_CONFIG } from '@/config/site';

export interface VisaApplicationInput {
  displayName: string;
  email: string;
  age18Confirmed: boolean;
  fictionalCollectibleAcknowledged: boolean;
  membershipTermsAccepted: boolean;
  privacyNoticeAccepted: boolean;
  horizonDispatchOptIn?: boolean;
}

export interface ConsentRecord {
  recordId: string;
  recordedAt: string;
  termsVersion: string;
  privacyVersion: string;
  requiredAcknowledgements: {
    age18Confirmed: boolean;
    fictionalCollectibleAcknowledged: boolean;
    membershipTermsAccepted: boolean;
    privacyNoticeAccepted: boolean;
  };
  optionalMarketingConsent: {
    horizonDispatchAndPromotions: boolean;
  };
}

export interface PreviewVisaRecord {
  mode: 'preview' | 'live';
  isPermanent: boolean;
  displayName: string;
  emailMasked: string;
  previewExplorerId: string;
  previewVisaSerial: string;
  previewFoundingLabel: string;
  arrivalPort: string;
  issuedOnDisplay: string;
  statusLabel: string;
  readinessNotice: string;
  consentRecord: ConsentRecord;
}

export interface DispatchSubscriptionRecord {
  subscriptionId: string;
  emailMasked: string;
  recordedAt: string;
  mode: 'preview' | 'live';
  notice: string;
}

export interface GrievanceCaseRecord {
  caseReference: string;
  category: string;
  status: 'Registered (Draft/Preview Queue)';
  receivedAt: string;
  workflowStages: string[];
  contactEmail: string;
  notice: string;
}

interface LorviaMemoryStore {
  visaByEmail: Map<string, PreviewVisaRecord>;
  dispatchByEmail: Map<string, DispatchSubscriptionRecord>;
  grievances: GrievanceCaseRecord[];
  sequence: number;
}

const globalForLorvia = globalThis as unknown as {
  __lorviaStore?: LorviaMemoryStore;
};

function getStore(): LorviaMemoryStore {
  if (!globalForLorvia.__lorviaStore) {
    globalForLorvia.__lorviaStore = {
      visaByEmail: new Map(),
      dispatchByEmail: new Map(),
      grievances: [],
      sequence: 1,
    };
  }
  return globalForLorvia.__lorviaStore;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(normalizeEmail(email));
}

export function maskEmail(email: string): string {
  const [local, domain] = normalizeEmail(email).split('@');
  if (!local || !domain) return '***';
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

export function createPreviewVisaApplication(
  input: VisaApplicationInput
): { ok: true; data: PreviewVisaRecord; deduplicated: boolean } | { ok: false; error: string } {
  const displayName = input.displayName?.trim() || '';
  const email = normalizeEmail(input.email || '');

  if (displayName.length < 2 || displayName.length > 48) {
    return { ok: false, error: 'Explorer display name must be between 2 and 48 characters.' };
  }
  if (!isValidEmail(email)) {
    return { ok: false, error: 'Please provide a valid email address.' };
  }

  // Enforce all 4 separate required acknowledgements (LGL-011)
  if (!input.age18Confirmed) {
    return { ok: false, error: 'You must confirm that you are at least 18 years old.' };
  }
  if (!input.fictionalCollectibleAcknowledged) {
    return {
      ok: false,
      error: 'You must acknowledge that the Explorer Visa is a fictional collectible and not a real travel document.',
    };
  }
  if (!input.membershipTermsAccepted) {
    return { ok: false, error: 'You must accept the Explorer Membership Terms.' };
  }
  if (!input.privacyNoticeAccepted) {
    return { ok: false, error: 'You must acknowledge the Privacy Notice for membership processing.' };
  }

  const store = getStore();
  const existing = store.visaByEmail.get(email);
  const nowIso = new Date().toISOString();

  if (existing) {
    // Idempotent update of displayName and optional marketing preference without issuing duplicate IDs
    const updated: PreviewVisaRecord = {
      ...existing,
      displayName,
      consentRecord: {
        ...existing.consentRecord,
        recordedAt: nowIso,
        optionalMarketingConsent: {
          horizonDispatchAndPromotions: Boolean(input.horizonDispatchOptIn),
        },
      },
    };
    store.visaByEmail.set(email, updated);
    return { ok: true, data: updated, deduplicated: true };
  }

  store.sequence += 1;
  const seqStr = String(store.sequence).padStart(5, '0');
  const hashSuffix = crypto
    .createHash('sha256')
    .update(`${email}:${nowIso}`)
    .digest('hex')
    .slice(0, 6)
    .toUpperCase();

  const isLive =
    READINESS_GATES.liveEmailVerification &&
    READINESS_GATES.liveExplorerIdAllocation;

  const record: PreviewVisaRecord = {
    mode: isLive ? 'live' : 'preview',
    isPermanent: isLive,
    displayName,
    emailMasked: maskEmail(email),
    previewExplorerId: `PREVIEW-LOR-E-${seqStr}`,
    previewVisaSerial: `PREVIEW-LOR-V-${hashSuffix}`,
    previewFoundingLabel: READINESS_GATES.liveFoundingAllocation
      ? `Founding Explorer (Cohort cap ${SITE_CONFIG.foundingCohortCap.toLocaleString()})`
      : 'Preview Collectible (Founding 10,000 allocation opens in V106)',
    arrivalPort: SITE_CONFIG.harbourName,
    issuedOnDisplay: new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    statusLabel: isLive
      ? 'Pending Email Verification'
      : 'V105 Preview Only • Not Permanently Allocated',
    readinessNotice:
      'V105 Preview Mode: Email verification, permanent Explorer IDs, and Founding 10,000 database allocation activate in V106.',
    consentRecord: {
      recordId: `CNS-${hashSuffix}`,
      recordedAt: nowIso,
      termsVersion: LEGAL_CONFIG.termsVersion,
      privacyVersion: LEGAL_CONFIG.termsVersion,
      requiredAcknowledgements: {
        age18Confirmed: true,
        fictionalCollectibleAcknowledged: true,
        membershipTermsAccepted: true,
        privacyNoticeAccepted: true,
      },
      optionalMarketingConsent: {
        horizonDispatchAndPromotions: Boolean(input.horizonDispatchOptIn),
      },
    },
  };

  store.visaByEmail.set(email, record);
  return { ok: true, data: record, deduplicated: false };
}

export function subscribeToHorizonDispatch(
  emailInput: string,
  optInConfirmed: boolean
): { ok: true; data: DispatchSubscriptionRecord } | { ok: false; error: string } {
  const email = normalizeEmail(emailInput || '');
  if (!isValidEmail(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (!optInConfirmed) {
    return {
      ok: false,
      error: 'Please check the opt-in box to receive The Horizon Dispatch.',
    };
  }

  const store = getStore();
  const existing = store.dispatchByEmail.get(email);
  if (existing) {
    return { ok: true, data: existing };
  }

  const idSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  const record: DispatchSubscriptionRecord = {
    subscriptionId: `DSP-${idSuffix}`,
    emailMasked: maskEmail(email),
    recordedAt: new Date().toISOString(),
    mode: READINESS_GATES.liveEmailVerification ? 'live' : 'preview',
    notice: READINESS_GATES.liveEmailVerification
      ? 'Subscription recorded.'
      : 'V105 Preview: Opt-in recorded in session memory. Live email delivery activates in V106.',
  };

  store.dispatchByEmail.set(email, record);
  return { ok: true, data: record };
}

export function registerGrievanceCase(input: {
  name: string;
  email: string;
  category: string;
  description: string;
}): { ok: true; data: GrievanceCaseRecord } | { ok: false; error: string } {
  const name = input.name?.trim() || '';
  const email = normalizeEmail(input.email || '');
  const category = input.category?.trim() || '';
  const description = input.description?.trim() || '';

  if (name.length < 2) {
    return { ok: false, error: 'Please provide your name.' };
  }
  if (!isValidEmail(email)) {
    return { ok: false, error: 'Please provide a valid email address for case updates.' };
  }
  if (!category) {
    return { ok: false, error: 'Please select a grievance or inquiry category.' };
  }
  if (description.length < 15 || description.length > 2000) {
    return {
      ok: false,
      error: 'Please provide between 15 and 2,000 characters describing your request.',
    };
  }

  const store = getStore();
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  const record: GrievanceCaseRecord = {
    caseReference: `LOR-GRV-${year}-${suffix}`,
    category,
    status: 'Registered (Draft/Preview Queue)',
    receivedAt: new Date().toISOString(),
    workflowStages: ['Receive', 'Register', 'Investigate', 'Respond', 'Escalate', 'Close'],
    contactEmail: LEGAL_CONFIG.contactEmail,
    notice:
      'Case reference generated in preview mode. Final Grievance Officer details and statutory SLA targets are pending legal verification before publication.',
  };

  store.grievances.push(record);
  return { ok: true, data: record };
}
