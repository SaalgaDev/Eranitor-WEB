const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { verifyFixture, privateJson, localOrigin, APPROVED_BACKEND } = require('./local-cycle-isolation.cjs');
function fixture(content, mode = 0o600) { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cycle-isolation-negative-')); const file = path.join(dir, 'manifest.json'); fs.writeFileSync(file, JSON.stringify(content), { mode }); return { file, cleanup: () => fs.rmSync(dir, { recursive: true }) }; }
test('loopback alone cannot authorize a fixture', async () => { await assert.rejects(verifyFixture({ origin: 'http://127.0.0.1:14200' }), /manifest required/); });
test('rejects public-readable manifest before contacting a backend', async () => { const f = fixture({}, 0o644); try { await assert.rejects(verifyFixture({ manifestPath: f.file }), /owner-only/); } finally { f.cleanup(); } });
test('rejects expired proof before any network call', async () => { const f = fixture({ schema: 1, backendCommit: APPROVED_BACKEND, expiresAt: 1 }); try { await assert.rejects(verifyFixture({ manifestPath: f.file }), /expired/); } finally { f.cleanup(); } });
test('rejects a different backend commit', async () => { const f = fixture({ schema: 1, backendCommit: 'unapproved' }); try { await assert.rejects(verifyFixture({ manifestPath: f.file })); } finally { f.cleanup(); } });
test('rejects remote origins, embedded credentials and paths', () => { for (const value of ['https://example.invalid', 'http://127.0.0.1:14200/path', 'http://user@127.0.0.1:14200']) assert.throws(() => localOrigin(value)); });
test('rejects a fixture origin mismatch', async () => { const f = fixture({ schema: 1, backendCommit: APPROVED_BACKEND, expiresAt: Date.now() / 1000 + 60, frontendOrigin: 'http://127.0.0.1:14201' }); try { await assert.rejects(verifyFixture({ manifestPath: f.file, origin: 'http://127.0.0.1:14200' })); } finally { f.cleanup(); } });
