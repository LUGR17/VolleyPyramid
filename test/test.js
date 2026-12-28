'use strict';
const assert = require('assert');
const game = require('../src/game');

/* Création */
let state = game.createGame({ name: 'Test Club', country: 'FR', color1: '#112233', color2: '#c9a227', jersey: 2 });
assert.strictEqual(state.teams.length, 10);
assert.strictEqual(state.teams[0].squad.length, 14);
assert.strictEqual(state.club.division, 5);
assert.strictEqual(game.COUNTRIES.length, 195);
const pub = game.publicState(state);
assert.strictEqual(pub.standings.length, 10);
assert.ok(pub.auctions.length >= 6, 'enchères présentes');
console.log('création OK, division', state.club.division, 'poule', state.club.group);

/* Quota étrangers */
const squad = state.teams[0].squad;
assert.ok(game.foreignersOnCourt(squad, state.teams[0].tactics, 'FR') <= 3, 'assistant respecte quota');
const foreigners = squad.filter(p => p.nat !== 'FR');
if (foreigners.length >= 4) {
  const lineup = state.teams[0].tactics.lineup.slice();
  const trial = { lineup: foreigners.slice(0, 4).map(p => p.id).concat(lineup.slice(0, 2)), libero: state.teams[0].tactics.libero };
  assert.throws(() => game.applyTactics(state, trial), /Quota/);
  console.log('quota bloqué OK');
}

/* Attributs sans maximum */
const p0 = squad[0];
p0.attrs.attPow = 250;
assert.ok(game._internals.f(250) > game._internals.f(100), 'f croissante au-delà de 100');
p0.attrs.attPow = 60;
console.log('stats sans plafond OK');

/* Équilibre moteur + répartition réception/passes sur 40 matchs */
let totAtt = 0, totKill = 0, totAces = 0, totBlocks = 0, totSets = 0;
let recSpread = 0, setterSpread = 0, matches = 0;
for (let i = 0; i < 40; i++) {
  const a = state.teams[i % 10], b = state.teams[(i + 3) % 10];
  const sim = game.simulateInstant(a, b);
  matches++;
  totSets += sim.sets.length;
  for (const t of sim.report.teams) { totAtt += t.att; totKill += t.attKill; totAces += t.aces; totBlocks += t.blocks; }
  for (const teamName of [a.name, b.name]) {
    const ps = sim.report.players.filter(x => x.team === teamName);
    if (ps.filter(x => x.rec > 0).length >= 3) recSpread++;
    if (ps.filter(x => x.sets > 0).length >= 2) setterSpread++;
  }
}
console.log(`moteur: attaque ${Math.round(100 * totKill / totAtt)}%, aces/set/équipe ${(totAces / totSets / 2).toFixed(2)}, blocs/set/équipe ${(totBlocks / totSets / 2).toFixed(2)}`);
console.log(`réception répartie (>=3 joueurs): ${recSpread}/${matches * 2}, passes réparties (>=2): ${setterSpread}/${matches * 2}`);
assert.ok(totKill / totAtt > 0.38 && totKill / totAtt < 0.62, 'attaque équilibrée');
assert.ok(recSpread > matches, 'réceptions réparties');
assert.ok(setterSpread > matches, 'passes réparties');

/* Amical complet via advance/skip */
let match = game.startMatch(state, 'friendly');
let steps = 0, lastActions = [];
while (!match.done && steps++ < 3000) {
  const r = game.advanceMatch(state, match, steps % 3 ? 'action' : 'point');
  lastActions = r.actions;
}
assert.ok(match.done && match.report && match.report.players.length >= 10);
console.log('amical complet OK', match.sets.map(s => s.join('-')).join(' '), 'étapes', steps);

/* Match de ligue (coup d'envoi forcé dans le passé) + classement */
state.liveMatch = null;
state.nextKickoff = new Date(Date.now() - 3600 * 1000).toISOString();
match = game.startMatch(state, 'league');
const r = game.skipMatch(state, match);
assert.ok(r.done && r.report.teams.length === 2);
assert.strictEqual(state.matchday, 2);
const table = game.standingsOf(state);
assert.ok(table.reduce((a, t) => a + t.pts, 0) > 0);
console.log('ligue journée 1 OK, leader:', table[0].name, table[0].pts, 'pts; budget', state.budget);

/* Enchère : le joueur enchérit, résolution forcée */
const auction = state.auctions.find(a => !a.mine && !a.done);
auction.currentBid = auction.price; auction.leader = 'you';
auction.endsAt = new Date(Date.now() - 1000).toISOString();
const squadBefore = state.teams[0].squad.length;
game.ensureDaily(state);
assert.strictEqual(state.teams[0].squad.length, squadBefore + 1, 'joueur gagné aux enchères rejoint l\'effectif');
console.log('enchère gagnée OK, effectif', state.teams[0].squad.length);

/* Consultation autre pays */
const browse = game.browseLeague(state, 'JP', 3, 2);
assert.strictEqual(browse.standings.length, 10);
console.log('poules autres pays OK');

/* Entraînement */
const before = state.teams[0].squad[0].attrs.attPow;
game.train(state, 'attack');
assert.ok(state.teams[0].squad[0].attrs.attPow > before);
console.log('entraînement OK');
console.log('TOUS LES TESTS PASSENT');

require('./engine.test.js');
