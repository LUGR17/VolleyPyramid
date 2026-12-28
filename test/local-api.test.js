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

  // --- Nouveautés v2 exposées dans l'état public ---
  assert.ok(Array.isArray(st.state.upcomingEvents) && st.state.upcomingEvents.length >= 1, 'upcomingEvents');
  assert.ok(st.state.cup && st.state.cup.roundName && st.state.cup.schedule.length === 7, 'coupe + calendrier');
  assert.ok(st.state.continental && 'comp' in st.state.continental, 'continental');
  assert.ok(st.state.coefficients.table.length >= 10, 'coefficients du continent');
  assert.ok(st.state.academy.youths.length === 3, 'jeunes du centre');
  assert.ok(st.state.objectives.daily.length === 3 && st.state.objectives.weekly.length === 3, 'objectifs');
  assert.strictEqual(st.state.statShop.remainingCap, 40, 'plafond stats saison');
  assert.ok(st.state.squad[0].nextCosts && st.state.squad[0].renewalCost2Seasons > 0, 'coûts fiche joueur');
  assert.ok(st.state.squad[0].morale != null && st.state.squad[0].contractSeasons >= 1, 'moral + contrat');
  assert.ok(st.state.stadium.capacity > 0 && st.state.finance && st.state.manager && st.state.records, 'stade/finances/palmarès');
  const coef = await api('/api/coefficients');
  assert.ok(coef.coefficients.table[0].rank === 1, 'endpoint coefficients');

  // Sponsor via moteur
  const offer = st.state.sponsorOffers[0];
  assert.ok(offer, 'offre sponsor présente');
  const budgetBeforeSponsor = st.state.budget;
  const sponsored = await api('/api/sponsor', {id: offer.id});
  assert.strictEqual(sponsored.state.sponsor.name, offer.name, 'sponsor signé');
  assert.ok(sponsored.state.budget > budgetBeforeSponsor, 'prime sponsor versée');
  await assert.rejects(() => api('/api/sponsor', {id: 'inconnue'}), /introuvable/, 'sponsor inconnu rejeté');

  // Renouvellement de contrat
  const p0 = sponsored.state.squad[0];
  const renewed = await api('/api/contract/renew', {playerId: p0.id, seasons: 2});
  assert.strictEqual(renewed.result.contractSeasons, p0.contractSeasons + 2, 'contrat prolongé');
  assert.ok(renewed.state.budget < sponsored.state.budget, 'prime de renouvellement payée');
  await assert.rejects(() => api('/api/contract/renew', {playerId: 'x', seasons: 2}), /introuvable/);

  // Boutique de stats : achat + plafond + erreurs explicites
  const buyer = renewed.state.squad.find(x => Math.min(...Object.values(x.nextCosts)) <= renewed.state.credits);
  assert.ok(buyer, 'un attribut achetable avec les crédits de départ');
  const attr = Object.keys(buyer.nextCosts).sort((a, b) => buyer.nextCosts[a] - buyer.nextCosts[b])[0];
  const creditsBefore = renewed.state.credits, valueBefore = buyer.attrs[attr];
  const bought = await api('/api/stat/buy', {playerId: buyer.id, attr, points: 1});
  assert.strictEqual(bought.result.newValue, valueBefore + 1, 'attribut +1');
  assert.strictEqual(bought.state.credits, creditsBefore - bought.result.cost, 'crédits débités');
  assert.strictEqual(bought.state.statShop.remainingCap, 39, 'plafond saison décrémenté');
  await assert.rejects(() => api('/api/stat/buy', {playerId: buyer.id, attr: 'nope', points: 1}), /invalide/);
  const pricey = Object.keys(buyer.nextCosts).sort((a, b) => buyer.nextCosts[b] - buyer.nextCosts[a])[0];
  await assert.rejects(() => api('/api/stat/buy', {playerId: buyer.id, attr: pricey, points: 10}), /insuffisants|Plafond/);

  // Centre de formation : promotion + amélioration, stade
  const youth = bought.state.academy.youths[0];
  const promoted = await api('/api/academy/promote', {youthId: youth.id});
  assert.strictEqual(promoted.state.squad.length, bought.state.squad.length + 1, 'jeune promu');
  assert.strictEqual(promoted.state.academy.youths.length, 2, 'jeune retiré du centre');
  await assert.rejects(() => api('/api/academy/promote', {youthId: youth.id}), /introuvable/);
  const academyUp = await api('/api/academy/upgrade');
  assert.strictEqual(academyUp.state.academy.level, 2, 'académie améliorée');
  const stadiumUp = await api('/api/stadium/upgrade');
  assert.strictEqual(stadiumUp.state.stadium.capacity, 3000, 'stade agrandi');
  assert.ok(stadiumUp.state.stadium.upgradeCost > 0, 'prochain agrandissement chiffré');

  // Marché via moteur : enchère au minimum, trop basse rejetée, mise en vente
  const auction = stadiumUp.state.auctions.find(a => !a.mine);
  const bid = await api('/api/market/bid', {auctionId: auction.id, amount: auction.price});
  assert.strictEqual(bid.state.auctions.find(a => a.id === auction.id).leader, 'you', 'enchère menée');
  await assert.rejects(() => api('/api/market/bid', {auctionId: auction.id, amount: 1}), /minimum/);
  const listed = await api('/api/market/list', {playerId: bid.state.squad[bid.state.squad.length - 1].id, price: 12345});
  assert.ok(listed.state.auctions.some(a => a.mine && a.price === 12345), 'mise en vente au prix choisi');

  // Types de match : erreurs explicites si pas l'heure / non qualifié / inconnu
  await assert.rejects(() => api('/api/match/start', {type: 'cup'}), /13h00 UTC/, 'coupe pas encore due');
  await assert.rejects(() => api('/api/match/start', {type: 'continental1'}), /continental/, 'non qualifié continental');
  await assert.rejects(() => api('/api/match/start', {type: 'playoff'}), /barrage/);
  await assert.rejects(() => api('/api/match/start', {type: 'nimporte'}), /inconnu/);
  await assert.rejects(() => api('/api/route/inconnue'), /Route inconnue/);

  // Persistance : simuler un redémarrage de l'app (cache vidé, stockage conservé)
  sandbox.window.VPLocalAPI._resetCacheForTests();
  me = await api('/api/me');
  assert.strictEqual(me.state.club.name, 'Test App Club', 'partie retrouvée après redémarrage');

  // --- Résumé d'absence + récompense de connexion, puis markSeen ---
  const save1 = JSON.parse(store.get('vp-save-v1'));
  save1.lastSeenAt = new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString();
  save1.lastDaily = new Date(Date.now() - 24 * 3600 * 1000).toISOString().slice(0, 10);
  save1.journal.push({at: new Date().toISOString(), type: 'test', text: 'Événement pendant l absence'});
  const creditsBeforeLogin = save1.credits;
  store.set('vp-save-v1', JSON.stringify(save1));
  sandbox.window.VPLocalAPI._resetCacheForTests();
  me = await api('/api/me');
  assert.ok(me.state.absenceSummary && me.state.absenceSummary.events.length >= 1, 'résumé d absence généré');
  assert.ok(me.state.credits > creditsBeforeLogin, 'récompense de connexion versée');
  assert.ok(me.state.loginStreak >= 1, 'série de connexion');
  const seen = await api('/api/mark-seen');
  assert.strictEqual(seen.state.absenceSummary, null, 'markSeen efface le résumé');

  // --- Migration d'une ancienne partie v1 (sans les champs v2) ---
  const save2 = JSON.parse(store.get('vp-save-v1'));
  const budgetV1 = save2.budget;
  for (const k of ['cup','continental','coefficients','academy','stadium','finance','objectives',
                   'journal','rivalries','trophies','records','manager','boughtPoints','playoff',
                   'continentalChampions','absenceSummary','seasonOutcome']) delete save2[k];
  save2.version = 1;
  for (const team of save2.teams) for (const pl of team.squad) { delete pl.contractSeasons; delete pl.morale; }
  store.set('vp-save-v1', JSON.stringify(save2));
  sandbox.window.VPLocalAPI._resetCacheForTests();
  me = await api('/api/me');
  assert.strictEqual(me.state.club.name, 'Test App Club', 'migration : club conservé');
  assert.strictEqual(me.state.budget, budgetV1, 'migration : budget conservé');
  assert.ok(me.state.cup && me.state.academy.youths.length === 3 && me.state.coefficients.table.length,
    'migration : champs v2 initialisés');
  assert.ok(me.state.squad[0].contractSeasons >= 1 && me.state.squad[0].morale != null,
    'migration : contrats et moral initialisés');

  await api('/api/reset');
  me = await api('/api/me');
  assert.strictEqual(me.state, null, 'réinitialisation OK');
  console.log('TESTS COUCHE LOCALE : TOUS PASSENT');
})().catch(e => { console.error(e); process.exit(1); });
