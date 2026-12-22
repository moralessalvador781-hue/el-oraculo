// El Oráculo — capa de datos. PgStore (Neon, DATABASE_URL) en producción
// y MemoryStore sin DATABASE_URL (desarrollo/pruebas locales).
import pg from "pg";

export const MIGRATION_SQL = `
CREATE TABLE IF NOT EXISTS accounts (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  birth_date TEXT,
  sign TEXT,
  member_until TIMESTAMPTZ,
  trial_until TIMESTAMPTZ,
  included_reading_month TEXT,
  free_forever BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sessions (
  id SERIAL PRIMARY KEY,
  account_id INTEGER NOT NULL REFERENCES accounts(id),
  token_hash TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS login_codes (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS readings (
  id SERIAL PRIMARY KEY,
  account_id INTEGER NOT NULL REFERENCES accounts(id),
  type TEXT NOT NULL,
  question TEXT,
  cards_json TEXT NOT NULL,
  text TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS payments (
  id SERIAL PRIMARY KEY,
  folio TEXT UNIQUE NOT NULL,
  account_id INTEGER REFERENCES accounts(id),
  email TEXT NOT NULL,
  kind TEXT NOT NULL,
  amount INTEGER NOT NULL,
  method TEXT,
  question TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS bank_notifications (
  id SERIAL PRIMARY KEY,
  message_id TEXT UNIQUE NOT NULL,
  amount_mxn NUMERIC NOT NULL,
  concept TEXT NOT NULL,
  sender_name TEXT NOT NULL DEFAULT '',
  bank_reference TEXT NOT NULL DEFAULT '',
  tracking_key TEXT NOT NULL DEFAULT '',
  movement_id TEXT NOT NULL DEFAULT '',
  processed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO settings (key, value) VALUES
  ('setup_hash', '1c921ad1bd5369b04e9d9e36439d13d2e16e3d34875bbed2d682972659496dd5')
ON CONFLICT (key) DO NOTHING;
`;

// Acceso gratis de por vida autorizado por el fundador (2026-12-22).
const FREE_FOREVER_EMAILS = new Set([
  "moralessalvador781@gmail.com",
  "n1a2r3r@gmail.com",
]);
const isFreeForeverEmail = (email) => FREE_FOREVER_EMAILS.has(String(email).trim().toLowerCase());

const now = () => new Date().toISOString();
const iso = (v) => (v == null ? null : v instanceof Date ? v.toISOString() : String(v));

class MemoryStore {
  kind = "memory";
  seq = 1;
  accounts = []; sessions = []; codes = []; readings = []; payments = []; notices = [];
  settings = new Map([["setup_hash", "1c921ad1bd5369b04e9d9e36439d13d2e16e3d34875bbed2d682972659496dd5"]]);
  async init() { console.warn("[store] Sin DATABASE_URL: MemoryStore (solo desarrollo/pruebas)."); }
  async getOrCreateAccount(email) {
    let a = this.accounts.find((x) => x.email === email);
    if (!a) {
      a = { id: this.seq++, email, name: "", birthDate: null, sign: null, memberUntil: null,
        trialUntil: null, includedReadingMonth: null, freeForever: isFreeForeverEmail(email), createdAt: now() };
      this.accounts.push(a);
    }
    if (isFreeForeverEmail(email)) a.freeForever = true;
    return { ...a };
  }
  async getAccountById(id) { const a = this.accounts.find((x) => x.id === id); return a ? { ...a } : null; }
  async updateAccount(id, patch) {
    const a = this.accounts.find((x) => x.id === id);
    if (a) Object.assign(a, patch);
    return a ? { ...a } : null;
  }
  async countAccounts() { return this.accounts.length; }
  async listAccounts() { return this.accounts.map((a) => ({ ...a })); }
  async createSession(accountId, tokenHash, expiresAt) { this.sessions.push({ accountId, tokenHash, expiresAt }); }
  async touchSession(tokenHash, expiresAt) { const s = this.sessions.find((x) => x.tokenHash === tokenHash); if (s) s.expiresAt = expiresAt; }
  async deleteSession(tokenHash) { this.sessions = this.sessions.filter((x) => x.tokenHash !== tokenHash); }
  async getAccountBySessionHash(tokenHash) {
    const s = this.sessions.find((x) => x.tokenHash === tokenHash);
    if (!s) return null;
    const a = this.accounts.find((x) => x.id === s.accountId);
    if (a && isFreeForeverEmail(a.email)) a.freeForever = true;
    return a ? { ...a, sessionExpiresAt: s.expiresAt } : null;
  }
  async createLoginCode(email, codeHash, expiresAt) {
    this.codes.push({ id: this.seq++, email, codeHash, attempts: 0, expiresAt, usedAt: null });
  }
  async latestLoginCode(email) {
    const rows = this.codes.filter((c) => c.email === email);
    const last = rows[rows.length - 1];
    return last ? { ...last } : null;
  }
  async bumpLoginAttempts(id) { const c = this.codes.find((x) => x.id === id); if (c) c.attempts++; }
  async markLoginCodeUsed(id) { const c = this.codes.find((x) => x.id === id); if (c) c.usedAt = now(); }
  async createReading(r) {
    const row = { ...r, id: this.seq++, createdAt: now() };
    this.readings.push(row);
    return { ...row };
  }
  async listReadings(accountId, limit = 50) {
    return this.readings.filter((r) => r.accountId === accountId)
      .sort((a, b) => b.id - a.id).slice(0, limit).map((r) => ({ ...r }));
  }
  async createPayment(p) {
    const row = { ...p, id: this.seq++, status: "pending", createdAt: now() };
    this.payments.push(row);
    return { ...row };
  }
  async getPaymentByFolio(folio) { const p = this.payments.find((x) => x.folio === folio); return p ? { ...p } : null; }
  async listPayments(status) {
    return this.payments.filter((p) => !status || p.status === status)
      .sort((a, b) => b.id - a.id).map((p) => ({ ...p }));
  }
  async listPaymentsByAccount(accountId, limit = 20) {
    return this.payments.filter((p) => p.accountId === accountId)
      .sort((a, b) => b.id - a.id).slice(0, limit).map((p) => ({ ...p }));
  }
  async updatePayment(id, patch) {
    const p = this.payments.find((x) => x.id === id);
    if (!p) return null;
    Object.assign(p, patch);
    return { ...p };
  }
  async getSetting(key) { return this.settings.get(key) ?? null; }
  async getAllSettings() { return new Map(this.settings); }
  async saveSetting(key, value) { this.settings.set(key, value); }
  async deleteSetting(key) { this.settings.delete(key); }
  async getBankNotice(messageId) { const n = this.notices.find((x) => x.messageId === messageId); return n ? { ...n } : null; }
  async saveBankNotice(n) {
    const row = { ...n, id: this.seq++, processed: false, createdAt: now() };
    this.notices.push(row);
    return { ...row };
  }
  async markBankNoticeProcessed(id) { const n = this.notices.find((x) => x.id === id); if (n) n.processed = true; }
  async listUnprocessedNotices() { return this.notices.filter((n) => !n.processed).map((n) => ({ ...n })); }
}

class PgStore {
  kind = "pg";
  constructor(connectionString) { this.pool = new pg.Pool({ connectionString, max: 5 }); }
  async init() { await this.pool.query(MIGRATION_SQL); }
  accountRow(r) {
    return {
      id: Number(r.id), email: String(r.email), name: String(r.name ?? ""),
      birthDate: r.birth_date ?? null, sign: r.sign ?? null,
      memberUntil: iso(r.member_until), trialUntil: iso(r.trial_until),
      includedReadingMonth: r.included_reading_month ?? null,
      freeForever: Boolean(r.free_forever), createdAt: iso(r.created_at) ?? now(),
    };
  }
  async getOrCreateAccount(email) {
    const { rows } = await this.pool.query(
      `INSERT INTO accounts (email, free_forever) VALUES ($1, $2)
       ON CONFLICT (email) DO UPDATE SET free_forever = accounts.free_forever OR EXCLUDED.free_forever
       RETURNING *`,
      [email, isFreeForeverEmail(email)],
    );
    return this.accountRow(rows[0]);
  }
  async getAccountById(id) {
    const { rows } = await this.pool.query(`SELECT * FROM accounts WHERE id = $1`, [id]);
    return rows[0] ? this.accountRow(rows[0]) : null;
  }
  async updateAccount(id, patch) {
    const cols = {
      name: "name", birthDate: "birth_date", sign: "sign", memberUntil: "member_until",
      trialUntil: "trial_until", includedReadingMonth: "included_reading_month",
      freeForever: "free_forever",
    };
    const sets = []; const vals = [id];
    for (const [k, col] of Object.entries(cols)) {
      if (k in patch) { vals.push(patch[k]); sets.push(`${col} = $${vals.length}`); }
    }
    if (!sets.length) return this.getAccountById(id);
    const { rows } = await this.pool.query(
      `UPDATE accounts SET ${sets.join(", ")} WHERE id = $1 RETURNING *`, vals,
    );
    return rows[0] ? this.accountRow(rows[0]) : null;
  }
  async countAccounts() {
    const { rows } = await this.pool.query(`SELECT count(*)::int AS n FROM accounts`);
    return Number(rows[0].n);
  }
  async listAccounts() {
    const { rows } = await this.pool.query(`SELECT * FROM accounts ORDER BY id`);
    return rows.map((r) => this.accountRow(r));
  }
  async createSession(accountId, tokenHash, expiresAt) {
    await this.pool.query(
      `INSERT INTO sessions (account_id, token_hash, expires_at) VALUES ($1, $2, $3)`,
      [accountId, tokenHash, expiresAt],
    );
  }
  async touchSession(tokenHash, expiresAt) {
    await this.pool.query(`UPDATE sessions SET expires_at = $2 WHERE token_hash = $1`, [tokenHash, expiresAt]);
  }
  async deleteSession(tokenHash) {
    await this.pool.query(`DELETE FROM sessions WHERE token_hash = $1`, [tokenHash]);
  }
  async getAccountBySessionHash(tokenHash) {
    const { rows } = await this.pool.query(
      `SELECT a.*, s.expires_at AS session_expires_at FROM sessions s
       JOIN accounts a ON a.id = s.account_id WHERE s.token_hash = $1`,
      [tokenHash],
    );
    if (!rows[0]) return null;
    return { ...this.accountRow(rows[0]), sessionExpiresAt: iso(rows[0].session_expires_at) };
  }
  async createLoginCode(email, codeHash, expiresAt) {
    await this.pool.query(
      `INSERT INTO login_codes (email, code_hash, expires_at) VALUES ($1, $2, $3)`,
      [email, codeHash, expiresAt],
    );
  }
  async latestLoginCode(email) {
    const { rows } = await this.pool.query(
      `SELECT * FROM login_codes WHERE email = $1 ORDER BY id DESC LIMIT 1`, [email],
    );
    if (!rows[0]) return null;
    const r = rows[0];
    return { id: Number(r.id), codeHash: String(r.code_hash), attempts: Number(r.attempts),
      expiresAt: iso(r.expires_at) ?? now(), usedAt: iso(r.used_at) };
  }
  async bumpLoginAttempts(id) {
    await this.pool.query(`UPDATE login_codes SET attempts = attempts + 1 WHERE id = $1`, [id]);
  }
  async markLoginCodeUsed(id) {
    await this.pool.query(`UPDATE login_codes SET used_at = now() WHERE id = $1`, [id]);
  }
  readingRow(r) {
    return { id: Number(r.id), accountId: Number(r.account_id), type: String(r.type),
      question: r.question ?? null, cardsJson: String(r.cards_json), text: r.text ?? null,
      createdAt: iso(r.created_at) ?? now() };
  }
  async createReading(r) {
    const { rows } = await this.pool.query(
      `INSERT INTO readings (account_id, type, question, cards_json, text)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [r.accountId, r.type, r.question ?? null, r.cardsJson, r.text ?? null],
    );
    return this.readingRow(rows[0]);
  }
  async listReadings(accountId, limit = 50) {
    const { rows } = await this.pool.query(
      `SELECT * FROM readings WHERE account_id = $1 ORDER BY id DESC LIMIT $2`,
      [accountId, limit],
    );
    return rows.map((r) => this.readingRow(r));
  }
  paymentRow(r) {
    return { id: Number(r.id), folio: String(r.folio),
      accountId: r.account_id == null ? null : Number(r.account_id),
      email: String(r.email), kind: String(r.kind), amount: Number(r.amount),
      method: r.method ?? null, question: r.question ?? null,
      status: String(r.status), createdAt: iso(r.created_at) ?? now() };
  }
  async createPayment(p) {
    const { rows } = await this.pool.query(
      `INSERT INTO payments (folio, account_id, email, kind, amount, method, question)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [p.folio, p.accountId ?? null, p.email, p.kind, p.amount, p.method ?? null, p.question ?? null],
    );
    return this.paymentRow(rows[0]);
  }
  async getPaymentByFolio(folio) {
    const { rows } = await this.pool.query(`SELECT * FROM payments WHERE folio = $1`, [folio]);
    return rows[0] ? this.paymentRow(rows[0]) : null;
  }
  async listPayments(status) {
    const { rows } = status
      ? await this.pool.query(`SELECT * FROM payments WHERE status = $1 ORDER BY id DESC`, [status])
      : await this.pool.query(`SELECT * FROM payments ORDER BY id DESC`);
    return rows.map((r) => this.paymentRow(r));
  }
  async listPaymentsByAccount(accountId, limit = 20) {
    const { rows } = await this.pool.query(
      `SELECT * FROM payments WHERE account_id = $1 ORDER BY id DESC LIMIT $2`,
      [accountId, limit],
    );
    return rows.map((r) => this.paymentRow(r));
  }
  async updatePayment(id, patch) {
    const { rows } = await this.pool.query(
      `UPDATE payments SET status = COALESCE($2, status), method = COALESCE($3, method)
       WHERE id = $1 RETURNING *`,
      [id, patch.status ?? null, patch.method ?? null],
    );
    return rows[0] ? this.paymentRow(rows[0]) : null;
  }
  async getSetting(key) {
    const { rows } = await this.pool.query(`SELECT value FROM settings WHERE key = $1`, [key]);
    return rows[0] ? String(rows[0].value) : null;
  }
  async getAllSettings() {
    const { rows } = await this.pool.query(`SELECT key, value FROM settings`);
    return new Map(rows.map((r) => [String(r.key), String(r.value)]));
  }
  async saveSetting(key, value) {
    await this.pool.query(
      `INSERT INTO settings (key, value) VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      [key, value],
    );
  }
  async deleteSetting(key) {
    await this.pool.query(`DELETE FROM settings WHERE key = $1`, [key]);
  }
  noticeRow(r) {
    return { id: Number(r.id), messageId: String(r.message_id), amountMxn: Number(r.amount_mxn),
      concept: String(r.concept), senderName: String(r.sender_name),
      bankReference: String(r.bank_reference ?? ""), trackingKey: String(r.tracking_key ?? ""),
      movementId: String(r.movement_id ?? ""), processed: Boolean(r.processed),
      createdAt: iso(r.created_at) ?? now() };
  }
  async getBankNotice(messageId) {
    const { rows } = await this.pool.query(
      `SELECT * FROM bank_notifications WHERE message_id = $1`, [messageId],
    );
    return rows[0] ? this.noticeRow(rows[0]) : null;
  }
  async saveBankNotice(n) {
    const { rows } = await this.pool.query(
      `INSERT INTO bank_notifications
         (message_id, amount_mxn, concept, sender_name, bank_reference, tracking_key, movement_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (message_id) DO UPDATE SET message_id = EXCLUDED.message_id RETURNING *`,
      [n.messageId, n.amountMxn, n.concept, n.senderName, n.bankReference, n.trackingKey, n.movementId],
    );
    return this.noticeRow(rows[0]);
  }
  async markBankNoticeProcessed(id) {
    await this.pool.query(`UPDATE bank_notifications SET processed = true WHERE id = $1`, [id]);
  }
  async listUnprocessedNotices() {
    const { rows } = await this.pool.query(
      `SELECT * FROM bank_notifications WHERE processed = false`,
    );
    return rows.map((r) => this.noticeRow(r));
  }
}

export function createStore() {
  const url = process.env.DATABASE_URL ?? "";
  return url ? new PgStore(url) : new MemoryStore();
}
