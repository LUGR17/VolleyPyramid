'use strict';
/* Points 3-8 côté serveur : monde en ligne (prêts entre managers,
   amis demande/acceptation, classement pays, identité, staff, marché,
   analyse/carte des replays) + routes HTTP. */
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
  assert.ok(pub.loanClubs.length >= 9, 'clubs de prêt visibles');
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

  /* Prêt entre managers : Alice prête un jeune à Bob (pending -> accept). */
  const posMinW = { S: 2, OH: 3, MB: 3, OPP: 2, L: 2 };
  const young = aliceClub.team.squad.filter(p => p.age <= 24
    && aliceClub.team.squad.filter(x => x.pos === p.pos).length > posMinW[p.pos])
    .sort((a, b) => b.rating - a.rating)[0];
  assert.ok(young, 'jeune prêtable chez Alice');
  const sizeAlice = aliceClub.team.squad.length;
  const sizeBob = bobClub.team.squad.length;
  const loan = worldMod.proposeLoanWorld(world, alice,
    { playerId: young.id, toClubId: bobClub.id, seasons: 1, wageShare: 60 }, T0);
  assert.strictEqual(loan.status, 'pending', 'prêt humain en attente');
  assert.strictEqual(loan.direction, 'out');
  assert.ok(worldMod.loansFor(world, bob).loanOffers
    .some(l => l.id === loan.id && l.canRespond && l.direction === 'in'), 'offre visible chez Bob');
  assert.throws(() => worldMod.respondLoanWorld(world, alice, loan.id, true, T0),
    /pas adressée/, 'seul l\u2019emprunteur répond');
  const acceptedLoan = worldMod.respondLoanWorld(world, bob, loan.id, true, T0);
  assert.strictEqual(acceptedLoan.status, 'active', 'prêt entre managers actif');
  assert.strictEqual(aliceClub.team.squad.length, sizeAlice - 1, 'prêteur amputé');
  assert.strictEqual(bobClub.team.squad.length, sizeBob + 1, 'emprunteur renforcé');
  assert.ok(worldMod.loanWageAdjustmentWorld(world, aliceClub.id) > 0, 'salaire restant prêteur');
  assert.ok(worldMod.loanWageAdjustmentWorld(world, bobClub.id) < 0, 'part emprunteur');
  const recalled = worldMod.recallLoanWorld(world, alice, loan.id, T0);
  assert.strictEqual(recalled.status, 'recalled', 'rappel entre managers');
  assert.strictEqual(aliceClub.team.squad.length, sizeAlice, 'joueur revenu chez Alice');

  /* Prêt vers un club bot : décision rationnelle immédiate. */
  const botClub = Object.values(world.clubs).find(c => !c.ownerUserId && c.country === 'FR');
  let botLoan = null;
  for (const candidate of aliceClub.team.squad.filter(p => p.age <= 24)
    .sort((a, b) => b.rating - a.rating)) {
    try {
      botLoan = worldMod.proposeLoanWorld(world, alice,
        { playerId: candidate.id, toClubId: botClub.id, seasons: 1, wageShare: 20 }, T0);
      if (botLoan.status === 'active') break;
    } catch (e) { /* candidat suivant */ }
  }
  assert.ok(botLoan && ['active', 'rejected'].includes(botLoan.status),
    'décision bot immédiate sur prêt');
  if (botLoan.status === 'active') {
    const returned = worldMod.processWorldLoansSeasonEnd(world, T0);
    assert.ok(returned.some(l => l.id === botLoan.id), 'retour de prêt en fin de saison');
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

    /* Prêt Alice -> Bob via HTTP. */
    const loansA = await call('GET', '/api/loans', null, tokA);
    const bobClubView = loansA.data.loanClubs.find(c => c.club === 'Bob Http VC');
    assert.ok(bobClubView, 'club de Bob visible pour prêt');
    const posMin = { S: 2, OH: 3, MB: 3, OPP: 2, L: 2 };
    const young = clubA.data.state.squad.filter(p => p.age <= 24
      && clubA.data.state.squad.filter(x => x.pos === p.pos).length > posMin[p.pos])
      .sort((a, b) => b.rating - a.rating)[0];
    assert.ok(young, 'jeune prêtable HTTP');
    const loan = await call('POST', '/api/loans/propose',
      { playerId: young.id, toClubId: bobClubView.clubId, seasons: 1, wageShare: 50 }, tokA);
    assert.strictEqual(loan.status, 200, JSON.stringify(loan.data));
    assert.strictEqual(loan.data.loan.status, 'pending', 'prêt HTTP en attente');
    const loanOk = await call('POST', '/api/loans/respond',
      { loanId: loan.data.loan.id, accept: true }, tokB);
    assert.strictEqual(loanOk.data.loan.status, 'active', 'prêt HTTP accepté');
    const recall = await call('POST', '/api/loans/recall', { loanId: loan.data.loan.id }, tokA);
    assert.strictEqual(recall.data.loan.status, 'recalled', 'rappel HTTP');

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
