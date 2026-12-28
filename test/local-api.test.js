'use strict';
/* Test de la couche locale (app hors ligne) : charge les scripts www/ dans un
   contexte navigateur simulé, crée un club, joue un amical complet, vérifie
   la sauvegarde locale et la réinitialisation. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const store = new Map();
const sandbox = {
  console, Math, Date, JSON, URLSearchParams, Promise, Error, Number, String, Array, Object,
  localStorage: {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k),
  },
};
sandbox.window = sandbox;
vm.createContext(sandbox);
for (const f of ['countries.js', 'game.js', 'local-api.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'www', 'js', f), 'utf8'), sandbox, { filename: f });
}
const api = sandbox.window.VPLocalAPI.handle;

(async () => {
  const countries = await api('/api/countries');
  assert.strictEqual(countries.countries.length, 195, '195 pays');
  let me = await api('/api/me');
  assert.strictEqual(me.state, null, 'pas de partie au départ');
  const created = await api('/api/club', { name: 'Test App Club', country: 'FR', color1: '#c9a227', color2: '#0d1220', jersey: 3 });
  assert.ok(created.state.club.name === 'Test App Club');
  assert.strictEqual(created.state.squad.length, 14, 'effectif 14');
  assert.ok(store.has('vp-save-v1'), 'partie sauvegardée localement');

  // Amical complet via avance puis passage, bilan par joueur présent
  const started = await api('/api/match/start', { type: 'friendly' });
  const mid = started.match.id;
  const adv = await api('/api/match/advance', { matchId: mid, mode: 'action' });
  assert.ok(adv.actions.length >= 1, 'actions simulées');
  const skipped = await api('/api/match/skip', { matchId: mid });
  assert.strictEqual(skipped.done, true);
  assert.ok(skipped.report.players.length >= 12, 'bilan par joueur');
  assert.ok(skipped.report.teams.length === 2, 'bilan par équipe');

  // Tactique + quota via assistant, ligue autre pays, marché présent
  const afterAssistant = await api('/api/assistant');
  assert.ok(afterAssistant.state.tactics.lineup.length === 6);
  const league = await api('/api/league?country=JP&division=1&group=1');
  assert.ok(league.standings.length === 10, 'poule autre pays');
  const st = await api('/api/state');
  assert.ok(Array.isArray(st.state.auctions), 'enchères présentes');

  // Persistance : simuler un redémarrage de l'app (cache vidé, stockage conservé)
  sandbox.window.VPLocalAPI._resetCacheForTests();
  me = await api('/api/me');
  assert.strictEqual(me.state.club.name, 'Test App Club', 'partie retrouvée après redémarrage');

  await api('/api/reset');
  me = await api('/api/me');
  assert.strictEqual(me.state, null, 'réinitialisation OK');
  console.log('TESTS COUCHE LOCALE : TOUS PASSENT');
})().catch(e => { console.error(e); process.exit(1); });
