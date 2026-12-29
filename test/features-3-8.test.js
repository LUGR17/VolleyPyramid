'use strict';
/* Points 3-8 : analyse par rotation, traits/potentiel/forme, staff,
   marché (filtres/surveillance), identité club, social solo.
   Moteur + couche locale, migration v2 -> v3 sans perte. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const game = require('../src/game');

function seeded(seed) {
  let x = seed;
  return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
}
game.setRng(seeded(20261228));
const s = game.createGame({ name: 'Analyse Club', country: 'FR', color1: '#112233', color2: '#c9a227', jersey: 2 });
assert.strictEqual(s.version, 3, 'schéma v3');

/* --- 3. Analyse d'après-match --- */
{
  const sim = game.simulateInstant(s.teams[0], s.teams[1], { actions: true });
  const a = sim.report.analysis;
  assert.ok(a && a.teams.length === 2, 'analyse présente dans le bilan');
  const total = sim.sets.reduce((x, set) => x + set[0] + set[1], 0);
  assert.strictEqual(a.totalPoints, total, 'tous les points comptés');
  for (const t of a.teams) {
    assert.strictEqual(t.rotations.length, 6, '6 rotations');
    assert.strictEqual(t.rotations.reduce((x, r) => x + r.played, 0), total, 'rotations = points');
    assert.strictEqual(t.k1.played + t.k2.played, total, 'K1+K2 = points');
    for (const r of t.rotations) {
      assert.strictEqual(r.sideOut.played + r.break.played, r.played, 'side-out+break par rotation');
      assert.strictEqual(r.won + r.lost, r.played);
    }
    const zoneAtt = Object.values(t.zones).reduce((x, z) => x + z.att, 0);
    assert.ok(zoneAtt > 50, 'carte des zones alimentée');
    assert.ok(t.zones.pipe && t.zones['4'] && t.zones['2'] && t.zones['3'], 'zones 1-6 + pipe');
  }
  assert.deepStrictEqual(a.coherence.attacksCounted, a.coherence.reportAttacks,
    'attaques analyse = bilan existant');
  assert.ok(a.momentum.longestRun.length >= 3, 'plus grande série');
  assert.ok(a.momentum.turningPoint && a.momentum.turningPoint.runLength >= 3, 'point de bascule');
  assert.ok(a.teams[0].perSetRotations && a.insights.length && a.recommendations.length,
    'détail analyste niveau 5 (défaut analyse brute)');
  const basic = game.analyzeMatch({ actions: sim.actions, report: sim.report, sets: sim.sets, setsWon: sim.setsWon },
    { analystLevel: 1 });
  assert.ok(!basic.teams[0].perSetRotations && !basic.momentum.turningPoint && !basic.insights,
    'analyste niveau 1 : détail limité');
  assert.ok(basic.teams[0].rotations.length === 6 && basic.momentum.longestRun, 'base toujours dispo');
  /* Ancien replay sans meta : reconstruction estimée. */
  const legacyActions = sim.actions.map(x => {
    const { meta, ...rest } = x; return rest;
  });
  const legacy = game.analyzeMatch({ actions: legacyActions, report: sim.report,
    sets: sim.sets, setsWon: sim.setsWon, serving0: sim.match.serving0 }, { analystLevel: 5 });
  assert.strictEqual(legacy.estimated, true, 'legacy marqué estimé');
  assert.strictEqual(legacy.totalPoints, total, 'legacy : points reconstruits');
  console.log('3 analyse rotations/K1K2/zones/momentum OK, points', total);
}
/* Amical + officiel : analyse et carte dans le bilan, forme historisée. */
{
  const m = game.startMatch(s, 'friendly');
  const r = game.skipMatch(s, m);
  assert.ok(r.report.analysis.totalPoints > 50, 'analyse amical');
  assert.ok(s.lastMatchAnalysis && s.lastResultCard.shareTextFr.includes('Analyse Club'), 'carte amical');
  assert.ok(s.teams[0].squad.every(p => p.formHistory.length === 1), 'historique de forme par match');
  s.liveMatch = null;
  s.nextKickoff = new Date(Date.now() - 3600 * 1000).toISOString();
  const league = game.startMatch(s, 'league');
  const lr = game.skipMatch(s, league);
  assert.ok(lr.report.analysis && s.replays.length === 1, 'analyse officiel + replay');
  assert.ok(s.replays[0].analysis && s.replays[0].resultCard, 'replay porte analyse + carte');
  const replayAnalysis = game.analyzeForState(s, s.replays[0]);
  assert.strictEqual(replayAnalysis.totalPoints, lr.report.analysis.totalPoints, 'analyse replay cohérente');
  console.log('3 analyse amical/officiel/replay OK');
}

/* --- 4. Traits, potentiel, forme --- */
{
  const pub = game.publicState(s);
  for (const p of pub.squad) {
    assert.ok(p.traits.length >= 1 && p.traitsDetail[0].descFr, 'traits exposés');
    assert.ok(p.potentialEstimate.low <= p.potential && p.potential <= p.potentialEstimate.high,
      'fourchette contient le vrai potentiel');
  }
  const p = s.teams[0].squad[0];
  const e1 = game.potentialEstimate(p, 1), e5 = game.potentialEstimate(p, 5);
  assert.ok(e1.halfWidth > e5.halfWidth, 'recruteur précis = fourchette étroite');
  for (const a of pub.auctions) {
    assert.ok(a.player.traitsDetail.length && a.player.potentialEstimate, 'traits/potentiel au marché');
    assert.strictEqual(a.player.potential, a.player.potentialEstimate.center,
      'vrai potentiel masqué au marché');
    assert.ok(a.topAttr && typeof a.topAttr.key === 'string' && isFinite(a.topAttr.value),
      'point fort enchère = {key, value} fini, jamais undefined/NaN');
    assert.strictEqual(a.topAttr.value, Math.max(...Object.values(a.player.attrs)),
      'point fort = attribut maximal du joueur');
  }
  /* Effets réels et transparents. */
  const clutch = { ...p, traits: ['clutch'], attrs: { ...p.attrs } };
  const plain = { ...p, traits: [], attrs: { ...p.attrs } };
  assert.ok(game._internals.eff(clutch, 'attPow', { lateSet: true })
    > game._internals.eff(plain, 'attPow', { lateSet: true }), 'clutch actif en fin de set');
  const fragile = { ...p, traits: ['fragilePressure'], attrs: { ...p.attrs } };
  assert.ok(game._internals.eff(fragile, 'attAcc', { lateClose: true })
    < game._internals.eff(plain, 'attAcc', { lateClose: true }), 'fragile sous pression actif');
  assert.ok(Object.keys(game.TRAITS).length >= 8, '8 traits');
  console.log('4 traits/potentiel/forme OK');
}

/* --- 5. Staff --- */
{
  const pub = game.publicState(s);
  assert.strictEqual(pub.staffMarket.length, 8, 'marché du staff');
  for (const role of game.STAFF_ROLES) {
    assert.ok(pub.staff[role].level >= 1 && pub.staff[role].wage > 0, 'staff ' + role);
  }
  assert.ok(pub.wagesBreakdown.staff > 0 && pub.wages === pub.wagesBreakdown.total,
    'salaires staff dans l\u2019économie');
  assert.ok(s.teams[1].staff && s.teams[1].staff.assistant.level >= 1, 'bots avec staff');
  const d1 = game._internals.makeBotTeam(game.COUNTRIES.find(c => c.code === 'FR'), 1, new Set());
  const d5 = game._internals.makeBotTeam(game.COUNTRIES.find(c => c.code === 'FR'), 5, new Set());
  const avg = t => game.STAFF_ROLES.reduce((x, r) => x + t.staff[r].level, 0) / 4;
  assert.ok(avg(d1) >= avg(d5), 'staff bot selon division');
  const cand = pub.staffMarket.find(c => c.role === 'scout') || pub.staffMarket[0];
  const budgetBefore = s.budget;
  const hired = game.hireStaff(s, cand.id);
  assert.strictEqual(s.staff[cand.role].id, cand.id, 'recrutement staff');
  assert.strictEqual(s.budget, budgetBefore - hired.signingFee, 'prime de signature débitée');
  assert.strictEqual(s.staffMarket.length, 8, 'marché staff réalimenté');
  const sector = game.setPreparerSector(s, 'block');
  assert.strictEqual(sector.effects.preparer.sector, 'block', 'secteur préparateur');
  assert.throws(() => game.setPreparerSector(s, 'nope'), /invalide/);
  /* Assistant + préparateur : entraînement boosté de façon mesurable. */
  s.staff.assistant.level = 5; s.staff.preparer.level = 5; s.staff.preparer.sector = 'attack';
  const before = s.teams[0].squad.reduce((x, pl) => x + pl.attrs.attPow, 0);
  s.trainDoneToday = false;
  game.train(s, 'attack');
  const gain = s.teams[0].squad.reduce((x, pl) => x + pl.attrs.attPow, 0) - before;
  assert.ok(gain > s.teams[0].squad.length * 0.5, 'bonus entraînement staff réel, gain ' + gain.toFixed(1));
  console.log('5 staff OK, effets', JSON.stringify(game.staffEffects(s.staff).assistant));
}

/* --- 6. Marché : filtres, surveillance --- */
{
  const all = game.marketView(s, {});
  assert.ok(all.facets.positions.length && all.facets.nationalities.length, 'facettes filtres');
  const oh = game.marketView(s, { pos: 'OH' });
  assert.ok(oh.auctions.every(a => a.player.pos === 'OH'), 'filtre poste');
  const cheap = game.marketView(s, { maxPrice: 100000000, maxAge: 24, sort: 'priceAsc' });
  assert.ok(cheap.auctions.every(a => a.player.age <= 24), 'filtre âge');
  const key = game.marketView(s, { keyAttr: 'attPow', minKeyAttr: 50, sort: 'keyAttr' });
  assert.ok(key.auctions.every(a => a.player.attrs.attPow >= 50), 'filtre attribut clé');
  assert.throws(() => game.marketView(s, { keyAttr: 'nope', minKeyAttr: 1 }), /invalide/);
  const auction = s.auctions.find(a => !a.done && !a.mine);
  const watched = game.toggleWatch(s, auction.id);
  assert.strictEqual(watched.watching, true, 'surveillance ajoutée');
  auction.endsAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
  const wl = game.watchlistView(s);
  assert.ok(wl[0].alerts.some(x => x.type === 'endingSoon'), 'alerte échéance exposée');
  assert.ok(wl[0].timeLeftMs > 0 && wl[0].endsAt === auction.endsAt, 'échéance exposée');
  game.toggleWatch(s, auction.id);
  assert.strictEqual(game.watchlistView(s).length, 0, 'surveillance retirée');

  /* Prêts supprimés : ni champ d'état, ni fonction moteur, ni ajustement
     salarial ; les salaires = joueurs + staff, rien d'autre. */
  assert.strictEqual(s.loans, undefined, 'plus de champ loans dans l\'état');
  assert.strictEqual(s._loansSeeded, undefined, 'plus de champ _loansSeeded');
  for (const fn of ['proposeLoan', 'respondLoan', 'recallLoan', 'generateBotLoanOffers']) {
    assert.strictEqual(game[fn], undefined, 'fonction supprimée : ' + fn);
  }
  assert.strictEqual(game._internals.processLoansSeasonEnd, undefined, 'plus de retour de prêt en fin de saison');
  const pub6 = game.publicState(s);
  assert.strictEqual(pub6.loans, undefined, 'plus de loans public');
  assert.strictEqual(pub6.loanOffers, undefined, 'plus de loanOffers public');
  assert.strictEqual(pub6.loanClubs, undefined, 'plus de loanClubs public');
  assert.ok(pub6.squad.every(pl => !('loan' in pl)), 'plus de player.loan public');
  const wages6 = game.squadWageTotal(s);
  assert.strictEqual(wages6.loanAdjustment, undefined, 'plus d\'ajustement salarial de prêt');
  assert.strictEqual(wages6.players, s.teams[0].squad.reduce((x, pl) => x + pl.wage, 0),
    'salaires joueurs = effectif seul');
  assert.strictEqual(wages6.total, wages6.players + wages6.staff, 'salaires = joueurs + staff');
  console.log('6 marché filtres/surveillance OK (prêts supprimés)');
}

/* --- 7. Identité club --- */
{
  const pub = game.publicState(s);
  assert.ok(pub.identity.crest.shape && pub.identity.kits.home && pub.identity.kits.away, 'blason + maillots');
  assert.ok(pub.identity.stands.north && pub.stadium.attendancePreview.stands.length === 4,
    'tribunes + affluence par tribune');
  const preview = pub.stadium.attendancePreview;
  assert.strictEqual(preview.stands.reduce((x, st) => x + st.attendance, 0), preview.attendance,
    'affluence tribunes = total');
  const gate = game.gateIncome(s, s.teams[1].name);
  assert.strictEqual(gate.stands.reduce((x, st) => x + st.attendance, 0), gate.attendance, 'billetterie par tribune');
  const updated = game.updateClubIdentity(s, {
    crest: { shape: 'round', symbol: 'star', primary: '#123456' },
    kits: { away: { style: 4, primary: '#abcdef' } },
    stands: { north: 'Tribune des Champions' },
  });
  assert.strictEqual(updated.crest.shape, 'round');
  assert.strictEqual(s.club.color1, updated.kits.home.primary, 'couleurs historiques synchronisées');
  assert.throws(() => game.updateClubIdentity(s, { crest: { shape: 'triangle' } }), /invalide/);
  assert.throws(() => game.updateClubIdentity(s, { kits: { home: { primary: 'red' } } }), /Couleur/);
  assert.ok(game.standingsOf(s)[0].crest, 'blason dans le classement');
  console.log('7 identité club OK');
}

/* --- 8. Social solo --- */
{
  const social = game.socialView(s);
  assert.ok(social.profile.club === 'Analyse Club' && social.profile.crest, 'profil manager');
  assert.ok(social.managerRanking.length >= 30, 'classement managers du pays vivant');
  assert.ok(social.managerRanking.some(r => r.me), 'manager dans le classement');
  assert.ok(social.managerRanking.every((r, i) => r.rank === i + 1), 'rangs classement');
  const target = social.managerRanking.find(r => !r.me);
  const req = game.requestFriend(s, target.id);
  assert.ok(['accepted', 'rejected'].includes(req.request.status), 'demande ami traitée par le bot');
  if (req.request.status === 'accepted') {
    assert.ok(game.socialView(s).friends.some(f => f.id === target.id), 'ami ajouté');
    game.removeFriend(s, target.id);
    assert.ok(!game.socialView(s).friends.some(f => f.id === target.id), 'ami retiré');
  }
  const card = game.resultCardData(s.replays[0]);
  assert.ok(card.home.crest && card.topScorers.length && card.shareTextEn, 'carte partageable');
  console.log('8 social solo OK, classement', social.managerRanking.length, 'managers');
}

/* --- Migration v2 -> v3 sans perte, déterministe --- */
{
  const old = game.createGame({ name: 'Old V2', country: 'FR', color1: '#101010', color2: '#c9a227', jersey: 1 });
  old.budget = 54321; old.credits = 33;
  const names = old.teams[0].squad.map(p => p.name);
  const traitsBefore = old.teams[0].squad.map(p => p.traits.join(','));
  old.version = 2;
  for (const k of ['staff', 'staffMarket', 'watchlist', 'loans', 'social',
    'lastMatchAnalysis', 'lastResultCard', '_loansSeeded']) delete old[k];
  for (const t of old.teams) {
    delete t.identity; delete t.staff; delete t.managerProfile;
    for (const p of t.squad) { delete p.traits; delete p.formHistory; }
  }
  delete old.club.identity;
  game.migrate(old);
  assert.strictEqual(old.version, 3);
  assert.strictEqual(old.budget, 54321, 'budget préservé');
  assert.strictEqual(old.credits, 33, 'crédits préservés');
  assert.deepStrictEqual(old.teams[0].squad.map(p => p.name), names, 'effectif préservé');
  assert.deepStrictEqual(old.teams[0].squad.map(p => p.traits.join(',')), traitsBefore,
    'traits réattribués à l\u2019identique (déterministe)');
  assert.ok(old.staff.assistant && old.club.identity.crest && old.social, 'champs v3 initialisés');
  assert.strictEqual(old.loans, undefined, 'loans non recréé en migration');
  assert.strictEqual(old._loansSeeded, undefined, '_loansSeeded non recréé en migration');
  const identityBefore = JSON.stringify(old.teams[1].identity);
  game.migrate(old);
  assert.strictEqual(JSON.stringify(old.teams[1].identity), identityBefore, 'migration idempotente');
  console.log('migration v2 -> v3 sans perte OK');
}
/* --- Migration suppression des prêts : entrant, sortant, doublon --- */
{
  const legacy = game.createGame({ name: 'Legacy VC', country: 'FR',
    color1: '#101010', color2: '#c9a227', jersey: 1 });
  const sizesBefore = legacy.teams.map(t => t.squad.length);
  const countIn = (team, id) => team.squad.filter(pl => pl.id === id).length;
  const countEverywhere = id => legacy.teams.reduce((n, t) => n + countIn(t, id), 0);
  /* Sortant normal : ton joueur chez le bot 2. */
  const outPlayer = legacy.teams[0].squad[0];
  legacy.teams[0].squad = legacy.teams[0].squad.filter(pl => pl.id !== outPlayer.id);
  legacy.teams[2].squad.push(outPlayer);
  /* Sortant déjà revenu : présent chez toi ET chez le bot 1 (doublon). */
  const dupPlayer = legacy.teams[0].squad[0];
  legacy.teams[1].squad.push(dupPlayer);
  /* Entrant : joueur du bot 3 dans ton effectif, aligné dans ton six. */
  const inPlayer = legacy.teams[3].squad[0];
  legacy.teams[3].squad = legacy.teams[3].squad.filter(pl => pl.id !== inPlayer.id);
  legacy.teams[0].squad.push(inPlayer);
  legacy.teams[0].tactics.lineup[0] = inPlayer.id;
  inPlayer.loan = { status: 'active' }; /* champ résiduel à nettoyer */
  /* Engagement résiduel : enchère active sur le joueur entrant. */
  legacy.auctions.push({ id: 'legacy-auction', player: inPlayer, seller: 'Legacy VC',
    price: 1000, currentBid: 0, leader: null,
    endsAt: new Date(Date.now() + 3600 * 1000).toISOString(), bids: [], mine: true, done: false });
  legacy.loans = [
    { id: 'l-out', playerId: outPlayer.id, status: 'active', direction: 'out',
      fromTeamIndex: 0, toTeamIndex: 2, fromClub: 'Legacy VC',
      toClub: legacy.teams[2].name, seasons: 1, wageShare: 50, wage: outPlayer.wage },
    { id: 'l-dup', playerId: dupPlayer.id, status: 'active', direction: 'out',
      fromTeamIndex: 0, toTeamIndex: 1, fromClub: 'Legacy VC',
      toClub: legacy.teams[1].name, seasons: 2, wageShare: 70, wage: dupPlayer.wage },
    { id: 'l-in', playerId: inPlayer.id, status: 'active', direction: 'in',
      fromTeamIndex: 3, toTeamIndex: 0, fromClub: legacy.teams[3].name,
      toClub: 'Legacy VC', seasons: 1, wageShare: 50, wage: inPlayer.wage },
    { id: 'l-pending', playerId: 'personne', status: 'pending', direction: 'in',
      fromTeamIndex: 1, toTeamIndex: 0, seasons: 1, wageShare: 50 },
  ];
  legacy._loansSeeded = true;
  game.migrate(legacy);
  assert.strictEqual(countIn(legacy.teams[0], outPlayer.id), 1, 'sortant rendu à son club');
  assert.strictEqual(countIn(legacy.teams[2], outPlayer.id), 0, 'sortant retiré de l\'emprunteur');
  assert.strictEqual(countEverywhere(dupPlayer.id), 1, 'doublon déjà revenu dédupliqué');
  assert.strictEqual(countIn(legacy.teams[0], dupPlayer.id), 1, 'doublon conservé chez l\'origine');
  assert.strictEqual(countIn(legacy.teams[3], inPlayer.id), 1, 'entrant rendu à son club d\'origine');
  assert.strictEqual(countIn(legacy.teams[0], inPlayer.id), 0, 'entrant retiré de ton effectif');
  assert.deepStrictEqual(legacy.teams.map(t => t.squad.length), sizesBefore,
    'effectifs restaurés sans perte ni doublon');
  assert.strictEqual(legacy.loans, undefined, 'loans supprimé après migration');
  assert.strictEqual(legacy._loansSeeded, undefined, '_loansSeeded supprimé après migration');
  assert.strictEqual(inPlayer.loan, undefined, 'player.loan résiduel supprimé');
  assert.strictEqual(legacy.auctions.find(a => a.id === 'legacy-auction').done, true,
    'enchère sur joueur en prêt annulée');
  const myIds = new Set(legacy.teams[0].squad.map(pl => pl.id));
  assert.ok(legacy.teams[0].tactics.lineup.every(id => myIds.has(id))
    && myIds.has(legacy.teams[0].tactics.libero), 'composition refaite après départ de l\'entrant');
  const wagesLegacy = game.squadWageTotal(legacy);
  assert.strictEqual(wagesLegacy.total,
    legacy.teams[0].squad.reduce((x, pl) => x + pl.wage, 0) + wagesLegacy.staff,
    'salaires nettoyés de tout ajustement de prêt');
  /* Idempotence : relancer la migration ne bouge plus rien. */
  game.migrate(legacy);
  assert.deepStrictEqual(legacy.teams.map(t => t.squad.length), sizesBefore,
    'migration prêts idempotente');
  assert.strictEqual(countEverywhere(outPlayer.id), 1, 'toujours un seul exemplaire');
  /* Vente du joueur revenu : plus aucun blocage lié à un prêt. */
  const sale = game.sellPlayer(legacy, outPlayer.id);
  assert.ok(sale && sale.mine && !sale.done, 'joueur revenu vendable');
  console.log('migration suppression des prêts (entrant/sortant/doublon) OK');
}
{
  /* Retour sans plafond : effectif déjà à 18, le joueur revient quand
     même (19 temporairement, pas de perte). Club d'origine disparu :
     le joueur reste chez l'emprunteur, en un seul exemplaire. */
  const legacy2 = game.createGame({ name: 'Legacy2 VC', country: 'FR',
    color1: '#101010', color2: '#c9a227', jersey: 1 });
  const out2 = legacy2.teams[0].squad[0];
  legacy2.teams[0].squad = legacy2.teams[0].squad.filter(pl => pl.id !== out2.id);
  legacy2.teams[1].squad.push(out2);
  while (legacy2.teams[0].squad.length < 18) {
    legacy2.teams[0].squad.push(legacy2.teams[4].squad.pop());
  }
  const orphan = legacy2.teams[2].squad[0];
  legacy2.loans = [
    { id: 'l-full', playerId: out2.id, status: 'active', direction: 'out',
      fromTeamIndex: 0, toTeamIndex: 1, fromClub: 'Legacy2 VC',
      toClub: legacy2.teams[1].name, seasons: 1, wageShare: 50, wage: out2.wage },
    { id: 'l-orphan', playerId: orphan.id, status: 'active', direction: 'in',
      fromTeamIndex: 99, toTeamIndex: 2, fromClub: 'Club Disparu',
      toClub: legacy2.teams[2].name, seasons: 1, wageShare: 50, wage: orphan.wage },
  ];
  game.migrate(legacy2);
  assert.strictEqual(legacy2.teams[0].squad.length, 19, 'retour accepté au-delà de 18 (pas de perte)');
  assert.strictEqual(legacy2.teams[0].squad.filter(pl => pl.id === out2.id).length, 1,
    'joueur revenu en un exemplaire malgré effectif plein');
  assert.strictEqual(legacy2.teams[2].squad.filter(pl => pl.id === orphan.id).length, 1,
    'origine disparue : joueur conservé chez l\'emprunteur');
  assert.strictEqual(legacy2.loans, undefined, 'loans supprimé (cas limites)');
  console.log('migration prêts cas limites (effectif plein, origine disparue) OK');
}
game.setRng(null);

/* --- Couche locale : routes points 3-8 --- */
(async () => {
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
  const created = await api('/api/club', { name: 'Local Features', country: 'FR',
    color1: '#112233', color2: '#c9a227', jersey: 1,
    identity: { crest: { shape: 'hexagon', symbol: 'bolt' } } });
  assert.strictEqual(created.state.identity.crest.shape, 'hexagon', 'identité à la création locale');
  assert.ok(created.state.staff && created.state.social.managerRanking.length >= 30, 'staff+social locaux');
  const started = await api('/api/match/start', { type: 'friendly' });
  const skipped = await api('/api/match/skip', { matchId: started.match.id });
  assert.ok(skipped.report.analysis.totalPoints > 50, 'analyse via API locale');
  const analysis = await api('/api/analysis');
  assert.ok(analysis.analysis.teams[0].rotations.length === 6 && analysis.resultCard, 'endpoint analyse local');
  const market = await api('/api/market?pos=OH&maxAge=30');
  assert.ok(market.market.auctions.every(a => a.player.pos === 'OH'), 'endpoint marché filtré local');
  const auctionId = created.state.auctions[0].id;
  const watch = await api('/api/market/watch', { auctionId });
  assert.strictEqual(watch.watching, true, 'surveillance locale');
  const staff = await api('/api/staff');
  const hired = await api('/api/staff/hire', { candidateId: staff.staffMarket[0].id });
  assert.ok(hired.result.member, 'recrutement staff local');
  const identity = await api('/api/club/identity', { stands: { east: 'Virage Est' } });
  assert.strictEqual(identity.identity.stands.east, 'Virage Est', 'identité locale modifiable');
  const social = await api('/api/social');
  const target = social.social.managerRanking.find(r => !r.me);
  const friend = await api('/api/social/friend', { managerId: target.id });
  assert.ok(friend.request.status, 'ami local');
  assert.strictEqual(created.state.loans, undefined, 'pas de loans dans l\'état local');
  assert.strictEqual(created.state.loanOffers, undefined, 'pas de loanOffers local');
  assert.ok(created.state.squad.every(pl => !('loan' in pl)), 'pas de player.loan local');
  for (const route of ['/api/loans', '/api/loans/propose', '/api/loans/respond', '/api/loans/recall']) {
    await assert.rejects(() => api(route, {}), /Route inconnue/, 'route supprimée : ' + route);
  }
  console.log('API locale points 3-8 OK');
  console.log('TESTS POINTS 3-8 (moteur + local) : TOUS PASSENT');
})().catch(e => { console.error(e); process.exit(1); });
