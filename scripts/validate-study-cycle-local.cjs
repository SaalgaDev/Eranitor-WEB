// Local-only integrated audit. Requires an externally supplied disposable backend and browser tools.
const { chromium, firefox } = require('playwright');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const { verifyFixture } = require('./local-cycle-isolation.cjs');
const fixtureOptions = () => ({ manifestPath: process.env.ERANITOR_FIXTURE_MANIFEST, origin, key });
const origin = process.env.ERANITOR_LOCAL_URL || 'http://127.0.0.1:14200';
assert(['127.0.0.1', 'localhost'].includes(new URL(origin).hostname), 'Loopback URL required');
const artifactDir = process.env.ERANITOR_AUDIT_DIR || '/tmp/eranitor-p32-audit';
fs.mkdirSync(artifactDir, { recursive: true });
const key = process.env.ERANITOR_TEST_JWT_KEY;
assert(key, 'Disposable test JWT key must be provided; never use production credentials');
function bounded(p, label) { return Promise.race([p, new Promise((_, reject) => { const timer = setTimeout(() => reject(new Error(label)), 20000); timer.unref(); })]); }
async function request(method, path, body, token, expected = 200) {
  if (!['GET', 'HEAD'].includes(method)) await verifyFixture(fixtureOptions());
  const r = await fetch(origin + '/api' + path, { redirect: 'error', signal: AbortSignal.timeout(20000), method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  assert.equal(r.status, expected, method + ' ' + path);
  const text = await r.text(); return text ? JSON.parse(text) : null;
}
async function account(label) {
  const email = `${label}-${crypto.randomUUID()}@example.invalid`, password = 'Synthetic@12345';
  await request('POST', '/auth/register', { email, password, confirmPassword: password, nome: 'Local browser audit', instituicao: 'fixture', serie: '3' }, null, 201);
  return { email, password, ...await request('POST', '/auth/login', { email, password }) };
}
async function run(engine, name) {
  const owner = await account(name), outsider = await account(name + '-outsider');
  const browser = await engine.launch(name === 'chromium' ? { executablePath: process.env.ERANITOR_CHROME_BIN, args: ['--no-sandbox'] } : {});
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
    await context.route('**/*', async route => { const r = route.request(), u = new URL(r.url()); if (u.protocol === 'data:') return route.continue(); if (u.origin !== origin) return route.abort(); if (!['GET', 'HEAD'].includes(r.method())) { try { await verifyFixture(fixtureOptions()); } catch { errors.push('Disposable fixture verification failed'); return route.abort(); } } return route.continue(); });
    const errors = [], endpoints = new Set();
    context.on('page', p => { p.on('pageerror', e => errors.push(e.message)); p.on('request', r => { if (r.url().includes('/api/ciclos')) endpoints.add(r.method() + ' ' + new URL(r.url()).pathname); }); });
    async function open() {
      const p = await context.newPage();
      await p.goto(origin + '/dashboard/ciclo'); await p.locator('#login, app-ciclo h1').first().waitFor();
      if (await p.locator('#login').count()) { await p.locator('#login').fill(owner.email); await p.locator('#senha').fill(owner.password); await p.locator('button[type=submit]').click(); }
      await p.getByRole('heading', { name: 'Ciclo de estudos', exact: true }).waitFor(); return p;
    }
    for (const nome of ['Matemática', 'História']) await request('POST', `/materias/usuario/${owner.usuario.idUsuario}`, { nome, ativa: true, dificuldade: 2 }, owner.token, 201);
    const subjects = await request('GET', `/materias/usuario/${owner.usuario.idUsuario}`, null, owner.token);
    const page = await open(); const auditStages = [];
    async function accessibility(stage) {
      if (!await page.evaluate(() => !!window.axe)) await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      const violations = await page.evaluate(async () => { const r = await window.axe.run(document.querySelector('app-ciclo'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } }); return r.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => n.target) })); });
      fs.writeFileSync(`${artifactDir}/${name}-${stage}-axe.json`, JSON.stringify(violations, null, 2)); assert.deepEqual(violations, [], `${name} ${stage} accessibility violations`); auditStages.push(stage);
    }
    await page.getByRole('button', { name: 'Configurar ciclo', exact: true }).click();
    await page.waitForFunction(() => document.activeElement?.id === 'horas');
    await page.keyboard.press('Tab'); assert(await page.locator('#adicionar').evaluate(e => e === document.activeElement));
    await page.locator('#horas').fill('2'); for (const s of subjects) await page.locator('#adicionar').selectOption(String(s.idMateria));
    await accessibility('configuration');
    await page.getByRole('button', { name: 'Salvar configuração', exact: true }).click();
    await page.getByRole('heading', { name: /Execução 1/ }).waitFor();
    const original = await request('GET', '/ciclos/atual', null, owner.token), cycle = original.cicloId;
    const session = original.execucaoAtual.sessoes[0].sessaoId;
    const paths = [`/ciclos/historico/${cycle}/execucoes`, `/ciclos/historico/execucoes/${original.execucaoAtual.execucaoId}`];
    for (const path of paths) { const foreign = await request('GET', path, null, outsider.token, 404); const absent = await request('GET', path.replace(/\d+/, '999999'), null, outsider.token, 404); assert.equal(foreign.code, absent.code); assert.deepEqual(foreign.details, absent.details); }
    assert.equal((await request('POST', `/ciclos/sessoes/${session}/concluir`, null, outsider.token, 404)).code, 'SESSAO_NAO_ENCONTRADA');
    await request('GET', '/ciclos/atual', null, null, 401);
    const item = { materiaId: subjects[0].idMateria, dificuldade: 1, conteudo: 1 };
    assert.equal((await request('PUT', '/ciclos/atual', { disponibilidadeHoras: 1, materias: [item, item] }, owner.token, 400)).details.materiaId, item.materiaId);
    assert.equal((await request('PUT', '/ciclos/atual', { disponibilidadeHoras: 1, materias: Array(41).fill(item) }, owner.token, 400)).code, 'VALIDACAO');
    const badPage = await request('GET', '/ciclos/historico?page=-1&size=51', null, owner.token, 400); assert.equal(badPage.code, 'PAGINA_INVALIDA'); assert.equal(badPage.details.size, 51);
    await page.getByRole('button', { name: 'Editar configuração', exact: true }).click(); await page.locator('#horas').fill('3'); await page.getByRole('button', { name: 'Salvar configuração', exact: true }).click(); await page.getByText('3 horas · versão 2', { exact: true }).waitFor();
    assert.equal((await request('GET', '/ciclos/atual', null, owner.token)).execucaoAtual.disponibilidadeHoras, 2);
    console.log(name + ': duplicate-click and two-tab checks');
    const tab = await open(); await tab.getByRole('heading', { name: /Execução 1/ }).waitFor();
    let writes = 0; page.on('request', r => { if (r.method() === 'POST' && r.url().includes('/concluir')) writes++; });
    await page.getByRole('button', { name: /^Concluir sessão 1 / }).evaluate(b => { b.click(); b.click(); });
    await page.getByText('1 de 2 sessões concluídas', { exact: true }).waitFor(); assert.equal(writes, 1); const doubleClickWrites = writes;
    await Promise.all([page.getByRole('button', { name: /^Concluir sessão 2 / }).click(), tab.getByRole('button', { name: /^Concluir sessão 2 / }).click()]);
    await page.getByRole('heading', { name: /Execução 2/ }).waitFor(); await tab.getByRole('heading', { name: /Execução 2/ }).waitFor();
    const successor = await request('GET', '/ciclos/atual', null, owner.token);
    assert.equal((await request('GET', `/ciclos/historico/${cycle}/execucoes`, null, owner.token)).totalElements, 2);
    assert.equal((await request('POST', `/ciclos/sessoes/${session}/concluir`, null, owner.token)).proximaExecucao.execucaoId, successor.execucaoAtual.execucaoId);
    for (const width of [320, 768, 1024, 1440]) { await page.setViewportSize({ width, height: 1100 }); assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${name} overflow ${width}`); await page.screenshot({ path: `${artifactDir}/${name}-${width}.png`, fullPage: true }); }
    await accessibility('active');
    console.log(name + ': accessibility passed; preparing pagination');
    // Create enough immutable executions for real pagination, without reproducing allocation.
    for (let n = 0; n < 10; n++) { const c = await request('GET', '/ciclos/atual', null, owner.token); for (const s of c.execucaoAtual.sessoes.filter(s => !s.concluida)) await request('POST', `/ciclos/sessoes/${s.sessaoId}/concluir`, null, owner.token); }
    await page.getByRole('button', { name: 'Atualizar', exact: true }).click();
    await page.getByRole('heading', { name: /Execução 12/ }).waitFor();
    await page.getByRole('button', { name: 'Arquivar ciclo', exact: true }).click(); await page.getByRole('dialog').waitFor(); await page.keyboard.press('Escape'); await page.getByRole('dialog').waitFor({ state: 'hidden' }); assert.equal((await request('GET', '/ciclos/atual', null, owner.token)).ativo, true);
    await page.getByRole('button', { name: 'Arquivar ciclo', exact: true }).click(); await page.getByRole('dialog').getByRole('button', { name: 'Arquivar ciclo', exact: true }).click(); await page.getByRole('button', { name: 'Configurar ciclo', exact: true }).waitFor();
    await request('DELETE', `/materias/${subjects[0].idMateria}`, null, owner.token, 204);
    for (let n = 0; n < 11; n++) { await request('POST', '/ciclos', { disponibilidadeHoras: 1, materias: [{ ...item, materiaId: subjects[1].idMateria }] }, owner.token, 201); await request('DELETE', '/ciclos/atual?descartarPendentes=true', null, owner.token, 204); }
    await page.getByRole('button', { name: 'Atualizar', exact: true }).click();
    const historyNav = page.getByRole('navigation', { name: 'Paginação de ciclos' }); await historyNav.getByRole('button', { name: 'Próxima' }).click(); await historyNav.getByText('Página 2 de 2', { exact: true }).waitFor();
    console.log(name + ': archived pagination; checking stale response');
    // Delay a real response while another cycle is selected; never fabricate its payload.
    const secondCycle = (await request('GET', '/ciclos/historico?page=1&size=10', null, owner.token)).content.find(c => c.cicloId !== cycle);
    let releaseOld, capturedOld; const oldGate = new Promise(resolve => releaseOld = resolve), captured = new Promise(resolve => capturedOld = resolve); let held = false;
    await page.route(`**/api/ciclos/historico/${cycle}/execucoes?*`, async route => { if (held) return route.continue(); held = true; const response = await route.fetch(); capturedOld(); await oldGate; await route.fulfill({ response }); });
    await page.getByRole('button', { name: new RegExp(`^Ciclo ${cycle} · Arquivado`) }).click(); await bounded(captured, 'old execution response was not captured');
    await page.getByRole('button', { name: new RegExp(`^Ciclo ${secondCycle.cicloId} · Arquivado`) }).click();
    const recentNav = page.getByRole('navigation', { name: 'Paginação de execuções' }); await recentNav.getByText('Página 1 de 1', { exact: true }).waitFor();
    const oldReturned = page.waitForResponse(r => r.url().includes(`/historico/${cycle}/execucoes?`)); releaseOld(); await (await oldReturned).finished(); await page.evaluate(() => new Promise(requestAnimationFrame));
    assert(await recentNav.getByText('Página 1 de 1', { exact: true }).isVisible(), 'stale execution response overwrote the current selection');
    await page.getByRole('button', { name: new RegExp(`^Ciclo ${cycle} · Arquivado`) }).click();
    const execNav = page.getByRole('navigation', { name: 'Paginação de execuções' }); await execNav.getByRole('button', { name: 'Próxima' }).click(); await execNav.getByText('Página 2 de 2', { exact: true }).waitFor();
    await page.getByRole('button', { name: /^Execução 1 ·/ }).click(); await page.getByText(/Matemática \(matéria removida\)/).waitFor();
    assert.equal((await request('GET', `/ciclos/historico/execucoes/${original.execucaoAtual.execucaoId}`, null, owner.token)).materias[0].materiaId, null);
    await accessibility('history');
    await tab.close();
    console.log(name + ': F-05 draft and confirmation identity checks');
    const configFor = hours => ({ disponibilidadeHoras: hours, materias: [{ materiaId: subjects[1].idMateria, dificuldade: 1, conteudo: 1 }] });
    async function create(hours = 1) { return request('POST', '/ciclos', configFor(hours), owner.token, 201); }
    async function archive() { return request('DELETE', '/ciclos/atual?descartarPendentes=true', null, owner.token, 204); }
    async function refresh() { const loaded = page.waitForResponse(r => r.url().includes('/api/ciclos/atual') && r.request().method() === 'GET'); await page.getByRole('button', { name: 'Atualizar', exact: true }).click(); await (await loaded).finished(); await page.evaluate(() => new Promise(requestAnimationFrame)); }
    async function edit(hours) { await page.getByRole('button', { name: 'Editar configuração', exact: true }).click(); await page.locator('#horas').fill(String(hours)); }
    async function save() { const saved = page.waitForResponse(r => r.url().endsWith('/api/ciclos/atual') && r.request().method() === 'PUT'); await page.getByRole('button', { name: 'Salvar configuração', exact: true }).click(); await (await saved).finished(); }
    await create(); await refresh(); await edit(5); await archive(); await refresh();
    assert.equal(await page.getByRole('button', { name: 'Salvar configuração', exact: true }).count(), 0, 'edit-to-create retained a draft');
    await request('GET', '/ciclos/atual', null, owner.token, 204);
    await page.getByRole('button', { name: 'Configurar ciclo', exact: true }).click(); await page.locator('#adicionar').selectOption(String(subjects[1].idMateria)); await page.locator('#horas').fill('5');
    const other = await create(2); await refresh(); assert.equal(await page.getByRole('button', { name: 'Salvar configuração', exact: true }).count(), 0, 'create-to-edit retained a draft');
    assert.equal((await request('GET', '/ciclos/atual', null, owner.token)).disponibilidadeHoras, 2);
    await edit(3); await save(); await page.getByText('3 horas · versão 2', { exact: true }).waitFor();
    await edit(5); await archive(); const replacement = await create(); await refresh();
    assert.notEqual(replacement.cicloId, other.cicloId); assert.equal(await page.getByRole('button', { name: 'Salvar configuração', exact: true }).count(), 0, 'cycle A draft remained on B');
    await edit(4);
    const failAfterPreflight = async route => { if (route.request().method() !== 'PUT') return route.continue(); await verifyFixture(fixtureOptions()); await archive(); await route.continue(); };
    await page.route('**/api/ciclos/atual', failAfterPreflight); await save(); await page.unroute('**/api/ciclos/atual', failAfterPreflight);
    await page.getByRole('alert').filter({ hasText: /arquivado|disponível/ }).waitFor();
    assert.equal(await page.getByRole('button', { name: 'Salvar configuração', exact: true }).count(), 0, 'failed mutation reconciliation retained a draft');
    const same = await create(2); await refresh(); await edit(4); await request('PUT', '/ciclos/atual', configFor(3), owner.token); await refresh();
    assert.equal(await page.locator('#horas').inputValue(), '4', 'same-cycle refresh discarded ordinary edits'); await save();
    const kept = await request('GET', '/ciclos/atual', null, owner.token); assert.equal(kept.cicloId, same.cicloId); assert.equal(kept.disponibilidadeHoras, 4);
    await page.getByRole('button', { name: 'Arquivar ciclo', exact: true }).click(); await page.getByRole('dialog').waitFor(); await archive(); const duringConfirm = await create();
    await page.getByRole('dialog').getByRole('button', { name: 'Arquivar ciclo', exact: true }).click(); await page.getByText(/mudaram durante a confirmação/).waitFor();
    assert.equal((await request('GET', '/ciclos/atual', null, owner.token)).cicloId, duringConfirm.cicloId);
    await archive(); const beforeConfirm = await create(); await page.getByRole('button', { name: 'Arquivar ciclo', exact: true }).click(); await page.getByText(/O ciclo mudou/).waitFor();
    assert.equal(await page.getByRole('dialog').count(), 0); assert.equal((await request('GET', '/ciclos/atual', null, owner.token)).cicloId, beforeConfirm.cicloId);
    await archive(); await refresh();
    console.log(name + ': nullable detail passed; checking expiration');
    const parts = owner.token.split('.'), payload = JSON.parse(Buffer.from(parts[1], 'base64url')); payload.exp = Math.floor(Date.now() / 1000) - 60;
    const unsigned = parts[0] + '.' + Buffer.from(JSON.stringify(payload)).toString('base64url');
    const expired = unsigned + '.' + crypto.createHmac('sha256', Buffer.from(key.replace(/^base64:/, ''), 'base64')).update(unsigned).digest('base64url');
    await request('GET', '/ciclos/atual', null, expired, 401);
    await page.evaluate(t => localStorage.setItem('eranitor_access_token', t), expired); await page.getByRole('button', { name: 'Atualizar', exact: true }).click();
    await page.waitForURL(/\/auth\/login/); assert.equal(await page.evaluate(() => localStorage.getItem('eranitor_auth_user')), null);
    assert.deepEqual(errors, []);
    return { browser: name, result: 'PASS', viewports: [320, 768, 1024, 1440], axeViolations: 0, auditStages, pageErrors: errors.length, doubleClickWrites, endpoints: [...endpoints], cases: ['ownership404', 'expiredJWT401', 'duplicateClicks', 'twoTabsOneSuccessor', 'archivalCancelConfirm', 'historyPagination', 'executionPagination', 'nullableSubjects', 'staleRealResponse', 'editToCreate', 'createToEdit', 'cycleIdentityChange', 'failedMutationReconciliation', 'sameCycleLastWriteWins', 'staleArchiveConfirmation'] };
  } finally { await browser.close(); }
}
(async () => { await verifyFixture(fixtureOptions()); const results = []; for (const [engine, name] of [[chromium, 'chromium'], [firefox, 'firefox']]) results.push(await run(engine, name)); console.log(JSON.stringify(results)); })().catch(e => { console.error(e.stack); process.exitCode = 1; });
