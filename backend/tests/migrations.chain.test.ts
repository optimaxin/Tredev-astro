// Migration-chain test: proves the whole migrations/ directory applies cleanly to
//   (A) an EMPTY database, and
//   (B) databases that already hold the schema production has — where 051 ran in
//       its earlier form (column `price_paise`) and 052 is either already
//       recorded (production) or still pending (a lagging environment).
//
// SAFETY: this must only ever run against a DISPOSABLE local Postgres. It refuses
// any DATABASE_URL whose host is not loopback, never loads a .env file, creates
// its own scratch databases on that server and drops them afterwards.
//
//   DATABASE_URL=postgres://user:pw@127.0.0.1:PORT/postgres?sslmode=disable \
//     npx tsx tests/migrations.chain.test.ts
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const here = dirname(fileURLToPath(import.meta.url));
const BACKEND = join(here, '..');
const MIGRATIONS = join(BACKEND, 'migrations');

const adminUrl = process.env.DATABASE_URL;
if (!adminUrl) throw new Error('DATABASE_URL (a disposable loopback Postgres) is required');
const adminParsed = new URL(adminUrl);
if (!['127.0.0.1', 'localhost', '::1', '[::1]'].includes(adminParsed.hostname)) {
  throw new Error(`refusing to run: ${adminParsed.hostname} is not a loopback host`);
}

const sslOff = (u: URL) => { u.searchParams.set('sslmode', 'disable'); return u; };
function urlFor(db: string): string {
  const u = new URL(adminUrl!);
  u.pathname = `/${db}`;
  return sslOff(u).toString();
}

const admin = new pg.Client({ connectionString: sslOff(new URL(adminUrl)).toString() });
await admin.connect();

const files = readdirSync(MIGRATIONS).filter(f => f.endsWith('.sql')).sort();
const ID_051 = '051_consultation_slots.sql';
const ID_052 = '052_consultation_slots_price_rename.sql';
assert.ok(files.includes(ID_051) && files.includes(ID_052), '051/052 present');

// 051 as it ran in the databases that already exist: the column was `price_paise`.
const OLD_051 = readFileSync(join(MIGRATIONS, ID_051), 'utf-8').replace(/\bprice INTEGER NOT NULL/, 'price_paise INTEGER NOT NULL');
assert.ok(OLD_051.includes('price_paise INTEGER'), 'fixture of the old 051 was built');
// 052 as it originally shipped (what production recorded as applied).
const OLD_052 = 'ALTER TABLE consultation_slots RENAME COLUMN price_paise TO price;';

async function withDb<T>(name: string, fn: (c: pg.Client) => Promise<T>): Promise<T> {
  await admin.query(`DROP DATABASE IF EXISTS ${name}`);
  await admin.query(`CREATE DATABASE ${name}`);
  const c = new pg.Client({ connectionString: urlFor(name) });
  await c.connect();
  try { return await fn(c); } finally {
    await c.end();
    await admin.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
  }
}

// Seed the database up to and including 051 (old form), like the existing schema,
// optionally also recording the old 052 rename as applied.
async function seedExisting(c: pg.Client, withOld052: boolean) {
  await c.query('CREATE TABLE _migrations (name TEXT PRIMARY KEY, applied_at BIGINT NOT NULL)');
  for (const f of files.filter(f => f < ID_052)) {
    const sql = f === ID_051 ? OLD_051 : readFileSync(join(MIGRATIONS, f), 'utf-8');
    await c.query('BEGIN');
    await c.query(sql);
    await c.query('INSERT INTO _migrations (name, applied_at) VALUES ($1, $2)', [f, Date.now()]);
    await c.query('COMMIT');
  }
  await c.query(`INSERT INTO astrologers (id, name, title, created_at) VALUES (9001, 'Fixture', 'Fixture', 1)`);
  await c.query(
    `INSERT INTO consultation_slots (id, astrologer_id, scheduled_at, duration_minutes, type, price_paise, created_at)
     VALUES ('slot-fixture', 9001, 1000, 30, 'chat', 499, 1)`,
  );
  if (withOld052) {
    await c.query(OLD_052);
    await c.query('INSERT INTO _migrations (name, applied_at) VALUES ($1, $2)', [ID_052, Date.now()]);
  }
}

// Run the REAL runner (app/core/db.ts runMigrations) in a child process against `db`.
function runRealMigrations(db: string): { status: number | null; out: string } {
  const r = spawnSync(
    process.execPath,
    ['--import', 'tsx', '-e',
      `const { runMigrations, pool } = await import('./app/core/db.ts'); await runMigrations(); await pool.end();`],
    {
      cwd: BACKEND,
      encoding: 'utf-8',
      env: {
        PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, TEMP: process.env.TEMP,
        DATABASE_URL: urlFor(db), JWT_SECRET: 'x'.repeat(32), REFRESH_TOKEN_SECRET: 'y'.repeat(32),
      },
    },
  );
  return { status: r.status, out: `${r.stdout}\n${r.stderr}` };
}

async function columns(c: pg.Client, table: string): Promise<string[]> {
  const r = await c.query('SELECT column_name FROM information_schema.columns WHERE table_name = $1', [table]);
  return r.rows.map(x => x.column_name);
}
async function recorded(c: pg.Client): Promise<string[]> {
  return (await c.query('SELECT name FROM _migrations ORDER BY name')).rows.map(r => r.name);
}

try {
  // ── A. empty database → the full chain ─────────────────────────────────────
  await withDb('mig_fresh', async c => {
    const r = runRealMigrations('mig_fresh');
    assert.equal(r.status, 0, `fresh chain failed:\n${r.out}`);
    assert.deepEqual(await recorded(c), files, 'every migration recorded exactly once');
    const cols = await columns(c, 'consultation_slots');
    assert.ok(cols.includes('price') && !cols.includes('price_paise'), 'fresh DB has `price` only');
    const again = runRealMigrations('mig_fresh');
    assert.equal(again.status, 0, `re-running the chain must be a no-op:\n${again.out}`);
    assert.ok(!/applied migration/.test(again.out), 're-run applied nothing');
  });
  console.log(`✓ fresh empty database: all ${files.length} migrations apply, re-run is a no-op`);

  // ── B1. production state: old 051 + old 052 already applied ───────────────
  await withDb('mig_upgrade_prod', async c => {
    await seedExisting(c, true);
    const r = runRealMigrations('mig_upgrade_prod');
    assert.equal(r.status, 0, `upgrade (052 recorded) failed:\n${r.out}`);
    assert.ok(!r.out.includes(`applied migration ${ID_052}`), '052 is not re-run where it is already recorded');
    assert.deepEqual(await recorded(c), files);
    const row = (await c.query(`SELECT price FROM consultation_slots WHERE id = 'slot-fixture'`)).rows[0];
    assert.equal(row.price, 499, 'existing slot data is preserved');
  });
  console.log('✓ existing schema (051 old form, 052 already applied): remaining migrations apply, data intact');

  // ── B2. lagging environment: old 051 applied, 052 still pending ───────────
  await withDb('mig_upgrade_pending', async c => {
    await seedExisting(c, false);
    const r = runRealMigrations('mig_upgrade_pending');
    assert.equal(r.status, 0, `upgrade (052 pending) failed:\n${r.out}`);
    assert.ok(r.out.includes(`applied migration ${ID_052}`), '052 ran and performed the rename');
    const cols = await columns(c, 'consultation_slots');
    assert.ok(cols.includes('price') && !cols.includes('price_paise'), 'column renamed');
    const row = (await c.query(`SELECT price FROM consultation_slots WHERE id = 'slot-fixture'`)).rows[0];
    assert.equal(row.price, 499, 'existing slot data survives the rename');
    assert.deepEqual(await recorded(c), files);
  });
  console.log('✓ existing schema (051 old form, 052 pending): rename applies, data intact');

  // ── C. the ORIGINAL 052 really did break a fresh database (the regression) ─
  await withDb('mig_regress', async c => {
    await c.query('CREATE TABLE _migrations (name TEXT PRIMARY KEY, applied_at BIGINT NOT NULL)');
    for (const f of files.filter(f => f < ID_052)) {
      await c.query(readFileSync(join(MIGRATIONS, f), 'utf-8'));
    }
    await assert.rejects(c.query(OLD_052), /price_paise/, 'the old bare RENAME fails on a fresh schema');
  });
  console.log('✓ regression guard: the original bare RENAME does fail on a fresh schema');

  console.log('\nmigration chain tests passed');
} finally {
  await admin.end();
}
