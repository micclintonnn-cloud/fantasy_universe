/**
 * Global Site Configuration, Lorvia Brand Constants & VI06 Readiness Gates
 *
 * Founding Cohort Cap: The First 100 Explorers (FE-00001 to FE-00100).
 */

export const SITE_CONFIG = {
  universeName:
    process.env.NEXT_PUBLIC_UNIVERSE_NAME ||
    process.env.UNIVERSE_NAME ||
    'Lorvia',
  protagonistName:
    process.env.NEXT_PUBLIC_PROTAGONIST_NAME ||
    process.env.PROTAGONIST_NAME ||
    'Rilo',
  vesselName:
    process.env.NEXT_PUBLIC_VESSEL_NAME ||
    process.env.VESSEL_NAME ||
    'Stormrunner',
  harbourName: 'Dawnreach Harbour',
  authorName: 'L. R. Roy',
  bookOneTitle: 'The Darkening of the Stormlight Beacon',
  domain: 'lorvia.in',
  foundingCohortCap: 100,
  taglines: {
    primary: 'Your journey begins here',
    secondary: 'Leave Better Horizons',
    signature: 'Every tide remembers',
  },
};

export const UNIVERSE_NAME = SITE_CONFIG.universeName;
export const PROTAGONIST_NAME = SITE_CONFIG.protagonistName;
export const VESSEL_NAME = SITE_CONFIG.vesselName;

/**
 * VI06 Release & Readiness Gates
 */
export const READINESS_GATES = {
  releasePhase: 'VI06' as const,
  liveEmailVerification: process.env.NEXT_PUBLIC_ENABLE_EMAIL_VERIFICATION !== 'false',
  liveExplorerIdAllocation: process.env.NEXT_PUBLIC_ENABLE_EXPLORER_ID !== 'false',
  liveFoundingAllocation: process.env.NEXT_PUBLIC_ENABLE_FOUNDING_ALLOCATION !== 'false',
  liveGuildProgression: process.env.NEXT_PUBLIC_ENABLE_GUILD_PROGRESSION !== 'false',
  referralProgrammeActive: process.env.NEXT_PUBLIC_ENABLE_REFERRALS !== 'false',
  digitalPassportActive: process.env.NEXT_PUBLIC_ENABLE_DIGITAL_PASSPORT === 'true',
  merchandiseStoreActive: process.env.NEXT_PUBLIC_ENABLE_MERCH_STORE === 'true',
};

/**
 * Legal & Corporate Placeholders (Draft v0.1 — Pending Verification)
 */
export const LEGAL_CONFIG = {
  termsVersion: '0.1 (Draft for legal review)',
  effectiveDate:
    process.env.NEXT_PUBLIC_TERMS_EFFECTIVE_DATE ||
    'To be confirmed before publication',
  operatorName:
    process.env.NEXT_PUBLIC_OPERATOR_NAME ||
    'Lorvia Enterprises Private Limited (proposed, subject to confirmation)',
  contactEmail:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'hello@lorvia.in',
  registeredOffice:
    process.env.NEXT_PUBLIC_REGISTERED_OFFICE ||
    '[Registered office address — to be verified before publication]',
  corporateId:
    process.env.NEXT_PUBLIC_CORPORATE_ID ||
    '[Corporate Identification Number (CIN) — to be verified before publication]',
  grievanceOfficer:
    process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER ||
    '[Grievance Officer name & details — to be verified before publication]',
  governingLaw: 'Applicable laws of India (jurisdiction subject to legal review)',
};

export const FICTIONAL_COLLECTIBLE_DISCLAIMER =
  'This Explorer Visa is a fictional entertainment collectible inspired by the Lorvia Universe. It is not a government-issued document and does not confer citizenship, identity verification, immigration status, or real-world travel permission. Collectibles and experience points have no cash redemption value and are not cryptocurrency, securities, equity, or investment products.';

export function formatUniverseText(text: string): string {
  if (!text) return text;
  return text
    .replace(/Captain Cool/g, SITE_CONFIG.protagonistName)
    .replace(/The Zephyr's Wake/g, SITE_CONFIG.vesselName)
    .replace(/Sorvia/g, SITE_CONFIG.universeName)
    .replace(/SORVIA/g, SITE_CONFIG.universeName.toUpperCase());
}
