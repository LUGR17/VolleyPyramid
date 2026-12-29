'use strict';
/* Points 3-8 côté serveur : monde en ligne (amis demande/acceptation,
   classement pays, identité, staff, marché, analyse/carte des
   replays, migration suppression des prêts) + routes HTTP. */
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const worldMod = require('../world');
const game = require('../engine/game');

const T0 = Date.UTC(2027, 0, 4, 10, 0, 0); // lundi, avant coupe 13h

/* ---------- Monde en ligne ---------- */
{
  const world = worldMod.createWorld(T0, '2027-01-04');
  const alice = worldMod.joinWorld(world, { id: 'alice', username: 'Alice' },
    { name: 'Alice VC', country: 'FR', color1: '#112233', color2: '#c9a227', jersey: 1,
      identity: { crest: { shape: 'shield', symbol: 'crown' } } }, T0);
  const bob = worldMod.joinWorld(world, { id: 'bob', username: 'Bob' },
    { name: 'Bob VC', country: 'FR', color1: '#331122', color2: '#22c9a2', jersey: 2 }, T0);
  const aliceClub = worldMod.managerClub(world, alice);
  const bobClub = worldMod.managerClub(world, bob);
  assert.strictEqual(aliceClub.team.identity.crest.symbol, 'crown', 'identité à la création en ligne');
  assert.ok(alice.priv.staff.assistant && alice.priv.staffMarket.length === 8, 'staff en ligne');
  assert.ok(bobClub.team.squad.every(p => p.traits.length), 'traits effectif en ligne');

  const pub = worldMod.publicStateFor(world, alice, T0);
  assert.ok(pub.social.managerRanking.length >= 30, 'classement managers pays en ligne');
  assert.ok(pub.social.profile.username === 'Alice' && pub.social.profile.crest, 'profil manager en ligne');
  assert.strictEqual(pub.loans, undefined, 'plus de loans public en ligne');
  assert.strictEqual(pub.loanOffers, undefined, 'plus de loanOffers public en ligne');
  assert.strictEqual(pub.loanClubs, undefined, 'plus de loanClubs public en ligne');
  assert.ok(pub.squad.every(pl => !('loan' in pl)), 'plus de player.loan en ligne');
  assert.strictEqual(pub.wagesBreakdown.loanAdjustment, undefined,
    'plus d\'ajustement salarial de prêt en ligne');
  assert.strictEqual(pub.wagesBreakdown.total,
    pub.wagesBreakdown.players + pub.wagesBreakdown.staff, 'salaires = joueurs + staff');
  assert.ok(pub.market.facets.positions.length, 'facettes marché en ligne');
  assert.ok(pub.auctions[0].player.traitsDetail && pub.auctions[0].player.potentialEstimate,
    'traits/potentiel marché en ligne');
  assert.strictEqual(pub.auctions[0].player.potential,
    pub.auctions[0].player.potentialEstimate.center, 'vrai potentiel masqué en ligne');
  assert.ok(pub.identity.crest && pub.stadium.attendancePreview.stands.length === 4,
    'identité + affluence en ligne');

  /* Identité modifiable côté serveur. */
  const identity = worldMod.updateClubIdentityWorld(world, alice,
    { crest: { shape: 'round' }, stands: { west: 'Tribune Ouest Alice' } }, T0);
  assert.strictEqual(identity.crest.shape, 'round');
  assert.strictEqual(worldMod.publicStateFor(world, alice, T0).identity.stands.west,
    'Tribune Ouest Alice');
  assert.throws(() => worldMod.updateClubIdentityWorld(world, alice,
    { crest: { symbol: 'dragon' } }, T0), /invalide/);

  /* Amis : demande Alice -> Bob, acceptation Bob, refus d'un tiers. */
  const req = worldMod.requestFriendWorld(world, alice, 'bob', T0);
  assert.strictEqual(req.request.status, 'pending', 'demande ami en attente');
  assert.ok(worldMod.socialFor(world, bob).requests
    .some(r => r.direction === 'incoming' && r.status === 'pending'), 'demande reçue par Bob');
  assert.throws(() => worldMod.respondFriendWorld(world, alice, req.request.id, true, T0),
    /pas adressée/, 'seul le destinataire répond');
  const accepted = worldMod.respondFriendWorld(world, bob, req.request.id, true, T0);
  assert.strictEqual(accepted.request.status, 'accepted');
  assert.ok(worldMod.socialFor(world, alice).friends.some(f => f.username === 'Bob'), 'ami côté Alice');
  assert.ok(worldMod.socialFor(world, bob).friends.some(f => f.username === 'Alice'), 'ami côté Bob');
  assert.throws(() => worldMod.requestFriendWorld(world, alice, 'bob', T0), /Déjà ami/);
  worldMod.removeFriendWorld(world, alice, 'bob');
  assert.ok(!worldMod.socialFor(world, bob).friends.length, 'ami retiré des deux côtés');

  /* Migration suppression des prêts (monde partagé) : sortant Alice->Bob
     déjà revenu en doublon, entrant bot->Alice aligné dans son six,
     offre en attente, enchère active sur l'entrant, champs priv. */
  const botClub = Object.values(world.clubs).find(c => !c.ownerUserId && c.country === 'FR');
  const sizesBefore = [aliceClub, bobClub, botClub].map(c => c.team.squad.length);
  const countInClub = (club, id) => club.team.squad.filter(pl => pl.id === id).length;
  const countEverywhere = id => Object.values(world.clubs)
    .reduce((n, c) => n + countInClub(c, id), 0);
  const outPlayer = aliceClub.team.squad[0];
  bobClub.team.squad.push(outPlayer); /* doublon : chez Alice ET chez Bob */
  bobClub.team.tactics.lineup[0] = outPlayer.id;
  const inPlayer = botClub.team.squad[0];
  botClub.team.squad = botClub.team.squad.filter(pl => pl.id !== inPlayer.id);
  aliceClub.team.squad.push(inPlayer);
  aliceClub.team.tactics.lineup[0] = inPlayer.id;
  inPlayer.loan = { status: 'active' };
  world.auctions.push({ id: 'legacy-auction', player: inPlayer,
    sellerClubId: aliceClub.id, sellerName: aliceClub.team.name, price: 1000,
    currentBid: 0, leaderUserId: null, leaderName: null,
    endsAt: new Date(T0 + 3600 * 1000).toISOString(), bids: [], done: false,
    lastBotBidAt: 0 });
  world.loans = [
    { id: 'l-out', playerId: outPlayer.id, status: 'active', direction: 'out',
      fromClubId: aliceClub.id, toClubId: bobClub.id,
      fromClub: aliceClub.team.name, toClub: bobClub.team.name,
      seasons: 1, wageShare: 60, wage: outPlayer.wage },
    { id: 'l-in', playerId: inPlayer.id, status: 'active', direction: 'in',
      fromClubId: botClub.id, toClubId: aliceClub.id,
      fromClub: botClub.team.name, toClub: aliceClub.team.name,
      seasons: 1, wageShare: 50, wage: inPlayer.wage },
    { id: 'l-pending', playerId: 'personne', status: 'pending',
      fromClubId: bobClub.id, toClubId: aliceClub.id, seasons: 1, wageShare: 50 },
  ];
  alice.priv.loans = []; alice.priv._loansSeeded = true; alice.priv._onlineLoansCleared = true;
  bob.priv.loans = [{ id: 'solo', status: 'active', playerId: outPlayer.id,
    fromTeamIndex: 0, toTeamIndex: 1 }];
  worldMod.ensureWorldFeatures(world);
  assert.strictEqual(countInClub(aliceClub, outPlayer.id), 1, 'sortant conservé chez Alice');
  assert.strictEqual(countInClub(bobClub, outPlayer.id), 0, 'sortant retiré de chez Bob');
  assert.strictEqual(countEverywhere(outPlayer.id), 1, 'doublon dédupliqué dans le monde');
  assert.strictEqual(countInClub(botClub, inPlayer.id), 1, 'entrant rendu au club bot d\'origine');
  assert.strictEqual(countInClub(aliceClub, inPlayer.id), 0, 'entrant retiré de chez Alice');
  assert.deepStrictEqual([aliceClub, bobClub, botClub].map(c => c.team.squad.length),
    sizesBefore, 'effectifs du monde restaurés sans perte ni doublon');
  assert.strictEqual(world.loans, undefined, 'world.loans supprimé après migration');
  for (const mgr of [alice, bob]) {
    assert.strictEqual(mgr.priv.loans, undefined, 'priv.loans supprimé');
    assert.strictEqual(mgr.priv._loansSeeded, undefined, 'priv._loansSeeded supprimé');
    assert.strictEqual(mgr.priv._onlineLoansCleared, undefined, 'priv._onlineLoansCleared supprimé');
  }
  assert.strictEqual(inPlayer.loan, undefined, 'player.loan résiduel supprimé en ligne');
  assert.strictEqual(world.auctions.find(a => a.id === 'legacy-auction').done, true,
    'enchère sur joueur en prêt annulée en ligne');
  for (const club of [aliceClub, bobClub, botClub]) {
    const ids = new Set(club.team.squad.map(pl => pl.id));
    assert.ok(club.team.tactics.lineup.every(id => ids.has(id))
      && ids.has(club.team.tactics.libero),
      'composition valide après migration : ' + club.team.name);
  }
  const pubWages = worldMod.publicStateFor(world, alice, T0);
  assert.strictEqual(pubWages.wagesBreakdown.players,
    aliceClub.team.squad.reduce((x, pl) => x + pl.wage, 0),
    'salaires en ligne nettoyés de tout ajustement de prêt');
  /* Idempotence + fonctions supprimées. */
  worldMod.ensureWorldFeatures(world);
  assert.deepStrictEqual([aliceClub, bobClub, botClub].map(c => c.team.squad.length),
    sizesBefore, 'migration prêts monde idempotente');
  for (const fn of ['loansFor', 'proposeLoanWorld', 'respondLoanWorld', 'recallLoanWorld',
    'loanClubsView', 'loanWageAdjustmentWorld', 'processWorldLoansSeasonEnd']) {
    assert.strictEqual(worldMod[fn], undefined, 'fonction monde supprimée : ' + fn);
  }
  /* Vente du joueur revenu : plus aucun blocage lié à un prêt. */
  const sale = worldMod.listPlayer(world, alice, outPlayer.id, 5000, T0);
  assert.ok(sale && !sale.done && sale.sellerClubId === aliceClub.id, 'joueur revenu vendable en ligne');

  /* Import local -> en ligne d'une ancienne partie avec prêts actifs :
     sortant récupéré dans l'effectif importé, entrant exclu. */
  {
    const local = game.createGame({ name: 'Carol Local VC', country: 'FR',
      color1: '#123123', color2: '#c9a227', jersey: 1 });
    const localSize = local.teams[0].squad.length;
    const localOut = local.teams[0].squad[0];
    localOut.name = 'Sortant Unique';
    local.teams[0].squad = local.teams[0].squad.filter(pl => pl.id !== localOut.id);
    local.teams[1].squad.push(localOut);
    const localIn = local.teams[2].squad[0];
    localIn.name = 'Entrant Unique';
    local.teams[2].squad = local.teams[2].squad.filter(pl => pl.id !== localIn.id);
    local.teams[0].squad.push(localIn);
    local.loans = [
      { id: 'll-out', playerId: localOut.id, status: 'active', direction: 'out',
        fromTeamIndex: 0, toTeamIndex: 1, fromClub: 'Carol Local VC',
        toClub: local.teams[1].name, seasons: 1, wageShare: 50, wage: localOut.wage },
      { id: 'll-in', playerId: localIn.id, status: 'active', direction: 'in',
        fromTeamIndex: 2, toTeamIndex: 0, fromClub: local.teams[2].name,
        toClub: 'Carol Local VC', seasons: 1, wageShare: 50, wage: localIn.wage },
    ];
    local._loansSeeded = true;
    const { manager: carol, adjustments } = worldMod.migrateLocal(world,
      { id: 'carol', username: 'Carol' }, local, T0);
    const carolClub = worldMod.managerClub(world, carol);
    assert.strictEqual(carolClub.team.squad.length, localSize, 'effectif importé restauré');
    assert.ok(carolClub.team.squad.some(pl => pl.name === 'Sortant Unique'),
      'sortant local récupéré à l\'import');
    assert.ok(!carolClub.team.squad.some(pl => pl.name === 'Entrant Unique'),
      'entrant local exclu de l\'import');
    assert.ok(!adjustments.some(a => /prêt/i.test(a)), 'aucun ajustement prêt affiché');
    assert.strictEqual(carol.priv.loans, undefined, 'pas de priv.loans après import');
  }

  /* Analyse + carte après un officiel simulé par le tick (ligue 19h). */
  worldMod.tick(world, Date.UTC(2027, 0, 4, 19, 30, 0));
  const pubAfter = worldMod.publicStateFor(world, alice, Date.UTC(2027, 0, 4, 19, 30, 0));
  assert.ok(pubAfter.replays.length >= 1, 'replay officiel en ligne');
  assert.ok(pubAfter.replays[0].analysis && pubAfter.replays[0].resultCard,
    'analyse + carte dans le replay en ligne');
  const analysis = worldMod.analysisFor(world, alice, pubAfter.replays[0].id);
  assert.strictEqual(analysis.analysis.teams[0].rotations.length, 6, 'analyse rotations en ligne');
  assert.ok(analysis.resultCard.shareTextFr, 'carte partageable en ligne');
  const detail = worldMod.replayDetail(world, alice, pubAfter.replays[0].id);
  assert.ok(detail.analysis && detail.resultCard, 'détail replay enrichi');
  console.log('monde points 3-8 OK');
}

/* ---------- Routes HTTP ---------- */
(async () => {
  const PORT = 19100 + Math.floor(Math.random() * 400);
  const BASE = `http://127.0.0.1:${PORT}`;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vp-features-'));
  const server = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    env: { ...process.env, PORT: String(PORT), DB_PATH: path.join(tmp, 'volley.db'),
      VP_TEST_CLOCK: '1', VP_SEASON_START: '2027-01-04', NODE_ENV: 'test' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function call(method, route, body, token) {
    const res = await fetch(BASE + route, {
      method,
      headers: { 'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
  }
  try {
    for (let i = 0; i < 100; i++) {
      try { if ((await fetch(BASE + '/health')).ok) break; } catch (e) { /* attente */ }
      await wait(100);
    }
    await call('POST', '/api/_test/clock', { now: '2027-01-04T10:00:00.000Z' });
    const regA = await call('POST', '/api/register', { username: 'AliceHttp', password: 'password123' });
    const regB = await call('POST', '/api/register', { username: 'BobHttp', password: 'password123' });
    const tokA = regA.data.token, tokB = regB.data.token;
    assert.ok(tokA && tokB, 'inscriptions HTTP');
    const clubA = await call('POST', '/api/club',
      { name: 'Alice Http VC', country: 'FR', color1: '#112233', color2: '#c9a227', jersey: 1 }, tokA);
    const clubB = await call('POST', '/api/club',
      { name: 'Bob Http VC', country: 'FR', color1: '#331122', color2: '#22c9a2', jersey: 2 }, tokB);
    assert.strictEqual(clubA.status, 200, JSON.stringify(clubA.data));
    assert.ok(clubA.data.state.social.managerRanking.length >= 30, 'social dans l\u2019état HTTP');
    assert.ok(clubA.data.state.identity.crest, 'identité dans l\u2019état HTTP');

    const staff = await call('GET', '/api/staff', null, tokA);
    assert.strictEqual(staff.data.staffMarket.length, 8, 'marché staff HTTP');
    const hired = await call('POST', '/api/staff/hire',
      { candidateId: staff.data.staffMarket[0].id }, tokA);
    assert.strictEqual(hired.status, 200, JSON.stringify(hired.data));
    const sector = await call('POST', '/api/staff/sector', { sector: 'serve' }, tokA);
    assert.strictEqual(sector.data.result.sector, 'serve', 'secteur préparateur HTTP');

    const market = await call('GET', '/api/market?pos=OH&maxAge=30', null, tokA);
    assert.ok(market.data.market.auctions.every(a => a.player.pos === 'OH'), 'marché filtré HTTP');
    const auctionId = clubA.data.state.auctions[0].id;
    const watch = await call('POST', '/api/market/watch', { auctionId }, tokA);
    assert.strictEqual(watch.data.watching, true, 'surveillance HTTP');

    const identity = await call('POST', '/api/club/identity',
      { crest: { shape: 'diamond', symbol: 'flame' } }, tokA);
    assert.strictEqual(identity.data.identity.crest.symbol, 'flame', 'identité HTTP');

    const friendReq = await call('POST', '/api/social/friend', { username: 'BobHttp' }, tokA);
    assert.strictEqual(friendReq.status, 200, JSON.stringify(friendReq.data));
    const socialB = await call('GET', '/api/social', null, tokB);
    const incoming = socialB.data.social.requests.find(r => r.direction === 'incoming');
    assert.ok(incoming, 'demande ami reçue HTTP');
    const friendOk = await call('POST', '/api/social/friend/respond',
      { requestId: incoming.id, accept: true }, tokB);
    assert.strictEqual(friendOk.data.request.status, 'accepted', 'ami accepté HTTP');

    /* Prêts supprimés via HTTP : routes en 404 propre, état sans champs. */
    assert.strictEqual(clubA.data.state.loans, undefined, 'pas de loans dans l\'état HTTP');
    assert.strictEqual(clubA.data.state.loanOffers, undefined, 'pas de loanOffers HTTP');
    assert.strictEqual(clubA.data.state.loanClubs, undefined, 'pas de loanClubs HTTP');
    assert.ok(clubA.data.state.squad.every(pl => !('loan' in pl)), 'pas de player.loan HTTP');
    assert.strictEqual(clubA.data.state.wagesBreakdown.loanAdjustment, undefined,
      'pas d\'ajustement salarial de prêt HTTP');
    for (const [method, route] of [['GET', '/api/loans'], ['POST', '/api/loans/propose'],
      ['POST', '/api/loans/respond'], ['POST', '/api/loans/recall']]) {
      const gone = await call(method, route, method === 'POST' ? {} : null, tokA);
      assert.strictEqual(gone.status, 404, 'route supprimée en 404 : ' + route);
    }

    /* Officiel ligue 19h : analyse + carte via HTTP après le direct. */
    await call('POST', '/api/_test/clock', { now: '2027-01-04T19:30:00.000Z' });
    const stateA = await call('GET', '/api/state', null, tokA);
    assert.ok(stateA.data.state.replays.length >= 1, 'replay HTTP après ligue');
    const analysis = await call('GET', '/api/analysis', null, tokA);
    assert.strictEqual(analysis.status, 200, JSON.stringify(analysis.data));
    assert.strictEqual(analysis.data.analysis.teams[0].rotations.length, 6, 'analyse HTTP');
    const card = await call('GET', '/api/result-card', null, tokA);
    assert.ok(card.data.resultCard.shareTextFr, 'carte HTTP');
    console.log('routes HTTP points 3-8 OK');
  } finally {
    server.kill();
  }
  console.log('TESTS SERVEUR POINTS 3-8 : TOUS PASSENT');
})().catch(e => { console.error(e); process.exit(1); });
