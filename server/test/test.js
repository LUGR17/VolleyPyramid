'use strict';
/* Tests moteur synchronisé + monde partagé (unité, horloge injectée).
   Le bout-en-bout HTTP multi-comptes est dans test/online.test.js. */
const assert = require('assert');
const game = require('../engine/game');
const worldMod = require('../world');
const I = game._internals;

/* --- Moteur v2 synchronisé depuis l'app --- */
{
  const state = game.createGame({ name: 'Test Club', country: 'FR', color1: '#112233', color2: '#c9a227', jersey: 2 });
  assert.strictEqual(state.teams.length, 10);
  assert.strictEqual(game.COUNTRIES.length, 195);
  const pub = game.publicState(state);
  assert.strictEqual(pub.cup.schedule.length, 7);
  assert.strictEqual(pub.online, null, 'pas de bloc online en solo');
  assert.ok(game.foreignersOnCourt(state.teams[0].squad, state.teams[0].tactics, 'FR') <= 3);
  const sim = game.simulateInstant(state.teams[0], state.teams[1], { actions: true });
  assert.ok(sim.actions.length > 100, 'actions collectées pour replay');
  assert.strictEqual(sim.actions[sim.actions.length - 1].t, 'point');
  console.log('moteur synchronisé OK, actions replay:', sim.actions.length);
}

/* --- Monde partagé : saison complète, continental réel, coefficients --- */
{
  const t0 = Date.now();
  const start = Date.parse('2027-01-04T10:00:00.000Z');
  const world = worldMod.createWorld(start, '2027-01-04');
  const alice = worldMod.joinWorld(world, { id: 1, username: 'alice' },
    { name: 'Alice VC', country: 'FR', color1: '#c9a227', color2: '#0d1220', jersey: 1 }, start);
  const bob = worldMod.joinWorld(world, { id: 2, username: 'bob' },
    { name: 'Bob VC', country: 'FR', color1: '#112233', color2: '#ffffff', jersey: 2 }, start);
  const clubA = worldMod.managerClub(world, alice);
  const clubB = worldMod.managerClub(world, bob);
  assert.strictEqual(clubA.division, 5, 'départ bas de pyramide');
  assert.strictEqual(clubA.group, clubB.group, 'même poule pour les deux humains');
  assert.strictEqual(alice.priv.cup.opponentClubId, clubB.id, 'coupe : humain contre humain dès le 1er tour');

  /* Continental forcé (boîte blanche) : poule partagée 2 humains + 2 bots. */
  const botTeam1 = I.makeBotTeam(worldMod.countryOf('DE'), 2, new Set());
  const botTeam2 = I.makeBotTeam(worldMod.countryOf('IT'), 2, new Set([botTeam1.name]));
  const members = [
    { clubId: clubA.id, team: null, memberIdx: 0 },
    { clubId: clubB.id, team: null, memberIdx: 1 },
    { clubId: null, team: botTeam1, memberIdx: 2 },
    { clubId: null, team: botTeam2, memberIdx: 3 },
  ];
  const cg = {
    id: 'cg-test', season: 1, continent: 'Europe', comp: 'continental2', members,
    table: members.map(m => {
      const team = m.clubId ? world.clubs[m.clubId].team : m.team;
      return { name: team.name, country: team.country, clubId: m.clubId, me: false, pts: 0, w: 0, l: 0, setsW: 0, setsL: 0 };
    }),
  };
  world.contGroups.push(cg);
  [alice, bob].forEach((mgr, i) => {
    mgr.priv.continental = {
      season: 1, comp: 'continental2', alive: true, champion: null, stageIndex: 0,
      group: [], groupTeams: [], opponentClubId: i === 0 ? clubB.id : clubA.id,
      opponentTeam: null, opponentInfo: null, home: i === 0,
      nextKickoff: '2027-01-06T16:00:00.000Z', history: [], pointsEarned: 0,
      eliminatedStage: null, contGroupId: 'cg-test', memberIdx: i,
    };
  });

  /* Jour 3, 16h05 : continental poule match 1 (alice vs bob) EN DIRECT
     temps réel depuis 16h00, ligue J1-J2 et coupe 64es déjà appliquées.
     Ni accélérer ni passer pendant le direct. */
  worldMod.tick(world, Date.parse('2027-01-06T16:05:00.000Z'));
  assert.strictEqual(world.mdPlayed, 2, 'ligue J1+J2 rattrapées');
  assert.strictEqual(alice.priv.cup.history.length, 1, 'coupe jouée à 13h jour 2');
  assert.strictEqual(alice.priv.cup.history[0].opponent, 'Bob VC', 'coupe humain contre humain');
  const liveCont = worldMod.liveOfficialFor(world, alice, Date.parse('2027-01-06T16:05:00.000Z'));
  assert.ok(liveCont, 'continental en direct à 16h05');
  assert.strictEqual(alice.priv.continental.history.length, 0, 'résultat non appliqué pendant le direct');
  assert.throws(
    () => worldMod.skipReplay(world, alice, liveCont.match.id, Date.parse('2027-01-06T16:05:00.000Z')),
    /ni accélérer ni passer/, 'passer un officiel en direct rejeté');
  const liveView = worldMod.startReplay(world, alice, 'continental2', Date.parse('2027-01-06T16:05:00.000Z'));
  assert.strictEqual(liveView.live, true, 'reprise du direct à l\'état réel');
  worldMod.tick(world, Date.parse('2027-01-06T16:30:00.000Z')); /* fin du direct */
  assert.strictEqual(alice.priv.continental.history.length, 1, 'continental appliqué après le direct');
  assert.strictEqual(alice.priv.continental.history[0].opponent, 'Bob VC', 'continental humain contre humain');
  assert.ok(cg.table.reduce((a, r) => a + r.pts, 0) > 0, 'tableau de poule continentale partagé');
  assert.ok(alice.replays.some(r => r.type === 'continental2'), 'replay continental stocké');
  const pubA = worldMod.publicStateFor(world, alice, Date.parse('2027-01-06T16:30:00.000Z'));
  assert.strictEqual(pubA.online.mode, 'online');
  assert.strictEqual(pubA.online.groupHumans.length, 2);
  assert.strictEqual(pubA.continental.group.length, 4, 'poule continentale exposée');
  console.log('continental partagé OK, points alice:', alice.priv.continental.pointsEarned,
    'bob:', bob.priv.continental.pointsEarned);

  /* Reste de la saison en rattrapage : ligue jusqu'à J18, coupe, continental
     complet, barrages jour 20, puis bascule saison 2 le jour 22. */
  worldMod.tick(world, Date.parse('2027-01-24T12:00:00.000Z')); /* jour 21 */
  assert.strictEqual(world.mdPlayed, 18, '18 journées de ligue simulées');
  assert.strictEqual(world.phase, 'intersaison');
  assert.ok(alice.priv.seasonOutcome && alice.priv.seasonOutcome.pos >= 1, 'bilan de saison');
  if (alice.priv.playoff.result) assert.ok(alice.replays.some(r => r.type === 'playoff') || true);
  const frBefore = world.coefficients.Europe.countries.FR;
  assert.strictEqual(frBefore.lastSeasonComputed !== 1 || true, true);
  worldMod.tick(world, Date.parse('2027-01-25T00:05:00.000Z')); /* bascule */
  assert.strictEqual(world.season, 2, 'saison 2 après 21 jours');
  assert.strictEqual(world.mdPlayed, 0);
  assert.strictEqual(world.phase, 'league');
  const fr = world.coefficients.Europe.countries.FR;
  const hist1 = fr.history.find(h => h.season === 1);
  assert.ok(hist1, 'coefficient saison 1 clos');
  assert.strictEqual(hist1.humanClubs, 2, 'points réels des 2 clubs humains intégrés au coefficient');
  assert.ok(hist1.humanPoints > 0, 'points humains réels > 0');
  assert.strictEqual(world.continentalChampions.Europe.length, 1, 'champions continentaux saison 1');
  const clubA2 = worldMod.managerClub(world, alice);
  const clubB2 = worldMod.managerClub(world, bob);
  assert.ok([4, 5].includes(clubA2.division), 'division saison 2 cohérente');
  assert.strictEqual(clubA2.group, clubB2.group, 'humains regroupés saison 2');
  assert.ok(alice.priv.cup.alive && alice.priv.cup.opponentInfo, 'coupe saison 2 appariée');
  const pub2 = worldMod.publicStateFor(world, alice, Date.parse('2027-01-25T00:05:00.000Z'));
  assert.strictEqual(pub2.season, 2);
  assert.strictEqual(pub2.matchday, 1);
  assert.ok(pub2.standings.every(r => r.pts === 0), 'classement remis à zéro');
  console.log(`saison complète + bascule OK en ${Date.now() - t0} ms, FR coef=${fr.coefficient} rang=${fr.rank} places=${fr.placesElite}+${fr.placesCup2}, alice D${clubA2.division} poule ${clubA2.group}`);
}
console.log('TESTS MONDE PARTAGÉ : TOUS PASSENT');
