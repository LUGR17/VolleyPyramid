/* COPIE SYNCHRONISÉE de volley-pyramid-app/src/game.js — ne pas éditer ici.
   Source unique : l'app. Resynchroniser : node scripts/sync-engine.js */
'use strict';
/* Volley Pyramid — moteur de jeu (solo contre bots).
   Aucun plafond sur les attributs : les formules utilisent une transformation
   logarithmique (rendements décroissants) qui accepte des valeurs > 100. */
const { COUNTRIES, NAME_POOLS, CLUB_WORDS } = require('./countries');

let rng = Math.random;
function setRng(fn) { rng = fn || Math.random; }
function rand(a, b) { return a + rng() * (b - a); }
function randi(a, b) { return Math.floor(rand(a, b + 1)); }
function pick(arr) { return arr[Math.floor(rng() * arr.length)]; }
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
/* Transformation d'attribut sans plafond, rendements décroissants. */
function f(a) { return 60 * Math.log1p(Math.max(0, a) / 20); }
/* Attribut effectif : moral et forme ont un effet modéré (±~3 points max),
   sans plafond dur sur l'attribut de base. */
function eff(p, a) { return p.attrs[a] + ((p.morale == null ? 60 : p.morale) - 60) * 0.07 + ((p.form == null ? 60 : p.form) - 60) * 0.05; }
function hashSeed(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function seededRng(seed) { let s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const ATTRS = ['servePow','serveAcc','reception','defense','setAcc','setTempo','attPow','attAcc','blockRead','blockTime','endurance','composure'];
const POS_PROFILE = {
  S:   { setAcc: 14, setTempo: 12, defense: 4, reception: -14, attPow: -12, blockRead: 2 },
  OH:  { reception: 10, attPow: 8, attAcc: 8, defense: 6, servePow: 4 },
  MB:  { blockRead: 14, blockTime: 14, attPow: 10, reception: -18, defense: -6, setAcc: -14 },
  OPP: { attPow: 14, attAcc: 10, servePow: 10, blockTime: 6, reception: -16 },
  L:   { reception: 18, defense: 18, setAcc: 6, attPow: -30, blockRead: -20, servePow: -16 },
};
const DIV_BASE = { 1: 78, 2: 70, 3: 62, 4: 55, 5: 48 };
const GROUPS = { 1: 1, 2: 3, 3: 9, 4: 27, 5: 81 };

function countryByCode(code) { return COUNTRIES.find(c => c.code === code); }
function playerName(continent) {
  const pool = NAME_POOLS[continent] || NAME_POOLS['Europe'];
  return pick(pool.first) + ' ' + pick(pool.last);
}
function ratingOf(p) {
  const prof = POS_PROFILE[p.pos] || {};
  let sum = 0, w = 0;
  for (const a of ATTRS) { const weight = 1 + Math.max(0, (prof[a] || 0)) / 14; sum += p.attrs[a] * weight; w += weight; }
  return Math.round(sum / w);
}
function valueOf(p) { return Math.round(4000 * Math.pow(1.16, Math.max(0, p.rating - 40)) * (p.age < 24 ? 1.25 : p.age > 31 ? 0.6 : 1)); }
/* Salaires qui mordent, courbe propre (la valeur de transfert explose plus
   vite) : note 50 ~200 €/journée de ligue, 55 ~335 €, 65 ~950 €,
   75 ~2 700 €, 85 ~7 700 €. Un effectif D5 coûte ~4 500 €/journée,
   un effectif D1 ~50 000 €/journée (billetterie/sponsor à la hauteur). */
function wageOf(p) { return Math.round(70 * Math.pow(1.11, Math.max(0, p.rating - 40)) * (p.age < 24 ? 0.85 : p.age > 31 ? 0.9 : 1)); }

function makePlayer(pos, base, natCode) {
  const nat = countryByCode(natCode) || pick(COUNTRIES);
  const level = base + rand(-7, 7);
  const attrs = {};
  for (const a of ATTRS) attrs[a] = Math.max(5, Math.round(level + (POS_PROFILE[pos][a] || 0) + rand(-8, 8)));
  const p = {
    id: uid(), name: playerName(nat.continent), nat: nat.code,
    age: randi(17, 35), height: pos === 'MB' ? randi(198, 212) : pos === 'L' ? randi(172, 188) : randi(186, 205),
    pos, attrs, form: randi(45, 75), morale: randi(50, 80),
    contractSeasons: randi(1, 4), boughtPoints: 0, matchesPlayed: 0, benchStreak: 0,
    faceSeed: randi(1, 999999),
    stats: { pts: 0, aces: 0, blocks: 0, att: 0, attKill: 0, attErr: 0, rec: 0, recPos: 0, recPerf: 0, recErr: 0, digs: 0, sets: 0, assists: 0, serveErr: 0 },
  };
  p.rating = ratingOf(p);
  p.potential = p.rating + (p.age < 23 ? randi(4, 18) : p.age < 28 ? randi(0, 8) : randi(-4, 2));
  p.value = valueOf(p); p.wage = wageOf(p);
  return p;
}
function makeSquad(base, natCode, nationalShare) {
  const comp = ['S','S','OH','OH','OH','OH','MB','MB','MB','MB','OPP','OPP','L','L'];
  const squad = comp.map(pos => {
    const nat = rng() < nationalShare ? natCode : pick(COUNTRIES).code;
    return makePlayer(pos, base, nat);
  });
  /* Socle de nationaux : le quota de 3 étrangers parmi les 7 doit toujours
     être satisfiable par l'assistant, même sur un tirage extrême. */
  let nationals = squad.filter(p => p.nat === natCode).length;
  for (const p of squad) {
    if (nationals >= 8) break;
    if (p.nat !== natCode) { p.nat = natCode; nationals++; }
  }
  return squad;
}
const CLUB_PATTERNS = [
  w => `${pick(w.forces)} ${pick(w.animals)}`,
  w => `Les ${pick(w.animals)} ${pick(w.suffixes)}`,
  w => `${pick(w.objects)} ${pick(w.forces)}`,
  w => `${pick(w.colors)} ${pick(w.animals)}`,
  w => `${pick(w.prefixes)} ${pick(w.forces)}`,
  w => `${pick(w.animals)} ${pick(w.suffixes)}`,
  w => `${pick(w.forces)} ${pick(w.objects)}`,
  w => `${pick(w.prefixes)} ${pick(w.animals)}`,
];
function botClubName(used) {
  for (let i = 0; i < 60; i++) {
    const name = pick(CLUB_PATTERNS)(CLUB_WORDS);
    if (!used.has(name)) { used.add(name); return name; }
  }
  const name = pick(CLUB_WORDS.forces) + ' ' + randi(2, 99); used.add(name); return name;
}
function randomColor() { return '#' + [0,1,2].map(() => randi(30, 230).toString(16).padStart(2, '0')).join(''); }

function defaultTactics() {
  return {
    lineup: [], libero: null, system: '5-1',
    k1: { serveRisk: 3, serveTarget: 'weak', recFormation: 3, distribution: { oh: 42, mb: 24, opp: 24, pipe: 10 }, tempo: 2, block: 'read' },
    k2: { serveRisk: 4, serveTarget: 'weak', recFormation: 3, distribution: { oh: 45, mb: 18, opp: 27, pipe: 10 }, tempo: 2, block: 'commit' },
  };
}
/* Meilleur six + libéro en respectant le quota de 3 étrangers parmi les 7. */
function assistantLineup(squad, natCode, system) {
  const byPos = pos => squad.filter(p => p.pos === pos).sort((a, b) => b.rating - a.rating);
  let slots;
  if (system === '6-2') slots = [byPos('S')[0], byPos('OH')[0], byPos('MB')[0], byPos('S')[1] || byPos('OPP')[0], byPos('OH')[1], byPos('MB')[1]];
  else slots = [byPos('S')[0], byPos('OH')[0], byPos('MB')[0], byPos('OPP')[0], byPos('OH')[1], byPos('MB')[1]];
  let libero = byPos('L')[0];
  const foreign = p => p && p.nat !== natCode;
  const countForeign = () => slots.filter(foreign).length + (foreign(libero) ? 1 : 0);
  let guard = 0;
  while (countForeign() > 3 && guard++ < 20) {
    /* remplacer l'étranger le plus faible par le meilleur national du banc au même poste */
    const candidates = [...slots.map((p, i) => ({ p, i })), { p: libero, i: -1 }]
      .filter(c => foreign(c.p)).sort((a, b) => a.p.rating - b.p.rating);
    let swapped = false;
    for (const c of candidates) {
      const bench = squad.filter(p => p.pos === c.p.pos && p.nat === natCode && !slots.includes(p) && p !== libero)
        .sort((a, b) => b.rating - a.rating)[0];
      if (bench) { if (c.i === -1) libero = bench; else slots[c.i] = bench; swapped = true; break; }
    }
    if (!swapped) {
      /* Aucun national au même poste : meilleur national du banc, poste
         libre (quota prioritaire sur la spécialisation). */
      for (const c of candidates) {
        const bench = squad.filter(p => p.nat === natCode && !slots.includes(p) && p !== libero)
          .sort((x, y) => (x.pos === 'L') - (y.pos === 'L') || y.rating - x.rating)[0];
        if (bench) { if (c.i === -1) libero = bench; else slots[c.i] = bench; swapped = true; break; }
      }
    }
    if (!swapped) break;
  }
  return { lineup: slots.map(p => p.id), libero: libero.id };
}
function foreignersOnCourt(squad, tactics, natCode) {
  const ids = [...tactics.lineup, tactics.libero];
  return ids.filter(id => { const p = squad.find(x => x.id === id); return p && p.nat !== natCode; }).length;
}

function makeBotTeam(country, division, usedNames) {
  const base = DIV_BASE[division] + rand(-3, 3);
  const squad = makeSquad(base, country.code, 0.72);
  const tactics = defaultTactics();
  const a = assistantLineup(squad, country.code, '5-1');
  tactics.lineup = a.lineup; tactics.libero = a.libero;
  return {
    name: botClubName(usedNames), country: country.code, division,
    color1: randomColor(), color2: randomColor(), jersey: randi(0, 5),
    squad, tactics, bot: true, budget: randi(20000, 90000), trend: rand(-3, 3),
    adaptation: null,
    teamStats: { aces: 0, blocks: 0, att: 0, attKill: 0, rec: 0, recPos: 0, ptsFor: 0, ptsAgainst: 0 },
  };
}

/* Calendrier aller-retour 10 équipes, 18 journées (méthode du cercle). */
function makeFixtures() {
  const teams = [0,1,2,3,4,5,6,7,8,9];
  const rounds = [];
  let arr = teams.slice();
  for (let r = 0; r < 9; r++) {
    const round = [];
    for (let i = 0; i < 5; i++) {
      const h = arr[i], a = arr[9 - i];
      round.push(r % 2 ? { home: a, away: h } : { home: h, away: a });
    }
    rounds.push(round);
    arr = [arr[0], arr[9], ...arr.slice(1, 9)];
  }
  const second = rounds.map(round => round.map(m => ({ home: m.away, away: m.home })));
  return [...rounds, ...second];
}
function nextKickoffFrom(date) {
  const d = new Date(date);
  const k = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 19, 0, 0));
  if (k <= d) k.setUTCDate(k.getUTCDate() + 1);
  return k;
}
/* Offres sponsor renégociées chaque saison : factor reflète résultats,
   division et parcours en coupe/continental de la saison écoulée. */
function sponsorOffers(division, factor) {
  const base = [0, 90000, 55000, 34000, 20000, 12000][division] * (factor || 1);
  const names = ['NovaBank','HexaSport','Volta Énergie','KappaNet','Orbital','Pulsar Boissons','Atlas Assurance','Zéphyr Air'];
  return [0,1,2].map(i => ({
    id: 'sp' + i + '_' + uid(), name: pick(names),
    amount: Math.round(base * rand(0.8, 1.5)), perMatch: Math.round(base * rand(0.04, 0.09)),
  }));
}
function acceptSponsor(state, offerId) {
  migrate(state);
  const offer = state.sponsorOffers.find(o => o.id === offerId);
  if (!offer) throw new Error('Offre sponsor introuvable');
  state.sponsor = { ...offer, seasonsLeft: 1 };
  state.sponsorOffers = [];
  addFinance(state, `Sponsor ${offer.name} (signature)`, offer.amount);
  addNews(state, `${offer.name} devient sponsor principal : ${offer.amount} € + ${offer.perMatch} €/journée.`);
  return state.sponsor;
}

function createGame(input) {
  const country = countryByCode(input.country);
  if (!country) throw new Error('Pays invalide');
  const division = country.divisions; /* départ en bas de la pyramide */
  const group = randi(1, GROUPS[division]);
  const used = new Set([input.name]);
  const squad = makeSquad(DIV_BASE[division] + 2, country.code, 0.62);
  for (const p of squad) p.contractSeasons = randi(2, 4); /* pas de départ libre dès la saison 1 */
  const tactics = defaultTactics();
  const a = assistantLineup(squad, country.code, '5-1');
  tactics.lineup = a.lineup; tactics.libero = a.libero;
  const userTeam = {
    name: input.name, country: country.code, color1: input.color1, color2: input.color2,
    jersey: input.jersey, squad, tactics, bot: false,
    teamStats: { aces: 0, blocks: 0, att: 0, attKill: 0, rec: 0, recPos: 0, ptsFor: 0, ptsAgainst: 0 },
  };
  const teams = [userTeam];
  for (let i = 0; i < 9; i++) teams.push(makeBotTeam(country, division, used));
  const kickoff = nextKickoffFrom(new Date());
  const state = {
    version: 2, createdAt: new Date().toISOString(),
    club: { name: input.name, country: country.code, color1: input.color1, color2: input.color2, jersey: input.jersey, division, group },
    budget: 60000, credits: 25, season: 1, matchday: 1, phase: 'league',
    seasonStart: kickoff.toISOString(),
    nextKickoff: kickoff.toISOString(),
    teams, fixtures: makeFixtures(), results: {},
    sponsor: null, sponsorOffers: sponsorOffers(division),
    auctions: [], news: [`Bienvenue à ${input.name} ! Départ en Division ${division}, poule ${group}. Premier match de ligue à 19h00 UTC, coupe nationale à 13h00 UTC les jours de tour.`],
    lastDaily: null, trainDoneToday: false, liveMatch: null,
  };
  migrate(state); /* initialise coupe, continental, coefficients, académie, objectifs… */
  replenishAuctions(state);
  return state;
}

/* ---------------- Moteur de match, action par action ---------------- */
function emptyMatchStats() { return { pts: 0, aces: 0, blocks: 0, att: 0, attKill: 0, attErr: 0, rec: 0, recPos: 0, recPerf: 0, recErr: 0, digs: 0, sets: 0, assists: 0, serveErr: 0 }; }

function teamView(team) { return { name: team.name, color1: team.color1, color2: team.color2, jersey: team.jersey }; }

/* Types de match : 'league' (19h00 UTC), 'cup' (13h00 UTC),
   'continental1' / 'continental2' (16h00 UTC), 'playoff' (13h00 UTC,
   intersaison), 'friendly' (libre). Voir le calendrier complet dans la
   section compétitions plus bas.
   OFFICIELS (ligue/coupe/continentales/barrage) : démarrage automatique à
   l'heure, toutes les équipes simultanées, temps réel horloge — chaque
   action est horodatée (kickoff + durées cumulées) et n'est révélée que
   lorsque l'horloge réelle l'atteint. Aucune avance rapide, aucun passage,
   fermeture/réouverture = reprise à l'état réel de l'horloge. Si l'app est
   fermée pendant tout le match, le résultat est calculé au retour et un
   replay consultable (non modifiable) est conservé. L'amical reste libre. */
const OFFICIAL_TYPES = ['league', 'cup', 'continental1', 'continental2', 'playoff'];
function isOfficialType(type) { return OFFICIAL_TYPES.includes(type); }
function startMatch(state, type) {
  migrate(state);
  const user = state.teams[0];
  let opp, homeIdx, compLabel = type, kickoffAt = null;
  if (type === 'league') {
    if (state.phase === 'intersaison' || state.matchday > 18) throw new Error('Saison de ligue terminée (intersaison)');
    const round = state.fixtures[state.matchday - 1];
    const fx = round.find(m => m.home === 0 || m.away === 0);
    homeIdx = fx.home; opp = state.teams[fx.home === 0 ? fx.away : fx.home];
    if (new Date() < new Date(state.nextKickoff)) throw new Error('Le match de ligue commence à 19h00 UTC');
    kickoffAt = state.nextKickoff;
    compLabel = `Championnat — journée ${state.matchday}`;
  } else if (type === 'cup') {
    if (!state.cup.alive || !state.cup.opponentTeam) throw new Error('Aucun match de coupe à jouer (éliminé ou tour terminé)');
    if (new Date() < new Date(state.cup.nextKickoff)) throw new Error('Le match de coupe commence à 13h00 UTC');
    kickoffAt = state.cup.nextKickoff;
    opp = state.cup.opponentTeam; homeIdx = state.cup.home ? 0 : 1;
    compLabel = `Coupe nationale — ${CUP_ROUNDS[state.cup.roundIndex].name}`;
  } else if (type === 'continental1' || type === 'continental2') {
    const cont = state.continental;
    if (!cont.alive || cont.comp !== type || !cont.opponentTeam) throw new Error('Aucun match continental à jouer');
    if (new Date() < new Date(cont.nextKickoff)) throw new Error('Le match continental commence à 16h00 UTC');
    kickoffAt = cont.nextKickoff;
    opp = cont.opponentTeam; homeIdx = cont.home ? 0 : 1;
    compLabel = `${type === 'continental1' ? 'Ligue continentale (élite)' : 'Coupe continentale'} — ${CONT_ROUNDS[cont.stageIndex].label}`;
  } else if (type === 'playoff') {
    if (!state.playoff.pending || !state.playoff.opponentTeam) throw new Error('Aucun barrage à jouer');
    if (new Date() < new Date(state.playoff.nextKickoff)) throw new Error('Le barrage commence à 13h00 UTC');
    kickoffAt = state.playoff.nextKickoff;
    opp = state.playoff.opponentTeam; homeIdx = state.playoff.home ? 0 : 1;
    compLabel = state.playoff.kind === 'promotion' ? 'Barrage de montée' : 'Barrage de maintien';
  } else {
    const country = countryByCode(state.club.country);
    opp = makeBotTeam(country, state.club.division, new Set([user.name]));
    homeIdx = 0;
    compLabel = 'Match amical';
  }
  if (opp.bot) adaptBotTactics(state, opp); /* le bot s'adapte à tes forces/faiblesses */
  const homeTeam = homeIdx === 0 ? user : opp;
  const awayTeam = homeIdx === 0 ? opp : user;
  const mkSide = team => ({
    team, lineup: team.tactics.lineup.slice(), libero: team.tactics.libero,
    rotation: 0, subsUsed: 0, timeoutsUsed: 0, stats: {},
  });
  const official = isOfficialType(type);
  if (!kickoffAt) kickoffAt = new Date().toISOString();
  const match = {
    id: uid(), type, homeIdx, compLabel, official, kickoffAt,
    startedAt: kickoffAt, nextActionAt: new Date(kickoffAt).getTime(),
    actionsLog: [], lastCourt: null,
    opponentInfo: { name: opp.name, country: opp.country, division: opp.division || state.club.division, level: botLevel(opp) },
    sides: [mkSide(homeTeam), mkSide(awayTeam)],
    sets: [], setIndex: 0, score: [0, 0], setsWon: [0, 0],
    serving: rng() < 0.5 ? 0 : 1, queue: [], journal: [], done: false,
    settings: JSON.parse(JSON.stringify(user.tactics)),
    otherScores: [],
  };
  /* Autres matchs simultanés pré-simulés avec leur propre chronologie
     (pointTimes = ms depuis le coup d'envoi) : révélés selon la même
     horloge que ton match, jamais selon tes points. */
  match.otherMatches = [];
  if (type === 'league') {
    const round = state.fixtures[state.matchday - 1];
    match.otherMatches = round.filter(m => m.home !== 0 && m.away !== 0).map(m => {
      const sim = simulateInstant(state.teams[m.home], state.teams[m.away]);
      return { home: m.home, away: m.away, homeName: state.teams[m.home].name, awayName: state.teams[m.away].name,
        sets: sim.sets, setsWon: sim.setsWon, pointSeq: sim.pointSeq, pointTimes: sim.pointTimes, report: sim.report };
    });
  } else if (type === 'cup') {
    /* Les autres affiches du tour démarrent à la même heure (13h UTC). */
    const used = new Set([user.name, opp.name]);
    for (let i = 0; i < 4; i++) {
      const a = makeBotTeam(countryByCode(state.club.country), opp.division || state.club.division, used);
      const b = makeBotTeam(countryByCode(state.club.country), opp.division || state.club.division, used);
      const sim = simulateInstant(a, b);
      match.otherMatches.push({ homeName: a.name, awayName: b.name, sets: sim.sets, setsWon: sim.setsWon,
        pointSeq: sim.pointSeq, pointTimes: sim.pointTimes, report: sim.report, cupTie: true });
    }
  } else if ((type === 'continental1' || type === 'continental2')
      && state.continental.stageIndex < 3 && state.continental.groupTeams) {
    /* L'autre match de la poule continentale, même heure (16h UTC). */
    const others = state.continental.groupTeams.filter(t => t.name !== opp.name);
    if (others.length === 2) {
      const sim = simulateInstant(others[0], others[1]);
      match.otherMatches.push({ homeName: others[0].name, awayName: others[1].name, sets: sim.sets,
        setsWon: sim.setsWon, pointSeq: sim.pointSeq, pointTimes: sim.pointTimes, report: sim.report,
        continentalGroup: true });
    }
  }
  match.lastCourt = courtSnapshot(match, 'serve');
  state.liveMatch = match;
  /* Coup d'envoi déjà passé (ouverture en retard, retour d'absence) :
     l'état est immédiatement celui de l'horloge réelle. */
  if (official) syncMatchToClock(state, match, Date.now());
  return match;
}
function sidePlayers(side) {
  const byId = id => side.team.squad.find(p => p.id === id);
  return { court: side.lineup.map(byId), libero: byId(side.libero) };
}
/* Rotation : le joueur d'indice `rotation` est en P1 (service, arrière-droit).
   Avant (P2/P3/P4) = rotation+1..+3, arrière (P1/P5/P6) = rotation, +4, +5.
   Zone d'un indice i : (i - rotation + 6) % 6 (0=P1 … 5=P6). */
function frontRowIndices(side) { const r = side.rotation % 6; return [(r + 1) % 6, (r + 2) % 6, (r + 3) % 6]; }
function backRowIndices(side) { const r = side.rotation % 6; return [r, (r + 4) % 6, (r + 5) % 6]; }
function frontRow(side) { return frontRowIndices(side); }
function serverOf(side) { return sidePlayers(side).court[side.rotation % 6]; }
/* Libéro : jamais 7 sur le terrain. Il remplace le central (MB) en ligne
   arrière selon la rotation ; le central sort en zone de remplacement et
   revient dès qu'il repasse devant (le libéro remplace alors l'autre
   central arrière). Seule exception réelle : central en P1 de l'équipe au
   service — il sert, puis le libéro entre pour la défense (phase 'rally').
   En réception, le libéro remplace aussi le central en P1.
   Si aucun central n'est arrière (composition exotique), le libéro reste
   en zone de remplacement : toujours exactement 6 sur le terrain. */
function liberoSwapIndex(side, phase, isServing) {
  const { court, libero } = sidePlayers(side);
  if (!libero) return null;
  const idx = backRowIndices(side).find(i => court[i] && court[i].pos === 'MB');
  if (idx == null) return null;
  if (phase === 'serve' && isServing && idx === side.rotation % 6) return null;
  return idx;
}
function effectiveCourt(side, phase, isServing) {
  const { court, libero } = sidePlayers(side);
  const swapIndex = liberoSwapIndex(side, phase, isServing);
  const players = court.map((p, i) => (i === swapIndex ? libero : p));
  return { players, swapIndex, liberoOn: swapIndex != null,
    offCourt: swapIndex == null ? libero : court[swapIndex] };
}
/* Instantané terrain d'une action : indices dans l'effectif (stables malgré
   les changements), exactement 6 par équipe + le joueur en zone de
   remplacement (central arrière ou libéro). Sert à l'animation et au replay. */
function courtSnapshot(match, phase) {
  const snap = { rotations: [match.sides[0].rotation % 6, match.sides[1].rotation % 6],
    serving: match.serving, phase };
  ['home', 'away'].forEach((key, si) => {
    const side = match.sides[si];
    const eff = effectiveCourt(side, phase, match.serving === si);
    snap[key] = eff.players.map(p => side.team.squad.indexOf(p));
    snap[key + 'Sub'] = eff.offCourt ? side.team.squad.indexOf(eff.offCourt) : -1;
  });
  return snap;
}

function genRally(state, match) {
  const actions = [];
  const S = match.serving, R = 1 - S;
  const sSide = match.sides[S], rSide = match.sides[R];
  /* Six effectifs (libéro inclus, central arrière sorti) : phase 'rally'
     pour la réception/défense, phase 'serve' pour le serveur. */
  const rEff = effectiveCourt(rSide, 'rally', false);
  const userSide = match.homeIdx === 0 ? 0 : 1;
  /* Réglages par équipe (match en ligne : chaque manager a les siens) ;
     repli historique : match.settings pour l'utilisateur, tactique du
     club pour l'adversaire. */
  const sTactics = sSide.settings || (S === userSide ? match.settings : sSide.team.tactics);
  const rTactics = rSide.settings || (R === userSide ? match.settings : rSide.team.tactics);
  const st = (side, p) => side.stats[p.id] || (side.stats[p.id] = emptyMatchStats());
  const act = (t, team, text, textEn, dur, actor) => actions.push({
    t, team: team === 0 ? 'home' : 'away', text, textEn, dur,
    actorId: actor ? actor.id : null,
    court: courtSnapshot(match, (t === 'info' || t === 'serve') ? 'serve' : 'rally'),
  });
  const server = serverOf(sSide);
  const risk = (sTactics.k2 && sTactics.k2.serveRisk) || 3;
  act('info', S, `${server.name} au service`, `${server.name} to serve`, 650, server);

  /* Réceptionneurs : les ailiers sur le terrain + le libéro entré à la
     place du central arrière (+ pointe si formation à 4). Le central
     arrière sorti ne touche jamais la réception. */
  const ohs = rEff.players.filter(p => p.pos === 'OH');
  let receivers = [...ohs];
  if (rEff.liberoOn) receivers.push(rEff.players[rEff.swapIndex]);
  if ((rTactics.k1.recFormation || 3) === 4) { const opp = rEff.players.find(p => p.pos === 'OPP'); if (opp && !receivers.includes(opp)) receivers.push(opp); }
  if (receivers.length < 2) {
    for (const i of backRowIndices(rSide)) {
      const p = rEff.players[i];
      if (p && p.pos !== 'MB' && !receivers.includes(p)) receivers.push(p);
    }
  }
  const target = sTactics.k2.serveTarget || 'weak';
  let weights = receivers.map(p => {
    let w = p.pos === 'L' ? 1.25 : 1;
    if (target === 'weak') w *= clamp(1.6 - p.attrs.reception / 70, 0.55, 1.7);
    if (target === 'libero') w *= p.pos === 'L' ? 2.2 : 0.7;
    if (target === 'oh') w *= p.pos === 'OH' ? 1.8 : 0.6;
    return w;
  });
  let tot = weights.reduce((a, b) => a + b, 0), roll = rng() * tot, receiver = receivers[0];
  for (let i = 0; i < receivers.length; i++) { roll -= weights[i]; if (roll <= 0) { receiver = receivers[i]; break; } }

  const servePower = (f(eff(server,'servePow')) + f(eff(server,'serveAcc'))) / 2 + (risk - 3) * 3;
  const recSkill = f(eff(receiver,'reception'));
  const errP = clamp(0.075 + (risk - 3) * 0.018 - (f(eff(server,'serveAcc')) - 80) * 0.0012, 0.02, 0.2);
  const aceP = clamp(0.105 + (servePower - recSkill) * 0.006, 0.015, 0.3);
  const rollServe = rng();
  st(sSide, server);
  if (rollServe < errP) {
    st(sSide, server).serveErr++;
    act('serve', S, `Service faute de ${server.name}`, `Service error by ${server.name}`, 800, server);
    return finishRally(match, actions, R, `Point ${match.sides[R].team.name} — faute de service`);
  }
  st(rSide, receiver).rec++;
  if (rollServe < errP + aceP) {
    st(sSide, server).aces++; st(sSide, server).pts++;
    st(rSide, receiver).recErr++;
    act('serve', S, `ACE de ${server.name} !`, `ACE by ${server.name}!`, 850, server);
    return finishRally(match, actions, S, `Point ${match.sides[S].team.name} — ace de ${server.name}`);
  }
  /* Qualité de réception 0..3 */
  const qRoll = rng() + (recSkill - servePower) * 0.006;
  const recQ = qRoll > 0.82 ? 3 : qRoll > 0.45 ? 2 : qRoll > 0.16 ? 1 : 0;
  if (recQ >= 2) st(rSide, receiver).recPos++;
  if (recQ === 3) st(rSide, receiver).recPerf++;
  const recLabel = ['Réception manquée', 'Réception faible', 'Bonne réception', 'Réception parfaite'][recQ];
  const recLabelEn = ['Poor reception', 'Weak reception', 'Good reception', 'Perfect reception'][recQ];
  act('reception', R, `${recLabel} de ${receiver.name}`, `${recLabelEn} by ${receiver.name}`, 700, receiver);
  if (recQ === 0 && rng() < 0.35) {
    st(rSide, receiver).recErr++;
    return finishRally(match, actions, S, `Point ${match.sides[S].team.name} — réception manquée`);
  }
  /* Échanges : attaque de l'équipe R, puis contre-attaques */
  let atkSide = R, firstTouchQ = recQ, firstToucher = receiver;
  for (let exchange = 0; exchange < 9; exchange++) {
    const aSide = match.sides[atkSide], dSide = match.sides[1 - atkSide];
    const aEff = effectiveCourt(aSide, 'rally', atkSide === S);
    const dEff = effectiveCourt(dSide, 'rally', (1 - atkSide) === S);
    const aTactics = aSide.settings || (atkSide === userSide ? match.settings : aSide.team.tactics);
    const plan = exchange === 0 ? aTactics.k1 : aTactics.k2;
    /* Passeur : titulaire sauf première touche imparfaite ou passeur en première touche */
    const setters = aEff.players.filter(p => p.pos === 'S');
    let setter = setters[0];
    if ((aTactics.system === '6-2') && setters[1]) {
      const front = frontRow(aSide);
      setter = setters.find(s => !front.includes(aEff.players.indexOf(s))) || setters[0];
    }
    let backup = false;
    if (firstToucher && setter && firstToucher.id === setter.id) backup = true;
    else if (firstTouchQ <= 1 && rng() < 0.55) backup = true;
    else if (firstTouchQ === 2 && rng() < 0.12) backup = true;
    if (backup) {
      const options = aEff.players.filter(p => p.pos === 'L' || p.pos === 'OH' || p.pos === 'OPP')
        .filter(p => p && (!firstToucher || p.id !== firstToucher.id));
      if (options.length) setter = options.sort((a, b) => b.attrs.setAcc - a.attrs.setAcc)[0];
    }
    const setQ = clamp(firstTouchQ + (f(eff(setter,'setAcc')) - 82) * 0.02 + rand(-0.5, 0.5), 0, 3.4);
    st(aSide, setter).sets++;
    act('set', atkSide, backup ? `Passe de secours de ${setter.name}` : `Passe de ${setter.name}`,
        backup ? `Emergency set by ${setter.name}` : `Set by ${setter.name}`, 650, setter);
    /* Choix de l'attaquant selon distribution et disponibilité */
    const front = frontRowIndices(aSide).map(i => aEff.players[i]);
    const dist = plan.distribution || { oh: 42, mb: 24, opp: 24, pipe: 10 };
    const options = [];
    const ohFront = front.filter(p => p.pos === 'OH');
    const ohBack = aEff.players.filter(p => p.pos === 'OH' && !front.includes(p));
    const mbFront = front.filter(p => p.pos === 'MB');
    const oppFront = front.filter(p => p.pos === 'OPP');
    const oppBack = aEff.players.filter(p => p.pos === 'OPP' && !front.includes(p));
    if (ohFront.length) options.push({ pool: ohFront, w: dist.oh, kind: 'OH' });
    if (mbFront.length && setQ >= 1.8) options.push({ pool: mbFront, w: dist.mb * (setQ >= 2.6 ? 1.25 : 0.7), kind: 'MB' });
    if (oppFront.length || oppBack.length) options.push({ pool: [...oppFront, ...oppBack], w: dist.opp, kind: 'OPP' });
    if (ohBack.length && setQ >= 1.4) options.push({ pool: ohBack, w: dist.pipe, kind: 'PIPE' });
    if (!options.length) options.push({ pool: aEff.players.filter(p => p.pos !== 'S' && p.pos !== 'L'), w: 1, kind: 'OH' });
    tot = options.reduce((a, o) => a + o.w, 0); roll = rng() * tot;
    let chosen = options[0];
    for (const o of options) { roll -= o.w; if (roll <= 0) { chosen = o; break; } }
    const attacker = pick(chosen.pool);
    /* Bloc adverse : deux bloqueurs de première ligne */
    const dFront = frontRowIndices(dSide).map(i => dEff.players[i]).filter(p => p.pos !== 'L');
    const blockers = dFront.sort((a, b) => (b.attrs.blockRead + b.attrs.blockTime) - (a.attrs.blockRead + a.attrs.blockTime)).slice(0, 2);
    const blockSkill = blockers.length ? blockers.reduce((a, b) => a + (f(eff(b,'blockRead')) + f(eff(b,'blockTime'))) / 2, 0) / blockers.length : 60;
    const attSkill = (f(eff(attacker,'attPow')) + f(eff(attacker,'attAcc'))) / 2 + (setQ - 1.8) * 4 + (chosen.kind === 'MB' ? 4 : 0);
    const diff = attSkill - blockSkill;
    const killP = clamp(0.47 + diff * 0.005, 0.14, 0.78);
    const blockP = clamp(0.125 - diff * 0.0028 + ((plan.block === 'commit') ? 0.01 : 0), 0.02, 0.22);
    const attErrP = clamp(0.085 - (f(eff(attacker,'attAcc')) - 80) * 0.0012 - (setQ - 1.8) * 0.012, 0.025, 0.2);
    st(aSide, attacker).att++;
    const r2 = rng();
    if (r2 < killP) {
      st(aSide, attacker).attKill++; st(aSide, attacker).pts++;
      if (setter.id !== attacker.id) st(aSide, setter).assists++;
      act('attack', atkSide, `Attaque gagnante de ${attacker.name} !`, `Kill by ${attacker.name}!`, 800, attacker);
      return finishRally(match, actions, atkSide, `Point ${aSide.team.name} — attaque de ${attacker.name}`);
    }
    if (r2 < killP + blockP) {
      const blocker = blockers[0];
      if (blocker) { st(dSide, blocker).blocks++; st(dSide, blocker).pts++; }
      act('block', 1 - atkSide, `BLOC de ${blocker ? blocker.name : dSide.team.name} !`, `BLOCK by ${blocker ? blocker.name : dSide.team.name}!`, 800, blocker);
      return finishRally(match, actions, 1 - atkSide, `Point ${dSide.team.name} — bloc`);
    }
    if (r2 < killP + blockP + attErrP) {
      st(aSide, attacker).attErr++;
      act('attack', atkSide, `Attaque faute de ${attacker.name}`, `Attack error by ${attacker.name}`, 750, attacker);
      return finishRally(match, actions, 1 - atkSide, `Point ${dSide.team.name} — faute d'attaque`);
    }
    /* Défense puis contre-attaque : les 3 arrières effectifs (libéro
       inclus, central arrière sorti exclu), tirage pondéré défense. */
    const defenders = backRowIndices(dSide).map(i => dEff.players[i]).filter(Boolean);
    let dTot = defenders.reduce((a, p) => a + Math.max(5, p.attrs.defense), 0), dRoll = rng() * dTot;
    let defender = defenders[0];
    for (const p of defenders) { dRoll -= Math.max(5, p.attrs.defense); if (dRoll <= 0) { defender = p; break; } }
    st(dSide, defender).digs++;
    act('defense', 1 - atkSide, `Défense de ${defender.name} !`, `Dig by ${defender.name}!`, 700, defender);
    firstTouchQ = rng() < 0.45 ? 2 : 1;
    firstToucher = defender;
    atkSide = 1 - atkSide;
  }
  const winner = rng() < 0.5 ? S : R;
  return finishRally(match, actions, winner, `Point ${match.sides[winner].team.name} — long échange`);
}
function finishRally(match, actions, winner, label) {
  actions.push({ t: 'point', team: winner === 0 ? 'home' : 'away', text: label, textEn: label, dur: 900, winner,
    actorId: null, court: courtSnapshot(match, 'rally') });
  return actions;
}
function applyPoint(state, match, winner) {
  match.score[winner]++;
  if (winner !== match.serving) {
    match.serving = winner;
    match.sides[winner].rotation = (match.sides[winner].rotation + 1) % 6;
  }
  const target = match.setIndex === 4 ? 15 : 25;
  const [a, b] = match.score;
  if ((a >= target || b >= target) && Math.abs(a - b) >= 2) {
    match.sets.push([a, b]);
    match.setsWon[a > b ? 0 : 1]++;
    match.score = [0, 0];
    match.setIndex++;
    for (const s of match.sides) { s.subsUsed = 0; s.timeoutsUsed = 0; s.rotation = 0; }
    match.journal.push(`Set ${match.sets.length} : ${a}-${b}`);
    if (match.setsWon[0] === 3 || match.setsWon[1] === 3) {
      match.done = true;
      finalizeMatch(state, match);
    }
  }
}
function matchReport(match) {
  const teams = match.sides.map(side => {
    const t = { name: side.team.name, aces: 0, blocks: 0, att: 0, attKill: 0, rec: 0, recPos: 0, digs: 0, assists: 0, serveErr: 0, pts: 0 };
    for (const id in side.stats) { const s = side.stats[id]; for (const k in t) if (k !== 'name' && s[k] != null) t[k] += s[k]; }
    t.attPct = t.att ? Math.round(100 * t.attKill / t.att) : 0;
    t.recPct = t.rec ? Math.round(100 * t.recPos / t.rec) : 0;
    return t;
  });
  const players = [];
  match.sides.forEach((side, si) => {
    for (const p of side.team.squad) {
      const s = side.stats[p.id];
      if (s && (s.pts || s.att || s.rec || s.sets || s.digs)) players.push({ name: p.name, team: side.team.name, pos: p.pos, ...s });
    }
  });
  players.sort((a, b) => b.pts - a.pts);
  return { sets: match.sets, setsWon: match.setsWon, teams, players };
}
/* Instantané complet à une frontière de point : tout ce qu'il faut pour
   reprendre la simulation du reste du match (tactique en direct serveur)
   sans toucher au passé déjà révélé. */
const MATCH_STAT_KEYS = Object.keys(emptyMatchStats());
function matchCheckpoint(match) {
  /* Forme compacte (persistée côté serveur pendant le direct) : stats en
     tableaux épars [pts, aces, blocks, …] (ordre MATCH_STAT_KEYS), pas de
     réglages répétés (l'appelant les suit par équipe et les réinjecte). */
  return JSON.parse(JSON.stringify({
    sets: match.sets, score: match.score, setsWon: match.setsWon,
    setIndex: match.setIndex, serving: match.serving, done: !!match.done,
    sides: match.sides.map(side => ({
      lineup: side.lineup, libero: side.libero, rotation: side.rotation % 6,
      subsUsed: side.subsUsed, timeoutsUsed: side.timeoutsUsed,
      stats: Object.fromEntries(Object.entries(side.stats)
        .map(([id, st]) => [id, MATCH_STAT_KEYS.map(k => st[k] || 0)])
        .filter(([, arr]) => arr.some(v => v))),
    })),
  }));
}
function expandCheckpointStats(stats) {
  const out = {};
  for (const [id, st] of Object.entries(stats || {})) {
    out[id] = Array.isArray(st)
      ? Object.fromEntries(MATCH_STAT_KEYS.map((k, i) => [k, st[i] || 0]))
      : { ...emptyMatchStats(), ...st };
  }
  return out;
}
function runMatchLoop(fakeState, match, opts) {
  const collectActions = !!(opts && opts.actions);
  const collectCheckpoints = !!(opts && opts.checkpoints);
  const allActions = [], checkpoints = [];
  const pointSeq = [], pointTimes = [];
  let guard = 0, elapsed = 0;
  while (!match.done && guard++ < 400) {
    const actions = genRally(fakeState, match);
    const winner = actions[actions.length - 1].winner;
    for (const a of actions) {
      a.atOffset = elapsed; elapsed += a.dur || 800;
      a.scoreAfter = match.score.slice();
      a.setsAfter = match.sets.map(x => x.slice());
      a.setsWonAfter = match.setsWon.slice();
      a.setIndexAfter = match.setIndex;
    }
    pointSeq.push(winner);
    pointTimes.push(actions[actions.length - 1].atOffset);
    if (collectActions) allActions.push(...actions);
    applyPoint(fakeState, match, winner);
    const point = actions[actions.length - 1];
    point.scoreAfter = match.score.slice();
    point.setsAfter = match.sets.map(x => x.slice());
    point.setsWonAfter = match.setsWon.slice();
    point.setIndexAfter = match.setIndex;
    if (collectCheckpoints) checkpoints.push(matchCheckpoint(match));
  }
  const out = { sets: match.sets, setsWon: match.setsWon, pointSeq, pointTimes, durationMs: elapsed,
    report: matchReport(match), match };
  if (collectActions) out.actions = allActions;
  if (collectCheckpoints) out.checkpoints = checkpoints;
  return out;
}
function simulateInstant(teamA, teamB, opts) {
  const fakeState = { club: { country: teamA.country }, teams: [teamA, teamB], liveMatch: null, fixtures: [], matchday: 1, nextKickoff: new Date(0).toISOString() };
  const match = {
    id: uid(), type: 'instant', homeIdx: 0,
    sides: [teamA, teamB].map(team => ({ team, lineup: team.tactics.lineup.slice(), libero: team.tactics.libero, rotation: 0, subsUsed: 0, timeoutsUsed: 0, stats: {},
      settings: JSON.parse(JSON.stringify(team.tactics)) })),
    sets: [], setIndex: 0, score: [0, 0], setsWon: [0, 0], serving: rng() < 0.5 ? 0 : 1,
    queue: [], journal: [], done: false, settings: teamA.tactics, otherMatches: [],
  };
  return runMatchLoop(fakeState, match, opts);
}
/* Re-simule UNIQUEMENT le reste d'un match depuis un checkpoint de point
   (éventuellement modifié : composition, réglages K1/K2, système, temps
   morts/changements comptés). Le passé (score, sets, stats, rotations)
   est repris tel quel ; déterministe à graine égale via setRng. */
function simulateRemainder(teamA, teamB, checkpoint, opts) {
  if (!checkpoint || !Array.isArray(checkpoint.sides) || checkpoint.sides.length !== 2) {
    throw new Error('Checkpoint de match invalide');
  }
  const cp = JSON.parse(JSON.stringify(checkpoint));
  const fakeState = { club: { country: teamA.country }, teams: [teamA, teamB], liveMatch: null, fixtures: [], matchday: 1, nextKickoff: new Date(0).toISOString() };
  const match = {
    id: uid(), type: 'instant', homeIdx: 0,
    sides: [teamA, teamB].map((team, i) => ({
      team, lineup: cp.sides[i].lineup.slice(), libero: cp.sides[i].libero,
      rotation: cp.sides[i].rotation % 6,
      subsUsed: cp.sides[i].subsUsed || 0, timeoutsUsed: cp.sides[i].timeoutsUsed || 0,
      stats: expandCheckpointStats(cp.sides[i].stats),
      settings: cp.sides[i].settings || JSON.parse(JSON.stringify(team.tactics)),
    })),
    sets: cp.sets, setIndex: cp.setIndex, score: cp.score.slice(), setsWon: cp.setsWon.slice(),
    serving: cp.serving, queue: [], journal: [], done: !!cp.done,
    settings: cp.sides[0].settings || teamA.tactics, otherMatches: [],
  };
  return runMatchLoop(fakeState, match, opts);
}

function addReportToSeason(team, report, sideIdx) {
  const t = report.teams[sideIdx];
  team.teamStats.aces += t.aces; team.teamStats.blocks += t.blocks;
  team.teamStats.att += t.att; team.teamStats.attKill += t.attKill;
  team.teamStats.rec += t.rec; team.teamStats.recPos += t.recPos;
  for (const rp of report.players) {
    if (rp.team !== team.name) continue;
    const p = team.squad.find(x => x.name === rp.name);
    if (!p) continue;
    for (const k of ['pts','aces','blocks','att','attKill','attErr','rec','recPos','recPerf','recErr','digs','sets','assists','serveErr']) p.stats[k] += rp[k] || 0;
  }
}
function leaguePoints(setsWon) { return setsWon[0] === 3 ? (setsWon[1] === 2 ? 2 : 3) : (setsWon[0] === 2 ? 1 : 0); }

function finalizeMatch(state, match) {
  match.report = matchReport(match);
  if (match.type === 'instant') return;
  migrate(state);
  /* Replay officiel consultable après coup, résultat figé : actions
     horodatées + instantanés terrain (libéro/central), aucun moyen de
     modifier le résultat. Conservés : les 6 derniers. */
  if (isOfficialType(match.type)) {
    if (!Array.isArray(state.replays)) state.replays = [];
    state.replays = state.replays.filter(r => r.id !== match.id);
    state.replays.push({
      id: match.id, type: match.type, compLabel: match.compLabel,
      kickoffAt: match.kickoffAt,
      finishedAt: new Date(match.nextActionAt || Date.now()).toISOString(),
      home: teamView(match.sides[0].team), away: teamView(match.sides[1].team),
      homeIdx: match.homeIdx, sets: match.sets, setsWon: match.setsWon,
      report: match.report, journal: match.journal.slice(),
      /* Actions compactées (score seulement aux points) : ~3x plus léger
         en localStorage, lecture replay inchangée. */
      actions: (match.actionsLog || []).map(a => {
        const out = { t: a.t, team: a.team, text: a.text, textEn: a.textEn, dur: a.dur,
          actorId: a.actorId, court: a.court };
        if (a.t === 'point') {
          out.winner = a.winner; out.scoreAfter = a.scoreAfter; out.setsAfter = a.setsAfter;
          out.setsWonAfter = a.setsWonAfter; out.setIndexAfter = a.setIndexAfter;
        }
        return out;
      }),
      sides: match.sides.map(side => ({
        lineup: side.lineup.slice(), libero: side.libero,
        players: side.team.squad.map((pl, i) => ({ id: pl.id, name: pl.name, pos: pl.pos, number: i + 1 })),
      })),
      otherScores: (match.otherMatches || []).map(om => ({
        home: om.homeName || (state.teams[om.home] && state.teams[om.home].name),
        away: om.awayName || (state.teams[om.away] && state.teams[om.away].name),
        sets: om.sets, setsWon: om.setsWon,
      })),
    });
    state.replays = state.replays.slice(-6);
  }
  const userSide = match.homeIdx === 0 ? 0 : 1;
  const oppSide = 1 - userSide;
  const userSets = match.setsWon[userSide], oppSets = match.setsWon[oppSide];
  const userWon = userSets > oppSets;
  const oppName = match.sides[oppSide].team.name;
  const userHome = userSide === 0;

  /* Bookkeeping commun (hors amical pour palmarès/rivalités) */
  progressObjective(state, 'play', 1);
  if (userWon) progressObjective(state, 'win', 1);
  progressObjective(state, 'sets', userSets);
  if (match.type !== 'friendly') {
    recordRivalry(state, oppName, userSets, oppSets, match.type);
    state.manager.matches++;
    if (userWon) { state.manager.wins++; state.records.totalWins++; state.records.currentWinStreak++; }
    else { state.manager.losses++; state.records.totalLosses++; state.records.currentWinStreak = 0; }
    state.records.longestWinStreak = Math.max(state.records.longestWinStreak, state.records.currentWinStreak);
    const margin = match.sets.reduce((a, s2) => a + (userSide === 0 ? s2[0] - s2[1] : s2[1] - s2[0]), 0);
    if (userWon && (!state.records.biggestWin || margin > state.records.biggestWin.margin)) {
      state.records.biggestWin = { opponent: oppName, score: `${userSets}-${oppSets}`, margin, season: state.season, comp: match.type };
    }
    addJournal(state, 'result', `${match.compLabel || match.type} : ${state.club.name} ${userSets}-${oppSets} ${oppName} (${match.sets.map(s2 => s2.join('-')).join(' ')}).`);
  }
  applyMoraleAfterMatch(state, match, userWon, match.type === 'cup' || match.type.startsWith('continental') ? 2 : 0);

  if (match.type === 'league') {
    const md = state.matchday;
    const round = state.fixtures[md - 1];
    const results = [];
    for (const fx of round) {
      if (fx.home === 0 || fx.away === 0) {
        const sets = match.sets;
        results.push({ home: fx.home, away: fx.away, sets });
        addReportToSeason(state.teams[fx.home], match.report, 0);
        addReportToSeason(state.teams[fx.away], match.report, 1);
        state.teams[fx.home].teamStats.ptsFor += sets.reduce((a, s2) => a + s2[0], 0);
        state.teams[fx.home].teamStats.ptsAgainst += sets.reduce((a, s2) => a + s2[1], 0);
        state.teams[fx.away].teamStats.ptsFor += sets.reduce((a, s2) => a + s2[1], 0);
        state.teams[fx.away].teamStats.ptsAgainst += sets.reduce((a, s2) => a + s2[0], 0);
      } else {
        const om = (match.otherMatches || []).find(o => o.home === fx.home && o.away === fx.away);
        const sim = om ? { sets: om.sets, report: om.report } : simulateInstant(state.teams[fx.home], state.teams[fx.away]);
        results.push({ home: fx.home, away: fx.away, sets: sim.sets });
        addReportToSeason(state.teams[fx.home], sim.report, 0);
        addReportToSeason(state.teams[fx.away], sim.report, 1);
      }
    }
    state.results[md] = results;
    /* Finances de la journée : billetterie (domicile), sponsor, salaires */
    const wages = state.teams[0].squad.reduce((a, p) => a + p.wage, 0);
    let income = 0;
    if (state.sponsor) { income += state.sponsor.perMatch; addFinance(state, `Sponsor ${state.sponsor.name} (journée ${md})`, state.sponsor.perMatch); }
    if (userHome) {
      const gate = gateIncome(state, oppName);
      income += gate.income;
      addFinance(state, `Billetterie vs ${oppName} (${gate.attendance} spectateurs)`, gate.income);
    }
    addFinance(state, `Salaires journée ${md}`, -wages);
    addJournal(state, 'finance', `Journée ${md} : revenus ${income} €, salaires ${wages} €, budget ${state.budget} €.`);
    evolveBotsInSeason(state); /* les bots recrutent/progressent aussi en saison */
    lockerEvent(state);
    state.matchday++;
    state.nextKickoff = new Date(new Date(state.nextKickoff).getTime() + 24 * 3600 * 1000).toISOString();
    checkDeficit(state);
    if (state.matchday > 18) beginIntersaison(state);
    return;
  }

  if (match.type === 'cup') {
    const cup = state.cup;
    const roundIndex = cup.roundIndex;
    cup.history.push({ round: CUP_ROUNDS[roundIndex].name, opponent: oppName, opponentDivision: match.opponentInfo.division, sets: match.sets, won: userWon, home: userHome });
    const cupTies = (match.otherMatches || []).filter(o => o.cupTie);
    if (cupTies.length) cup.otherResults = cupTies.map(o => ({ home: o.homeName, away: o.awayName, setsWon: o.setsWon, sets: o.sets }));
    else simulateOtherCupResults(state);
    if (userHome) { const gate = gateIncome(state, oppName); addFinance(state, `Billetterie coupe vs ${oppName} (${gate.attendance} spectateurs)`, gate.income); }
    const winPrize = [2000, 3000, 5000, 8000, 12000, 20000, 40000][roundIndex];
    if (userWon && roundIndex >= CUP_ROUNDS.length - 1) {
      cup.alive = false; cup.champion = state.club.name; cup.championDivision = state.club.division;
      addFinance(state, 'Prime vainqueur de la coupe nationale', winPrize);
      state.trophies.push({ season: state.season, type: 'cup', label: `Coupe nationale — saison ${state.season}`, division: state.club.division });
      state.manager.cupWins++;
      addNews(state, `🏆 ${state.club.name} REMPORTE LA COUPE NATIONALE ! Prime ${winPrize} €.`);
    } else if (userWon) {
      addFinance(state, `Prime coupe (${CUP_ROUNDS[roundIndex].name})`, winPrize);
      cup.roundIndex++;
      const opp = drawCupOpponent(state, cup.roundIndex);
      cup.opponentTeam = opp;
      cup.opponentInfo = { name: opp.name, country: opp.country, division: opp.division, level: botLevel(opp) };
      cup.home = rng() < 0.5;
      cup.nextKickoff = kickoffForMd(state, CUP_ROUNDS[cup.roundIndex].md, CUP_HOUR);
      addNews(state, `Coupe : qualification pour les ${CUP_ROUNDS[cup.roundIndex].name} contre ${opp.name} (Division ${opp.division}), prime ${winPrize} €.`);
    } else {
      cup.alive = false; cup.eliminatedRound = CUP_ROUNDS[roundIndex].name;
      addFinance(state, 'Prime de participation coupe', 1000);
      addNews(state, `Coupe nationale : élimination en ${CUP_ROUNDS[roundIndex].name} contre ${oppName}.`);
    }
    checkDeficit(state);
    maybeFinishSeason(state);
    return;
  }

  if (match.type === 'continental1' || match.type === 'continental2') {
    const cont = state.continental;
    const stage = CONT_ROUNDS[cont.stageIndex];
    const elite = cont.comp === 'continental1';
    cont.history.push({ stage: stage.label, opponent: oppName, opponentCountry: match.opponentInfo.country, sets: match.sets, won: userWon, home: userHome });
    if (userHome) { const gate = gateIncome(state, oppName); addFinance(state, `Billetterie continentale vs ${oppName} (${gate.attendance} spectateurs)`, gate.income); }
    if (stage.stage === 'group') {
      contPoints(state, userWon ? 2 : (userSets === 2 ? 1 : 0));
      updateGroupTable(cont, state.club.name, oppName, userSets, oppSets);
      /* L'autre match de poule : pré-simulé au coup d'envoi, joué en
         simultané à 16h UTC, résultat appliqué ici (jamais avant). */
      const otherGroup = (match.otherMatches || []).find(o => o.continentalGroup);
      if (otherGroup) {
        updateGroupTable(cont, otherGroup.homeName, otherGroup.awayName, otherGroup.setsWon[0], otherGroup.setsWon[1]);
        addJournal(state, 'continental', `Poule continentale : ${otherGroup.homeName} ${otherGroup.setsWon[0]}-${otherGroup.setsWon[1]} ${otherGroup.awayName}.`);
      } else {
        const others = cont.groupTeams.filter(t => t.name !== oppName);
        if (others.length === 2) {
          const sim = simulateInstant(others[0], others[1]);
          updateGroupTable(cont, others[0].name, others[1].name, sim.setsWon[0], sim.setsWon[1]);
          addJournal(state, 'continental', `Poule continentale : ${others[0].name} ${sim.setsWon[0]}-${sim.setsWon[1]} ${others[1].name}.`);
        }
      }
      if (userWon) addFinance(state, 'Prime victoire de poule continentale', elite ? 6000 : 3000);
      if (cont.stageIndex < 2) {
        cont.stageIndex++;
        cont.opponentTeam = cont.groupTeams[cont.stageIndex];
        cont.opponentInfo = { name: cont.opponentTeam.name, country: cont.opponentTeam.country, division: cont.opponentTeam.division, level: botLevel(cont.opponentTeam) };
        cont.home = cont.stageIndex % 2 === 0;
        cont.nextKickoff = kickoffForMd(state, CONT_ROUNDS[cont.stageIndex].md, CONT_HOUR);
      } else {
        const table = sortedGroup(cont);
        const rank = table.findIndex(g => g.me) + 1;
        if (rank <= 2) {
          contPoints(state, 3);
          cont.stageIndex = 3;
          const opp = drawContinentalOpponent(state, cont.comp);
          cont.opponentTeam = opp;
          cont.opponentInfo = { name: opp.name, country: opp.country, division: opp.division, level: botLevel(opp) };
          cont.home = rank === 1;
          cont.nextKickoff = kickoffForMd(state, CONT_ROUNDS[3].md, CONT_HOUR);
          addNews(state, `Poule continentale terminée ${rank}e : quart de finale contre ${opp.name} (${opp.country}) !`);
        } else {
          cont.alive = false; cont.eliminatedStage = 'poule';
          addNews(state, `Élimination continentale en poule (${rank}e de la poule).`);
        }
      }
    } else if (userWon && stage.stage === 'finale') {
      contPoints(state, 8);
      cont.alive = false; cont.champion = state.club.name;
      const prize = elite ? 60000 : 30000;
      addFinance(state, `Prime vainqueur ${elite ? 'Ligue continentale' : 'Coupe continentale'}`, prize);
      state.trophies.push({ season: state.season, type: cont.comp, label: `${elite ? 'Ligue continentale (élite)' : 'Coupe continentale'} — saison ${state.season}`, division: state.club.division });
      state.manager.continentalTitles++;
      addNews(state, `🏆 ${state.club.name} REMPORTE ${elite ? 'LA LIGUE CONTINENTALE' : 'LA COUPE CONTINENTALE'} ! Prime ${prize} €.`);
    } else if (userWon) {
      contPoints(state, stage.stage === 'quart' ? 4 : 5);
      addFinance(state, `Prime continentale (${stage.label})`, elite ? (stage.stage === 'quart' ? 15000 : 25000) : (stage.stage === 'quart' ? 8000 : 12000));
      cont.stageIndex++;
      const opp = drawContinentalOpponent(state, cont.comp);
      cont.opponentTeam = opp;
      cont.opponentInfo = { name: opp.name, country: opp.country, division: opp.division, level: botLevel(opp) };
      cont.home = rng() < 0.5;
      cont.nextKickoff = kickoffForMd(state, CONT_ROUNDS[cont.stageIndex].md, CONT_HOUR);
      addNews(state, `Continental : qualification pour la ${CONT_ROUNDS[cont.stageIndex].label.toLowerCase()} contre ${opp.name} (${opp.country}) !`);
    } else {
      cont.alive = false; cont.eliminatedStage = stage.label;
      addNews(state, `Élimination continentale en ${stage.label.toLowerCase()} contre ${oppName}.`);
    }
    checkDeficit(state);
    maybeFinishSeason(state);
    return;
  }

  if (match.type === 'playoff') {
    state.playoff.pending = false;
    state.playoff.result = { won: userWon, opponent: oppName, sets: match.sets, kind: state.playoff.kind };
    if (userHome) { const gate = gateIncome(state, oppName); addFinance(state, `Billetterie barrage vs ${oppName} (${gate.attendance} spectateurs)`, gate.income); }
    if (userWon) {
      addFinance(state, 'Prime de barrage gagné', 10000);
      state.manager.playoffsWon++;
      addNews(state, `Barrage gagné contre ${oppName} !`);
    } else addNews(state, `Barrage perdu contre ${oppName}.`);
    checkDeficit(state);
    maybeFinishSeason(state);
    return;
  }
  /* friendly : rien d'autre */
}

function standingsOf(state) {
  const table = state.teams.map((t, i) => ({ idx: i, name: t.name, color1: t.color1, color2: t.color2, jersey: t.jersey, me: i === 0, pts: 0, w: 0, l: 0, setsW: 0, setsL: 0, ptsFor: 0, ptsAgainst: 0 }));
  for (const md in state.results) {
    for (const r of state.results[md]) {
      const sw = [r.sets.filter(s => s[0] > s[1]).length, r.sets.filter(s => s[1] > s[0]).length];
      const hp = leaguePoints(sw), ap = leaguePoints([sw[1], sw[0]]);
      table[r.home].pts += hp; table[r.away].pts += ap;
      table[r.home].setsW += sw[0]; table[r.home].setsL += sw[1];
      table[r.away].setsW += sw[1]; table[r.away].setsL += sw[0];
      table[r.home].ptsFor += r.sets.reduce((a, s) => a + s[0], 0);
      table[r.home].ptsAgainst += r.sets.reduce((a, s) => a + s[1], 0);
      table[r.away].ptsFor += r.sets.reduce((a, s) => a + s[1], 0);
      table[r.away].ptsAgainst += r.sets.reduce((a, s) => a + s[0], 0);
      if (sw[0] > sw[1]) { table[r.home].w++; table[r.away].l++; } else { table[r.away].w++; table[r.home].l++; }
    }
  }
  const penalty = state.finance ? (state.finance.pointsPenalty || 0) : 0;
  if (penalty) { table[0].pts -= penalty; table[0].penalty = penalty; }
  /* Monde en ligne : pénalités financières des autres clubs humains de la poule */
  if (Array.isArray(state.pointsPenalties)) {
    state.pointsPenalties.forEach((pen, i) => {
      if (pen && table[i] && i !== 0) { table[i].pts -= pen; table[i].penalty = pen; }
    });
  }
  table.sort((a, b) => b.pts - a.pts || (b.setsW - b.setsL) - (a.setsW - a.setsL) || (b.ptsFor - b.ptsAgainst) - (a.ptsFor - a.ptsAgainst));
  table.forEach((t, i) => t.pos = i + 1);
  return table;
}
function endSeason(state) {
  migrate(state);
  /* Appel direct avec des matchs d'intersaison en attente : on les simule
     d'abord (coupe/continental/barrage) pour ne rien perdre. */
  if (!state._forcingSeasonEnd) {
    const pending = pendingUserMatches(state).filter(m => m.type !== 'league');
    if (pending.length && state.phase === 'intersaison') {
      state._forcingSeasonEnd = true;
      try {
        for (const m of pending) {
          const still = pendingUserMatches(state).find(x => x.type === m.type);
          if (!still) continue;
          /* contourner l'heure de coup d'envoi pour la simulation forcée */
          if (m.type === 'cup') state.cup.nextKickoff = new Date(0).toISOString();
          if (m.type.startsWith('continental')) state.continental.nextKickoff = new Date(0).toISOString();
          if (m.type === 'playoff') state.playoff.nextKickoff = new Date(0).toISOString();
          const match = startMatch(state, m.type);
          skipMatch(state, match);
          state.liveMatch = null;
        }
      } finally { delete state._forcingSeasonEnd; }
    }
  }
  const finishedSeason = state.season;
  const table = state.seasonOutcome ? state.seasonOutcome.table : standingsOf(state);
  const myPos = state.seasonOutcome ? state.seasonOutcome.pos : table.find(t => t.me).pos;
  const playedDivision = state.seasonOutcome ? state.seasonOutcome.division : state.club.division;
  const country = countryByCode(state.club.country);
  forceFinishCup(state);
  const cupWon = state.cup.champion === state.club.name;
  const cupFinalist = state.cup.history.some(h => h.round === 'finale');
  const playoff = state.playoff.result;

  let division = playedDivision;
  let msg, promoted = false, relegated = false;
  if (state.bankruptcyPending) {
    division = country.divisions; relegated = division !== playedDivision;
    msg = `Reprise après faillite : ${state.club.name} repart en Division ${division}, en bas de la pyramide.`;
    state.bankruptcyPending = false;
  } else if (myPos === 1 && division > 1) { division--; promoted = true; msg = `CHAMPION ! ${state.club.name} monte en Division ${division} !`; }
  else if (myPos === 1) msg = `CHAMPION de Division 1 ! ${state.club.name} est au sommet de la pyramide !`;
  else if (myPos === 2 && playoff && playoff.kind === 'promotion' && playoff.won && division > 1) { division--; promoted = true; msg = `Barrage gagné : ${state.club.name} monte en Division ${division} !`; }
  else if (myPos >= 8 && division < country.divisions) { division++; relegated = true; msg = `Relégation en Division ${division}. Il faudra rebondir.`; }
  else if (myPos === 7 && playoff && playoff.kind === 'maintien' && !playoff.won && division < country.divisions) { division++; relegated = true; msg = `Barrage de maintien perdu : relégation en Division ${division}.`; }
  else msg = `Saison terminée à la ${myPos}e place en Division ${division}.`;

  const prize = Math.round([0, 120000, 70000, 42000, 24000, 14000][playedDivision] * (11 - myPos) / 10);
  addFinance(state, `Prime de fin de saison (${myPos}e de Division ${playedDivision})`, prize);
  addNews(state, `${msg} Prime de fin de saison : ${prize} €.`);

  /* Trophées, records, palmarès manager */
  if (myPos === 1) {
    state.trophies.push({ season: finishedSeason, type: 'league', label: `Champion de Division ${playedDivision} — saison ${finishedSeason}`, division: playedDivision });
    state.manager.titles++;
  }
  if (promoted) { state.manager.promotions++; state.trophies.push({ season: finishedSeason, type: 'promotion', label: `Montée en Division ${division} — saison ${finishedSeason}`, division }); }
  if (relegated) state.manager.relegations++;
  state.manager.seasons++;
  state.records.bestLeaguePos = state.records.bestLeaguePos == null ? myPos : Math.min(state.records.bestLeaguePos, myPos);
  const leagueWins = table.find(t => t.me) && state.results ? Object.values(state.results).flat().filter(r => (r.home === 0 || r.away === 0)).filter(r => {
    const sw = [r.sets.filter(s => s[0] > s[1]).length, r.sets.filter(s => s[1] > s[0]).length];
    return (r.home === 0 && sw[0] > sw[1]) || (r.away === 0 && sw[1] > sw[0]);
  }).length : 0;
  state.records.mostWinsSeason = Math.max(state.records.mostWinsSeason, leagueWins);

  /* Coefficients pays (saison écoulée) puis qualification de la suivante */
  updateCoefficients(state, finishedSeason);
  state.qualificationNext = computeQualification(state, myPos, playedDivision, cupWon, cupFinalist);

  /* Sponsor renégocié selon résultats / division / coupe / continental */
  const sponsorFactor = clamp(1 + (5.5 - myPos) * 0.07 + (cupWon ? 0.35 : cupFinalist ? 0.15 : 0)
    + (state.continental.champion === state.club.name ? 0.4 : state.continental.comp ? 0.1 : 0)
    + (promoted ? 0.2 : relegated ? -0.2 : 0), 0.55, 2.1);

  /* Vie du club : vieillissement, déclin, retraite, fins de contrat */
  const survivors = [];
  for (const p of state.teams[0].squad) {
    p.age++;
    p.contractSeasons = (p.contractSeasons == null ? 1 : p.contractSeasons) - 1;
    const growth = p.age < 24 ? rand(0, 3) : p.age > 32 ? rand(-3.5, -0.5) : rand(-1, 1.5);
    for (const a of ATTRS) p.attrs[a] = Math.max(5, Math.round((p.attrs[a] + growth + rand(-1, 1)) * 10) / 10);
    p.rating = ratingOf(p); p.value = valueOf(p); p.wage = wageOf(p);
    p.stats = emptyMatchStats();
    p.morale = clamp(Math.round(p.morale + (65 - p.morale) * 0.5), 0, 100);
    p.form = clamp(p.form + randi(-5, 5), 30, 85);
    p.benchStreak = 0;
    const retireChance = p.age >= 38 ? 1 : p.age >= 36 ? 0.75 : p.age >= 34 ? 0.35 : p.age >= 33 ? 0.12 : 0;
    if (rng() < retireChance) {
      addNews(state, `${p.name} (${p.age} ans) prend sa retraite sportive. Merci pour tout !`);
      addJournal(state, 'retirement', `${p.name} prend sa retraite à ${p.age} ans (note ${p.rating}).`);
      continue;
    }
    if (p.contractSeasons <= 0) {
      addNews(state, `Fin de contrat : ${p.name} quitte ${state.club.name} librement.`);
      addJournal(state, 'contract', `${p.name} part libre en fin de contrat.`);
      continue;
    }
    survivors.push(p);
  }
  state.teams[0].squad = survivors;
  /* Les jeunes du centre progressent ; nouvelle promotion chaque saison */
  for (const y of state.academy.youths) {
    y.age++;
    for (const a of ATTRS) y.attrs[a] = Math.round((y.attrs[a] + rand(1, 3.5)) * 10) / 10;
    y.rating = ratingOf(y); y.value = valueOf(y); y.wage = Math.max(30, Math.round(wageOf(y) * 0.5));
    if (y.age > 21) addJournal(state, 'academy', `${y.name} (${y.age} ans) quitte le centre de formation sans avoir été promu.`);
  }
  state.academy.youths = state.academy.youths.filter(y => y.age <= 21);
  state.season = finishedSeason + 1;
  state.club.division = division;
  fillSquad(state); /* d'abord compléter avec les jeunes existants… */
  generateYouths(state, 3); /* …puis nouvelle promotion du centre */
  state.teams[0].teamStats = { aces: 0, blocks: 0, att: 0, attKill: 0, rec: 0, recPos: 0, ptsFor: 0, ptsAgainst: 0 };

  /* Bots vivants : 7 clubs persistent (rivalités), 2 sont remplacés par des
     clubs promus/relégués ; tous évoluent vers le niveau de la division. */
  const oldBots = state.teams.slice(1);
  const shuffled = oldBots.slice().sort(() => rng() - 0.5);
  const kept = shuffled.slice(0, 7);
  const used = new Set([state.club.name, ...kept.map(t => t.name)]);
  for (const bot of kept) {
    bot.division = division;
    for (const p of bot.squad) { p.age++; p.contractSeasons = (p.contractSeasons || 2) - 1; p.stats = emptyMatchStats(); }
    bot.squad = bot.squad.filter(p => p.age < 37 && p.contractSeasons > 0);
    while (bot.squad.length < 14) {
      const comp = ['S', 'OH', 'MB', 'OPP', 'L'];
      const pos = comp.find(x => bot.squad.filter(p => p.pos === x).length < (x === 'OH' || x === 'MB' ? 4 : 2)) || pick(comp);
      bot.squad.push(makePlayer(pos, DIV_BASE[division] + (bot.trend || 0) + rand(-2, 4), rng() < 0.72 ? bot.country : pick(COUNTRIES).code));
    }
    bot.teamStats = { aces: 0, blocks: 0, att: 0, attKill: 0, rec: 0, recPos: 0, ptsFor: 0, ptsAgainst: 0 };
    evolveBotTeam(state, bot, 2);
  }
  const freshBots = [makeBotTeam(country, division, used), makeBotTeam(country, division, used)];
  state.teams = [state.teams[0], ...kept, ...freshBots];
  state.club.group = randi(1, GROUPS[division]);

  /* Nouvelle saison : calendrier 21 jours à partir du jour 1 suivant */
  const prevStart = seasonStartDate(state);
  const newStart = new Date(Date.UTC(prevStart.getUTCFullYear(), prevStart.getUTCMonth(), prevStart.getUTCDate() + 21, LEAGUE_HOUR, 0, 0));
  state.seasonStart = newStart.toISOString();
  state.nextKickoff = newStart.toISOString();
  state.fixtures = makeFixtures();
  state.results = {};
  state.matchday = 1;
  state.phase = 'league';
  state.seasonOutcome = null;
  state.playoff = { pending: false, kind: null, opponentTeam: null, opponentInfo: null, home: true, nextKickoff: null, result: null };
  state.sponsor = null;
  state.sponsorOffers = sponsorOffers(division, sponsorFactor);
  state.finance.pointsPenalty = 0;
  state.finance.penaltySeason = null;
  state.boughtPoints = { season: state.season, count: 0, cap: STAT_CAP_PER_SEASON };
  setupCup(state, false);
  setupContinental(state, state.qualificationNext);
  state.qualificationNext = null;
  const a = assistantLineup(state.teams[0].squad, state.club.country, state.teams[0].tactics.system);
  state.teams[0].tactics.lineup = a.lineup; state.teams[0].tactics.libero = a.libero;
  replenishAuctions(state);
  addJournal(state, 'season', `Saison ${state.season} : Division ${division}, poule ${state.club.group}. Coupe à 13h00 UTC, continental à 16h00 UTC, ligue à 19h00 UTC.`);
  checkDeficit(state);
}

/* ---------------- Marché aux enchères ---------------- */
function replenishAuctions(state) {
  const country = countryByCode(state.club.country);
  const active = state.auctions.filter(a => !a.done);
  let guard = 0;
  while (active.length < 8 && guard++ < 20) {
    const pos = pick(['S','OH','OH','MB','MB','OPP','L']);
    const base = DIV_BASE[state.club.division] + rand(-4, 9);
    const player = makePlayer(pos, base, rng() < 0.55 ? state.club.country : pick(COUNTRIES).code);
    const seller = botClubName(new Set());
    /* Prix de départ plafonné par rapport au budget : une enchère doit
       toujours être au moins théoriquement accessible au manager. */
    const start = Math.min(Math.round(player.value * rand(0.45, 0.7)),
      Math.max(500, Math.round((state.budget || 60000) * 0.35)));
    const auction = {
      id: uid(), player, seller, price: start, currentBid: 0, leader: null,
      endsAt: new Date(Date.now() + rand(5, 20) * 3600 * 1000).toISOString(),
      bids: [], mine: false, done: false,
    };
    state.auctions.push(auction); active.push(auction);
  }
}
function botBidStep(state) {
  for (const a of state.auctions) {
    if (a.done || a.leader === 'you') { /* les bots peuvent surenchérir sur le joueur */ }
    if (a.done) continue;
    if (new Date(a.endsAt) < new Date()) { resolveAuction(state, a); continue; }
    /* Enchère rationnelle : plafond près de la valeur, selon besoin et rapport qualité-prix */
    const cap = a.player.value * rand(0.85, 1.08);
    const current = Math.max(a.price, a.currentBid);
    if (current >= cap) continue;
    const chance = a.mine ? 0.5 : 0.32;
    if (rng() < chance) {
      const amount = Math.round(current * rand(1.04, 1.12));
      if (amount <= cap * 1.05) {
        a.currentBid = amount;
        a.leader = botClubName(new Set());
        a.bids.push({ by: a.leader, amount, at: new Date().toISOString() });
      }
    }
  }
  state.auctions = state.auctions.filter(a => !a.done || (Date.now() - new Date(a.endsAt).getTime() < 3600 * 1000));
  replenishAuctions(state);
}
function resolveAuction(state, a) {
  a.done = true;
  if (a.mine) {
    if (a.leader && a.leader !== 'you' && a.currentBid > 0) {
      state.budget += a.currentBid;
      state.teams[0].squad = state.teams[0].squad.filter(p => p.id !== a.player.id);
      addNews(state, `${a.player.name} vendu à ${a.leader} pour ${a.currentBid} €.`);
      const t = state.teams[0].tactics;
      if (t.lineup.includes(a.player.id) || t.libero === a.player.id) {
        const as = assistantLineup(state.teams[0].squad, state.club.country, t.system);
        t.lineup = as.lineup; t.libero = as.libero;
      }
    } else state.news.unshift(`Aucune enchère pour ${a.player.name}, il reste au club.`);
  } else if (a.leader === 'you' && a.currentBid > 0) {
    if (state.budget >= a.currentBid) {
      state.budget -= a.currentBid;
      a.player.stats = emptyMatchStats();
      state.teams[0].squad.push(a.player);
      a.player.contractSeasons = randi(2, 3); addNews(state, `${a.player.name} rejoint ${state.club.name} pour ${a.currentBid} € !`);
    } else state.news.unshift(`Budget insuffisant pour finaliser le transfert de ${a.player.name}.`);
  }
  state.news = state.news.slice(0, 12);
}

/* ---------------- Quotidien / rattrapage ---------------- */
function ensureDaily(state, opts) {
  const shared = !!(opts && opts.shared); /* monde en ligne : le serveur simule, pas le quotidien solo */
  migrate(state);
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  /* Résumé « pendant ton absence » : événements journalisés depuis la
     dernière visite si elle date de plus de 12 h. */
  if (state.lastSeenAt && now.getTime() - new Date(state.lastSeenAt).getTime() > 12 * 3600 * 1000) {
    state.absenceSummary = {
      since: state.lastSeenAt, until: now.toISOString(),
      events: (state.journal || []).filter(e => e.at > state.lastSeenAt),
    };
  }
  if (state.lastDaily !== today) {
    if (state.lastDaily) {
      const yesterday = new Date(now.getTime() - 24 * 3600 * 1000).toISOString().slice(0, 10);
      state.loginStreak = state.lastDaily === yesterday ? (state.loginStreak || 0) + 1 : 1;
      const reward = DAILY_CREDITS + (state.loginStreak >= 7 ? 5 : state.loginStreak >= 3 ? 2 : 0);
      state.credits += reward;
      addJournal(state, 'login', `Récompense de connexion quotidienne : +${reward} crédits (série de ${state.loginStreak} jour(s)).`);
      state.news.unshift(`+${reward} crédits quotidiens (série de ${state.loginStreak} jour(s)).`);
      state.news = state.news.slice(0, 12);
    } else state.loginStreak = 1;
    state.lastDaily = today;
    state.trainDoneToday = false;
    state.objectives.dailyDate = today;
    state.objectives.daily = dailyObjectives();
    const wk = weekKeyOf(now);
    if (state.objectives.weekKey !== wk) { state.objectives.weekKey = wk; state.objectives.weekly = weeklyObjectives(); }
  }
  if (!shared) botBidStep(state); /* enchères partagées résolues par le serveur */
  /* Officiels à l'heure de l'horloge : démarrage auto au coup d'envoi,
     reprise à l'état réel si l'app était fermée, résultat + replay si le
     match s'est terminé pendant l'absence (plusieurs jours possibles,
     traités dans l'ordre chronologique). */
  if (!shared) syncOfficialMatches(state, Date.now());
  if (!shared) advanceBackgroundCup(state);
  checkDeficit(state);
  state.lastSeenAt = now.toISOString();
  /* Le résumé d'absence inclut les événements qui viennent d'être simulés */
  if (state.absenceSummary) {
    state.absenceSummary.events = (state.journal || []).filter(e => e.at > state.absenceSummary.since);
    state.absenceSummary.until = new Date().toISOString();
  }
}

/* ---------------- Actions du joueur ---------------- */
const TRAIN_AXES = {
  serve: ['servePow','serveAcc'], reception: ['reception','defense'], setting: ['setAcc','setTempo'],
  set: ['setAcc','setTempo'], attack: ['attPow','attAcc'], block: ['blockRead','blockTime'],
  defense: ['defense','reception'], physical: ['endurance','composure'], mental: ['composure','endurance'],
};
function train(state, axis) {
  const attrs = TRAIN_AXES[axis];
  if (!attrs) throw new Error('Axe invalide');
  if (state.trainDoneToday) {
    if (state.credits < 10) throw new Error('Entraînement déjà fait aujourd\'hui (10 crédits pour une session extra)');
    state.credits -= 10;
  }
  for (const p of state.teams[0].squad) {
    const gain = (p.age < 24 ? rand(0.5, 1.4) : rand(0.2, 0.9));
    for (const a of attrs) p.attrs[a] = Math.round((p.attrs[a] + gain) * 10) / 10;
    p.form = clamp(p.form + randi(1, 5), 0, 100);
    p.rating = ratingOf(p); p.value = valueOf(p); p.wage = wageOf(p);
  }
  state.trainDoneToday = true;
  progressObjective(state, 'train', 1);
  addJournal(state, 'train', `Entraînement ${axis} effectué.`);
  return 'Entraînement terminé : +' + axis;
}
/* Assainit un plan K1/K2 venu du client : champs connus seulement,
   valeurs bornées. Toute valeur hors domaine est rejetée (anti-triche). */
function sanitizePlan(plan, base) {
  if (plan == null) return base;
  if (typeof plan !== 'object' || Array.isArray(plan)) throw new Error('Plan tactique invalide');
  const out = { ...base, distribution: { ...(base.distribution || {}) } };
  if (plan.serveRisk != null) {
    if (!Number.isInteger(plan.serveRisk) || plan.serveRisk < 1 || plan.serveRisk > 5) throw new Error('Risque au service invalide (1 à 5)');
    out.serveRisk = plan.serveRisk;
  }
  if (plan.serveTarget != null) {
    if (!['weak', 'libero', 'oh'].includes(plan.serveTarget)) throw new Error('Cible du service invalide');
    out.serveTarget = plan.serveTarget;
  }
  if (plan.recFormation != null) {
    if (![3, 4].includes(plan.recFormation)) throw new Error('Formation de réception invalide (3 ou 4)');
    out.recFormation = plan.recFormation;
  }
  if (plan.tempo != null) {
    if (!Number.isInteger(plan.tempo) || plan.tempo < 1 || plan.tempo > 3) throw new Error('Tempo invalide (1 à 3)');
    out.tempo = plan.tempo;
  }
  if (plan.block != null) {
    if (!['read', 'commit'].includes(plan.block)) throw new Error('Mode de bloc invalide');
    out.block = plan.block;
  }
  if (plan.distribution != null) {
    if (typeof plan.distribution !== 'object' || Array.isArray(plan.distribution)) throw new Error('Distribution invalide');
    for (const k of ['oh', 'mb', 'opp', 'pipe']) {
      if (plan.distribution[k] == null) continue;
      const v = plan.distribution[k];
      if (typeof v !== 'number' || !isFinite(v) || v < 0 || v > 100) throw new Error('Distribution invalide (0 à 100)');
      out.distribution[k] = v;
    }
    const total = ['oh','mb','opp','pipe'].reduce((a, k) => a + (out.distribution[k] || 0), 0);
    if (total <= 0) throw new Error('Distribution invalide (total nul)');
  }
  return out;
}
function applyTactics(state, input) {
  if (!input || typeof input !== 'object') throw new Error('Tactique invalide');
  const squad = state.teams[0].squad;
  const ids = new Set(squad.map(p => p.id));
  if (!Array.isArray(input.lineup) || input.lineup.length !== 6 || !input.lineup.every(id => ids.has(id))) throw new Error('Six de départ invalide');
  if (!ids.has(input.libero)) throw new Error('Libéro invalide');
  if (input.system != null && !['5-1', '6-2'].includes(input.system)) throw new Error('Système invalide (5-1 ou 6-2)');
  const t = state.teams[0].tactics;
  const trial = { lineup: input.lineup, libero: input.libero };
  if (foreignersOnCourt(squad, trial, state.club.country) > 3) throw new Error('Quota dépassé : 3 étrangers maximum parmi les 7 sur le terrain');
  if (new Set(input.lineup).size !== 6) throw new Error('Six de départ invalide (doublon)');
  if (input.lineup.includes(input.libero)) throw new Error('Libéro invalide');
  const k1 = sanitizePlan(input.k1, t.k1), k2 = sanitizePlan(input.k2, t.k2);
  t.lineup = input.lineup.slice(); t.libero = input.libero;
  if (input.system) t.system = input.system;
  t.k1 = k1; t.k2 = k2;
}
function matchTactics(state, match, input) {
  /* Tactique en direct autorisée pendant un officiel, mais jamais après
     le coup de sifflet final de l'horloge (replay non modifiable).
     Effet au prochain échange : le rallye en cours (déjà généré/révélé)
     n'est jamais modifié. Validation complète avant toute mutation. */
  if (isOfficialType(match.type)) syncMatchToClock(state, match, Date.now());
  if (match.done) throw new Error('Match terminé : tactique non modifiable');
  if (!input || typeof input !== 'object') throw new Error('Tactique invalide');
  const userSideIdx = match.homeIdx === 0 ? 0 : 1;
  const side = match.sides[userSideIdx];
  const squad = side.team.squad;
  const settings = side.settings || match.settings;
  let newK1 = null, newK2 = null, newSystem = null;
  if (input.settings) {
    if (input.settings.system != null && !['5-1', '6-2'].includes(input.settings.system)) throw new Error('Système invalide (5-1 ou 6-2)');
    newK1 = sanitizePlan(input.settings.k1, settings.k1);
    newK2 = sanitizePlan(input.settings.k2, settings.k2);
    newSystem = input.settings.system || null;
  }
  if (input.timeout && side.timeoutsUsed >= 2) throw new Error('Plus de temps mort dans ce set');
  let newLineup = null, newLibero = null, subsCost = 0;
  if (input.lineupFull) {
    /* Assistant / feuille complète en direct : les entrants dans les 7
       comptent comme changements du set (libéro entrant excepté, comme
       un échange de libéro), quota étrangers vérifié. */
    const lf = input.lineupFull;
    if (!Array.isArray(lf.lineup) || lf.lineup.length !== 6 || new Set(lf.lineup).size !== 6) throw new Error('Six de départ invalide');
    if (![...lf.lineup, lf.libero].every(id => squad.some(pl => pl.id === id))) throw new Error('Joueur inconnu');
    if (lf.lineup.includes(lf.libero)) throw new Error('Libéro invalide');
    if (foreignersOnCourt(squad, lf, state.club.country) > 3) throw new Error('Changement interdit : quota de 3 étrangers parmi les 7');
    const current7 = new Set([...side.lineup, side.libero]);
    subsCost = [...lf.lineup, lf.libero].filter(id => !current7.has(id) && id !== lf.libero).length;
    if (side.subsUsed + subsCost > 6) throw new Error('6 changements maximum par set');
    newLineup = lf.lineup.slice(); newLibero = lf.libero;
  } else if (input.subOut && input.subIn) {
    const isLiberoSwap = input.subOut === side.libero || input.subIn === side.libero;
    if (!isLiberoSwap && side.subsUsed >= 6) throw new Error('6 changements maximum par set');
    newLineup = side.lineup.map(id => id === input.subOut ? input.subIn : id);
    newLibero = side.libero === input.subOut ? input.subIn : side.libero;
    if (new Set([...newLineup, newLibero]).size !== 7) throw new Error('Changement invalide');
    if (![...newLineup, newLibero].every(id => squad.some(pl => pl.id === id))) throw new Error('Joueur inconnu');
    const trial = { lineup: newLineup, libero: newLibero };
    if (foreignersOnCourt(squad, trial, state.club.country) > 3) throw new Error('Changement interdit : quota de 3 étrangers parmi les 7');
    subsCost = isLiberoSwap ? 0 : 1;
  }
  if (newK1) { settings.k1 = newK1; settings.k2 = newK2; }
  if (newSystem) settings.system = newSystem;
  if (match.settings && settings !== match.settings) {
    match.settings.k1 = settings.k1; match.settings.k2 = settings.k2;
    if (newSystem) match.settings.system = newSystem;
  }
  if (input.timeout) {
    side.timeoutsUsed++;
    match.journal.push(`Temps mort ${side.team.name}`);
  }
  if (newLineup) {
    const changed = newLineup.join() !== side.lineup.join() || newLibero !== side.libero;
    side.lineup = newLineup; side.libero = newLibero;
    side.subsUsed += subsCost;
    if (changed && input.lineupFull) match.journal.push(`Composition ajustée (${side.team.name})`);
    else if (changed) {
      const pIn = squad.find(pl => pl.id === input.subIn), pOut = squad.find(pl => pl.id === input.subOut);
      match.journal.push(`Changement : ${pIn.name} remplace ${pOut.name}`);
    }
  }
}
/* Horodate un rallye généré : chaque action démarre à nextActionAt puis
   dure `dur` ms. C'est cette chronologie que l'horloge réelle révèle. */
function stampRally(match, actions) {
  for (const a of actions) {
    a.at = match.nextActionAt;
    a.scoreAfter = match.score.slice(); a.setsAfter = match.sets.map(x => x.slice());
    a.setsWonAfter = match.setsWon.slice(); a.setIndexAfter = match.setIndex;
    match.nextActionAt += a.dur || 800;
    if (!match.actionsLog) match.actionsLog = [];
    match.actionsLog.push(a);
  }
  return actions;
}
function revealAction(state, match, action) {
  match.lastCourt = action.court || match.lastCourt;
  if (action.t === 'point') {
    applyPoint(state, match, action.winner);
    action.scoreAfter = match.score.slice(); action.setsAfter = match.sets.map(x => x.slice());
    action.setsWonAfter = match.setsWon.slice(); action.setIndexAfter = match.setIndex;
    match.journal.push(`${action.text} (${match.sets.map(x => x.join('-')).join(' ')} ${match.score.join('-')})`);
  }
}
/* Officiel : révèle uniquement les actions dont l'heure réelle est venue.
   Appeler en boucle rapide ne donne rien de plus ; fermer/rouvrir reprend
   exactement à l'état de l'horloge. Retourne les actions nouvellement dues. */
function syncMatchToClock(state, match, nowMs) {
  const due = [];
  if (!match || match.done) return { actions: due, done: !!(match && match.done), report: match && match.report };
  const now = nowMs == null ? Date.now() : nowMs;
  let guard = 0;
  while (!match.done && guard++ < 4000) {
    if (!match.queue.length) match.queue = stampRally(match, genRally(state, match));
    const next = match.queue[0];
    if (next.at > now) break;
    match.queue.shift();
    revealAction(state, match, next);
    due.push(next);
  }
  return { actions: due, done: match.done, report: match.done ? match.report : undefined,
    nextActionAt: match.done ? null : (match.queue.length ? match.queue[0].at : match.nextActionAt),
    serverNow: now };
}
/* Démarrage automatique des officiels dus + reprise horloge, dans l'ordre
   chronologique (coupe 13h puis continental 16h puis ligue 19h le même
   jour, plusieurs jours d'absence possibles). Un amical en cours est
   interrompu si un officiel démarre : l'officiel a priorité, simultané. */
function syncOfficialMatches(state, nowMs) {
  migrate(state);
  const now = nowMs == null ? Date.now() : nowMs;
  const finished = [];
  let guard = 0;
  while (guard++ < 120) {
    const live = state.liveMatch;
    if (live && !live.done) {
      if (isOfficialType(live.type)) {
        syncMatchToClock(state, live, now);
        if (!live.done) break;
        finished.push(live.id);
        state.liveMatch = null;
        continue;
      }
      const dueOfficial = pendingUserMatches(state)
        .some(m => isOfficialType(m.type) && new Date(m.date).getTime() <= now);
      if (!dueOfficial) break;
      addJournal(state, 'match', 'Amical interrompu : coup d\'envoi officiel, toutes les équipes jouent en simultané.');
      state.liveMatch = null;
      continue;
    }
    if (live && live.done) state.liveMatch = null;
    const due = pendingUserMatches(state)
      .filter(m => isOfficialType(m.type) && new Date(m.date).getTime() <= now);
    if (!due.length) break;
    const match = startMatch(state, due[0].type); /* sync horloge incluse */
    if (match.done) {
      finished.push(match.id);
      if (state.liveMatch === match) state.liveMatch = null;
      continue;
    }
    break; /* officiel en direct, à l'heure réelle */
  }
  return { liveMatch: state.liveMatch || null, finished };
}
function advanceMatch(state, match, mode) {
  if (match.done) return { actions: [], done: true, report: match.report };
  /* Officiel : le mode 'point' (avance rapide) n'existe pas, seule
     l'horloge révèle les actions. */
  if (isOfficialType(match.type)) return syncMatchToClock(state, match, Date.now());
  if (!match.queue.length) match.queue = stampRally(match, genRally(state, match));
  if (mode === 'point') {
    const actions = match.queue; match.queue = [];
    actions.forEach(a => { match.lastCourt = a.court || match.lastCourt; });
    const point = actions[actions.length - 1];
    applyPoint(state, match, point.winner);
    point.scoreAfter = match.score.slice(); point.setsAfter = match.sets.map(x => x.slice());
    point.setsWonAfter = match.setsWon.slice(); point.setIndexAfter = match.setIndex;
    match.journal.push(`${point.text} (${match.sets.map(x => x.join('-')).join(' ')} ${match.score.join('-')})`);
    return { actions: [point], done: match.done, report: match.done ? match.report : undefined };
  }
  const action = match.queue.shift();
  revealAction(state, match, action);
  return { actions: [action], done: match.done, report: match.done ? match.report : undefined };
}
function skipMatch(state, match) {
  /* Officiel : passer est impossible tant que l'horloge n'a pas atteint la
     fin. Si le match est déjà terminé à l'heure réelle (absence), ceci
     calcule le résultat et le replay, sans rien accélérer. */
  if (isOfficialType(match.type)) {
    const r = syncMatchToClock(state, match, Date.now());
    if (!match.done) throw new Error('Match officiel en direct : impossible de passer ou d\'accélérer, reprise à l\'heure réelle');
    return { done: true, report: match.report, actions: r.actions };
  }
  let guard = 0;
  while (!match.done && guard++ < 500) {
    if (match.queue.length) {
      const point = match.queue[match.queue.length - 1];
      match.queue = [];
      match.lastCourt = point.court || match.lastCourt;
      applyPoint(state, match, point.winner);
    } else {
      const actions = stampRally(match, genRally(state, match));
      match.lastCourt = actions[actions.length - 1].court || match.lastCourt;
      applyPoint(state, match, actions[actions.length - 1].winner);
    }
  }
  return { done: true, report: match.report };
}

/* ---------------- Consultation des autres poules ---------------- */
function browseLeague(state, countryCode, division, group) {
  const country = countryByCode(countryCode);
  if (!country) throw new Error('Pays invalide');
  division = clamp(parseInt(division) || country.divisions, 1, country.divisions);
  const groups = GROUPS[division];
  group = clamp(parseInt(group) || 1, 1, groups);
  if (state && countryCode === state.club.country && division === state.club.division && group === state.club.group) {
    return { country: countryCode, division, group, divisions: country.divisions, groups, standings: standingsOf(state) };
  }
  const played = state ? Math.min(18, state.matchday - 1) : 0;
  const r = seededRng(hashSeed(`${countryCode}-${division}-${group}-${state ? state.season : 1}`));
  const used = new Set();
  const saveRng = rng; rng = r;
  const rows = [];
  for (let i = 0; i < 10; i++) {
    const strength = 1 - i / 12 + r() * 0.12;
    const w = Math.round(played * clamp(strength * 0.85, 0.05, 0.95));
    rows.push({
      name: botClubName(used), color1: randomColor(), color2: randomColor(), jersey: Math.floor(r() * 6),
      me: false, pts: Math.round(w * 2.6 + (played - w) * 0.4), w, l: played - w,
      setsW: Math.round(w * 3 + (played - w) * 1.1), setsL: Math.round((played - w) * 3 + w * 1.1),
    });
  }
  rng = saveRng;
  rows.sort((a, b) => b.pts - a.pts);
  rows.forEach((row, i) => row.pos = i + 1);
  return { country: countryCode, division, group, divisions: country.divisions, groups, standings: rows };
}

/* =====================================================================
   CALENDRIER DE SAISON (3 semaines = 21 jours, tout en UTC)
   - Championnat : journées 1..18, un match par jour à 19h00 UTC.
   - Coupe nationale (élimination directe, 7 tours) à 13h00 UTC les jours
     de championnat 2, 5, 8, 11, 14, 17 (64es -> demi-finale), finale le
     jour 19 (intersaison) à 13h00 UTC. Le championnat du même jour reste
     à 19h00 UTC : aucun conflit.
   - Compétitions continentales (élite + seconde coupe) à 16h00 UTC :
     poule de 4 (aller simple) jours 3, 6, 9 ; quart jour 12 ; demi
     jour 15 ; finale jour 20 (intersaison) à 16h00 UTC.
   - Barrages montée/maintien : jour 20 à 13h00 UTC (avant la finale
     continentale de 16h00, aucun conflit).
   - Jour 21 : repos / mercato, nouvelle saison le lendemain (jour 1).
   ===================================================================== */
const SCHEMA_VERSION = 2;
const CUP_ROUNDS = [
  { md: 2, name: '64es de finale' }, { md: 5, name: '32es de finale' },
  { md: 8, name: '16es de finale' }, { md: 11, name: '8es de finale' },
  { md: 14, name: 'quart de finale' }, { md: 17, name: 'demi-finale' },
  { md: 19, name: 'finale' },
];
const CUP_HOUR = 13, LEAGUE_HOUR = 19, CONT_HOUR = 16, PLAYOFF_HOUR = 13;
const CONT_ROUNDS = [
  { md: 3, stage: 'group', label: 'Poule — match 1' },
  { md: 6, stage: 'group', label: 'Poule — match 2' },
  { md: 9, stage: 'group', label: 'Poule — match 3' },
  { md: 12, stage: 'quart', label: 'Quart de finale' },
  { md: 15, stage: 'demi', label: 'Demi-finale' },
  { md: 20, stage: 'finale', label: 'Finale' },
];
const STADIUM_LEVELS = [1500, 3000, 5000, 8000, 12000, 18000, 25000];
const TICKET_PRICE = [0, 18, 15, 12, 10, 8]; /* par division */
const STAT_CAP_PER_SEASON = 40; /* points d'attribut achetables max / saison */
const DAILY_CREDITS = 5;

function seasonStartDate(state) {
  if (state.seasonStart) return new Date(state.seasonStart);
  const d = new Date(state.nextKickoff);
  d.setUTCDate(d.getUTCDate() - (state.matchday - 1));
  return d;
}
/* Coup d'envoi du jour `md` de la saison (md 19/20 = intersaison) à `hour` UTC. */
function kickoffForMd(state, md, hour) {
  const base = seasonStartDate(state);
  const d = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate() + (md - 1), hour, 0, 0));
  return d.toISOString();
}

/* ---------------- Journal daté, news, finances ---------------- */
function addJournal(state, type, text) {
  if (!state.journal) state.journal = [];
  state.journal.push({ at: new Date().toISOString(), type, text });
  if (state.journal.length > 120) state.journal = state.journal.slice(-120);
}
function addNews(state, text) {
  state.news.unshift(text);
  state.news = state.news.slice(0, 12);
  addJournal(state, 'news', text);
}
function addFinance(state, label, amount) {
  state.budget += Math.round(amount);
  if (!state.finance) state.finance = { history: [], debtLevel: 0, pointsPenalty: 0 };
  state.finance.history.push({ at: new Date().toISOString(), label, amount: Math.round(amount), balance: state.budget });
  if (state.finance.history.length > 60) state.finance.history = state.finance.history.slice(-60);
  return state.budget;
}
/* Déficit : conséquences graduées.
   > -20 000 € : avertissement. <= -20 000 : vente forcée du mieux payé
   (70 % de sa valeur). <= -50 000 : -3 points au classement (1x/saison).
   <= -100 000 : faillite, budget relancé à 25 000 € et reprise en bas de
   pyramide à la fin de la saison. */
function checkDeficit(state) {
  migrate(state);
  const fin = state.finance;
  if (state.budget >= 0) { fin.debtLevel = 0; return 0; }
  let level = state.budget <= -100000 ? 4 : state.budget <= -50000 ? 3 : state.budget <= -20000 ? 2 : 1;
  if (level > fin.debtLevel) {
    if (level === 1) addNews(state, `Avertissement financier : budget négatif (${state.budget} €). Redresse la barre !`);
    if (level >= 2 && fin.forcedSaleSeason !== state.season && state.teams[0].squad.length > 10) {
      fin.forcedSaleSeason = state.season;
      const best = state.teams[0].squad.slice().sort((a, b) => b.wage - a.wage)[0];
      const price = Math.round(best.value * 0.7);
      state.teams[0].squad = state.teams[0].squad.filter(p => p.id !== best.id);
      addFinance(state, `Vente forcée de ${best.name} (déficit)`, price);
      addNews(state, `Vente forcée : ${best.name}, le mieux payé, part pour ${price} € pour éponger le déficit.`);
      const t = state.teams[0].tactics;
      if (t.lineup.includes(best.id) || t.libero === best.id) {
        const as = assistantLineup(state.teams[0].squad, state.club.country, t.system);
        t.lineup = as.lineup; t.libero = as.libero;
      }
    }
    if (level >= 3 && fin.penaltySeason !== state.season) {
      fin.penaltySeason = state.season;
      fin.pointsPenalty = (fin.pointsPenalty || 0) + 3;
      addNews(state, 'Pénalité financière : -3 points au classement de ligue cette saison.');
    }
    if (level >= 4) {
      state.bankruptcyPending = true;
      state.sponsor = null;
      addFinance(state, 'Faillite : reprise du club par la ligue', 25000 - state.budget);
      addNews(state, 'FAILLITE ! La ligue reprend le club : budget relancé à 25 000 €, reprise en bas de la pyramide en fin de saison.');
    }
  }
  fin.debtLevel = state.budget >= 0 ? 0 : level;
  return fin.debtLevel;
}

/* ---------------- Stade / billetterie ---------------- */
function stadiumUpgradeCost(state) {
  const lvl = state.stadium.level;
  if (lvl >= STADIUM_LEVELS.length) return null;
  return Math.round((STADIUM_LEVELS[lvl] - STADIUM_LEVELS[lvl - 1]) * 14 * (1 + (lvl - 1) * 0.25));
}
function upgradeStadium(state) {
  migrate(state);
  const cost = stadiumUpgradeCost(state);
  if (cost == null) throw new Error('Stade déjà au niveau maximum');
  if (state.budget < cost) throw new Error(`Budget insuffisant : agrandissement ${cost} €`);
  addFinance(state, 'Agrandissement du stade', -cost);
  state.stadium.level++;
  state.stadium.capacity = STADIUM_LEVELS[state.stadium.level - 1];
  addNews(state, `Stade agrandi : capacité ${state.stadium.capacity} places.`);
  return { capacity: state.stadium.capacity, level: state.stadium.level, cost, nextCost: stadiumUpgradeCost(state) };
}
function gateIncome(state, oppName) {
  const div = state.club.division;
  const rivalry = state.rivalries && oppName ? state.rivalries[oppName] : null;
  const formBonus = clamp((state.records ? state.records.currentWinStreak : 0) * 0.02, 0, 0.12);
  const fill = clamp(0.45 + (5 - div) * 0.09 + formBonus + (rivalry && rivalry.played >= 3 ? 0.08 : 0) + rand(-0.05, 0.05), 0.15, 0.98);
  const attendance = Math.round(state.stadium.capacity * fill);
  const income = attendance * TICKET_PRICE[div];
  return { attendance, fill: Math.round(fill * 100) / 100, ticketPrice: TICKET_PRICE[div], income };
}

/* ---------------- Objectifs quotidiens / hebdomadaires ---------------- */
function dailyObjectives() {
  return [
    { id: 'd_train', type: 'train', label: 'Faire un entraînement', target: 1, progress: 0, reward: 3, done: false },
    { id: 'd_play', type: 'play', label: 'Jouer un match', target: 1, progress: 0, reward: 3, done: false },
    { id: 'd_win', type: 'win', label: 'Gagner un match', target: 1, progress: 0, reward: 5, done: false },
  ];
}
function weeklyObjectives() {
  return [
    { id: 'w_win3', type: 'win', label: 'Gagner 3 matchs cette semaine', target: 3, progress: 0, reward: 15, done: false },
    { id: 'w_train3', type: 'train', label: 'S\'entraîner 3 fois cette semaine', target: 3, progress: 0, reward: 10, done: false },
    { id: 'w_sets9', type: 'sets', label: 'Remporter 9 sets cette semaine', target: 9, progress: 0, reward: 12, done: false },
  ];
}
function weekKeyOf(date) {
  const d = new Date(date);
  const jan1 = Date.UTC(d.getUTCFullYear(), 0, 1);
  return d.getUTCFullYear() + '-W' + Math.floor((d.getTime() - jan1) / (7 * 24 * 3600 * 1000));
}
function progressObjective(state, type, amount) {
  if (!state.objectives) return;
  for (const list of [state.objectives.daily, state.objectives.weekly]) {
    for (const o of list || []) {
      if (o.type !== type || o.done) continue;
      o.progress = Math.min(o.target, o.progress + (amount || 1));
      if (o.progress >= o.target) {
        o.done = true;
        state.credits += o.reward;
        addJournal(state, 'objective', `Objectif réussi : ${o.label} (+${o.reward} crédits).`);
        state.news.unshift(`Objectif réussi : ${o.label} (+${o.reward} crédits).`);
        state.news = state.news.slice(0, 12);
      }
    }
  }
}

/* ---------------- Migration / initialisation schéma v2 ----------------
   Idempotente, sans perte : ajoute tous les champs v2 aux anciennes
   parties (budget, effectif, classement, enchères inchangés). */
function migrate(state) {
  if (!state || state._migrating) return state;
  state._migrating = true;
  try {
    const country = countryByCode(state.club.country);
    if (!state.seasonStart) state.seasonStart = seasonStartDate(state).toISOString();
    if (!state.phase) state.phase = state.matchday > 18 ? 'intersaison' : 'league';
    if (!state.stadium) state.stadium = { capacity: STADIUM_LEVELS[0], level: 1 };
    if (!state.finance) state.finance = { history: [], debtLevel: 0, pointsPenalty: 0, penaltySeason: null };
    if (state.finance.pointsPenalty == null) state.finance.pointsPenalty = 0;
    if (!state.journal) state.journal = [];
    if (!state.rivalries) state.rivalries = {};
    if (!state.trophies) state.trophies = [];
    if (!state.records) state.records = { bestLeaguePos: null, mostWinsSeason: 0, longestWinStreak: 0, currentWinStreak: 0, totalWins: 0, totalLosses: 0, biggestWin: null };
    if (!state.manager) state.manager = { seasons: 0, matches: 0, wins: 0, losses: 0, titles: 0, promotions: 0, relegations: 0, cupWins: 0, continentalTitles: 0, playoffsWon: 0 };
    if (!state.academy) state.academy = { level: 1, youths: [] };
    if (!state.boughtPoints) state.boughtPoints = { season: state.season, count: 0, cap: STAT_CAP_PER_SEASON };
    if (state.boughtPoints.season !== state.season) state.boughtPoints = { season: state.season, count: 0, cap: STAT_CAP_PER_SEASON };
    if (!state.objectives) state.objectives = { dailyDate: null, weekKey: null, daily: dailyObjectives(), weekly: weeklyObjectives() };
    if (state.loginStreak == null) state.loginStreak = 0;
    if (state.bankruptcyPending == null) state.bankruptcyPending = false;
    if (!state.continentalChampions) state.continentalChampions = [];
    /* Joueurs : contrats et compteurs */
    for (const team of state.teams) {
      if (team.bot) {
        if (team.budget == null) team.budget = randi(20000, 90000);
        if (team.trend == null) team.trend = rand(-3, 3);
        if (!team.division) team.division = state.club.division;
      }
      for (const p of team.squad) {
        if (p.contractSeasons == null) p.contractSeasons = randi(1, 4);
        if (p.boughtPoints == null) p.boughtPoints = 0;
        if (p.matchesPlayed == null) p.matchesPlayed = 0;
        if (p.benchStreak == null) p.benchStreak = 0;
        if (p.morale == null) p.morale = 65;
      }
    }
    if (!Array.isArray(state.replays)) state.replays = [];
    /* Migration officiel en cours (ancienne version, sans chronologie) :
       reprise au score actuel, prochaine action maintenant — aucun saut,
       aucune accélération possible ensuite, partie conservée sans perte. */
    if (state.liveMatch && isOfficialType(state.liveMatch.type) && state.liveMatch.nextActionAt == null) {
      const m = state.liveMatch;
      m.official = true;
      if (!m.kickoffAt) {
        const pending = pendingUserMatches(state).find(x => x.type === m.type);
        m.kickoffAt = pending ? pending.date : new Date().toISOString();
      }
      m.startedAt = m.kickoffAt;
      m.nextActionAt = Date.now();
      if (!Array.isArray(m.actionsLog)) m.actionsLog = [];
      let at = m.nextActionAt;
      for (const a of (m.queue || [])) { a.at = at; at += a.dur || 800; m.actionsLog.push(a); }
      m.nextActionAt = at;
      for (const om of (m.otherMatches || [])) {
        if (!om.pointTimes && om.pointSeq) om.pointTimes = om.pointSeq.map((_, i) => i * 3700);
        if (!om.homeName && state.teams[om.home]) om.homeName = state.teams[om.home].name;
        if (!om.awayName && state.teams[om.away]) om.awayName = state.teams[om.away].name;
      }
      if (!m.lastCourt && m.sides) m.lastCourt = courtSnapshot(m, 'rally');
    }
    if (!state.coefficients) state.coefficients = initCoefficients(country.continent, state.season);
    if (!state.cup) setupCup(state, true);
    if (!state.continental) setupContinental(state, state.qualificationNext || null);
    if (!state.playoff) state.playoff = { pending: false, kind: null, opponentTeam: null, opponentInfo: null, home: true, nextKickoff: null, result: null };
    if (!state.academy.youths.length && !state.academy._seeded) {
      state.academy._seeded = true;
      for (let i = 0; i < 3; i++) state.academy.youths.push(makeYouth(state));
    }
    state.version = SCHEMA_VERSION;
  } finally { delete state._migrating; }
  return state;
}
function markSeen(state) {
  state.absenceSummary = null;
  state.lastSeenAt = new Date().toISOString();
}

/* ---------------- Contrats, académie, stats achetables ---------------- */
function renewalCost(player, seasons) { return Math.round(player.wage * (seasons || 2) * 3); }
function renewContract(state, playerId, seasons) {
  migrate(state);
  seasons = clamp(parseInt(seasons) || 2, 1, 4);
  const p = state.teams[0].squad.find(x => x.id === playerId);
  if (!p) throw new Error('Joueur introuvable dans l\'effectif');
  if (p.contractSeasons + seasons > 6) throw new Error('Contrat maximum : 6 saisons restantes');
  const cost = renewalCost(p, seasons);
  if (state.budget < cost) throw new Error(`Budget insuffisant : prime de renouvellement ${cost} €`);
  addFinance(state, `Renouvellement ${p.name} (+${seasons} saison${seasons > 1 ? 's' : ''})`, -cost);
  p.contractSeasons += seasons;
  p.wage = Math.round(p.wage * (1 + 0.06 * seasons));
  p.morale = clamp(p.morale + 6, 0, 100);
  addNews(state, `${p.name} prolonge de ${seasons} saison(s) (prime ${cost} €, salaire ${p.wage} €/journée).`);
  return { playerId: p.id, name: p.name, cost, contractSeasons: p.contractSeasons, wage: p.wage };
}
function makeYouth(state) {
  const pos = pick(['S', 'OH', 'OH', 'MB', 'MB', 'OPP', 'L']);
  const base = DIV_BASE[state.club.division] - 14 + (state.academy ? state.academy.level * 2 : 2);
  const p = makePlayer(pos, base, rng() < 0.8 ? state.club.country : pick(COUNTRIES).code);
  p.age = randi(16, 19);
  p.rating = ratingOf(p);
  p.potential = p.rating + randi(12, 30);
  p.contractSeasons = 3;
  p.value = valueOf(p); p.wage = Math.max(30, Math.round(wageOf(p) * 0.5));
  return p;
}
function generateYouths(state, count) {
  migrate(state);
  const out = [];
  for (let i = 0; i < (count || 3); i++) { const y = makeYouth(state); state.academy.youths.push(y); out.push(y); }
  if (state.academy.youths.length > 8) state.academy.youths = state.academy.youths.slice(-8);
  return out;
}
function promoteYouth(state, youthId) {
  migrate(state);
  const idx = state.academy.youths.findIndex(y => y.id === youthId);
  if (idx < 0) throw new Error('Jeune introuvable au centre de formation');
  if (state.teams[0].squad.length >= 18) throw new Error('Effectif plein (18 joueurs maximum)');
  const [y] = state.academy.youths.splice(idx, 1);
  y.stats = emptyMatchStats();
  state.teams[0].squad.push(y);
  y.morale = clamp(y.morale + 10, 0, 100);
  addNews(state, `${y.name} (${y.age} ans, ${y.pos}) est promu du centre de formation dans l'effectif pro !`);
  return y;
}
function upgradeAcademy(state) {
  migrate(state);
  if (state.academy.level >= 5) throw new Error('Centre de formation déjà au niveau maximum');
  const cost = 15000 * state.academy.level;
  if (state.budget < cost) throw new Error(`Budget insuffisant : centre de formation ${cost} €`);
  addFinance(state, 'Amélioration du centre de formation', -cost);
  state.academy.level++;
  addNews(state, `Centre de formation amélioré au niveau ${state.academy.level} : les jeunes seront meilleurs.`);
  return { level: state.academy.level, cost };
}
/* Garantit un effectif jouable (postes minimums) après départs/retraites. */
function fillSquad(state) {
  const squad = state.teams[0].squad;
  const need = { S: 2, OH: 3, MB: 3, OPP: 2, L: 2 };
  for (const pos in need) {
    while (squad.filter(p => p.pos === pos).length < need[pos]) {
      if (state.academy.youths.length) {
        const y = state.academy.youths.find(y2 => y2.pos === pos) || state.academy.youths[0];
        state.academy.youths = state.academy.youths.filter(y2 => y2 !== y);
        y.stats = emptyMatchStats(); squad.push(y);
        addJournal(state, 'academy', `${y.name} promu automatiquement pour compléter l'effectif.`);
      } else {
        const p = makePlayer(pos, DIV_BASE[state.club.division] - 6, state.club.country);
        p.contractSeasons = 2; squad.push(p);
        addJournal(state, 'academy', `${p.name} signe libre pour compléter l'effectif.`);
      }
    }
  }
}
/* Achat d'un point d'attribut en crédits (aucun argent réel).
   Coût exponentiel selon le niveau actuel : round(2 * 1,09^(valeur-40)).
   Ex. valeur 50 -> 5 crédits, 70 -> 27, 90 -> 148, 110 -> 826.
   Plafond d'accélération : 40 points achetés par saison (tout l'effectif).
   Aucun maximum dur : les rendements décroissent via f() logarithmique. */
function statPointCost(player, attr) {
  if (!ATTRS.includes(attr)) throw new Error('Attribut invalide');
  return Math.max(1, Math.round(2 * Math.pow(1.09, player.attrs[attr] - 40)));
}
function buyStatPoint(state, playerId, attr, points) {
  migrate(state);
  if (points == null) points = 1;
  if (!Number.isInteger(points) || points < 1 || points > 10) throw new Error('Points invalides (entier de 1 à 10)');
  const p = state.teams[0].squad.find(x => x.id === playerId);
  if (!p) throw new Error('Joueur introuvable dans l\'effectif');
  if (!ATTRS.includes(attr)) throw new Error('Attribut invalide');
  const remaining = state.boughtPoints.cap - state.boughtPoints.count;
  if (points > remaining) throw new Error(`Plafond saison atteint : ${remaining} point(s) achetable(s) restant(s) sur ${state.boughtPoints.cap}`);
  let cost = 0;
  const trial = { attrs: { ...p.attrs } };
  for (let i = 0; i < points; i++) { cost += statPointCost(trial, attr); trial.attrs[attr]++; }
  if (state.credits < cost) throw new Error(`Crédits insuffisants : ${cost} crédits requis, ${state.credits} disponibles`);
  state.credits -= cost;
  p.attrs[attr] += points;
  p.boughtPoints += points;
  state.boughtPoints.count += points;
  p.rating = ratingOf(p); p.value = valueOf(p); p.wage = wageOf(p);
  addJournal(state, 'statshop', `${p.name} : +${points} en ${attr} pour ${cost} crédits (nouvelle valeur ${p.attrs[attr]}).`);
  progressObjective(state, 'buyStat', points);
  return { playerId: p.id, attr, points, cost, newValue: p.attrs[attr], credits: state.credits, boughtThisSeason: state.boughtPoints.count, remainingCap: state.boughtPoints.cap - state.boughtPoints.count, nextCost: statPointCost(p, attr) };
}
/* Enchères : actions explicites pour la couche UI/serveur. */
function placeBid(state, auctionId, amount) {
  migrate(state);
  const a = state.auctions.find(x => x.id === auctionId && !x.done);
  if (!a) throw new Error('Enchère introuvable ou terminée');
  amount = Math.round(amount);
  const min = Math.max(a.price, a.currentBid + 1);
  if (!amount || amount < min) throw new Error(`Enchère minimum : ${min} €`);
  if (amount > state.budget) throw new Error('Enchère supérieure au budget');
  a.currentBid = amount; a.leader = 'you';
  a.bids.push({ by: 'you', amount, at: new Date().toISOString() });
  progressObjective(state, 'bid', 1);
  addJournal(state, 'auction', `Enchère de ${amount} € sur ${a.player.name}.`);
  return a;
}
function sellPlayer(state, playerId) {
  migrate(state);
  const p = state.teams[0].squad.find(x => x.id === playerId);
  if (!p) throw new Error('Joueur introuvable dans l\'effectif');
  if (state.auctions.some(a => a.mine && !a.done && a.player.id === p.id)) throw new Error('Déjà en vente');
  const auction = {
    id: uid(), player: p, seller: state.club.name,
    price: Math.round(p.value * 0.5), currentBid: 0, leader: null,
    endsAt: new Date(Date.now() + 12 * 3600 * 1000).toISOString(), bids: [], mine: true, done: false,
  };
  state.auctions.push(auction);
  addJournal(state, 'auction', `${p.name} mis aux enchères (prix de départ ${auction.price} €).`);
  return auction;
}

/* ---------------- Bots vivants, adaptation, rivalités ---------------- */
function botLevel(team) {
  const top = team.squad.slice().sort((a, b) => b.rating - a.rating).slice(0, 7);
  return Math.round(top.reduce((a, p) => a + p.rating, 0) / Math.max(1, top.length));
}
/* Le bot observe ton équipe : service ciblé sur ta réception faible,
   distribution évitant ton bloc fort, risque de service ajusté. */
function adaptBotTactics(state, bot) {
  const user = state.teams[0];
  const avg = (players, attr) => players.length ? players.reduce((a, p) => a + p.attrs[attr], 0) / players.length : 50;
  const userOh = user.squad.filter(p => p.pos === 'OH');
  const userLib = user.squad.filter(p => p.pos === 'L');
  const userMb = user.squad.filter(p => p.pos === 'MB');
  const recOh = avg(userOh, 'reception'), recLib = avg(userLib, 'reception');
  const blockMb = avg(userMb, 'blockRead');
  const t = bot.tactics;
  t.k2.serveTarget = recLib < recOh - 6 ? 'libero' : 'weak';
  const recAvg = (recOh + recLib) / 2;
  t.k2.serveRisk = recAvg < 55 ? 5 : recAvg > 78 ? 2 : 3;
  t.k1.serveRisk = clamp(t.k2.serveRisk - 1, 1, 5);
  if (blockMb > 72) { /* éviter le centre, jouer les ailes */
    t.k1.distribution = { oh: 48, mb: 12, opp: 30, pipe: 10 };
    t.k2.distribution = { oh: 50, mb: 10, opp: 30, pipe: 10 };
  } else if (blockMb < 55) { /* attaquer le centre faible */
    t.k1.distribution = { oh: 34, mb: 34, opp: 22, pipe: 10 };
    t.k2.distribution = { oh: 36, mb: 30, opp: 24, pipe: 10 };
  }
  const userAtt = avg(user.squad.filter(p => p.pos === 'OH' || p.pos === 'OPP'), 'attPow');
  t.k1.block = userAtt > 72 ? 'commit' : 'read';
  t.k2.block = userAtt > 65 ? 'commit' : 'read';
  bot.adaptation = { serveTarget: t.k2.serveTarget, serveRisk: t.k2.serveRisk, vsBlock: Math.round(blockMb), vsReception: Math.round(recAvg) };
  return bot.adaptation;
}
/* Progression/recrutement d'un club bot. intensity ~0,4 en saison,
   ~2 entre saisons. Le niveau converge vers DIV_BASE[division] + trend. */
function evolveBotTeam(state, bot, intensity) {
  const division = bot.division || state.club.division;
  const target = DIV_BASE[division] + (bot.trend || 0);
  for (const p of bot.squad) {
    const growth = p.age < 25 ? rand(0, intensity) : p.age > 32 ? rand(-intensity, 0) : rand(-intensity / 3, intensity / 2);
    for (const a of ATTRS) p.attrs[a] = Math.max(5, Math.round((p.attrs[a] + growth + rand(-0.5, 0.5)) * 10) / 10);
    p.morale = clamp((p.morale || 65) + randi(-3, 3), 20, 95);
    p.form = clamp((p.form || 60) + randi(-4, 4), 20, 95);
    p.rating = ratingOf(p); p.value = valueOf(p); p.wage = wageOf(p);
  }
  /* Recrutement : remplacer le plus faible si le club est sous sa cible */
  const level = botLevel(bot);
  const recruitChance = intensity >= 1 ? 0.9 : 0.25;
  if (rng() < recruitChance && level < target + 4) {
    const weakest = bot.squad.slice().sort((a, b) => a.rating - b.rating)[0];
    const recruit = makePlayer(weakest.pos, target + rand(-1, 5), rng() < 0.7 ? bot.country : pick(COUNTRIES).code);
    bot.squad = bot.squad.map(p => p.id === weakest.id ? recruit : p);
    bot.budget = Math.max(0, (bot.budget || 50000) - Math.round(recruit.value * 0.6));
  }
  bot.trend = clamp((bot.trend || 0) + rand(-1.2, 1.2) * (intensity >= 1 ? 1 : 0.3), -6, 8);
  bot.budget = (bot.budget || 50000) + Math.round(rand(2000, 9000) * (6 - division));
  const as = assistantLineup(bot.squad, bot.country, bot.tactics.system);
  bot.tactics.lineup = as.lineup; bot.tactics.libero = as.libero;
}
function evolveBotsInSeason(state) {
  for (const bot of state.teams.slice(1)) if (rng() < 0.6) evolveBotTeam(state, bot, 0.4);
}
function recordRivalry(state, oppName, userSets, oppSets, comp) {
  if (!state.rivalries) state.rivalries = {};
  const r = state.rivalries[oppName] || (state.rivalries[oppName] = { name: oppName, played: 0, won: 0, lost: 0, setsW: 0, setsL: 0, close: 0, lastResults: [] });
  r.played++; r.setsW += userSets; r.setsL += oppSets;
  if (userSets > oppSets) r.won++; else r.lost++;
  if (Math.abs(userSets - oppSets) === 1) r.close++;
  r.lastResults.push({ season: state.season, comp, score: `${userSets}-${oppSets}` });
  if (r.lastResults.length > 5) r.lastResults = r.lastResults.slice(-5);
  r.intensity = r.played * 2 + r.close * 3;
  return r;
}
/* Moral/temps de jeu après un match du joueur. */
function applyMoraleAfterMatch(state, match, userWon, bonus) {
  const userSideIdx = match.homeIdx === 0 ? 0 : 1;
  const side = match.sides[userSideIdx];
  const onCourt = new Set([...side.lineup, side.libero]);
  for (const p of state.teams[0].squad) {
    if (onCourt.has(p.id)) {
      p.matchesPlayed = (p.matchesPlayed || 0) + 1;
      p.benchStreak = 0;
      p.morale = clamp(p.morale + (userWon ? 4 : -4) + (bonus || 0), 0, 100);
      p.form = clamp(p.form + (userWon ? 2 : -2), 0, 100);
    } else {
      p.benchStreak = (p.benchStreak || 0) + 1;
      if (p.benchStreak >= 3) p.morale = clamp(p.morale - 3, 0, 100);
    }
  }
  const opp = match.sides[1 - userSideIdx].team;
  if (opp.bot) for (const p of opp.squad) p.morale = clamp((p.morale || 65) + (userWon ? -3 : 3), 0, 100);
}
const LOCKER_EVENTS = [
  { good: true, text: 'Soirée d\'équipe réussie : le vestiaire est soudé.', morale: 5, form: 2 },
  { good: true, text: 'Un cadre prend le groupe en main à l\'entraînement, tout le monde suit.', morale: 4, form: 3 },
  { good: true, text: 'Le staff vidéo trouve une faille chez les prochains adversaires, confiance en hausse.', morale: 3, form: 2 },
  { good: false, text: 'Tension dans le vestiaire après une dispute sur les temps de jeu.', morale: -5, form: -2 },
  { good: false, text: 'Un joueur se plaint publiquement de son rôle, ambiance plombée.', morale: -4, form: -1 },
  { good: false, text: 'Semaine d\'entraînement hachée par les petits bobos, le groupe doute.', morale: -3, form: -3 },
];
function lockerEvent(state) {
  if (rng() > 0.3) return null;
  const ev = pick(LOCKER_EVENTS);
  for (const p of state.teams[0].squad) {
    p.morale = clamp(p.morale + ev.morale, 0, 100);
    p.form = clamp(p.form + ev.form, 0, 100);
  }
  addNews(state, `Vestiaire : ${ev.text} (moral ${ev.morale > 0 ? '+' : ''}${ev.morale})`);
  return ev;
}

/* ---------------- Coefficients pays & places continentales ----------------
   Deux compétitions par continent : 'continental1' (élite) et
   'continental2' (seconde coupe). Chaque saison, les clubs de chaque pays
   marquent des points (victoire de poule 2, défaite 2-3 : 1, quart +3,
   demi +4, finale +5, titre +8 ; élite x1,5), divisés par le nombre de
   clubs du pays engagés (moyenne type UEFA, anti-écrasement). Coefficient
   = somme des 5 dernières saisons. Les places de la saison suivante
   viennent du rang dans le continent, bornées (élite 1..4, coupe2 1..3)
   et lissées (±1 par saison maximum). Les autres pays/clubs sont simulés
   en agrégats probabilistes déterministes (graine pays+saison), pondérés
   par la force du pays (divisions + coefficient), sans simuler des
   milliers de matchs en détail. */
function placesForRank(rank, total) {
  const pct = rank / Math.max(1, total);
  if (pct <= 0.08) return { elite: 4, cup2: 2 };
  if (pct <= 0.20) return { elite: 3, cup2: 3 };
  if (pct <= 0.40) return { elite: 2, cup2: 3 };
  if (pct <= 0.65) return { elite: 2, cup2: 2 };
  if (pct <= 0.85) return { elite: 1, cup2: 2 };
  return { elite: 1, cup2: 1 };
}
function initCoefficients(continent, season) {
  const countries = {};
  for (const c of COUNTRIES.filter(x => x.continent === continent)) {
    const jitter = (hashSeed('coef-' + c.code) % 100) / 50; /* 0..2 déterministe */
    const seasonPts = Math.round((2 + (c.divisions - 3) * 1.2 + jitter) * 100) / 100;
    const history = [-3, -2, -1].map(off => ({ season: season + off, points: seasonPts }));
    countries[c.code] = {
      code: c.code, coefficient: Math.round(seasonPts * 3 * 100) / 100,
      placesElite: 1, placesCup2: 1, rank: null, history,
    };
  }
  const coef = { continent, countries, lastSeasonComputed: season - 1 };
  rankCoefficients(coef, false);
  return coef;
}
function rankCoefficients(coef, smooth) {
  const list = Object.values(coef.countries).sort((a, b) => b.coefficient - a.coefficient || a.code.localeCompare(b.code));
  list.forEach((entry, i) => {
    entry.rank = i + 1;
    const tier = placesForRank(i + 1, list.length);
    if (smooth) {
      entry.placesElite = clamp(tier.elite, entry.placesElite - 1, entry.placesElite + 1);
      entry.placesCup2 = clamp(tier.cup2, entry.placesCup2 - 1, entry.placesCup2 + 1);
    } else { entry.placesElite = tier.elite; entry.placesCup2 = tier.cup2; }
    entry.placesElite = clamp(entry.placesElite, 1, 4);
    entry.placesCup2 = clamp(entry.placesCup2, 1, 3);
  });
  return list;
}
function coefficientTable(state) {
  migrate(state);
  return Object.values(state.coefficients.countries)
    .sort((a, b) => a.rank - b.rank)
    .map(e => {
      const c = countryByCode(e.code);
      return { code: e.code, fr: c.fr, en: c.en, rank: e.rank, coefficient: e.coefficient, placesElite: e.placesElite, placesCup2: e.placesCup2, history: e.history.slice(-6) };
    });
}
/* Points agrégés d'un pays pour une saison (hors club du joueur). */
function simulateCountrySeason(state, entry, clubsToSimulate, season) {
  const country = countryByCode(entry.code);
  const r = seededRng(hashSeed(`coef-${state.coefficients.continent}-${season}-${entry.code}`));
  const strength = 0.72 + entry.coefficient / 45 + (country.divisions - 3) * 0.07;
  let total = 0;
  for (let i = 0; i < clubsToSimulate; i++) {
    const elite = i < entry.placesElite;
    const winP = clamp(0.5 + (strength - 1) * 0.38 + (elite ? -0.03 : 0.03), 0.14, 0.86);
    let wins = 0;
    for (let m = 0; m < 3; m++) if (r() < winP) wins++;
    let pts = wins * 2 + (wins === 1 && r() < 0.4 ? 1 : 0); /* défaite 2-3 bonifiée */
    const qualified = wins >= 2 || (wins === 1 && r() < 0.3);
    if (qualified) {
      pts += 3;
      if (r() < winP) { pts += 4; if (r() < winP * 0.92) { pts += 5; if (r() < winP * 0.85) pts += 8; } }
    }
    total += pts * (elite ? 1.5 : 1);
  }
  return total;
}
/* Clôture coefficient de la saison écoulée + champions continentaux agrégés. */
function updateCoefficients(state, finishedSeason) {
  const coef = state.coefficients;
  if (coef.lastSeasonComputed >= finishedSeason) return;
  const userCont = state.continental;
  for (const entry of Object.values(coef.countries)) {
    const clubs = entry.placesElite + entry.placesCup2;
    const isUserCountry = entry.code === state.club.country;
    const userPlayed = isUserCountry && userCont && userCont.comp && userCont.season === finishedSeason;
    const simClubs = userPlayed ? Math.max(0, clubs - 1) : clubs;
    let total = simulateCountrySeason(state, entry, simClubs, finishedSeason);
    if (userPlayed) total += userCont.pointsEarned || 0;
    const points = Math.round((total / Math.max(1, clubs)) * 100) / 100;
    entry.history.push({ season: finishedSeason, points });
    if (entry.history.length > 10) entry.history = entry.history.slice(-10);
    entry.coefficient = Math.round(entry.history.slice(-5).reduce((a, h) => a + h.points, 0) * 100) / 100;
  }
  rankCoefficients(coef, true);
  for (const entry of Object.values(coef.countries)) {
    const h = entry.history[entry.history.length - 1];
    if (h) { h.coefficient = entry.coefficient; h.rank = entry.rank; h.placesElite = entry.placesElite; h.placesCup2 = entry.placesCup2; }
  }
  coef.lastSeasonComputed = finishedSeason;
  /* Champions agrégés (si ce n'est pas toi) : tirage pondéré par force x places */
  const pickChampion = comp => {
    if (userCont && userCont.comp === comp && userCont.champion === state.club.name && userCont.season === finishedSeason) {
      return { club: state.club.name, country: state.club.country };
    }
    const r = seededRng(hashSeed(`champ-${coef.continent}-${finishedSeason}-${comp}`));
    const entries = Object.values(coef.countries);
    const weights = entries.map(e => (0.4 + e.coefficient / 30) * (comp === 'continental1' ? e.placesElite : e.placesCup2));
    let roll = r() * weights.reduce((a, b) => a + b, 0), chosen = entries[0];
    for (let i = 0; i < entries.length; i++) { roll -= weights[i]; if (roll <= 0) { chosen = entries[i]; break; } }
    const save = rng; rng = r;
    const name = botClubName(new Set([state.club.name]));
    rng = save;
    return { club: name, country: chosen.code };
  };
  const champions = { season: finishedSeason, continental1: pickChampion('continental1'), continental2: pickChampion('continental2') };
  state.continentalChampions.push(champions);
  if (state.continentalChampions.length > 10) state.continentalChampions = state.continentalChampions.slice(-10);
  const mine = coef.countries[state.club.country];
  addJournal(state, 'coefficient', `Coefficient ${coef.continent} saison ${finishedSeason} : ton pays est ${mine.rank}e (${mine.coefficient} pts), places continentales : ${mine.placesElite} en élite, ${mine.placesCup2} en coupe continentale.`);
  return champions;
}
/* Qualification continentale de la saison suivante.
   - Division 1, place <= places élite du pays -> élite.
   - Vainqueur de coupe : élite si le pays a >= 2 places élite et club en
     D1/D2, sinon coupe continentale (voie d'accès depuis les divisions
     basses).
   - Division 1 dans les places restantes -> coupe continentale.
   - Finaliste de coupe en D1/D2, ou champion de D2 si le pays a >= 3
     places en coupe continentale -> coupe continentale. */
function computeQualification(state, pos, division, cupWon, cupFinalist) {
  const entry = state.coefficients.countries[state.club.country] || { placesElite: 1, placesCup2: 1 };
  if (division === 1 && pos <= entry.placesElite) return 'continental1';
  if (cupWon) return entry.placesElite >= 2 && division <= 2 ? 'continental1' : 'continental2';
  if (division === 1 && pos <= entry.placesElite + entry.placesCup2) return 'continental2';
  if (cupFinalist && division <= 2) return 'continental2';
  if (division === 2 && pos === 1 && entry.placesCup2 >= 3) return 'continental2';
  return null;
}

/* ---------------- Coupe nationale ---------------- */
function drawCupOpponent(state, roundIndex) {
  const country = countryByCode(state.club.country);
  /* Tours précoces : divisions basses ; fin de coupe : élite du pays. */
  const target = clamp(Math.round(country.divisions - roundIndex * (country.divisions - 1) / 6 + rand(-1, 1)), 1, country.divisions);
  const used = new Set([state.club.name, ...state.teams.map(t => t.name)]);
  const opp = makeBotTeam(country, target, used);
  return opp;
}
function setupCup(state, midSeason) {
  let roundIndex = 0;
  if (midSeason) { /* ancienne partie : entrer au premier tour à venir */
    roundIndex = CUP_ROUNDS.findIndex(r => r.md >= state.matchday);
    if (roundIndex < 0) roundIndex = CUP_ROUNDS.length - 1;
  }
  const opp = drawCupOpponent(state, roundIndex);
  state.cup = {
    season: state.season, roundIndex, alive: true, champion: null, eliminatedRound: null,
    opponentTeam: opp, opponentInfo: { name: opp.name, country: opp.country, division: opp.division, level: botLevel(opp) },
    home: rng() < 0.5, nextKickoff: kickoffForMd(state, CUP_ROUNDS[roundIndex].md, CUP_HOUR),
    history: [], otherResults: [],
  };
  return state.cup;
}
/* Autres matchs du tour, en agrégat (échantillon exposé à l'UI). */
function simulateOtherCupResults(state) {
  const used = new Set([state.club.name]);
  const out = [];
  for (let i = 0; i < 4; i++) {
    const a = botClubName(used), b = botClubName(used);
    const sw = pick([[3, 0], [3, 1], [3, 1], [3, 2], [2, 3], [1, 3]]);
    out.push({ home: a, away: b, setsWon: sw });
  }
  state.cup.otherResults = out;
  return out;
}
/* Si tu es éliminé, la coupe continue en fond jusqu'au vainqueur. */
function advanceBackgroundCup(state) {
  const cup = state.cup;
  if (!cup || cup.alive || cup.champion) return;
  let guard = 0;
  while (!cup.champion && guard++ < 8) {
    const round = CUP_ROUNDS[cup.roundIndex];
    if (new Date(kickoffForMd(state, round.md, CUP_HOUR)).getTime() + 20 * 3600 * 1000 > Date.now() && state.phase !== 'intersaison') break;
    simulateOtherCupResults(state);
    if (cup.roundIndex >= CUP_ROUNDS.length - 1) {
      const winner = drawCupOpponent(state, CUP_ROUNDS.length - 1);
      cup.champion = winner.name;
      cup.championDivision = winner.division;
      addJournal(state, 'cup', `Coupe nationale : ${winner.name} (Division ${winner.division}) remporte le trophée.`);
    } else cup.roundIndex++;
    cup.nextKickoff = kickoffForMd(state, CUP_ROUNDS[cup.roundIndex].md, CUP_HOUR);
  }
}
function forceFinishCup(state) {
  const cup = state.cup;
  if (!cup || cup.champion) return;
  if (cup.alive) return; /* le match du joueur doit être joué/simulé d'abord */
  let guard = 0;
  while (!cup.champion && guard++ < 8) {
    simulateOtherCupResults(state);
    if (cup.roundIndex >= CUP_ROUNDS.length - 1) {
      const winner = drawCupOpponent(state, CUP_ROUNDS.length - 1);
      cup.champion = winner.name; cup.championDivision = winner.division;
    } else cup.roundIndex++;
  }
}

/* ---------------- Compétitions continentales (club du joueur) ---------------- */
function drawContinentalOpponent(state, comp) {
  const continent = countryByCode(state.club.country).continent;
  const pool = COUNTRIES.filter(c => c.continent === continent && c.code !== state.club.country);
  const entries = state.coefficients.countries;
  const weights = pool.map(c => 0.5 + ((entries[c.code] || {}).coefficient || 5) / 12);
  let roll = rng() * weights.reduce((a, b) => a + b, 0), chosen = pool[0];
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) { chosen = pool[i]; break; } }
  const division = comp === 'continental1' ? 1 : Math.min(2, chosen.divisions);
  const opp = makeBotTeam(chosen, division, new Set([state.club.name]));
  if (comp === 'continental1') { /* l'élite continentale est au-dessus de la D1 moyenne */
    for (const p of opp.squad) { for (const a of ATTRS) p.attrs[a] = Math.round((p.attrs[a] + 3) * 10) / 10; p.rating = ratingOf(p); p.value = valueOf(p); p.wage = wageOf(p); }
    const as = assistantLineup(opp.squad, opp.country, '5-1');
    opp.tactics.lineup = as.lineup; opp.tactics.libero = as.libero;
  }
  return opp;
}
function setupContinental(state, comp) {
  if (!comp) {
    state.continental = { season: state.season, comp: null, alive: false, champion: null, stageIndex: 0, group: [], groupTeams: [], opponentTeam: null, opponentInfo: null, home: true, nextKickoff: null, history: [], pointsEarned: 0, eliminatedStage: null };
    return state.continental;
  }
  const groupTeams = [drawContinentalOpponent(state, comp), drawContinentalOpponent(state, comp), drawContinentalOpponent(state, comp)];
  const group = [
    { name: state.club.name, country: state.club.country, me: true, pts: 0, w: 0, l: 0, setsW: 0, setsL: 0 },
    ...groupTeams.map(t => ({ name: t.name, country: t.country, me: false, pts: 0, w: 0, l: 0, setsW: 0, setsL: 0 })),
  ];
  state.continental = {
    season: state.season, comp, alive: true, champion: null, stageIndex: 0,
    group, groupTeams, opponentTeam: groupTeams[0],
    opponentInfo: { name: groupTeams[0].name, country: groupTeams[0].country, division: groupTeams[0].division, level: botLevel(groupTeams[0]) },
    home: true, nextKickoff: kickoffForMd(state, CONT_ROUNDS[0].md, CONT_HOUR),
    history: [], pointsEarned: 0, eliminatedStage: null,
  };
  addNews(state, `Qualification continentale : ${state.club.name} disputera ${comp === 'continental1' ? 'la Ligue continentale (élite)' : 'la Coupe continentale'} cette saison (matchs à 16h00 UTC).`);
  return state.continental;
}
function contPoints(state, raw) {
  const factor = state.continental.comp === 'continental1' ? 1.5 : 1;
  state.continental.pointsEarned = Math.round(((state.continental.pointsEarned || 0) + raw * factor) * 100) / 100;
}
function updateGroupTable(cont, nameA, nameB, setsWonA, setsWonB) {
  const a = cont.group.find(g => g.name === nameA), b = cont.group.find(g => g.name === nameB);
  if (!a || !b) return;
  a.pts += leaguePoints([setsWonA, setsWonB]); b.pts += leaguePoints([setsWonB, setsWonA]);
  a.setsW += setsWonA; a.setsL += setsWonB; b.setsW += setsWonB; b.setsL += setsWonA;
  if (setsWonA > setsWonB) { a.w++; b.l++; } else { b.w++; a.l++; }
}
function sortedGroup(cont) {
  return cont.group.slice().sort((x, y) => y.pts - x.pts || (y.setsW - y.setsL) - (x.setsW - x.setsL));
}

/* ---------------- Intersaison / barrages ---------------- */
function pendingUserMatches(state) {
  const out = [];
  if (state.phase === 'league' && state.matchday <= 18) out.push({ type: 'league', date: state.nextKickoff });
  if (state.cup && state.cup.alive && state.cup.opponentTeam) out.push({ type: 'cup', date: state.cup.nextKickoff });
  if (state.continental && state.continental.alive && state.continental.opponentTeam) out.push({ type: state.continental.comp, date: state.continental.nextKickoff });
  if (state.playoff && state.playoff.pending) out.push({ type: 'playoff', date: state.playoff.nextKickoff });
  return out.sort((a, b) => new Date(a.date) - new Date(b.date));
}
function maybeFinishSeason(state) {
  if (state.phase !== 'intersaison' || state._forcingSeasonEnd) return false;
  const pending = pendingUserMatches(state).filter(m => m.type !== 'league');
  if (pending.length) return false;
  endSeason(state);
  return true;
}
function beginIntersaison(state) {
  const table = standingsOf(state);
  const myPos = table.find(t => t.me).pos;
  const country = countryByCode(state.club.country);
  state.phase = 'intersaison';
  state.seasonOutcome = { pos: myPos, division: state.club.division, table: table.map(t => ({ name: t.name, pts: t.pts, pos: t.pos, me: t.me })) };
  state.playoff = { pending: false, kind: null, opponentTeam: null, opponentInfo: null, home: true, nextKickoff: null, result: null };
  if (myPos === 2 && state.club.division > 1) {
    const opp = makeBotTeam(country, state.club.division - 1, new Set([state.club.name, ...state.teams.map(t => t.name)]));
    state.playoff = { pending: true, kind: 'promotion', opponentTeam: opp, opponentInfo: { name: opp.name, country: opp.country, division: opp.division, level: botLevel(opp) }, home: false, nextKickoff: kickoffForMd(state, 20, PLAYOFF_HOUR), result: null };
    addNews(state, `2e place : barrage de montée contre ${opp.name} (Division ${opp.division}) le jour 20 à 13h00 UTC !`);
  } else if (myPos === 7 && state.club.division < country.divisions) {
    const opp = makeBotTeam(country, state.club.division + 1, new Set([state.club.name, ...state.teams.map(t => t.name)]));
    state.playoff = { pending: true, kind: 'maintien', opponentTeam: opp, opponentInfo: { name: opp.name, country: opp.country, division: opp.division, level: botLevel(opp) }, home: true, nextKickoff: kickoffForMd(state, 20, PLAYOFF_HOUR), result: null };
    addNews(state, `7e place : barrage de maintien contre ${opp.name} (Division ${opp.division}) le jour 20 à 13h00 UTC.`);
  }
  const pending = pendingUserMatches(state).filter(m => m.type !== 'league');
  if (pending.length) {
    addJournal(state, 'season', `Intersaison : il reste ${pending.map(m => m.type).join(', ')} à jouer avant la nouvelle saison.`);
  } else endSeason(state);
}


/* ---------------- Vue publique de l'état ---------------- */
function matchView(state, match, nowMs) {
  if (!match) return null;
  const userSideIdx = match.homeIdx === 0 ? 0 : 1;
  const side = match.sides[userSideIdx];
  const now = nowMs == null ? Date.now() : nowMs;
  const official = isOfficialType(match.type);
  /* Autres scores synchronisés sur la même horloge (ms depuis le coup
     d'envoi), pas sur tes points : toutes les équipes simultanées. */
  const elapsed = official && match.kickoffAt
    ? Math.max(0, (match.done ? new Date(match.kickoffAt).getTime() + 24 * 3600 * 1000 : now) - new Date(match.kickoffAt).getTime())
    : null;
  const pointsPlayed = match.sets.reduce((a, x) => a + x[0] + x[1], 0) + match.score[0] + match.score[1];
  const otherScores = (match.otherMatches || []).map(om => {
    const seq = elapsed != null && om.pointTimes
      ? om.pointSeq.filter((_, i) => om.pointTimes[i] <= elapsed)
      : om.pointSeq.slice(0, pointsPlayed);
    let sets = [], cur = [0, 0], sw = [0, 0];
    for (const w of seq) {
      cur[w]++;
      const target = sets.length === 4 ? 15 : 25;
      if ((cur[0] >= target || cur[1] >= target) && Math.abs(cur[0] - cur[1]) >= 2) { sets.push(cur); sw[cur[0] > cur[1] ? 0 : 1]++; cur = [0, 0]; }
    }
    return { home: om.homeName || state.teams[om.home].name, away: om.awayName || state.teams[om.away].name,
      score: cur, sets, setsWon: sw, done: seq.length >= om.pointSeq.length };
  });
  return {
    id: match.id, type: match.type, compLabel: match.compLabel || match.type,
    official, kickoffAt: match.kickoffAt || null,
    nextActionAt: match.done ? null : (match.queue && match.queue.length ? match.queue[0].at : match.nextActionAt || null),
    serverNow: now,
    opponentInfo: match.opponentInfo || null,
    home: teamView(match.sides[0].team), away: teamView(match.sides[1].team),
    sets: match.sets, setIndex: match.setIndex, score: match.score, setsWon: match.setsWon,
    serving: match.serving === 0 ? 'home' : 'away',
    subsUsed: side.subsUsed, timeoutsUsed: side.timeoutsUsed,
    foreigners: foreignersOnCourt(side.team.squad, side, state.club.country),
    onCourt: [...side.lineup, side.libero],
    bench: side.team.squad.filter(p => ![...side.lineup, side.libero].includes(p.id)).map(p => p.id),
    /* Terrain réel des deux équipes : effectifs (indices des instantanés),
       six + libéro, rotation, instantané courant (6 + zone remplacement). */
    sides: match.sides.map(sd => ({
      name: sd.team.name, color1: sd.team.color1, color2: sd.team.color2, jersey: sd.team.jersey,
      lineup: sd.lineup.slice(), libero: sd.libero, rotation: sd.rotation % 6,
      players: sd.team.squad.map((pl, i) => ({ id: pl.id, name: pl.name, pos: pl.pos, number: i + 1 })),
    })),
    court: match.lastCourt || courtSnapshot(match, 'rally'),
    journal: match.journal.slice(-80), otherScores, done: match.done,
    cursor: match.actionsLog ? match.actionsLog.length - (match.queue ? match.queue.length : 0) : null,
    settings: match.settings,
  };
}
function publicState(state) {
  migrate(state);
  const user = state.teams[0];
  const calendar = state.fixtures.map((round, i) => {
    const fx = round.find(m => m.home === 0 || m.away === 0);
    const res = state.results[i + 1];
    const myRes = res ? res.find(r => r.home === 0 || r.away === 0) : null;
    return {
      md: i + 1,
      date: kickoffForMd(state, i + 1, LEAGUE_HOUR),
      home: state.teams[fx.home].name, away: state.teams[fx.away].name,
      score: myRes ? myRes.sets.map(s => s.join('-')).join(' ') : null,
    };
  });
  const allPlayers = [];
  for (const t of state.teams) for (const p of t.squad) {
    if (p.stats.pts || p.stats.att || p.stats.rec || p.stats.assists) {
      allPlayers.push({
        name: p.name, club: t.name, pos: p.pos, pts: p.stats.pts, aces: p.stats.aces, blocks: p.stats.blocks,
        attPct: p.stats.att ? Math.round(100 * p.stats.attKill / p.stats.att) : 0,
        recPct: p.stats.rec ? Math.round(100 * p.stats.recPos / p.stats.rec) : 0,
        assists: p.stats.assists, digs: p.stats.digs,
      });
    }
  }
  allPlayers.sort((a, b) => b.pts - a.pts);
  /* Effectif cloné + coût du prochain point par attribut + renouvellement */
  const squad = user.squad.map(p => ({
    ...p,
    nextCosts: Object.fromEntries(ATTRS.map(a => [a, statPointCost(p, a)])),
    renewalCost2Seasons: renewalCost(p, 2),
  }));
  const cup = state.cup, cont = state.continental;
  const upcomingEvents = pendingUserMatches(state).map(m => ({
    type: m.type, date: m.date,
    label: m.type === 'league' ? `Championnat — journée ${state.matchday} (19h00 UTC)`
      : m.type === 'cup' ? `Coupe nationale — ${CUP_ROUNDS[cup.roundIndex].name} vs ${cup.opponentInfo.name} (13h00 UTC)`
      : m.type === 'playoff' ? `${state.playoff.kind === 'promotion' ? 'Barrage de montée' : 'Barrage de maintien'} vs ${state.playoff.opponentInfo.name} (13h00 UTC)`
      : `${m.type === 'continental1' ? 'Ligue continentale' : 'Coupe continentale'} — ${CONT_ROUNDS[cont.stageIndex].label} vs ${cont.opponentInfo.name} (16h00 UTC)`,
    due: new Date() >= new Date(m.date),
  }));
  return {
    version: state.version,
    club: state.club, budget: state.budget, credits: state.credits,
    season: state.season, matchday: state.matchday, phase: state.phase,
    seasonStart: state.seasonStart, nextKickoff: state.nextKickoff,
    leagueDue: state.phase === 'league' && state.matchday <= 18 && new Date() >= new Date(state.nextKickoff),
    squad, tactics: user.tactics,
    standings: standingsOf(state), calendar, upcomingEvents,
    stats: {
      players: allPlayers.slice(0, 30),
      teams: state.teams.map(t => ({
        name: t.name, aces: t.teamStats.aces, blocks: t.teamStats.blocks,
        attPct: t.teamStats.att ? Math.round(100 * t.teamStats.attKill / t.teamStats.att) : 0,
        recPct: t.teamStats.rec ? Math.round(100 * t.teamStats.recPos / t.teamStats.rec) : 0,
      })),
    },
    auctions: state.auctions.filter(a => !a.done),
    sponsorOffers: state.sponsor ? [] : state.sponsorOffers,
    sponsor: state.sponsor, trainDoneToday: state.trainDoneToday,
    news: state.news,
    liveMatch: state.liveMatch && !state.liveMatch.done ? matchView(state, state.liveMatch) : null,
    /* Replays officiels terminés (résumés ; détail via /api/replay) */
    replays: (state.replays || []).map(r => ({
      id: r.id, type: r.type, compLabel: r.compLabel, kickoffAt: r.kickoffAt,
      finishedAt: r.finishedAt, home: r.home, away: r.away, sets: r.sets, setsWon: r.setsWon,
    })).reverse(),
    wages: user.squad.reduce((a, p) => a + p.wage, 0),
    /* --- Nouveautés v2 --- */
    stadium: { ...state.stadium, upgradeCost: stadiumUpgradeCost(state), nextCapacity: state.stadium.level < STADIUM_LEVELS.length ? STADIUM_LEVELS[state.stadium.level] : null, ticketPrice: TICKET_PRICE[state.club.division] },
    finance: { history: state.finance.history.slice(-20), debtLevel: state.finance.debtLevel, pointsPenalty: state.finance.pointsPenalty || 0, bankruptcyPending: state.bankruptcyPending },
    cup: {
      season: cup.season, roundIndex: cup.roundIndex, roundName: CUP_ROUNDS[cup.roundIndex].name,
      alive: cup.alive, champion: cup.champion, eliminatedRound: cup.eliminatedRound,
      opponent: cup.alive ? cup.opponentInfo : null, home: cup.home, nextKickoff: cup.alive ? cup.nextKickoff : null,
      due: cup.alive && new Date() >= new Date(cup.nextKickoff),
      history: cup.history, otherResults: cup.otherResults,
      schedule: CUP_ROUNDS.map(r => ({ md: r.md, name: r.name, date: kickoffForMd(state, r.md, CUP_HOUR) })),
    },
    continental: {
      season: cont.season, comp: cont.comp, alive: cont.alive, champion: cont.champion,
      stageIndex: cont.stageIndex, stageLabel: cont.comp ? CONT_ROUNDS[cont.stageIndex].label : null,
      opponent: cont.alive ? cont.opponentInfo : null, home: cont.home,
      nextKickoff: cont.alive ? cont.nextKickoff : null,
      due: cont.alive && new Date() >= new Date(cont.nextKickoff),
      group: cont.group ? sortedGroup(cont) : [], history: cont.history,
      pointsEarned: cont.pointsEarned, eliminatedStage: cont.eliminatedStage,
      schedule: CONT_ROUNDS.map(r => ({ md: r.md, label: r.label, date: kickoffForMd(state, r.md, CONT_HOUR) })),
    },
    coefficients: { continent: state.coefficients.continent, table: coefficientTable(state), champions: state.continentalChampions },
    playoff: {
      pending: state.playoff.pending, kind: state.playoff.kind,
      opponent: state.playoff.pending ? state.playoff.opponentInfo : null,
      home: state.playoff.home, nextKickoff: state.playoff.nextKickoff,
      due: state.playoff.pending && new Date() >= new Date(state.playoff.nextKickoff),
      result: state.playoff.result,
    },
    seasonOutcome: state.seasonOutcome || null,
    rivalries: Object.values(state.rivalries).sort((a, b) => b.intensity - a.intensity).slice(0, 10),
    trophies: state.trophies, records: state.records, manager: state.manager,
    academy: { level: state.academy.level, youths: state.academy.youths, upgradeCost: state.academy.level >= 5 ? null : 15000 * state.academy.level },
    objectives: state.objectives, loginStreak: state.loginStreak, dailyCredits: DAILY_CREDITS,
    journal: state.journal.slice(-50),
    absenceSummary: state.absenceSummary || null,
    statShop: {
      capPerSeason: state.boughtPoints.cap, boughtThisSeason: state.boughtPoints.count,
      remainingCap: state.boughtPoints.cap - state.boughtPoints.count,
      costFormula: 'round(2 * 1.09^(valeur-40)) crédits par point',
    },
    /* Monde en ligne (serveur uniquement) : mode, replays, humains de la poule.
       Absent en partie locale solo : l'UI affiche alors le mode local. */
    online: state.online || null,
  };
}


module.exports = {
  COUNTRIES, ATTRS, CUP_ROUNDS, CONT_ROUNDS, SCHEMA_VERSION, STAT_CAP_PER_SEASON, GROUPS, DIV_BASE,
  createGame, ensureDaily, migrate, publicState, matchView, startMatch, advanceMatch, skipMatch,
  isOfficialType, syncOfficialMatches, syncMatchToClock, OFFICIAL_TYPES,
  matchTactics, applyTactics, assistantLineup, train, browseLeague, simulateInstant, simulateRemainder, matchCheckpoint, setRng,
  foreignersOnCourt, standingsOf, finalizeMatch, endSeason,
  /* v2 : vie de club, économie, stats achetables, enchères, sponsor */
  renewContract, renewalCost, promoteYouth, generateYouths, upgradeAcademy,
  upgradeStadium, stadiumUpgradeCost, gateIncome, checkDeficit, acceptSponsor,
  statPointCost, buyStatPoint, placeBid, sellPlayer,
  /* v2 : compétitions, coefficients, rétention */
  coefficientTable, computeQualification, pendingUserMatches, markSeen,
  botLevel, adaptBotTactics, kickoffForMd,
  _internals: { makePlayer, makeSquad, ratingOf, f, eff, placesForRank, updateCoefficients, simulateCountrySeason, beginIntersaison, lockerEvent, evolveBotTeam,
    /* serveur monde en ligne : mêmes briques que le solo, aucune divergence */
    makeBotTeam, makeFixtures, defaultTactics, emptyMatchStats, botClubName, randomColor,
    addFinance, addJournal, addNews, leaguePoints, addReportToSeason, applyMoraleAfterMatch,
    recordRivalry, progressObjective, drawCupOpponent, drawContinentalOpponent,
    setupCup, setupContinental, initCoefficients, rankCoefficients, contPoints,
    updateGroupTable, sortedGroup, sanitizePlan, countryByCode, valueOf, wageOf, fillSquad, simulateOtherCupResults,
    frontRowIndices, backRowIndices, liberoSwapIndex, effectiveCourt, courtSnapshot, stampRally }, 
};
