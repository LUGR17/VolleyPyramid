'use strict';
/* Tests dédiés phase moteur v2 : coupe 13h, continental 16h, coefficients,
   économie/déficit, contrats/formation/retraite, stats achetables,
   migration, saison complète coupe+continental. */
const assert = require('assert');
const game = require('../src/game');

function fresh(name) {
  return game.createGame({ name: name || 'Engine Club', country: 'FR', color1: '#112233', color2: '#c9a227', jersey: 2 });
}
function backdate(state, days) {
  const d = new Date(state.seasonStart);
  d.setUTCDate(d.getUTCDate() - days);
  state.seasonStart = d.toISOString();
  state.nextKickoff = game.kickoffForMd(state, Math.min(state.matchday, 18), 19);
  if (state.cup.alive) state.cup.nextKickoff = game.kickoffForMd(state, game.CUP_ROUNDS[state.cup.roundIndex].md, 13);
  if (state.continental.alive) state.continental.nextKickoff = game.kickoffForMd(state, game.CONT_ROUNDS[state.continental.stageIndex].md, 16);
  if (state.playoff.pending) state.playoff.nextKickoff = game.kickoffForMd(state, 20, 13);
}

/* --- Calendrier : coupe 13h, ligue 19h même jour, continental 16h --- */
{
  const s = fresh();
  const pub = game.publicState(s);
  assert.strictEqual(pub.cup.schedule.length, 7);
  for (const r of pub.cup.schedule) assert.strictEqual(new Date(r.date).getUTCHours(), 13, 'coupe à 13h UTC');
  for (const r of pub.continental.schedule) assert.strictEqual(new Date(r.date).getUTCHours(), 16, 'continental à 16h UTC');
  for (const c of pub.calendar) assert.strictEqual(new Date(c.date).getUTCHours(), 19, 'ligue à 19h UTC');
  assert.deepStrictEqual(game.CUP_ROUNDS.map(r => r.md), [2, 5, 8, 11, 14, 17, 19], 'tours coupe, finale intersaison J19');
  assert.deepStrictEqual(game.CONT_ROUNDS.map(r => r.md), [3, 6, 9, 12, 15, 20], 'continental, finale J20');
  /* Jour 2 : coupe 13h puis ligue 19h le même jour calendaire */
  const cupDay = pub.cup.schedule[0].date.slice(0, 10);
  const leagueDay2 = pub.calendar[1].date;
  assert.strictEqual(cupDay, leagueDay2.slice(0, 10), 'coupe et ligue même jour');
  assert.ok(pub.cup.schedule[0].date < leagueDay2, 'coupe avant la ligue');
  /* Porte horaire : pas avant 13h */
  s.cup.nextKickoff = new Date(Date.now() + 3600 * 1000).toISOString();
  assert.throws(() => game.startMatch(s, 'cup'), /13h00 UTC/);
  /* Coup d'envoi il y a 2 h : match terminé à l'horloge, résultat calculé
     (en direct, skip/accélération sont impossibles : voir official-libero) */
  s.cup.nextKickoff = new Date(Date.now() - 2 * 3600 * 1000).toISOString();
  const m = game.startMatch(s, 'cup');
  assert.ok(m.compLabel.includes('Coupe nationale'));
  game.skipMatch(s, m);
  assert.strictEqual(s.cup.history.length, 1, 'résultat de coupe enregistré');
  assert.ok(s.rivalries[m.opponentInfo.name], 'rivalité coupe enregistrée');
  console.log('calendrier coupe 13h / ligue 19h / continental 16h OK');
}

/* --- Finale de coupe gagnée : trophée + prime --- */
{
  const s = fresh();
  s.cup.roundIndex = 6;
  for (const p of s.cup.opponentTeam.squad) for (const a of game.ATTRS) p.attrs[a] = 5;
  /* Coup d'envoi il y a 2 h : match terminé à l'horloge, résultat calculé
     (en direct, skip/accélération sont impossibles : voir official-libero) */
  s.cup.nextKickoff = new Date(Date.now() - 2 * 3600 * 1000).toISOString();
  const budgetBefore = s.budget;
  const m = game.startMatch(s, 'cup');
  game.skipMatch(s, m);
  assert.strictEqual(s.cup.champion, s.club.name, 'vainqueur de coupe');
  assert.ok(s.trophies.some(t => t.type === 'cup'), 'trophée coupe au palmarès');
  assert.strictEqual(s.manager.cupWins, 1);
  assert.ok(s.budget > budgetBefore, 'prime de coupe versée');
  console.log('finale de coupe + trophée OK');
}

/* --- Coefficients pays : bornes, fenêtre, lissage des places --- */
{
  const s = fresh();
  const table = game.coefficientTable(s);
  assert.strictEqual(table.length, 46, '46 pays en Europe');
  for (const e of table) {
    assert.ok(e.placesElite >= 1 && e.placesElite <= 4, 'places élite bornées 1..4');
    assert.ok(e.placesCup2 >= 1 && e.placesCup2 <= 3, 'places coupe2 bornées 1..3');
  }
  assert.strictEqual(new Set(table.map(e => e.rank)).size, 46, 'rangs uniques');
  const before = Object.fromEntries(table.map(e => [e.code, e]));
  game._internals.updateCoefficients(s, 1);
  const after = game.coefficientTable(s);
  for (const e of after) {
    assert.ok(Math.abs(e.placesElite - before[e.code].placesElite) <= 1, 'places élite lissées ±1');
    assert.ok(Math.abs(e.placesCup2 - before[e.code].placesCup2) <= 1, 'places coupe2 lissées ±1');
    const hist = s.coefficients.countries[e.code].history;
    const sum5 = Math.round(hist.slice(-5).reduce((a, h) => a + h.points, 0) * 100) / 100;
    assert.strictEqual(e.coefficient, sum5, 'coefficient = somme 5 dernières saisons');
  }
  const fr = after.find(e => e.code === 'FR');
  assert.ok(fr.history.some(h => h.season === 1), 'historique saison 1 conservé');
  /* Qualification */
  assert.strictEqual(game.computeQualification(s, 1, 1, false, false), 'continental1', 'champion D1 -> élite');
  assert.strictEqual(game.computeQualification(s, 9, 5, true, true), 'continental2', 'vainqueur coupe depuis D5 -> coupe continentale');
  assert.strictEqual(game.computeQualification(s, 9, 5, false, false), null, 'D5 bas de tableau -> rien');
  console.log('coefficients + places bornées/lissées + qualification OK, FR rang', fr.rank, 'coef', fr.coefficient, 'places', fr.placesElite + '+' + fr.placesCup2);
}

/* --- Économie : stade, billetterie, déficit gradué --- */
{
  const s = fresh();
  const cost = game.stadiumUpgradeCost(s);
  assert.ok(cost > 0);
  const up = game.upgradeStadium(s);
  assert.strictEqual(up.capacity, 3000);
  assert.ok(game.gateIncome(s, 'X').income > 0, 'billetterie positive');
  /* Déficit niveau 1 : avertissement */
  s.budget = -5000;
  assert.strictEqual(game.checkDeficit(s), 1);
  /* Niveau 2 : vente forcée du mieux payé */
  const squadBefore = s.teams[0].squad.length;
  s.budget = -25000;
  game.checkDeficit(s);
  assert.strictEqual(s.teams[0].squad.length, squadBefore - 1, 'vente forcée');
  assert.ok(s.budget > -25000, 'vente forcée renfloue');
  /* Niveau 3 : pénalité de points visible au classement */
  s.budget = -60000;
  game.checkDeficit(s);
  assert.ok(s.finance.pointsPenalty >= 3, 'pénalité -3 pts');
  const row = game.standingsOf(s).find(t => t.me);
  assert.strictEqual(row.penalty, s.finance.pointsPenalty);
  /* Niveau 4 : faillite, reprise bas de pyramide */
  s.budget = -150000;
  game.checkDeficit(s);
  assert.strictEqual(s.bankruptcyPending, true);
  assert.strictEqual(s.budget, 25000, 'budget relancé après faillite');
  console.log('économie stade/déficit gradué OK');
}

/* --- Contrats, académie, retraite, départ libre --- */
{
  const s = fresh();
  const p = s.teams[0].squad[0];
  const before = p.contractSeasons, budgetBefore = s.budget;
  const r = game.renewContract(s, p.id, 2);
  assert.strictEqual(p.contractSeasons, before + 2);
  assert.ok(r.cost > 0 && s.budget === budgetBefore - r.cost, 'prime de renouvellement débitée');
  assert.strictEqual(game.publicState(s).squad[0].renewalCost2Seasons, game.renewalCost(p, 2));
  /* Promotion d'un jeune */
  const youth = s.academy.youths[0];
  const squadBefore = s.teams[0].squad.length;
  game.promoteYouth(s, youth.id);
  assert.strictEqual(s.teams[0].squad.length, squadBefore + 1);
  assert.ok(s.teams[0].squad.some(x => x.id === youth.id));
  /* Fin de saison : contrat expiré = départ libre, 37 ans = retraite */
  const leaver = s.teams[0].squad[1]; leaver.contractSeasons = 1; leaver.age = 25;
  const retiree = s.teams[0].squad[2]; retiree.contractSeasons = 5; retiree.age = 37;
  for (const x of s.teams[0].squad) if (x !== leaver && x !== retiree) x.contractSeasons = 4;
  s.cup.alive = false; s.cup.champion = 'Autre Club';
  game.endSeason(s);
  assert.ok(!s.teams[0].squad.some(x => x.id === leaver.id), 'départ libre en fin de contrat');
  assert.ok(!s.teams[0].squad.some(x => x.id === retiree.id), 'retraite à 38 ans');
  assert.ok(s.teams[0].squad.length >= 12, 'effectif complété');
  assert.ok(s.academy.youths.length >= 3, 'nouvelle promotion de jeunes');
  assert.strictEqual(s.season, 2);
  console.log('contrats/académie/retraite OK, effectif', s.teams[0].squad.length, 'jeunes', s.academy.youths.length);
}

/* --- Stats achetables : coût exponentiel + plafond saison --- */
{
  const s = fresh();
  const p = s.teams[0].squad[0];
  const fake = v => ({ attrs: { attPow: v } });
  const c50 = game.statPointCost(fake(50), 'attPow');
  const c70 = game.statPointCost(fake(70), 'attPow');
  const c90 = game.statPointCost(fake(90), 'attPow');
  assert.ok(c50 < c70 && c70 < c90, 'coût croissant');
  assert.ok(c90 / c70 > 4 && c70 / c50 > 4, 'coût exponentiel');
  s.credits = 1000;
  p.attrs.attPow = 60;
  const expected = game.statPointCost(p, 'attPow');
  const res = game.buyStatPoint(s, p.id, 'attPow', 1);
  assert.strictEqual(res.cost, expected);
  assert.strictEqual(p.attrs.attPow, 61);
  assert.strictEqual(s.credits, 1000 - expected);
  assert.ok(res.nextCost > expected, 'prochain point plus cher, exposé');
  assert.strictEqual(game.publicState(s).squad.find(x => x.id === p.id).nextCosts.attPow, res.nextCost);
  /* Plafond saison */
  s.boughtPoints.count = s.boughtPoints.cap - 1;
  assert.throws(() => game.buyStatPoint(s, p.id, 'attPow', 2), /Plafond saison/);
  game.buyStatPoint(s, p.id, 'attPow', 1);
  assert.throws(() => game.buyStatPoint(s, p.id, 'attPow', 1), /Plafond saison/);
  assert.strictEqual(game.publicState(s).statShop.remainingCap, 0);
  console.log('stats achetables OK, coûts 50/70/90 =', c50, c70, c90);
}

/* --- Migration d'un ancien état v1 sans perte --- */
{
  const s = fresh('Old Save Club');
  s.budget = 43210; s.credits = 17;
  const names = s.teams[0].squad.map(p => p.name);
  /* Simuler une sauvegarde v1 : retirer tous les champs v2 */
  s.version = 1;
  for (const k of ['seasonStart', 'phase', 'stadium', 'finance', 'journal', 'rivalries', 'trophies', 'records',
    'manager', 'academy', 'boughtPoints', 'objectives', 'loginStreak', 'bankruptcyPending',
    'continentalChampions', 'coefficients', 'cup', 'continental', 'playoff', 'qualificationNext']) delete s[k];
  for (const t of s.teams) { delete t.budget; delete t.trend; delete t.division; delete t.adaptation;
    for (const p of t.squad) { delete p.contractSeasons; delete p.boughtPoints; delete p.matchesPlayed; delete p.benchStreak; } }
  game.migrate(s);
  assert.strictEqual(s.version, 3);
  assert.strictEqual(s.budget, 43210, 'budget préservé');
  assert.strictEqual(s.credits, 17);
  assert.deepStrictEqual(s.teams[0].squad.map(p => p.name), names, 'effectif préservé');
  assert.ok(s.cup && s.continental && s.coefficients && s.academy.youths.length >= 3 && s.objectives.daily.length === 3);
  assert.ok(s.teams[0].squad.every(p => p.contractSeasons >= 1), 'contrats ajoutés');
  const pub = game.publicState(s);
  assert.ok(pub.cup && pub.coefficients.table.length === 46 && pub.statShop.capPerSeason === 40);
  game.migrate(s); /* idempotente */
  assert.strictEqual(s.budget, 43210);
  console.log('migration v1 -> v3 sans perte OK');
}

/* --- Bots vivants : adaptation + évolution + moral --- */
{
  const s = fresh();
  for (const p of s.teams[0].squad.filter(x => x.pos === 'L')) p.attrs.reception = 30;
  for (const p of s.teams[0].squad.filter(x => x.pos === 'OH')) p.attrs.reception = 85;
  const bot = s.teams[1];
  const ad = game.adaptBotTactics(s, bot);
  assert.strictEqual(ad.serveTarget, 'libero', 'bot cible le libéro faible en réception');
  const levelBefore = game.botLevel(bot);
  for (let i = 0; i < 5; i++) game._internals.evolveBotTeam(s, bot, 2);
  assert.ok(bot.budget != null && bot.trend >= -6 && bot.trend <= 8);
  assert.ok(game._internals.eff({ attrs: { attPow: 60 }, morale: 100, form: 60 }, 'attPow')
    > game._internals.eff({ attrs: { attPow: 60 }, morale: 0, form: 60 }, 'attPow'), 'moral effet modéré');
  console.log('bots adaptatifs/vivants OK, niveau bot', levelBefore, '->', game.botLevel(bot));
}

/* --- Rétention : connexion, objectifs, absence --- */
{
  const s = fresh();
  const yesterday = new Date(Date.now() - 24 * 3600 * 1000).toISOString().slice(0, 10);
  s.lastDaily = yesterday;
  s.lastSeenAt = new Date(Date.now() - 48 * 3600 * 1000).toISOString();
  const creditsBefore = s.credits;
  game.ensureDaily(s);
  assert.ok(s.credits >= creditsBefore + 5, 'récompense connexion quotidienne');
  assert.ok(s.absenceSummary && Array.isArray(s.absenceSummary.events), 'résumé pendant ton absence');
  const dailyTrain = s.objectives.daily.find(o => o.type === 'train');
  const c2 = s.credits;
  game.train(s, 'attack');
  assert.strictEqual(dailyTrain.done, true, 'objectif quotidien entraînement');
  assert.ok(s.credits >= c2 + dailyTrain.reward, 'récompense objectif');
  game.markSeen(s);
  assert.strictEqual(s.absenceSummary, null);
  console.log('rétention connexion/objectifs/absence OK');
}

/* --- Barrage d'intersaison puis nouvelle saison --- */
{
  const s = fresh();
  s.phase = 'intersaison';
  s.seasonOutcome = { pos: 2, division: s.club.division, table: game.standingsOf(s).map(t => ({ name: t.name, pts: t.pts, pos: t.pos, me: t.me })) };
  s.cup.alive = false; s.cup.champion = 'Autre Club';
  const opp = s.teams[1];
  s.playoff = { pending: true, kind: 'promotion', opponentTeam: opp, opponentInfo: { name: opp.name, country: opp.country, division: opp.division, level: game.botLevel(opp) }, home: false, nextKickoff: new Date(Date.now() - 2 * 3600 * 1000).toISOString(), result: null };
  const m = game.startMatch(s, 'playoff');
  game.skipMatch(s, m);
  assert.strictEqual(s.season, 2, 'saison suivante après barrage');
  assert.strictEqual(s.phase, 'league');
  console.log('barrage intersaison OK, division', s.club.division);
}

/* --- Saison complète avec coupe + continental élite, rapide --- */
{
  const s = fresh('Conti Club');
  /* Qualification élite : champion D1 + vainqueur de coupe */
  s.club.division = 1;
  s.phase = 'intersaison';
  s.seasonOutcome = { pos: 1, division: 1, table: game.standingsOf(s).map(t => ({ name: t.name, pts: t.pts, pos: t.pos, me: t.me })) };
  s.cup.alive = false; s.cup.champion = s.club.name;
  s.cup.history = [{ round: 'finale', opponent: 'X', sets: [[25, 20], [25, 20], [25, 20]], won: true, home: true }];
  game.endSeason(s);
  assert.strictEqual(s.continental.comp, 'continental1', 'qualifié en élite continentale');
  assert.strictEqual(s.continental.group.length, 4, 'poule de 4');
  game.acceptSponsor(s, s.sponsorOffers[0].id);
  backdate(s, 40);
  const seasonBefore = s.season;
  const t0 = Date.now();
  let guard = 0, played = { league: 0, cup: 0, continental1: 0, continental2: 0, playoff: 0 };
  while (s.season === seasonBefore && guard++ < 80) {
    const pend = game.pendingUserMatches(s);
    assert.ok(pend.length, 'toujours un match en attente pendant la saison');
    const m = game.startMatch(s, pend[0].type);
    game.skipMatch(s, m);
    s.liveMatch = null;
    played[pend[0].type]++;
  }
  const elapsed = Date.now() - t0;
  assert.strictEqual(s.season, seasonBefore + 1, 'saison terminée');
  assert.strictEqual(played.league, 18, '18 journées de ligue');
  assert.ok(played.cup >= 1, 'coupe jouée');
  assert.ok(played.continental1 >= 3, 'au moins la poule continentale (3 matchs)');
  assert.ok(elapsed < 5000, `saison complète rapide (${elapsed} ms)`);
  assert.ok(Object.keys(s.rivalries).length >= 10, 'rivalités accumulées');
  assert.ok(s.journal.length > 20 && s.journal.every(e => e.at && e.type && e.text), 'journal daté');
  assert.ok(s.coefficients.countries.FR.history.some(h => h.season === seasonBefore), 'coefficient mis à jour');
  assert.ok(s.continentalChampions.some(c => c.season === seasonBefore), 'champions continentaux agrégés');
  assert.ok(s.teams[0].squad.length >= 12);
  const pub = game.publicState(s);
  assert.ok(pub.trophies.length >= 1 && pub.manager.seasons >= 2 && pub.records.bestLeaguePos === 1);
  console.log(`saison complète coupe+continental OK en ${elapsed} ms, matchs`, JSON.stringify(played), 'budget', s.budget, 'division', s.club.division);
}

console.log('TESTS MOTEUR V2 : TOUS PASSENT');
