import fs from 'fs';
import path from 'path';
import { createClient, type Client } from '@libsql/client';

const globalForDb = globalThis as unknown as {
  __lorviaLibsqlClient?: Client;
  __lorviaLibsqlUrl?: string;
  __lorviaSchemaPromise?: Promise<void>;
};

export function getDatabaseUrl(): string {
  if (process.env.TURSO_DATABASE_URL && process.env.LORVIA_FORCE_LOCAL_DB !== '1') {
    return process.env.TURSO_DATABASE_URL;
  }
  const filePath =
    process.env.LORVIA_DB_PATH ||
    path.join(process.cwd(), 'data', 'lorvia.db');
  if (filePath === ':memory:') {
    return ':memory:';
  }
  const resolved = path.resolve(filePath);
  const dir = path.dirname(resolved);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return `file:${resolved}`;
}

async function runMigrations(client: Client, isLocalFile: boolean): Promise<void> {
  if (isLocalFile) {
    await client.execute('PRAGMA journal_mode = WAL');
    await client.execute('PRAGMA busy_timeout = 10000');
  }
  await client.batch(
    [
      'PRAGMA foreign_keys = ON',
      `CREATE TABLE IF NOT EXISTS explorers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        explorer_id TEXT UNIQUE,
        founding_number TEXT UNIQUE,
        founding_seq INTEGER UNIQUE CHECK (founding_seq IS NULL OR (founding_seq >= 1 AND founding_seq <= 100)),
        visa_serial TEXT UNIQUE,
        display_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        referral_code TEXT UNIQUE,
        referred_by_code TEXT,
        status TEXT NOT NULL DEFAULT 'applicant',
        xp INTEGER NOT NULL DEFAULT 0,
        stamps_json TEXT NOT NULL DEFAULT '[]',
        horizon_dispatch_opt_in INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        verified_at TEXT,
        closed_at TEXT
      )`,
      `CREATE TABLE IF NOT EXISTS email_verifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        explorer_row_id INTEGER NOT NULL REFERENCES explorers(id) ON DELETE CASCADE,
        token_hash TEXT NOT NULL UNIQUE,
        expires_at TEXT NOT NULL,
        consumed_at TEXT,
        created_at TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS consent_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        record_id TEXT NOT NULL UNIQUE,
        explorer_row_id INTEGER NOT NULL REFERENCES explorers(id) ON DELETE CASCADE,
        terms_version TEXT NOT NULL,
        privacy_version TEXT NOT NULL,
        age_18_confirmed INTEGER NOT NULL,
        fictional_collectible_acknowledged INTEGER NOT NULL,
        membership_terms_accepted INTEGER NOT NULL,
        privacy_notice_accepted INTEGER NOT NULL,
        horizon_dispatch_opt_in INTEGER NOT NULL,
        recorded_at TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS referrals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        referral_code TEXT NOT NULL,
        referrer_explorer_row_id INTEGER NOT NULL REFERENCES explorers(id) ON DELETE CASCADE,
        referee_explorer_row_id INTEGER NOT NULL UNIQUE REFERENCES explorers(id) ON DELETE CASCADE,
        status TEXT NOT NULL DEFAULT 'pending',
        abuse_flag TEXT,
        created_at TEXT NOT NULL,
        verified_at TEXT
      )`,
      `CREATE TABLE IF NOT EXISTS grievances (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        case_reference TEXT NOT NULL UNIQUE,
        explorer_row_id INTEGER REFERENCES explorers(id) ON DELETE SET NULL,
        submitter_name TEXT NOT NULL,
        submitter_email TEXT NOT NULL,
        category TEXT NOT NULL,
        description TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'registered',
        notes TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS dispatch_subscribers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        subscription_id TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        opt_in_confirmed INTEGER NOT NULL,
        recorded_at TEXT NOT NULL
      )`,
      'CREATE INDEX IF NOT EXISTS idx_explorers_status ON explorers(status)',
      'CREATE INDEX IF NOT EXISTS idx_explorers_founding_seq ON explorers(founding_seq)',
      'CREATE INDEX IF NOT EXISTS idx_verifications_hash ON email_verifications(token_hash)',
      'CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_explorer_row_id)',
      'CREATE INDEX IF NOT EXISTS idx_grievances_status ON grievances(status)',
    ],
    'write'
  );
}

export async function getDb(): Promise<Client> {
  const url = getDatabaseUrl();
  if (!globalForDb.__lorviaLibsqlClient || globalForDb.__lorviaLibsqlUrl !== url) {
    if (globalForDb.__lorviaLibsqlClient) {
      try {
        globalForDb.__lorviaLibsqlClient.close();
      } catch {
        // ignore
      }
    }
    globalForDb.__lorviaLibsqlClient = createClient({
      url,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
    globalForDb.__lorviaLibsqlUrl = url;
    globalForDb.__lorviaSchemaPromise = runMigrations(
      globalForDb.__lorviaLibsqlClient,
      url.startsWith('file:')
    );
  }

  if (globalForDb.__lorviaSchemaPromise) {
    await globalForDb.__lorviaSchemaPromise;
  }

  return globalForDb.__lorviaLibsqlClient;
}
