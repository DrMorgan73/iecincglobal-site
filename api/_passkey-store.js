/* Passkey credential store — same Neon database and HTTPS SQL
   transport as the contractor/desk stores. Public keys only;
   the private key never leaves the user's device. No PHI.
   Table self-provisions on first use. */
const TABLE = 'passkey_credential';
let transportOverride = null;
export function __setPasskeyTransport(fn) { transportOverride = fn; }

function databaseUrl() {
  return process.env.CONTRACTORS_DATABASE_URL
    || process.env.DATA_ASSETS_DATABASE_URL
    || process.env.QUESTIONNAIRE_DATABASE_URL || '';
}
export function passkeyDbConfigured() { return !!databaseUrl() || !!transportOverride; }

async function runSql(query, params) {
  if (transportOverride) return transportOverride(query, params || []);
  const uri = databaseUrl();
  const host = new URL(uri).hostname;
  const r = await fetch(`https://${host}/sql`, {
    method: 'POST',
    headers: { 'Neon-Connection-String': uri, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, params: params || [] })
  });
  const data = await r.json().catch(() => null);
  if (!r.ok || !data || data.severity === 'ERROR' || data.code) {
    throw new Error(`passkey db: ${(data && (data.message || data.code)) || 'http_' + r.status}`);
  }
  return data;
}

let ensured = null;
function ensureTable() {
  if (!ensured) {
    ensured = runSql(
      `CREATE TABLE IF NOT EXISTS ${TABLE} (` +
      'credential_id text PRIMARY KEY, scope text NOT NULL, user_key text NOT NULL, ' +
      'public_key text NOT NULL, counter bigint NOT NULL DEFAULT 0, ' +
      'created_at timestamptz NOT NULL DEFAULT now(), last_used_at timestamptz)'
    ).catch(e => { ensured = null; throw e; });
  }
  return ensured;
}

export async function savePasskey(scope, userKey, credentialId, publicKeyJwk, counter) {
  await ensureTable();
  await runSql(
    `INSERT INTO ${TABLE} (credential_id, scope, user_key, public_key, counter) VALUES ($1,$2,$3,$4,$5) ` +
    'ON CONFLICT (credential_id) DO UPDATE SET scope=EXCLUDED.scope, user_key=EXCLUDED.user_key, ' +
    'public_key=EXCLUDED.public_key, counter=EXCLUDED.counter',
    [credentialId, scope, userKey, JSON.stringify(publicKeyJwk), counter || 0]
  );
}

export async function getPasskey(credentialId) {
  await ensureTable();
  const data = await runSql(
    `SELECT credential_id, scope, user_key, public_key, counter FROM ${TABLE} WHERE credential_id=$1`,
    [credentialId]
  );
  const row = data.rows && data.rows[0];
  if (!row) return null;
  return { credentialId: row.credential_id, scope: row.scope, userKey: row.user_key,
    publicKeyJwk: JSON.parse(row.public_key), counter: Number(row.counter) || 0 };
}

export async function listPasskeyIds(scope, userKey) {
  await ensureTable();
  const data = await runSql(
    `SELECT credential_id FROM ${TABLE} WHERE scope=$1 AND user_key=$2`, [scope, userKey]
  );
  return (data.rows || []).map(r => r.credential_id);
}

export async function touchPasskey(credentialId, counter) {
  await ensureTable();
  await runSql(
    `UPDATE ${TABLE} SET counter=$2, last_used_at=now() WHERE credential_id=$1`,
    [credentialId, counter || 0]
  );
}
