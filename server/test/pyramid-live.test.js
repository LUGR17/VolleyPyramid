'use strict';
/* Règle Lucas : attribution du meilleur IA de la dernière division,
   expansion à 80 % d'actifs (60 jours) la saison suivante, officiels
   en direct temps réel simultanés, ni accélérer ni passer (tactique en
   direct re-simulée, voir live-tactics.test.js),
   rattrapage déterministe. Unité monde, horloge injectée. */
const assert = require('assert');
const wm = require('../world');

const T = isoStr => Date.parse(isoStr);
const input = (name, country) => ({ name, country, color1: '#112233', color2: '#ffffff', jersey: 1 });

/* --- 4a. Attribution : départ de saison, toutes poules confondues --- */
{
  const start = T('2027-01-04T10:00:00.000Z');
  const w = wm.createWorld(start, '2027-01-04');
  const a = wm.joinWorld(w, { id: 1, username: 'a' }, input('A VC', 'FR'), start);
  assert.strictEqual(a.assignment.source, 'aggregate', '1er arrivé : leader agrégé');
  assert.deepStrictEqual(
    [a.assignment.division, a.assignment.group, a.assignment.slot, a.assignment.pos],
    [5, 1, 0, 1], 'tout à 0 pt : départage stable poule 1 slot 0');
  const b = wm.joinWorld(w, { id: 2, username: 'b' }, input('B VC', 'FR'), start);
  assert.strictEqual(b.assignment.source, 'materialized');
  assert.deepStrictEqual([b.assignment.group, b.assignment.slot], [1, 1],
    '2e arrivé : meilleur IA restant, même poule');
  assert.strictEqual(a.priv.budget, 60000, 'finances fraîches anti-triche, pas celles du bot');
  assert.strictEqual(wm.managerClub(w, a).team.squad.length, 14, 'effectif du club repris');
  console.log('attribution départ de saison OK');
}

/* --- 4a. Départages : points > diff. sets > points marqués > slot --- */
{
  const start = T('2027-01-04T10:00:00.000Z');
  const w = wm.createWorld(start, '2027-01-04');
  wm.joinWorld(w, { id: 1, username: 'a' }, input('A VC', 'FR'), start);
  const group = w.groups[wm.groupKey('FR', 5, 1)];
  w.mdPlayed = 1;
  /* slot5 : 3 pts, diff +3, 75 pts marqués. slot6 et slot4 : 3 pts,
     diff +3, 76 pts marqués -> slot4 gagne au slot croissant, et bat
     les leaders agrégés des 80 autres poules (diff. de sets moindre). */
  group.results[1] = [
    { home: 5, away: 0, sets: [[25, 10], [25, 10], [25, 10]] },
    { home: 6, away: 1, sets: [[26, 24], [25, 23], [25, 23]] },
    { home: 4, away: 2, sets: [[26, 24], [25, 23], [25, 23]] },
  ];
  const best = wm.bestBotCandidate(w, 'FR', start);
  assert.deepStrictEqual(
    [best.kind, best.group, best.slot, best.pts, best.setsW - best.setsL, best.ptsFor],
    ['materialized', 1, 4, 3, 3, 76], 'départages attribution : ' + JSON.stringify(best));
  console.log('départages attribution OK');
}

/* --- 4a. Arrivée en cours de saison dans une poule agrégée --- */
{
  const start = T('2027-01-04T10:00:00.000Z');
  const w = wm.createWorld(start, '2027-01-04');
  wm.joinWorld(w, { id: 1, username: 'a' }, input('A VC', 'FR'), start);
  wm.tick(w, T('2027-01-09T23:00:00.000Z')); /* journée 6 jouée */
  assert.strictEqual(w.mdPlayed, 6);
  const candidate = wm.bestBotCandidate(w, 'FR', T('2027-01-10T10:00:00.000Z'));
  const late = wm.joinWorld(w, { id: 2, username: 'late' }, input('Late VC', 'FR'),
    T('2027-01-10T10:00:00.000Z'));
  assert.strictEqual(late.assignment.group, candidate.group, 'meilleur IA toutes poules');
  assert.strictEqual(late.assignment.slot, candidate.slot);
  const club = wm.managerClub(w, late);
  const group = w.groups[wm.groupKey('FR', club.division, club.group)];
  const row = wm.standings(w, group).find(r => r.clubId === club.id);
  assert.strictEqual(row.pos, late.assignment.pos, 'position héritée conservée');
  assert.strictEqual(row.pts, late.assignment.pts, 'points hérités conservés');
  if (candidate.kind === 'aggregate') {
    assert.strictEqual(group.baseThroughMd, 6, 'classement agrégé hérité jusqu\'à J6');
    assert.strictEqual(row.inherited, true);
  }
  const pub = wm.publicStateFor(w, late, T('2027-01-10T10:00:00.000Z'));
  assert.strictEqual(pub.standings.find(r => r.me).pts, late.assignment.pts,
    'classement public = classement hérité');
  assert.strictEqual(pub.squad.length, 14);
  console.log(`attribution mi-saison OK : ${candidate.kind} poule ${candidate.group} slot ${candidate.slot} ${candidate.pts} pts`);
}

/* --- 4b. Seuil 80 % : actifs <= 60 jours seulement, pas de doublon --- */
{
  const start = T('2027-01-04T10:00:00.000Z');
  const w = wm.createWorld(start, '2027-01-04');
  /* Botswana : 3 divisions, dernière = D3, 9 poules, 90 équipes, seuil 72. */
  assert.strictEqual(wm.divisionsOf(w, 'BW'), 3);
  assert.strictEqual(wm.groupsOf(3), 9);
  for (let i = 1; i <= 72; i++) {
    const clubId = 'fake' + i;
    w.clubs[clubId] = {
      id: clubId, ownerUserId: i, country: 'BW', division: 3, group: 1, slot: 0,
      team: { name: 'Fake ' + i, squad: [], tactics: { lineup: [], libero: null } },
    };
    w.managers[i] = {
      userId: i, username: 'u' + i, clubId, priv: { news: [], journal: [] },
      replays: [], joinedAt: new Date(start).toISOString(),
      lastLoginAt: new Date(start).toISOString(),
    };
  }
  /* 10 inactifs depuis 61 jours : 62 actifs / 90 = 68,9 % < 80 %. */
  for (let i = 1; i <= 10; i++) {
    w.managers[i].lastLoginAt = new Date(start - 61 * 24 * 3600 * 1000).toISOString();
  }
  let sat = wm.saturationOf(w, 'BW', start);
  assert.deepStrictEqual([sat.totalTeams, sat.humanTeams, sat.activeHumans, sat.thresholdTeams],
    [90, 72, 62, 72], 'inactifs > 60 j exclus');
  assert.strictEqual(wm.evaluateExpansion(w, 'BW', start, 'test').scheduled, false);
  assert.strictEqual(wm.pendingExpansion(w, 'BW'), null);
  /* Exactement 60 jours : encore actif. */
  w.managers[1].lastLoginAt = new Date(start - 60 * 24 * 3600 * 1000).toISOString();
  assert.strictEqual(wm.saturationOf(w, 'BW', start).activeHumans, 63, '60 jours pile = actif');
  /* Reconnexions : last_login rafraîchi, seuil atteint à 72 actifs. */
  for (let i = 1; i <= 10; i++) wm.touchLogin(w, i, start);
  assert.strictEqual(w.managers[1].lastLoginAt, new Date(start).toISOString(), 'last_login mis à jour');
  sat = wm.saturationOf(w, 'BW', start);
  assert.strictEqual(sat.activeHumans, 72);
  assert.strictEqual(sat.ratio, 0.8);
  const pending = wm.pendingExpansion(w, 'BW');
  assert.ok(pending, 'expansion programmée au seuil');
  assert.deepStrictEqual([pending.division, pending.effectiveSeason], [4, 2],
    'division supplémentaire la saison prochaine uniquement');
  assert.strictEqual(wm.divisionsOf(w, 'BW'), 3, 'pas de création en cours de saison');
  const again = wm.evaluateExpansion(w, 'BW', start, 'test');
  assert.strictEqual(again.scheduled, false, 'pas de création répétée si déjà programmée');
  assert.strictEqual(wm.pendingExpansion(w, 'BW').decidedAt, pending.decidedAt);
  console.log('seuil 80 % actifs/inactifs + last_login OK');
}

/* --- 4b. Structure nouvelle division, y compris au-delà de 5 --- */
{
  const start = T('2027-01-04T10:00:00.000Z');
  const w = wm.createWorld(start, '2027-01-04');
  const a = wm.joinWorld(w, { id: 1, username: 'a' }, input('A VC', 'FR'), start);
  /* Expansion FR programmée (D5 saturée) : D6 = 243 poules la saison 2. */
  w.pyramid.FR = {
    divisions: 5, history: [],
    pending: {
      division: 6, effectiveSeason: 2, decidedSeason: 1,
      decidedAt: new Date(start).toISOString(), activeHumans: 648, totalTeams: 810, ratio: 0.8,
    },
  };
  assert.strictEqual(wm.groupsOf(6), 243, 'D6 = x3 poules vs D5');
  wm.tick(w, T('2027-01-24T12:00:00.000Z')); /* jour 21, intersaison */
  assert.strictEqual(w.mdPlayed, 18);
  assert.strictEqual(wm.divisionsOf(w, 'FR'), 5, 'D6 pas encore créée en saison 1');
  /* Forcer une relégation (10e) pour vérifier la descente en D6. */
  const club = wm.managerClub(w, a);
  const group = w.groups[wm.groupKey('FR', club.division, club.group)];
  group.results = {};
  for (let md = 1; md <= 18; md++) {
    group.results[md] = [{ home: club.slot, away: (club.slot + 1) % 10, sets: [[10, 25], [10, 25], [10, 25]] }];
  }
  a.priv.playoff = { pending: false, kind: null, result: null };
  wm.tick(w, T('2027-01-25T00:05:00.000Z')); /* bascule saison 2 */
  assert.strictEqual(w.season, 2);
  assert.strictEqual(wm.divisionsOf(w, 'FR'), 6, 'D6 créée la saison suivante, au-delà de 5');
  assert.strictEqual(wm.pendingExpansion(w, 'FR'), null);
  const club2 = wm.managerClub(w, a);
  assert.strictEqual(club2.division, 6, '10e de D5 descend en D6');
  const browse = wm.browseLeague(w, a, 'FR', 6, 243, T('2027-01-25T01:00:00.000Z'));
  assert.strictEqual(browse.groups, 243);
  assert.strictEqual(browse.standings.length, 10, 'poule D6 agrégée consultable');
  const pub = wm.publicStateFor(w, a, T('2027-01-25T01:00:00.000Z'));
  assert.strictEqual(pub.club.division, 6);
  assert.strictEqual(pub.stadium.ticketPrice, 6, 'billetterie D6 extrapolée');
  assert.ok(isFinite(pub.budget), 'budget fini en D6');
  assert.ok(pub.squad.every(p => isFinite(p.rating)), 'effectif fini en D6');
  /* Nouvel arrivant : dernière division = D6. */
  const nu = wm.joinWorld(w, { id: 2, username: 'new' }, input('New VC', 'FR'),
    T('2027-01-25T02:00:00.000Z'));
  assert.strictEqual(nu.assignment.division, 6, 'attribution en D6');
  const pubNew = wm.publicStateFor(w, nu, T('2027-01-25T02:00:00.000Z'));
  assert.ok(pubNew.squad.every(p => isFinite(p.rating) && p.rating < 75),
    'effectif D6 au niveau extrapolé');
  /* Journée de ligue D6 en direct puis appliquée sans NaN. */
  wm.tick(w, T('2027-01-25T19:30:00.000Z'));
  assert.strictEqual(w.mdPlayed, 1);
  const pubAfter = wm.publicStateFor(w, a, T('2027-01-25T19:30:00.000Z'));
  assert.ok(isFinite(pubAfter.budget), 'finances D6 après journée');
  console.log('expansion D6 (243 poules, descente, attribution, ligue) OK');
}

/* --- 2. Direct simultané, reprise, rejets, autres scores synchronisés --- */
{
  const start = T('2027-01-04T10:00:00.000Z');
  const w = wm.createWorld(start, '2027-01-04');
  const a = wm.joinWorld(w, { id: 1, username: 'a' }, input('A VC', 'FR'), start);
  const b = wm.joinWorld(w, { id: 2, username: 'b' }, input('B VC', 'FR'), start);
  const c = wm.joinWorld(w, { id: 3, username: 'c' }, input('C VC', 'DE'), start);
  const t1905 = T('2027-01-04T19:05:00.000Z');
  wm.tick(w, t1905);
  assert.strictEqual(w.liveOfficials.length, 1, 'un direct ligue');
  assert.strictEqual(w.liveOfficials[0].matches.length, 10, '2 poules x 5 matchs simultanés');
  assert.strictEqual(w.mdPlayed, 0, 'résultats non appliqués pendant le direct');
  const pubA = wm.publicStateFor(w, a, t1905);
  const live = pubA.online.liveOfficial;
  assert.ok(live && live.match.live, 'direct exposé dans l\'état');
  assert.strictEqual(live.kickoffAt, '2027-01-04T19:00:00.000Z', 'coup d\'envoi 19h UTC');
  assert.ok(pubA.standings.every(r => r.pts === 0), 'aucun spoiler classement pendant le direct');
  assert.strictEqual(live.match.otherScores.length, 4, 'autres matchs de la poule');
  const pointsAt = view => view.sets.reduce((x, s) => x + s[0] + s[1], 0) + view.score[0] + view.score[1];
  const resumed = wm.startReplay(w, a, 'league', t1905);
  assert.strictEqual(pointsAt(resumed), pointsAt(live.match), 'reprise au même état réel');
  const later = wm.startReplay(w, a, 'league', T('2027-01-04T19:09:00.000Z'));
  assert.ok(pointsAt(later) >= pointsAt(resumed), 'le direct avance à l\'horloge serveur');
  const otherPoints = later.otherScores.map(o => o.sets.reduce((x, s) => x + s[0] + s[1], 0) + o.score[0] + o.score[1]);
  assert.ok(otherPoints.every(n => n > 0), 'autres scores synchronisés, en cours');
  /* Ni accélérer ni passer (advance/skip replay du direct rejetés). */
  assert.throws(() => wm.advanceReplay(w, a, live.id, 'point', t1905), /ni accélérer ni passer/);
  assert.throws(() => wm.skipReplay(w, a, live.id, t1905), /ni accélérer ni passer/);
  assert.throws(() => wm.assertNoLiveOfficial(w, a, t1905), /ni accélérer ni passer/);
  assert.throws(() => wm.startReplay(w, a, 'cup', t1905), /en direct/);
  /* Fin du direct : application, replay libre ensuite. */
  wm.tick(w, T('2027-01-04T19:30:00.000Z'));
  assert.strictEqual(w.mdPlayed, 1);
  assert.strictEqual(w.liveOfficials.length, 0);
  assert.strictEqual(wm.publicStateFor(w, a, T('2027-01-04T19:30:00.000Z')).online.liveOfficial, null);
  const replay = wm.startReplay(w, a, 'league', T('2027-01-04T19:30:00.000Z'));
  const skipped = wm.skipReplay(w, a, replay.id, T('2027-01-04T19:30:00.000Z'));
  assert.strictEqual(skipped.done, true, 'replay passable après la fin du direct');
  assert.ok(b.replays.length >= 1 && c.replays.length >= 1, 'replays pour tous les managers');
  console.log('direct ligue simultané + rejets + reprise OK');
}

/* --- 2. Rattrapage déterministe : serveur endormi = serveur éveillé --- */
{
  const start = T('2027-01-04T10:00:00.000Z');
  const w = wm.createWorld(start, '2027-01-04');
  wm.joinWorld(w, { id: 1, username: 'a' }, input('A VC', 'FR'), start);
  wm.joinWorld(w, { id: 2, username: 'b' }, input('B VC', 'FR'), start);
  const clone = () => JSON.parse(JSON.stringify(w));
  const awake = clone();
  const asleep = clone();
  wm.tick(awake, T('2027-01-04T19:01:00.000Z'));
  wm.tick(awake, T('2027-01-04T19:06:00.000Z'));
  wm.tick(awake, T('2027-01-05T12:00:00.000Z'));
  wm.tick(asleep, T('2027-01-05T12:00:00.000Z')); /* réveil après le direct */
  const results = x => JSON.stringify(Object.values(x.groups).map(g => g.results));
  assert.strictEqual(results(asleep), results(awake), 'résultats identiques après sommeil');
  assert.strictEqual(asleep.managers[1].priv.budget, awake.managers[1].priv.budget,
    'finances identiques après sommeil');
  assert.deepStrictEqual(asleep.managers[1].replays[0].sets, awake.managers[1].replays[0].sets);
  console.log('rattrapage déterministe OK');
}
console.log('TESTS PYRAMIDE + DIRECT : TOUS PASSENT');
