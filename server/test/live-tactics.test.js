'use strict';
/* Réconciliation client/serveur (intégration finale) :
   1. Tactique en direct officiel en ligne = re-simulation du reste depuis
      le checkpoint du point frontière, passé révélé strictement inchangé,
      autres matchs inchangés, assistant compté en changements.
   2. Replays : state.replays + détail non modifiable (bilan, terrain 6+6).
   4. Contrat live : state.online.liveOfficial + state.liveMatch, court/
      sides/otherScores/nextActionAt/serverNow, advance horloge seulement,
      reprise après fermeture au même état.
   5. Durées : même moteur local/serveur, rythme d'actions identique. */
const assert = require('assert');
const wm = require('../world');
const game = require('../engine/game');

const T = isoStr => Date.parse(isoStr);
const input = (name, country) => ({ name, country, color1: '#112233', color2: '#ffffff', jersey: 1 });
const clone = x => JSON.parse(JSON.stringify(x));

/* --- moteur : simulateRemainder reprend le passé tel quel --- */
{
  const state = game.createGame({ name: 'Moteur VC', country: 'FR', color1: '#111111', color2: '#eeeeee', jersey: 0 });
  const sim = game.simulateInstant(state.teams[0], state.teams[1], { actions: true, checkpoints: true });
  assert.strictEqual(sim.checkpoints.length, sim.pointSeq.length, 'un checkpoint par point');
  const cp = clone(sim.checkpoints[39]);
  const prefixPts = [0, 0];
  sim.pointSeq.slice(0, 40).forEach(w => prefixPts[w]++);
  const rem = game.simulateRemainder(state.teams[0], state.teams[1], cp, { actions: true, checkpoints: true });
  const totalPts = rem.sets.reduce((a, s) => [a[0] + s[0], a[1] + s[1]], [0, 0]);
  assert.ok(totalPts[0] >= prefixPts[0] && totalPts[1] >= prefixPts[1], 'score du préfixe conservé');
  assert.ok(rem.report.teams[0].pts >= 0 && rem.actions.length > 0, 'reste simulé avec bilan complet');
  assert.ok(sim.actions.every(a => !a.court || (a.court.home.length === 6 && a.court.away.length === 6)),
    'terrain 6+6 (libéro remplace le central arrière) dans les actions serveur');
  console.log('moteur simulateRemainder + checkpoints OK, match', sim.sets.map(s => s.join('-')).join(' '),
    Math.round(sim.durationMs / 6000) / 10, 'min');
}

/* --- monde : direct ligue, tactique en direct, replays, contrat --- */
{
  const start = T('2027-01-04T10:00:00.000Z');
  const w = wm.createWorld(start, '2027-01-04');
  const a = wm.joinWorld(w, { id: 1, username: 'a' }, input('A VC', 'FR'), start);
  const b = wm.joinWorld(w, { id: 2, username: 'b' }, input('B VC', 'FR'), start);
  const t1905 = T('2027-01-04T19:05:00.000Z');
  wm.tick(w, t1905);
  const pub = wm.publicStateFor(w, a, t1905);
  const live = pub.online.liveOfficial;
  assert.ok(live && live.match.live && live.match.official, 'direct exposé state.online.liveOfficial');
  assert.strictEqual(pub.liveMatch.id, live.id, 'même direct en state.liveMatch (contrat local)');
  const view = live.match;
  assert.ok(view.court && view.court.home.length === 6 && view.court.away.length === 6, 'court 6+6 dans la vue live');
  assert.strictEqual(view.sides.length, 2, 'sides des deux équipes');
  assert.ok(view.sides.every(sd => sd.players.length >= 12 && sd.lineup.length === 6), 'effectifs + six par équipe');
  assert.strictEqual(view.otherScores.length, 4, 'autres scores simultanés');
  assert.strictEqual(view.serverNow, t1905, 'serverNow numérique (epoch ms)');
  assert.ok(view.nextActionAt > t1905, 'nextActionAt dans le futur');
  assert.ok(Number.isInteger(view.cursor) && view.cursor > 0, 'curseur de révélation');
  assert.strictEqual(view.onCourt.length, 7, 'six + libéro côté manager');
  assert.ok(view.bench.length >= 5, 'banc disponible pour changements');

  const found = wm.liveOfficialFor(w, a, t1905);
  const match = found.match;
  const othersBefore = found.live.matches.filter(m => m !== match)
    .map(m => ({ id: m.id, sets: clone(m.sets), pointSeq: clone(m.pointSeq), durationMs: m.durationMs }));
  const actionsBefore = clone(match.actions);
  const revealedBefore = wm.advanceLive(w, a, match.id, 0, t1905);
  assert.ok(revealedBefore.actions.every(x => x.at + x.dur <= t1905), 'advance : rien du futur');
  assert.strictEqual(
    wm.advanceLive(w, a, match.id, revealedBefore.match.cursor, t1905).actions.length, 0,
    'advance répété : rien de plus (aucune accélération)');
  const pointsRevealed = revealedBefore.actions.filter(x => x.t === 'point').length;
  assert.ok(pointsRevealed > 10, 'direct bien entamé à 19h05 : ' + pointsRevealed + ' points');

  /* Changement de joueur + réglages + temps mort en une demande. */
  const clubA = wm.managerClub(w, a);
  const sideIdx = match.homeClubId === clubA.id ? 0 : 1;
  const cur = view;
  /* Paire de changement compatible avec le quota de 3 étrangers/7
     (effectifs aléatoires : le premier remplaçant venu peut le violer). */
  const playerById = id => clubA.team.squad.find(x => x.id === id);
  const foreignOnCourt = cur.onCourt
    .filter(id => playerById(id) && playerById(id).nat !== clubA.country).length;
  let subOut = null, subIn = null;
  for (const outId of cur.onCourt.slice(0, 6)) {
    const outP = playerById(outId);
    const inId = cur.bench.find(id => {
      const pl = playerById(id);
      if (!pl || pl.pos === 'L') return false;
      const after = foreignOnCourt - (outP.nat !== clubA.country ? 1 : 0)
        + (pl.nat !== clubA.country ? 1 : 0);
      return after <= 3;
    });
    if (inId) { subOut = outId; subIn = inId; break; }
  }
  assert.ok(subOut && subIn, 'paire de changement compatible quota trouvée');
  const plan = { serveRisk: 5, serveTarget: 'libero', tempo: 3, block: 'commit', recFormation: 4 };
  const res = wm.applyLiveTactics(w, a, {
    subOut, subIn, timeout: true,
    settings: { system: '6-2', k1: plan, k2: plan },
    since: view.cursor,
  }, t1905);
  assert.ok(res.appliedFromPoint > pointsRevealed, 'effet au prochain point, pas rétroactif');
  assert.strictEqual(res.match.timeoutsUsed, 1, 'temps mort compté dans la vue');
  assert.ok(res.match.onCourt.includes(subIn) && !res.match.onCourt.includes(subOut),
    'composition demandée visible dans le panneau');
  assert.strictEqual(res.match.settings.k2.serveRisk, 5, 'réglages demandés visibles');
  assert.strictEqual(res.match.settings.system, '6-2', 'système demandé visible');
  /* Passé strictement inchangé : toutes les actions jusqu'au point
     frontière sont identiques à la pré-simulation initiale. */
  let boundaryIdx = -1, pts = 0;
  for (let i = 0; i < actionsBefore.length; i++) {
    if (actionsBefore[i].t === 'point') { pts++; if (pts === res.appliedFromPoint) { boundaryIdx = i; break; } }
  }
  assert.deepStrictEqual(match.actions.slice(0, boundaryIdx + 1), actionsBefore.slice(0, boundaryIdx + 1),
    'préfixe (révélé + rallye en cours) inchangé après re-simulation');
  assert.deepStrictEqual(match.pointSeq.slice(0, res.appliedFromPoint),
    actionsBefore.filter(x => x.t === 'point').slice(0, res.appliedFromPoint).map(x => x.winner),
    'points du préfixe inchangés');
  /* Le reste a bien été re-simulé avec le remplaçant sur le terrain. */
  const rest = match.actions.slice(boundaryIdx + 1);
  assert.ok(rest.length > 50, 'reste du match re-simulé : ' + rest.length + ' actions');
  const subIdxInSquad = match.sidesData[sideIdx].players.findIndex(p => p.id === subIn);
  const courtKey = sideIdx === 0 ? 'home' : 'away';
  assert.ok(rest.some(x => x.court && x.court[courtKey].includes(subIdxInSquad)),
    'le remplaçant joue réellement dans le reste re-simulé');
  assert.ok(match.setsWon[0] === 3 || match.setsWon[1] === 3, 'match complet après re-simulation');
  assert.ok(match.report.players.length >= 12, 'bilan complet (préfixe + reste)');
  const reportPts = match.report.teams.map(t => t.pts);
  const setPts = match.sets.reduce((acc, s) => [acc[0] + s[0], acc[1] + s[1]], [0, 0]);
  assert.ok(reportPts[0] <= setPts[0] && reportPts[1] <= setPts[1], 'bilan cohérent avec les sets');
  /* Autres matchs simultanés inchangés. */
  for (const before of othersBefore) {
    const now = found.live.matches.find(m => m.id === before.id);
    assert.deepStrictEqual(
      { sets: now.sets, pointSeq: now.pointSeq, durationMs: now.durationMs },
      { sets: before.sets, pointSeq: before.pointSeq, durationMs: before.durationMs },
      'autre match simultané inchangé');
  }
  /* L'affichage « autres scores » de ce match chez les autres est à jour. */
  const otherViewEntry = found.live.matches.find(m => m !== match)
    .otherScores.find(o => o.matchId === match.id);
  if (otherViewEntry) assert.deepStrictEqual(otherViewEntry.sets, match.sets, 'autres scores synchronisés');

  /* Assistant en direct : composition complète comptée en changements. */
  const assistant = game.assistantLineup(clubA.team.squad, clubA.country, '5-1');
  const res2 = wm.applyLiveTactics(w, a, {
    lineupFull: { lineup: assistant.lineup, libero: assistant.libero },
    settings: { system: '5-1' },
  }, T('2027-01-04T19:06:00.000Z'));
  assert.ok(res2.appliedFromPoint > res.appliedFromPoint, 'assistant appliqué au point suivant');
  assert.deepStrictEqual([...res2.match.onCourt].sort(), [...assistant.lineup, assistant.libero].sort(),
    'composition de l’assistant en place');
  /* Adversaire humain : ses réglages restent les siens. */
  const clubB = wm.managerClub(w, b);
  if (match.homeClubId === clubB.id || match.awayClubId === clubB.id) {
    const bSide = match.homeClubId === clubB.id ? 0 : 1;
    assert.notStrictEqual(match.sidesState[bSide].settings.k2.serveRisk, 5,
      'réglages de l’adversaire humain non écrasés');
  }
  /* Reprise après fermeture : même état à la même horloge. */
  const resumed = wm.publicStateFor(w, a, T('2027-01-04T19:06:00.000Z'));
  assert.strictEqual(resumed.online.liveOfficial.match.cursor, res2.match.cursor, 'reprise au même curseur');
  assert.deepStrictEqual(resumed.online.liveOfficial.match.score, res2.match.score, 'reprise au même score');
  /* Skip toujours rejeté pendant le direct. */
  assert.throws(() => wm.skipReplay(w, a, match.id, t1905), /ni accélérer ni passer/);

  /* Fin du direct : résultats appliqués = match re-simulé, replay figé. */
  const finalSets = clone(match.sets);
  wm.tick(w, found.live.endsAt + 1000);
  assert.strictEqual(w.mdPlayed, 1, 'journée appliquée après le direct');
  const pubAfter = wm.publicStateFor(w, a, found.live.endsAt + 1000);
  const summary = pubAfter.replays.find(r => r.matchId === match.id);
  assert.ok(summary, 'résumé replay dans state.replays');
  assert.deepStrictEqual(summary.sets, finalSets, 'résultat appliqué = résultat re-simulé');
  assert.ok(summary.home.name && summary.kickoffAt, 'résumé au format local (home.name, kickoffAt)');
  const detail = wm.replayDetail(w, a, summary.id);
  assert.deepStrictEqual(detail.sets, finalSets, 'détail replay = résultat figé');
  assert.ok(detail.actions.length > 100 && detail.report.players.length >= 12, 'actions + bilan du replay');
  assert.strictEqual(detail.sides.length, 2, 'sides du replay');
  assert.ok(detail.actions.every(x => !x.court || (x.court.home.length === 6 && x.court.away.length === 6)),
    'terrain 6+6 dans tout le replay');
  assert.ok(detail.otherScores.length === 4 && detail.otherScores.every(o => o.done),
    'autres scores finaux du replay');
  const detailAgain = wm.replayDetail(w, a, summary.id);
  assert.deepStrictEqual(detailAgain.sets, detail.sets, 'replay non modifiable (relecture identique)');
  assert.throws(() => wm.replayDetail(w, a, 'introuvable'), /Replay introuvable/);
  console.log('direct en ligne + tactique re-simulée + replay OK, résultat',
    finalSets.map(s => s.join('-')).join(' '),
    'durée match', Math.round(match.durationMs / 6000) / 10, 'min');
}

/* --- durées : même rythme d'actions local et serveur --- */
{
  let totalMs = 0, points = 0, actions = 0;
  const N = 12;
  for (let i = 0; i < N; i++) {
    const state = game.createGame({ name: 'Durée VC', country: 'FR', color1: '#111111', color2: '#eeeeee', jersey: 0 });
    const sim = game.simulateInstant(state.teams[0], state.teams[1], { actions: true });
    totalMs += sim.durationMs; points += sim.pointSeq.length; actions += sim.actions.length;
  }
  const avgMin = totalMs / N / 60000;
  const msPerPoint = totalMs / points;
  assert.ok(avgMin > 8 && avgMin < 15, 'durée moyenne officielle ~11,5 min : ' + avgMin.toFixed(2));
  assert.ok(msPerPoint > 3400 && msPerPoint < 4500, 'rythme ~3,9 s/point : ' + Math.round(msPerPoint));
  console.log('durées OK : moyenne', avgMin.toFixed(2), 'min,', Math.round(msPerPoint), 'ms/point,',
    Math.round(totalMs / actions), 'ms/action sur', N, 'matchs');
}
console.log('live-tactics.test.js OK');
