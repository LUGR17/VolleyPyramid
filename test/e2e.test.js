'use strict';
/* Parcours complet du bundle www/ dans un DOM simulé (jsdom) :
   création de club -> accueil -> amical en direct -> passer le match -> bilan.
   Aucun réseau : tout est local, comme dans l'app. */
const assert = require('assert');
const path = require('path');
const fs = require('fs');
const { JSDOM, requestInterceptor } = require('jsdom');
// Sert les fichiers de www/ sur https://localhost/ (origine non opaque,
// donc localStorage fonctionnel, comme dans la WebView Capacitor).
const localResources = {
  interceptors: [requestInterceptor(request => {
    const file = path.join(__dirname, '..', 'www', new URL(request.url).pathname);
    try {
      const body = fs.readFileSync(file);
      const type = file.endsWith('.js') ? 'application/javascript' : 'text/css';
      return new Response(body, { headers: { 'Content-Type': type } });
    } catch (e) { return new Response('', { status: 404 }); }
  })],
};

const wait = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, label) {
  for (let i = 0; i < 200; i++) { if (fn()) return; await wait(50); }
  throw new Error('timeout: ' + label);
}

(async () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'www', 'index.html'), 'utf8');
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    resources: localResources,
    url: 'https://localhost/',
    beforeParse(window) { window.confirm = () => true; },
  });
  const { document } = dom.window;
  const errors = [];
  dom.window.addEventListener('error', e => errors.push(e.message));

  await until(() => document.querySelector('#ccName'), 'formulaire de création');
  assert.ok(document.querySelectorAll('#ccCountry option').length >= 40, 'pays du continent listés');
  document.querySelector('#ccName').value = 'E2E Club';
  document.querySelector('#ccCreate').click();

  await until(() => document.querySelector('#playFriendly'), 'accueil du jeu');
  assert.ok(document.body.textContent.includes('E2E Club'), 'club affiché');
  assert.ok(dom.window.localStorage.getItem('vp-save-v1'), 'partie sauvegardée localement');
  assert.strictEqual(document.querySelectorAll('.bottomnav button').length, 6, '6 onglets');

  document.querySelector('#playFriendly').click();
  await until(() => document.querySelector('#skipBtn'), 'match en direct');
  assert.ok(document.querySelector('#mtBtn'), 'bouton Tactique présent');
  assert.ok(document.querySelector('#fastBtn'), 'bouton Avance rapide présent');
  await wait(1200);
  const journal = document.querySelector('#journal');
  assert.ok(journal && journal.children.length >= 1, 'journal action par action alimenté');

  document.querySelector('#skipBtn').click();
  await until(() => document.body.textContent.includes('Bilan par joueur'), 'bilan de fin de match');
  assert.ok(document.body.textContent.includes('Bilan par équipe'), 'bilan par équipe');

  assert.deepStrictEqual(errors, [], 'aucune erreur JS: ' + errors.join('; '));
  dom.window.close();
  console.log('E2E BUNDLE WWW : OK (création, amical, bilan, sauvegarde locale)');
})().catch(e => { console.error(e); process.exit(1); });
