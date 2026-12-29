'use strict';
/* App mobile (bundle www/) contre le vrai serveur, en DOM simulé :
   écran compte -> inscription -> création de club en ligne -> badge
   En ligne -> reprise avec le jeton -> écran hors ligne sans divergence
   -> migration d'une partie locale proposée et importée.
   Nécessite le dépôt app voisin (../volley-pyramid-app) ; sinon sauté. */
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const siblingApp = path.join(__dirname, '..', '..', 'volley-pyramid-app');
const repoApp = path.join(__dirname, '..', '..'); // disposition dépôt : server/ dans le dépôt app
const appDir = fs.existsSync(path.join(siblingApp, 'www', 'index.html')) ? siblingApp : repoApp;
if (!fs.existsSync(path.join(appDir, 'www', 'index.html'))) {
  console.log('TEST APP EN LIGNE SAUTÉ (dépôt app absent)');
  process.exit(0);
}
const { JSDOM, requestInterceptor } = require(path.join(appDir, 'node_modules', 'jsdom'));
const game = require('../engine/game');

const PORT = 18600 + Math.floor(Math.random() * 400);
const BASE = `http://127.0.0.1:${PORT}`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vp-app-online-'));
let server = null;
const wait = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, label) {
  for (let i = 0; i < 200; i++) { if (fn()) return; await wait(50); }
  throw new Error('timeout: ' + label);
}
const localResources = {
  interceptors: [requestInterceptor(request => {
    const file = path.join(appDir, 'www', new URL(request.url).pathname);
    try {
      const body = fs.readFileSync(file);
      const type = file.endsWith('.js') ? 'application/javascript' : 'text/css';
      return new Response(body, { headers: { 'Content-Type': type } });
    } catch (e) { return new Response('', { status: 404 }); }
  })],
};
const html = fs.readFileSync(path.join(appDir, 'www', 'index.html'), 'utf8');
function openApp(setup) {
  return new JSDOM(html, {
    runScripts: 'dangerously',
    resources: localResources,
    url: 'https://localhost/',
    beforeParse(window) {
      window.confirm = () => true;
      window.fetch = fetch;
      window.AbortController = AbortController;
      window.localStorage.setItem('vp-onboarding-v1', JSON.stringify({ done: true }));
      if (setup) setup(window);
    },
  });
}

(async () => {
  server = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    env: {
      ...process.env, PORT: String(PORT), DB_PATH: path.join(tmp, 'volley.db'),
      VP_TEST_CLOCK: '1', VP_SEASON_START: '2027-01-04', NODE_ENV: 'test',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(BASE + '/health')).ok) break; } catch (e) { /* attente */ }
    await wait(100);
  }
  await fetch(BASE + '/api/_test/clock', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ now: '2027-01-04T10:00:00.000Z' }),
  });

  /* --- 1. Inscription via l'écran compte, création de club en ligne --- */
  const dom = openApp(window => { window.VP_SERVER_URL = BASE; });
  const doc = dom.window.document;
  const $ = sel => doc.querySelector(sel);
  await until(() => $('#accountCard'), 'écran compte au boot (serveur configuré, non connecté)');
  assert.ok($('#privacyCard'), 'politique de confidentialité affichée');
  assert.strictEqual($('#modeBadge').textContent, 'En ligne');
  $('#accUsername').value = 'uiuser';
  $('#accPassword').value = 'motdepasse1';
  $('#accRegister').click();
  await until(() => $('#ccCountry'), 'création de club après inscription');
  $('#ccNext').click();
  await until(() => $('#ccName'), 'étape nom du club');
  $('#ccName').value = 'UI Online VC';
  $('#ccNext').click();
  await until(() => $('#ccCreate'), 'récap club');
  $('#ccCreate').click();
  await until(() => $('#homeTiles'), 'accueil après création');
  if ($('#tutSkip')) $('#tutSkip').click();
  [...doc.querySelectorAll('[data-go]')].find(b => b.dataset.go === 'tournaments').click();
  [...doc.querySelectorAll('#poleMenu [data-sub]')].find(b => b.dataset.sub === 'matches').click();
  await until(() => $('#onlineCard'), 'carte monde en ligne après création');
  assert.strictEqual(dom.window.VPApp.getMode(), 'online');
  assert.strictEqual(dom.window.VPApp.getState().club.name, 'UI Online VC');
  assert.strictEqual(dom.window.VPApp.getState().club.division, 5);
  const token = dom.window.localStorage.getItem('vp-token');
  assert.ok(token && token.length === 64, 'jeton stocké sur l\'appareil');
  assert.ok(!dom.window.localStorage.getItem('vp-save-v1'), 'aucune partie locale créée en mode en ligne');
  /* Onglet Club : compte connecté + confidentialité + suppression proposée */
  doc.querySelector('#navBack').click(); await until(() => doc.querySelector('#poleMenu'), 'retour menu pôle');
  doc.querySelector('#navBack').click(); await until(() => doc.querySelector('#homeTiles'), 'retour accueil');
  [...doc.querySelectorAll('[data-go]')].find(b => b.dataset.go === 'club').click();
  [...doc.querySelectorAll('#poleMenu [data-sub]')].find(b => b.dataset.sub === 'settings').click();
  await until(() => $('#accountLogoutBtn'), 'section compte dans Club > Réglages');
  assert.ok(doc.body.textContent.includes('uiuser'), 'pseudo affiché');
  assert.ok($('#accountDeleteBtn'), 'suppression de compte proposée');
  $('#privacyBtn').click();
  await until(() => $('#privacyCard'), 'confidentialité affichée dans les réglages');
  dom.window.close();
  console.log('inscription + club en ligne via UI OK');

  /* --- 2. Reprise sur autre appareil : même jeton, même partie --- */
  const dom2 = openApp(window => {
    window.VP_SERVER_URL = BASE;
    window.localStorage.setItem('vp-token', token);
    window.localStorage.setItem('vp-username', 'uiuser');
  });
  await until(() => dom2.window.document.querySelector('#homeTiles'), 'reprise en ligne directe (accueil)');
  [...dom2.window.document.querySelectorAll('[data-go]')].find(b => b.dataset.go === 'tournaments').click();
  [...dom2.window.document.querySelectorAll('#poleMenu [data-sub]')].find(b => b.dataset.sub === 'matches').click();
  await until(() => dom2.window.document.querySelector('#onlineCard'), 'carte monde en ligne à la reprise');
  assert.strictEqual(dom2.window.VPApp.getState().club.name, 'UI Online VC', 'même compte = même partie');
  dom2.window.close();

  /* --- 3. Serveur injoignable avec compte : écran hors ligne, pas de repli --- */
  const dom3 = openApp(window => {
    window.VP_SERVER_URL = 'http://127.0.0.1:9';
    window.localStorage.setItem('vp-token', token);
  });
  const doc3 = dom3.window.document;
  await until(() => doc3.querySelector('#offlineCard'), 'écran hors ligne (pas de divergence)');
  assert.strictEqual(dom3.window.VPApp.getMode(), 'offline');
  doc3.querySelector('#stayLocalBtn').click();
  await until(() => doc3.querySelector('#ccCountry'), 'choix explicite : création locale séparée');
  assert.strictEqual(dom3.window.VPApp.getMode(), 'local');
  dom3.window.close();
  console.log('hors ligne sans divergence + choix local explicite OK');

  /* --- 4. Migration locale proposée puis importée --- */
  const localState = game.createGame({ name: 'Local Migré VC', country: 'FR', color1: '#123456', color2: '#abcdef', jersey: 2 });
  localState.budget = 999999;
  const dom4 = openApp(window => {
    window.VP_SERVER_URL = BASE;
    window.localStorage.setItem('vp-save-v1', JSON.stringify(localState));
  });
  const doc4 = dom4.window.document;
  /* Partie locale existante : préservée au démarrage, aucun écran compte
     imposé ; l'inscription se fait depuis Club > Réglages & compte. */
  await until(() => doc4.querySelector('#homeTiles'), 'accueil local (partie préservée)');
  assert.strictEqual(dom4.window.VPApp.getMode(), 'local', 'mode local au démarrage avec partie existante');
  assert.strictEqual(dom4.window.VPApp.getState().club.name, 'Local Migré VC');
  [...doc4.querySelectorAll('[data-go]')].find(b => b.dataset.go === 'club').click();
  [...doc4.querySelectorAll('#poleMenu [data-sub]')].find(b => b.dataset.sub === 'settings').click();
  await until(() => doc4.querySelector('#setRegister'), 'formulaire compte dans les réglages');
  doc4.querySelector('#setUsername').value = 'migrant';
  doc4.querySelector('#setPassword').value = 'motdepasse1';
  doc4.querySelector('#setRegister').click();
  await until(() => doc4.querySelector('#migrateCard'), 'migration proposée après inscription');
  assert.ok(doc4.body.textContent.includes('Local Migré VC'), 'club local nommé dans la proposition');
  doc4.querySelector('#migrateBtn').click();
  await until(() => doc4.querySelector('#migrateContinue') || doc4.querySelector('#homeTiles'), 'migration importée');
  if (doc4.querySelector('#migrateContinue')) {
    assert.ok(doc4.body.textContent.includes('150'), 'ajustements de migration affichés');
    doc4.querySelector('#migrateContinue').click();
  }
  await until(() => doc4.querySelector('#homeTiles'), 'partie migrée en ligne (accueil)');
  [...doc4.querySelectorAll('[data-go]')].find(b => b.dataset.go === 'tournaments').click();
  [...doc4.querySelectorAll('#poleMenu [data-sub]')].find(b => b.dataset.sub === 'matches').click();
  await until(() => doc4.querySelector('#onlineCard'), 'carte monde en ligne après migration');
  assert.strictEqual(dom4.window.VPApp.getState().club.name, 'Local Migré VC');
  assert.ok(dom4.window.VPApp.getState().budget <= 150000, 'budget borné à la migration');
  assert.ok(dom4.window.localStorage.getItem('vp-save-v1'), 'copie locale conservée sur l\'appareil');
  dom4.window.close();
  console.log('migration locale via UI OK');

  server.kill('SIGTERM');
  await new Promise(r => server.on('exit', r));
  console.log('TEST APP EN LIGNE : OK');
})().catch(e => {
  console.error(e);
  if (server) server.kill('SIGKILL');
  process.exit(1);
});
