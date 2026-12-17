// Accidental-target protection, not a boundary against a hostile local user or Docker owner.
const fs = require('node:fs');
const crypto = require('node:crypto');
const cp = require('node:child_process');
const assert = require('node:assert/strict');
const path = require('node:path');
const APPROVED_BACKEND = 'a5eb911248adf2028d1e550ff4409e5022fe176e';
function privateJson(file) {
  assert(file, 'Disposable fixture manifest required');
  const s = fs.lstatSync(file); assert(s.isFile() && s.uid === process.getuid() && (s.mode & 0o077) === 0, 'Private owner-only fixture file required');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}
function hash(file) { return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'); }
function localOrigin(value) { const u = new URL(value); assert(u.protocol === 'http:' && u.hostname === '127.0.0.1' && u.port && u.pathname === '/' && !u.username && !u.password && !u.search && !u.hash, 'Explicit loopback origin required'); return u.origin; }
async function verifyFixture({ manifestPath, origin, key }) {
  const m = privateJson(manifestPath); assert.equal(m.schema, 1); assert.equal(m.backendCommit, APPROVED_BACKEND);
  assert(Number.isFinite(m.expiresAt) && Date.now() < m.expiresAt * 1000, 'Disposable authorization expired');
  assert.equal(localOrigin(origin), localOrigin(m.frontendOrigin)); localOrigin(m.backendOrigin);
  assert.equal(cp.execFileSync('git', ['rev-parse', 'HEAD'], { cwd: m.backendRoot, encoding: 'utf8' }).trim(), APPROVED_BACKEND);
  assert.equal(cp.execFileSync('git', ['status', '--porcelain'], { cwd: m.backendRoot, encoding: 'utf8' }).trim(), '', 'Backend must remain clean');
  assert.equal(hash(m.fixtureClass), m.fixtureClassSha); assert.equal(hash(m.proxySource), m.proxySha);
  const backendCommand = fs.readFileSync(`/proc/${m.backendPid}/cmdline`, 'utf8'); assert(backendCommand.includes('com.eranitor.tcc.testinfra.FrontendFixture') && backendCommand.includes(path.dirname(path.dirname(path.dirname(path.dirname(path.dirname(m.fixtureClass)))))));
  assert(fs.readFileSync(`/proc/${m.proxyPid}/cmdline`, 'utf8').split('\0').includes(m.proxySource), 'Unexpected proxy process');
  const authorization = privateJson(m.authorizationFile); assert(Date.now() < authorization.expiresAt * 1000, 'Harness authorization expired');
  const info = JSON.parse(cp.execFileSync('docker', ['--host', 'unix:///var/run/docker.sock', 'inspect', authorization.containerId], { encoding: 'utf8' }))[0];
  assert(info.State.Running && /^postgres:17(?:\.|$)/.test(info.Config.Image), 'Running PostgreSQL 17 harness required');
  assert(info.Config.Labels['com.eranitor.smoke'] === authorization.token, 'Harness token mismatch');
  const ports = info.NetworkSettings.Ports; assert.deepEqual(Object.keys(ports), ['5432/tcp']); assert.equal(ports['5432/tcp'].length, 1);
  assert.equal(ports['5432/tcp'][0].HostIp, '127.0.0.1'); assert.equal(Number(ports['5432/tcp'][0].HostPort), authorization.port);
  assert.equal(new URL(authorization.url.replace('jdbc:', '')).hostname, '127.0.0.1');
  const configuredKey = fs.readFileSync(path.join(m.backendRoot, 'src/test/resources/application-test.properties'), 'utf8').match(/^api.security.token.secret=(.+)$/m)?.[1];
  assert(key && key === configuredKey, 'Only the disposable test JWT key is accepted');
  const health = await fetch(origin + '/__eranitor_fixture', { signal: AbortSignal.timeout(5000), redirect: 'error', headers: { 'X-Fixture-Proof': m.nonce } });
  assert.equal(health.status, 200); const proof = await health.json(); assert(proof.nonce === m.nonce, 'Proxy proof mismatch'); assert.equal(proof.backendOrigin, m.backendOrigin);
  return m;
}
module.exports = { verifyFixture, privateJson, localOrigin, APPROVED_BACKEND };
