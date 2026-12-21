import { getDb } from "./db";

let privateInitialized = false;

export function ensurePrivateSchema(): void {
  const db = getDb();
  if (privateInitialized) return;

  db.exec(`
    CREATE TABLE IF NOT EXISTS private_briefs (
      id TEXT PRIMARY KEY,
      access_token_hash TEXT NOT NULL,
      revoked_at TEXT,
      expires_at TEXT NOT NULL,
      user_id INTEGER,
      persona_mode TEXT NOT NULL DEFAULT 'investor',
      goal TEXT NOT NULL DEFAULT 'combination',
      all_in_budget_paise INTEGER NOT NULL,
      cash_available_paise INTEGER NOT NULL,
      emi_ceiling_paise INTEGER NOT NULL,
      holding_months INTEGER NOT NULL DEFAULT 36,
      possession_deadline TEXT NOT NULL DEFAULT '2028-12-31',
      preferred_location TEXT NOT NULL DEFAULT 'Noida',
      non_negotiables_json TEXT NOT NULL DEFAULT '[]',
      exit_flexibility TEXT NOT NULL DEFAULT 'liquid_resale_needed',
      target_xirr_pct REAL NOT NULL DEFAULT 12.0,
      opportunity_cost_pct REAL NOT NULL DEFAULT 7.5,
      weights_json TEXT NOT NULL DEFAULT '{"downsideProtection":0.30,"liquidity":0.25,"income":0.15,"entryValue":0.15,"locationCommute":0.15}',
      assumptions_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS coverage_register (
      entity_id TEXT PRIMARY KEY,
      property_id INTEGER NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      marketing_name TEXT NOT NULL,
      legal_developer TEXT NOT NULL,
      phase_label TEXT NOT NULL,
      registration_id TEXT NOT NULL,
      plot_or_parcel TEXT NOT NULL,
      district TEXT NOT NULL,
      tower_range TEXT NOT NULL,
      unit_range TEXT NOT NULL,
      asset_class TEXT NOT NULL,
      review_status TEXT NOT NULL CHECK (review_status IN ('reviewed', 'pending', 'blocked')),
      status_reason TEXT NOT NULL,
      parcel_verification_status TEXT NOT NULL CHECK (parcel_verification_status IN ('verified', 'pending_survey', 'ambiguous_conflict')),
      crs_code TEXT NOT NULL DEFAULT 'EPSG:4326',
      alignment_residual_m REAL,
      footprint_rights TEXT NOT NULL,
      source_date TEXT NOT NULL,
      reviewer TEXT NOT NULL,
      version INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS evidence_claims (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entity_id TEXT NOT NULL,
      field_name TEXT NOT NULL,
      value_text TEXT NOT NULL,
      unit TEXT NOT NULL DEFAULT '',
      area_basis TEXT NOT NULL DEFAULT 'n/a',
      source_url TEXT NOT NULL,
      doc_id TEXT NOT NULL DEFAULT '',
      page_section TEXT NOT NULL DEFAULT '',
      publisher TEXT NOT NULL,
      observation_date TEXT NOT NULL,
      retrieval_date TEXT NOT NULL,
      geography TEXT NOT NULL,
      validity_note TEXT NOT NULL,
      usage_rights TEXT NOT NULL,
      reviewer TEXT NOT NULL,
      conflicts_text TEXT NOT NULL DEFAULT '',
      claim_type TEXT NOT NULL CHECK (claim_type IN ('official_record', 'independently_verified', 'seller_claim', 'user_assumption', 'calculation', 'model_estimate', 'unknown')),
      status TEXT NOT NULL CHECK (status IN ('verified', 'pending', 'conflicted', 'blocked')),
      formula_version TEXT NOT NULL DEFAULT '',
      inputs_json TEXT NOT NULL DEFAULT '{}',
      version INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS walkthrough_slots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      rep_name TEXT NOT NULL,
      rep_role TEXT NOT NULL,
      affiliation TEXT NOT NULL,
      languages TEXT NOT NULL,
      city TEXT NOT NULL,
      slot_iso TEXT NOT NULL,
      timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
      capacity INTEGER NOT NULL DEFAULT 2,
      booked_count INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'full', 'offline'))
    );

    CREATE TABLE IF NOT EXISTS walkthrough_bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      idempotency_key TEXT NOT NULL UNIQUE,
      brief_id TEXT,
      slot_id INTEGER,
      property_slug TEXT NOT NULL,
      unit_label TEXT NOT NULL,
      visitor_name TEXT NOT NULL,
      visitor_phone TEXT NOT NULL,
      visitor_email TEXT NOT NULL,
      channel_consent INTEGER NOT NULL DEFAULT 0,
      brief_preview_shared INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending_confirmation' CHECK (status IN ('pending_confirmation', 'confirmed', 'cancelled', 'reassigned', 'manual_fallback')),
      crm_inquiry_id INTEGER,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (slot_id) REFERENCES walkthrough_slots(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS question_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      brief_id TEXT,
      property_slug TEXT NOT NULL,
      question_text TEXT NOT NULL,
      answer_text TEXT NOT NULL,
      citations_json TEXT NOT NULL DEFAULT '[]',
      resolution_status TEXT NOT NULL CHECK (resolution_status IN ('answered', 'unresolved')),
      owner TEXT NOT NULL DEFAULT 'Valera Noida Desk',
      due_date TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS private_telemetry (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      brief_id TEXT,
      persona_mode TEXT NOT NULL,
      event_type TEXT NOT NULL,
      duration_ms INTEGER NOT NULL DEFAULT 0,
      metadata_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  privateInitialized = true;
}
