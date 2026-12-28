'use strict';
/* Bout-en-bout HTTP du monde en ligne : serveur réel en local, horloge
   injectée (VP_TEST_CLOCK), plusieurs comptes dans la même poule,
   ligue 19h / coupe 13h, enchère entre managers, anti-triche,
   migration locale bornée, suppression de compte, reprise de partie,
   bascule de saison, persistance après redémarrage. */
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const PORT = 18100 + Math.floor(Math.random() * 500);
const BASE = `http://127.0.0.1:${PORT}`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vp-online-'));
const DB = path.join(tmp, 'volley.db');
let server = null;

function startServer() {
  server = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    env: {
      ...process.env, PORT: String(PORT), DB_PATH: DB,
      VP_TEST_CLOCK: '1', VP_SEASON_START: '2027-01-04', NODE_ENV: 'test',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', d => process.stdout.write('[serveur] ' + d));
  server.stderr.on('data', d => process.stderr.write('[serveur!] ' + d));
}
async function waitHealth() {
  for (let i = 0; i < 100; i++) {
    try {
      const r = await fetch(BASE + '/health');
      if (r.ok) return r.json();
    } catch (e) { /* pas encore prêt */ }
    await new Promise(r => setTimeout(r, 100));
  }
  throw new Error('serveur injoignable');
}
async function req(method, p, body, token, headers) {
  const r = await fetch(BASE + p, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...(headers || {}),
    },
    body: body == null ? undefined : JSON.stringify(body),
  });
  let data = null;
  try { data = await r.json(); } catch (e) { /* vide */ }
  return { status: r.status, data, headers: r.headers };
}
const post = (p, body, token) => req('POST', p, body || {}, token);
async function setClock(isoStr) {
  const r = await post('/api/_test/clock', { now: isoStr });
  assert.strictEqual(r.status, 200, 'horloge ' + isoStr);
}
async function register(username) {
  const r = await post('/api/register', { username, password: 'motdepasse1' });
  assert.strictEqual(r.status, 200, 'inscription ' + username + ' : ' + JSON.stringify(r.data));
  assert.ok(r.data.token, 'jeton Bearer délivré');
  assert.ok((r.headers.get('set-cookie') || '').includes('HttpOnly'), 'cookie session httpOnly');
  return r.data.token;
}
async function me(token) {
  const r = await post('/api/me', {}, token);
  assert.strictEqual(r.status, 200, 'me : ' + JSON.stringify(r.data));
  return r.data;
}

(async () => {
  const t0 = Date.now();
  startServer();
  const health = await waitHealth();
  assert.strictEqual(health.ok, true);
  await setClock('2027-01-04T10:00:00.000Z'); /* jour 1, 10h UTC */

  /* --- en-têtes, CORS, endpoints publics --- */
  const countries = await req('GET', '/api/countries');
  assert.strictEqual(countries.data.countries.length, 195, '195 pays');
  assert.ok((countries.headers.get('content-security-policy') || '').includes("default-src 'none'"), 'CSP API');
  const preflight = await req('OPTIONS', '/api/me');
  assert.strictEqual(preflight.headers.get('access-control-allow-origin'), '*', 'CORS app');
  const privacy = await req('GET', '/api/privacy');
  assert.ok(privacy.data.sections.length >= 4, 'politique de confidentialité servie');
  const noAuth = await post('/api/me', {});
  assert.strictEqual(noAuth.status, 401, 'sans session : 401');

  /* --- validation des comptes --- */
  assert.strictEqual((await post('/api/register', { username: 'x', password: 'motdepasse1' })).status, 400, 'pseudo trop court rejeté');
  assert.strictEqual((await post('/api/register', { username: 'valide', password: 'court' })).status, 400, 'mot de passe trop court rejeté');
  assert.strictEqual((await post('/api/register', { username: '<script>', password: 'motdepasse1' })).status, 400, 'pseudo avec balises rejeté');
  const alice = await register('alice');
  assert.strictEqual((await post('/api/register', { username: 'ALICE', password: 'motdepasse1' })).status, 400, 'pseudo déjà pris (casse ignorée)');
  assert.strictEqual((await post('/api/login', { username: 'alice', password: 'mauvais-mdp' })).status, 401, 'mauvais mot de passe : 401');
  /* Rate limiting connexion : 8 échecs -> verrouillage */
  await register('rateuser');
  for (let i = 0; i < 8; i++) await post('/api/login', { username: 'rateuser', password: 'mauvais-mdp' });
  assert.strictEqual((await post('/api/login', { username: 'rateuser', password: 'motdepasse1' })).status, 429, 'rate limiting login actif');

  /* --- 3 managers, même pays, même poule, reprise de clubs bots --- */
  const bob = await register('bob');
  const carol = await register('carol');
  let lastAssignment = null;
  const mkClub = async (token, name) => {
    const r = await post('/api/club', { name, country: 'FR', color1: '#c9a227', color2: '#0d1220', jersey: 1 }, token);
    assert.strictEqual(r.status, 200, 'création ' + name + ' : ' + JSON.stringify(r.data));
    lastAssignment = r.data.assignment;
    return r.data.state;
  };
  const stateA = await mkClub(alice, 'Alice VC');
  assert.deepStrictEqual(
    [lastAssignment.division, lastAssignment.group, lastAssignment.slot, lastAssignment.source],
    [5, 1, 0, 'aggregate'], 'attribution : IA la mieux placée de la dernière division');
  const stateB = await mkClub(bob, 'Bob VC');
  const stateC = await mkClub(carol, 'Carol VC');
  for (const s of [stateA, stateB, stateC]) {
    assert.strictEqual(s.club.division, 5, 'bas de pyramide D5');
    assert.strictEqual(s.club.group, 1, 'même poule 1');
    assert.strictEqual(s.squad.length, 14, 'effectif du club bot repris');
    assert.strictEqual(s.online.mode, 'online');
    assert.ok(s.auctions.length >= 8, 'marché partagé alimenté par les bots');
  }
  assert.strictEqual(stateC.online.groupHumans.length, 3, '3 humains dans la poule');
  assert.strictEqual((await post('/api/club', { name: 'Second Club', country: 'FR', color1: '#000000', color2: '#ffffff', jersey: 0 }, alice)).status, 400,
    'une seule partie par compte');

  /* --- migration locale bornée (anti-triche) --- */
  const dave = await register('dave');
  const forgedSquad = JSON.parse(JSON.stringify(stateA.squad));
  forgedSquad[0].attrs.attPow = 250;
  const mig = await post('/api/migrate-local', {
    local: {
      club: { name: 'Dave Local', country: 'FR', color1: '#123456', color2: '#abcdef', jersey: 3, division: 1 },
      budget: 999999, credits: 9999, teams: [{ squad: forgedSquad }],
      trophies: [{ season: 3, type: 'league', label: 'Champion local', division: 1 }],
      manager: { titles: 2, matches: 50 },
    },
  }, dave);
  assert.strictEqual(mig.status, 200, 'migration : ' + JSON.stringify(mig.data));
  assert.strictEqual(mig.data.state.club.name, 'Dave Local');
  assert.strictEqual(mig.data.state.club.division, 5, 'division locale non reprise');
  assert.ok(mig.data.state.budget <= 150000, 'budget borné');
  assert.ok(mig.data.state.credits <= 100, 'crédits bornés');
  assert.ok(Math.max(...mig.data.state.squad.map(p => p.attrs.attPow)) <= 120, 'attributs bornés');
  assert.ok(mig.data.adjustments.length >= 3, 'ajustements explicités : ' + mig.data.adjustments.join(' | '));
  assert.strictEqual(mig.data.state.trophies.length, 1, 'palmarès repris');
  assert.strictEqual((await post('/api/migrate-local', { local: {} }, dave)).status, 400, 'double migration rejetée');

  /* --- anti-triche tactique / stats --- */
  const squadA = stateA.squad;
  const foreigners = squadA.filter(p => p.nat !== 'FR');
  const nationals = squadA.filter(p => p.nat === 'FR');
  if (foreigners.length >= 4 && nationals.length >= 3) {
    const lineup = [...foreigners.slice(0, 4), ...nationals.slice(0, 2)].map(p => p.id);
    const libero = nationals.find(p => !lineup.includes(p.id)).id;
    const r = await post('/api/tactics', { lineup, libero, system: '5-1' }, alice);
    assert.strictEqual(r.status, 400, 'quota étrangers rejeté serveur');
    assert.ok(/Quota/.test(r.data.error), 'message quota : ' + r.data.error);
  }
  const tac = stateA.tactics;
  assert.strictEqual((await post('/api/tactics', { lineup: tac.lineup, libero: tac.libero, system: '9-9' }, alice)).status, 400, 'système invalide rejeté');
  assert.strictEqual((await post('/api/tactics', { lineup: tac.lineup, libero: tac.libero, k1: { serveRisk: 99 } }, alice)).status, 400, 'risque service hors bornes rejeté');
  assert.strictEqual((await post('/api/tactics', { lineup: [...tac.lineup.slice(0, 5), tac.lineup[0]], libero: tac.libero }, alice)).status, 400, 'doublon dans le six rejeté');
  assert.strictEqual((await post('/api/tactics', { lineup: tac.lineup, libero: tac.libero, system: '6-2' }, alice)).status, 200, 'tactique valide acceptée');
  assert.strictEqual((await post('/api/assistant', { system: '5-1' }, alice)).status, 200, 'assistant OK');

  const buyer = squadA.find(p => Math.min(...Object.values(p.nextCosts)) <= stateA.credits);
  const cheapAttr = Object.keys(buyer.nextCosts).sort((x, y) => buyer.nextCosts[x] - buyer.nextCosts[y])[0];
  const bought = await post('/api/stat/buy', { playerId: buyer.id, attr: cheapAttr, points: 1 }, alice);
  assert.strictEqual(bought.status, 200, 'achat de stat validé serveur');
  assert.strictEqual(bought.data.state.credits, stateA.credits - bought.data.result.cost, 'crédits débités côté serveur');
  const priceyAttr = Object.keys(buyer.nextCosts).sort((x, y) => buyer.nextCosts[y] - buyer.nextCosts[x])[0];
  const tooExpensive = await post('/api/stat/buy', { playerId: buyer.id, attr: priceyAttr, points: 10 }, alice);
  assert.strictEqual(tooExpensive.status, 400, 'achat refusé si crédits insuffisants');
  assert.strictEqual((await post('/api/stat/buy', { playerId: buyer.id, attr: cheapAttr, points: -3 }, alice)).status, 400, 'points négatifs rejetés');
  assert.strictEqual((await post('/api/stat/buy', { playerId: buyer.id, attr: cheapAttr, points: 1.5 }, alice)).status, 400, 'points non entiers rejetés');
  assert.strictEqual((await post('/api/stat/buy', { playerId: 'joueur-des-autres', attr: cheapAttr, points: 1 }, alice)).status, 400, 'joueur hors effectif rejeté');

  /* --- enchère entre managers --- */
  const sellable = [...stateA.squad].sort((x, y) => x.value - y.value)[0];
  const listPrice = Math.max(500, sellable.value);
  const listed = await post('/api/market/list', { playerId: sellable.id, price: listPrice }, alice);
  assert.strictEqual(listed.status, 200, 'mise en vente : ' + JSON.stringify(listed.data));
  const auctionId = listed.data.auctionId;
  assert.strictEqual((await post('/api/market/bid', { auctionId, amount: listPrice + 1000 }, alice)).status, 400, 'enchérir sur son propre joueur rejeté');
  assert.strictEqual((await post('/api/market/bid', { auctionId, amount: -5000 }, bob)).status, 400, 'montant négatif rejeté');
  assert.strictEqual((await post('/api/market/bid', { auctionId, amount: 'beaucoup' }, bob)).status, 400, 'montant non numérique rejeté');
  assert.strictEqual((await post('/api/market/bid', { auctionId, amount: 10 }, bob)).status, 400, 'enchère sous le minimum rejetée');
  assert.strictEqual((await post('/api/market/bid', { auctionId, amount: 99999999 }, bob)).status, 400, 'enchère au-delà du budget rejetée');
  const bidBob = await post('/api/market/bid', { auctionId, amount: listPrice + 1000 }, bob);
  assert.strictEqual(bidBob.status, 200, 'enchère bob acceptée');
  assert.strictEqual(bidBob.data.state.auctions.find(a => a.id === auctionId).leader, 'you');
  const winAmount = Math.round(listPrice * 1.15) + 2000;
  const bidCarol = await post('/api/market/bid', { auctionId, amount: winAmount }, carol);
  assert.strictEqual(bidCarol.status, 200, 'surenchère carol acceptée : ' + JSON.stringify(bidCarol.data));
  const bobView = await me(bob);
  assert.strictEqual(bobView.state.auctions.find(a => a.id === auctionId).leader, 'Carol VC', 'leader visible par les autres managers');

  /* --- jour 1, 19h05 : ligue J1 EN DIRECT simultané, verrouillée --- */
  await setClock('2027-01-04T19:05:00.000Z');
  const liveMe = await me(alice);
  const liveOfficial = liveMe.state.online.liveOfficial;
  assert.ok(liveOfficial && liveOfficial.match.live, 'direct ligue exposé à 19h05');
  assert.strictEqual(liveOfficial.kickoffAt, '2027-01-04T19:00:00.000Z', 'coup d\'envoi 19h UTC');
  assert.ok(liveMe.state.standings.every(r => r.pts === 0), 'aucun spoiler classement pendant le direct');
  assert.strictEqual(liveOfficial.match.otherScores.length, 4, 'autres matchs synchronisés');
  const liveStart = await post('/api/match/start', { type: 'league' }, alice);
  assert.strictEqual(liveStart.status, 200, 'reprise du direct');
  assert.strictEqual(liveStart.data.match.live, true);
  /* Advance en direct : seules les actions dues à l'horloge (19h05),
     le mode 'point' n'accélère rien, répéter ne révèle rien de plus. */
  const advLive = await post('/api/match/advance', { matchId: liveOfficial.id, mode: 'point', since: 0 }, alice);
  assert.strictEqual(advLive.status, 200, 'advance direct = révélation horloge');
  assert.ok(advLive.data.actions.length > 0, 'actions dues révélées');
  assert.ok(advLive.data.actions.every(a => a.at + a.dur <= Date.parse('2027-01-04T19:05:00.000Z')),
    'aucune action future révélée');
  assert.strictEqual(advLive.data.done, false);
  assert.ok(advLive.data.nextActionAt > Date.parse('2027-01-04T19:05:00.000Z'), 'prochaine action dans le futur');
  const advAgain = await post('/api/match/advance',
    { matchId: liveOfficial.id, mode: 'point', since: advLive.data.match.cursor }, alice);
  assert.strictEqual(advAgain.data.actions.length, 0, 'répéter advance ne révèle rien de plus');
  assert.strictEqual((await post('/api/match/skip', { matchId: liveOfficial.id }, alice)).status, 400,
    'passer un officiel en direct rejeté');
  /* Tactique en direct (décision Lucas) : temps mort, feuille, assistant
     appliqués au prochain point par re-simulation du reste. */
  const timeoutLive = await post('/api/match/tactics',
    { matchId: liveOfficial.id, timeout: true, since: advLive.data.match.cursor }, alice);
  assert.strictEqual(timeoutLive.status, 200, 'temps mort en direct accepté : ' + JSON.stringify(timeoutLive.data));
  assert.ok(timeoutLive.data.appliedFromPoint > 0, 'effet au prochain point');
  assert.strictEqual(timeoutLive.data.match.timeoutsUsed, 1, 'temps mort compté');
  const tacticsLive = await post('/api/tactics', { lineup: tac.lineup, libero: tac.libero, system: '5-1' }, alice);
  assert.strictEqual(tacticsLive.status, 200, 'feuille en direct acceptée : ' + JSON.stringify(tacticsLive.data).slice(0, 200));
  const assistantLive = await post('/api/assistant', { system: '5-1' }, alice);
  assert.strictEqual(assistantLive.status, 200, 'assistant en direct accepté : ' + JSON.stringify(assistantLive.data).slice(0, 200));
  const healthLive = await (await fetch(BASE + '/health')).json();
  assert.strictEqual(healthLive.world.liveOfficials.length, 1, 'health expose le direct');
  console.log('direct ligue 19h horloge + tactique en direct OK, score à 19h05 :', liveOfficial.match.score.join('-'));

  /* --- jour 1, 23h : ligue J1 appliquée + enchère résolue à échéance --- */
  await setClock('2027-01-04T23:00:00.000Z');
  const afterA = await me(alice);
  const afterB = await me(bob);
  const afterC = await me(carol);
  assert.strictEqual(afterA.state.matchday, 2, 'journée 1 simulée par le serveur');
  assert.deepStrictEqual(
    afterA.state.standings.map(r => [r.name, r.pts]),
    afterB.state.standings.map(r => [r.name, r.pts]),
    'classement partagé identique pour tous les managers de la poule');
  assert.ok(afterA.state.online.replays.some(r => r.type === 'league'), 'replay de ligue disponible');
  /* Contrat replay unifié : state.replays + détail GET /api/replay. */
  const replaySummary = afterA.state.replays.find(r => r.type === 'league');
  assert.ok(replaySummary && replaySummary.home.name && replaySummary.kickoffAt, 'résumé replay state.replays');
  const replayDetail = await req('GET', '/api/replay?id=' + encodeURIComponent(replaySummary.id), null, alice);
  assert.strictEqual(replayDetail.status, 200, 'détail replay');
  assert.ok(replayDetail.data.replay.actions.length > 100, 'actions du replay');
  assert.ok(replayDetail.data.replay.report.players.length >= 12, 'bilan du replay');
  assert.strictEqual(replayDetail.data.replay.sides.length, 2, 'deux équipes du replay');
  assert.ok(replayDetail.data.replay.actions.every(a => !a.court
    || (a.court.home.length === 6 && a.court.away.length === 6)), 'terrain 6+6 dans le replay');
  assert.strictEqual((await req('GET', '/api/replay?id=introuvable', null, alice)).status, 400, 'replay inconnu rejeté');
  assert.ok(!afterC.state.auctions.some(a => a.id === auctionId), 'enchère résolue et retirée du marché');
  assert.ok(afterC.state.squad.some(p => p.id === sellable.id), 'joueur transféré chez carol');
  assert.ok(!afterA.state.squad.some(p => p.id === sellable.id), 'joueur parti de chez alice');
  assert.strictEqual(afterC.state.squad.length, 15);
  console.log('ligue J1 + enchère résolue OK, leader poule :', afterA.state.standings[0].name, afterA.state.standings[0].pts, 'pts');

  /* Replay officiel : démarrage, avance, tactique refusée, passage */
  const replayStart = await post('/api/match/start', { type: 'league' }, alice);
  assert.strictEqual(replayStart.status, 200, 'replay démarre');
  assert.strictEqual(replayStart.data.match.replay, true);
  const replayId = replayStart.data.match.id;
  const adv = await post('/api/match/advance', { matchId: replayId, mode: 'point' }, alice);
  assert.strictEqual(adv.status, 200);
  assert.strictEqual(adv.data.actions.length, 1);
  assert.strictEqual((await post('/api/match/tactics', { matchId: replayId, timeout: true }, alice)).status, 400,
    'tactique pendant un match officiel déjà simulé rejetée');
  const skipped = await post('/api/match/skip', { matchId: replayId }, alice);
  assert.strictEqual(skipped.data.done, true);
  assert.ok(skipped.data.report.players.length >= 12, 'bilan par joueur du replay');
  assert.strictEqual((await post('/api/match/start', { type: 'nimporte' }, alice)).status, 400, 'type de match invalide rejeté');

  /* Amical libre en ligne (interactif, hors classement) */
  const friendly = await post('/api/match/start', { type: 'friendly' }, bob);
  assert.strictEqual(friendly.status, 200);
  const fSkip = await post('/api/match/skip', { matchId: friendly.data.match.id }, bob);
  assert.strictEqual(fSkip.data.done, true, 'amical terminé');

  /* --- jour 2, 13h05 : coupe EN DIRECT, puis appliquée à 13h30 --- */
  await setClock('2027-01-05T13:05:00.000Z');
  const cupLive = await me(alice);
  assert.ok(cupLive.state.online.liveOfficial, 'direct coupe à 13h05');
  assert.strictEqual(cupLive.state.cup.history.length, 0, 'coupe non appliquée pendant le direct');
  await setClock('2027-01-05T13:30:00.000Z');
  const cupA = await me(alice);
  const cupB = await me(bob);
  assert.strictEqual(cupA.state.cup.history.length, 1, 'coupe jouée à 13h');
  assert.strictEqual(cupA.state.cup.history[0].opponent, 'Bob VC', 'coupe : alice contre bob (humain)');
  assert.strictEqual(cupB.state.cup.history[0].opponent, 'Alice VC');
  assert.notStrictEqual(cupA.state.cup.history[0].won, cupB.state.cup.history[0].won, 'un vainqueur, un éliminé');
  console.log('coupe 13h humain contre humain OK :', cupA.state.cup.history[0].sets.map(s => s.join('-')).join(' '));

  /* Consultation poules : réelle (FR D5 G1) vs agrégée (JP D1) */
  const browseReal = await post('/api/league?country=FR&division=5&group=1', {}, alice);
  assert.strictEqual(browseReal.data.materialized, true, 'poule habitée = réelle');
  assert.strictEqual(browseReal.data.standings.filter(r => r.human).length, 4, '4 humains visibles');
  const browseAgg = await post('/api/league?country=JP&division=1&group=1', {}, alice);
  assert.strictEqual(browseAgg.data.aggregate, true, 'poule sans humain = agrégat documenté');
  assert.strictEqual(browseAgg.data.standings.length, 10);
  assert.strictEqual((await post('/api/league?country=FR&division=5&group=999', {}, alice)).status, 400, 'poule hors bornes rejetée');
  const coef = await post('/api/coefficients', {}, alice);
  assert.strictEqual(coef.data.coefficients.table.length, 46, 'coefficients Europe 46 pays');

  /* --- reprise sur autre appareil : déconnexion / reconnexion --- */
  const bobBefore = await me(bob);
  await post('/api/logout', {}, bob);
  assert.strictEqual((await post('/api/me', {}, bob)).status, 401, 'session invalidée après déconnexion');
  const relogin = await post('/api/login', { username: 'bob', password: 'motdepasse1' });
  assert.strictEqual(relogin.status, 200);
  assert.strictEqual(relogin.data.state.club.name, 'Bob VC', 'même compte = même partie');
  assert.strictEqual(relogin.data.state.budget, bobBefore.state.budget, 'budget repris à l\'identique');
  assert.deepStrictEqual(relogin.data.state.squad.map(p => p.id), bobBefore.state.squad.map(p => p.id), 'effectif repris');
  const bob2 = relogin.data.token;
  /* Cookie seul (client web) */
  const cookie = (relogin.headers.get('set-cookie') || '').split(';')[0];
  const viaCookie = await req('POST', '/api/me', {}, null, { Cookie: cookie });
  assert.strictEqual(viaCookie.status, 200, 'session cookie web OK');

  /* --- fin de saison en rattrapage + bascule --- */
  await setClock('2027-01-25T00:05:00.000Z'); /* jour 22 : saison 2 */
  const season2 = await me(alice);
  assert.strictEqual(season2.state.season, 2, 'saison 2 après 21 jours');
  assert.strictEqual(season2.state.matchday, 1);
  assert.ok(season2.state.standings.every(r => r.pts === 0), 'nouveau classement');
  assert.ok([4, 5].includes(season2.state.club.division), 'montée ou maintien cohérent');
  assert.ok(season2.state.online.groupHumans.length >= 1, 'humains regroupés par division saison 2');
  const coef2 = await post('/api/coefficients', {}, alice);
  const fr = coef2.data.coefficients.table.find(r => r.code === 'FR');
  assert.ok(fr.history.some(h => h.season === 1), 'coefficient FR saison 1 clos');
  assert.strictEqual(coef2.data.coefficients.champions.length, 1, 'champions continentaux saison 1');
  console.log(`bascule saison 2 OK, alice D${season2.state.club.division} poule ${season2.state.club.group}, FR coef=${fr.coefficient} rang=${fr.rank}`);

  /* --- suppression de compte --- */
  const daveStateBeforeDelete = (await me(dave)).state;
  assert.strictEqual((await post('/api/account/delete', { password: 'mauvais-mdp' }, dave)).status, 401, 'suppression sans mot de passe refusée');
  assert.strictEqual((await post('/api/account/delete', { password: 'motdepasse1' }, dave)).status, 200, 'compte supprimé');
  assert.strictEqual((await post('/api/me', {}, dave)).status, 401, 'session du compte supprimé invalide');
  assert.strictEqual((await post('/api/login', { username: 'dave', password: 'motdepasse1' })).status, 401, 'compte supprimé : connexion impossible');
  const daveBefore = { state: daveStateBeforeDelete };
  const afterDelete = await me(alice);
  assert.ok(afterDelete.state.online.groupHumans.every(h => h.manager !== 'dave'), 'dave retiré des humains');
  if (daveBefore && daveBefore.state) {
    const browse = await post(`/api/league?country=FR&division=${daveBefore.state.club.division}&group=${daveBefore.state.club.group}`, {}, alice);
    assert.ok(!browse.data.standings.some(r => r.name === 'Dave Local'), 'nom du club supprimé anonymisé');
    assert.ok(browse.data.standings.every(r => r.manager !== 'dave'), 'manager supprimé absent du classement');
  }

  /* --- persistance : redémarrage du serveur sur la même base --- */
  const aliceBefore = await me(alice);
  server.kill('SIGTERM');
  await new Promise(r => server.on('exit', r));
  startServer();
  await waitHealth();
  await setClock('2027-01-25T01:00:00.000Z');
  const aliceAfter = await me(alice);
  assert.strictEqual(aliceAfter.state.club.name, aliceBefore.state.club.name, 'partie persistée après redémarrage');
  assert.strictEqual(aliceAfter.state.season, 2);
  assert.strictEqual(aliceAfter.state.budget, aliceBefore.state.budget);
  server.kill('SIGTERM');
  await new Promise(r => server.on('exit', r));

  /* --- journal d'audit en base --- */
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(DB, { readOnly: true });
  const actions = db.prepare('SELECT action, COUNT(*) AS n FROM audit GROUP BY action').all();
  const byAction = Object.fromEntries(actions.map(r => [r.action, r.n]));
  for (const expected of ['account.register', 'club.create', 'club.migrateLocal', 'auction.bid',
    'auction.resolve', 'stat.buy', 'tick.league', 'tick.cup', 'tick.rollover', 'account.delete']) {
    assert.ok(byAction[expected] >= 1, 'audit contient ' + expected + ' : ' + JSON.stringify(byAction));
  }
  const lastLogins = db.prepare('SELECT username, last_login_at FROM users').all();
  assert.ok(lastLogins.length >= 3 && lastLogins.every(r => r.last_login_at),
    'last_login_at suivi par compte : ' + JSON.stringify(lastLogins));
  const dbSize = fs.statSync(DB).size;
  console.log(`audit OK (${actions.reduce((a, r) => a + r.n, 0)} entrées), base ${(dbSize / 1024).toFixed(0)} Ko`);
  console.log(`TESTS EN LIGNE HTTP : TOUS PASSENT en ${Date.now() - t0} ms`);
})().catch(async e => {
  console.error(e);
  if (server) server.kill('SIGKILL');
  process.exit(1);
});
