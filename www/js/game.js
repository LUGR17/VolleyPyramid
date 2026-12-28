/* Généré par scripts/build-www.js depuis src/game.js — ne pas éditer. */
(function () {
'use strict';
/* Volley Pyramid — moteur de jeu (solo contre bots).
   Aucun plafond sur les attributs : les formules utilisent une transformation
   logarithmique (rendements décroissants) qui accepte des valeurs > 100. */
const { COUNTRIES, NAME_POOLS, CLUB_WORDS } = window.VPCountries;

let rng = Math.random;
function setRng(fn) { rng = fn || Math.random; }
function rand(a, b) { return a + rng() * (b - a); }
function randi(a, b) { return Math.floor(rand(a, b + 1)); }
function pick(arr) { return arr[Math.floor(rng() * arr.length)]; }
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
/* Transformation d'attribut sans plafond, rendements décroissants. */
function f(a) { return 60 * Math.log1p(Math.max(0, a) / 20); }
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
function wageOf(p) { return Math.round(valueOf(p) * 0.012); }

function makePlayer(pos, base, natCode) {
  const nat = countryByCode(natCode) || pick(COUNTRIES);
  const level = base + rand(-7, 7);
  const attrs = {};
  for (const a of ATTRS) attrs[a] = Math.max(5, Math.round(level + (POS_PROFILE[pos][a] || 0) + rand(-8, 8)));
  const p = {
    id: uid(), name: playerName(nat.continent), nat: nat.code,
    age: randi(17, 35), height: pos === 'MB' ? randi(198, 212) : pos === 'L' ? randi(172, 188) : randi(186, 205),
    pos, attrs, form: randi(45, 75), morale: randi(50, 80),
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
  return comp.map(pos => {
    const nat = rng() < nationalShare ? natCode : pick(COUNTRIES).code;
    return makePlayer(pos, base, nat);
  });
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
    name: botClubName(usedNames), country: country.code,
    color1: randomColor(), color2: randomColor(), jersey: randi(0, 5),
    squad, tactics, bot: true,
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
function sponsorOffers(division) {
  const base = [0, 90000, 55000, 34000, 20000, 12000][division];
  const names = ['NovaBank','HexaSport','Volta Énergie','KappaNet','Orbital','Pulsar Boissons','Atlas Assurance','Zéphyr Air'];
  return [0,1,2].map(i => ({
    id: 'sp' + i + '_' + uid(), name: pick(names),
    amount: Math.round(base * rand(0.8, 1.5)), perMatch: Math.round(base * rand(0.04, 0.09)),
  }));
}

function createGame(input) {
  const country = countryByCode(input.country);
  if (!country) throw new Error('Pays invalide');
  const division = country.divisions; /* départ en bas de la pyramide */
  const group = randi(1, GROUPS[division]);
  const used = new Set([input.name]);
  const squad = makeSquad(DIV_BASE[division] + 2, country.code, 0.62);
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
    version: 1, createdAt: new Date().toISOString(),
    club: { name: input.name, country: country.code, color1: input.color1, color2: input.color2, jersey: input.jersey, division, group },
    budget: 60000, credits: 25, season: 1, matchday: 1,
    nextKickoff: kickoff.toISOString(),
    teams, fixtures: makeFixtures(), results: {},
    sponsor: null, sponsorOffers: sponsorOffers(division),
    auctions: [], news: [`Bienvenue à ${input.name} ! Départ en Division ${division}, poule ${group}. Premier match de ligue à 19h00 UTC.`],
    lastDaily: null, trainDoneToday: false, liveMatch: null,
  };
  replenishAuctions(state);
  return state;
}

/* ---------------- Moteur de match, action par action ---------------- */
function emptyMatchStats() { return { pts: 0, aces: 0, blocks: 0, att: 0, attKill: 0, attErr: 0, rec: 0, recPos: 0, recPerf: 0, recErr: 0, digs: 0, sets: 0, assists: 0, serveErr: 0 }; }

function teamView(team) { return { name: team.name, color1: team.color1, color2: team.color2, jersey: team.jersey }; }

function startMatch(state, type) {
  const user = state.teams[0];
  let opp, homeIdx;
  if (type === 'league') {
    const round = state.fixtures[state.matchday - 1];
    const fx = round.find(m => m.home === 0 || m.away === 0);
    homeIdx = fx.home; opp = state.teams[fx.home === 0 ? fx.away : fx.home];
    if (new Date() < new Date(state.nextKickoff)) throw new Error('Le match de ligue commence à 19h00 UTC');
  } else {
    const country = countryByCode(state.club.country);
    opp = makeBotTeam(country, state.club.division, new Set([user.name]));
    homeIdx = 0;
  }
  const homeTeam = homeIdx === 0 ? user : opp;
  const awayTeam = homeIdx === 0 ? opp : user;
  const mkSide = team => ({
    team, lineup: team.tactics.lineup.slice(), libero: team.tactics.libero,
    rotation: 0, subsUsed: 0, timeoutsUsed: 0, stats: {},
  });
  const match = {
    id: uid(), type, homeIdx,
    sides: [mkSide(homeTeam), mkSide(awayTeam)],
    sets: [], setIndex: 0, score: [0, 0], setsWon: [0, 0],
    serving: rng() < 0.5 ? 0 : 1, queue: [], journal: [], done: false,
    settings: JSON.parse(JSON.stringify(user.tactics)),
    otherScores: [],
  };
  /* Autres matchs de la poule pré-simulés, révélés au fil des points. */
  if (type === 'league') {
    const round = state.fixtures[state.matchday - 1];
    match.otherMatches = round.filter(m => m.home !== 0 && m.away !== 0).map(m => {
      const sim = simulateInstant(state.teams[m.home], state.teams[m.away]);
      return { home: m.home, away: m.away, sets: sim.sets, pointSeq: sim.pointSeq, report: sim.report };
    });
  } else match.otherMatches = [];
  state.liveMatch = match;
  return match;
}
function sidePlayers(side) {
  const byId = id => side.team.squad.find(p => p.id === id);
  return { court: side.lineup.map(byId), libero: byId(side.libero) };
}
function frontRow(side) {
  /* positions avant selon rotation : indices de lineup en première ligne */
  const r = side.rotation;
  return [0,1,2].map(i => (r + i) % 6);
}
function serverOf(side) { return sidePlayers(side).court[side.rotation % 6]; }

function genRally(state, match) {
  const actions = [];
  const S = match.serving, R = 1 - S;
  const sSide = match.sides[S], rSide = match.sides[R];
  const sP = sidePlayers(sSide), rP = sidePlayers(rSide);
  const userSide = match.homeIdx === 0 ? 0 : 1;
  const sTactics = S === userSide ? match.settings : sSide.team.tactics;
  const rTactics = R === userSide ? match.settings : rSide.team.tactics;
  const st = (side, p) => side.stats[p.id] || (side.stats[p.id] = emptyMatchStats());
  const act = (t, team, text, textEn, dur) => actions.push({ t, team: team === 0 ? 'home' : 'away', text, textEn, dur });
  const server = serverOf(sSide);
  const risk = (S === userSide ? match.settings.k2.serveRisk : sTactics.k2.serveRisk) || 3;
  act('info', S, `${server.name} au service`, `${server.name} to serve`, 650);

  /* Réceptionneurs : les deux R4 + libéro (+ pointe si formation à 4) */
  const ohs = rP.court.filter(p => p.pos === 'OH');
  let receivers = [...ohs, rP.libero];
  if ((rTactics.k1.recFormation || 3) === 4) { const opp = rP.court.find(p => p.pos === 'OPP'); if (opp) receivers.push(opp); }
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

  const servePower = (f(server.attrs.servePow) + f(server.attrs.serveAcc)) / 2 + (risk - 3) * 3;
  const recSkill = f(receiver.attrs.reception);
  const errP = clamp(0.075 + (risk - 3) * 0.018 - (f(server.attrs.serveAcc) - 80) * 0.0012, 0.02, 0.2);
  const aceP = clamp(0.105 + (servePower - recSkill) * 0.006, 0.015, 0.3);
  const rollServe = rng();
  st(sSide, server);
  if (rollServe < errP) {
    st(sSide, server).serveErr++;
    act('serve', S, `Service faute de ${server.name}`, `Service error by ${server.name}`, 800);
    return finishRally(match, actions, R, `Point ${match.sides[R].team.name} — faute de service`);
  }
  st(rSide, receiver).rec++;
  if (rollServe < errP + aceP) {
    st(sSide, server).aces++; st(sSide, server).pts++;
    st(rSide, receiver).recErr++;
    act('serve', S, `ACE de ${server.name} !`, `ACE by ${server.name}!`, 850);
    return finishRally(match, actions, S, `Point ${match.sides[S].team.name} — ace de ${server.name}`);
  }
  /* Qualité de réception 0..3 */
  const qRoll = rng() + (recSkill - servePower) * 0.006;
  const recQ = qRoll > 0.82 ? 3 : qRoll > 0.45 ? 2 : qRoll > 0.16 ? 1 : 0;
  if (recQ >= 2) st(rSide, receiver).recPos++;
  if (recQ === 3) st(rSide, receiver).recPerf++;
  const recLabel = ['Réception manquée', 'Réception faible', 'Bonne réception', 'Réception parfaite'][recQ];
  const recLabelEn = ['Poor reception', 'Weak reception', 'Good reception', 'Perfect reception'][recQ];
  act('reception', R, `${recLabel} de ${receiver.name}`, `${recLabelEn} by ${receiver.name}`, 700);
  if (recQ === 0 && rng() < 0.35) {
    st(rSide, receiver).recErr++;
    return finishRally(match, actions, S, `Point ${match.sides[S].team.name} — réception manquée`);
  }
  /* Échanges : attaque de l'équipe R, puis contre-attaques */
  let atkSide = R, firstTouchQ = recQ, firstToucher = receiver;
  for (let exchange = 0; exchange < 9; exchange++) {
    const aSide = match.sides[atkSide], dSide = match.sides[1 - atkSide];
    const aP = sidePlayers(aSide), dP = sidePlayers(dSide);
    const aTactics = atkSide === userSide ? match.settings : aSide.team.tactics;
    const plan = exchange === 0 ? aTactics.k1 : aTactics.k2;
    /* Passeur : titulaire sauf première touche imparfaite ou passeur en première touche */
    const setters = aP.court.filter(p => p.pos === 'S');
    let setter = setters[0];
    if ((aTactics.system === '6-2') && setters[1]) {
      const front = frontRow(aSide);
      setter = setters.find(s => !front.includes(aSide.lineup.indexOf(s.id))) || setters[0];
    }
    let backup = false;
    if (firstToucher && setter && firstToucher.id === setter.id) backup = true;
    else if (firstTouchQ <= 1 && rng() < 0.55) backup = true;
    else if (firstTouchQ === 2 && rng() < 0.12) backup = true;
    if (backup) {
      const options = [aP.libero, ...aP.court.filter(p => p.pos === 'OH' || p.pos === 'OPP')]
        .filter(p => p && (!firstToucher || p.id !== firstToucher.id));
      if (options.length) setter = options.sort((a, b) => b.attrs.setAcc - a.attrs.setAcc)[0];
    }
    const setQ = clamp(firstTouchQ + (f(setter.attrs.setAcc) - 82) * 0.02 + rand(-0.5, 0.5), 0, 3.4);
    st(aSide, setter).sets++;
    act('set', atkSide, backup ? `Passe de secours de ${setter.name}` : `Passe de ${setter.name}`,
        backup ? `Emergency set by ${setter.name}` : `Set by ${setter.name}`, 650);
    /* Choix de l'attaquant selon distribution et disponibilité */
    const front = frontRow(aSide).map(i => aP.court[i]);
    const dist = plan.distribution || { oh: 42, mb: 24, opp: 24, pipe: 10 };
    const options = [];
    const ohFront = front.filter(p => p.pos === 'OH');
    const ohBack = aP.court.filter(p => p.pos === 'OH' && !front.includes(p));
    const mbFront = front.filter(p => p.pos === 'MB');
    const oppFront = front.filter(p => p.pos === 'OPP');
    const oppBack = aP.court.filter(p => p.pos === 'OPP' && !front.includes(p));
    if (ohFront.length) options.push({ pool: ohFront, w: dist.oh, kind: 'OH' });
    if (mbFront.length && setQ >= 1.8) options.push({ pool: mbFront, w: dist.mb * (setQ >= 2.6 ? 1.25 : 0.7), kind: 'MB' });
    if (oppFront.length || oppBack.length) options.push({ pool: [...oppFront, ...oppBack], w: dist.opp, kind: 'OPP' });
    if (ohBack.length && setQ >= 1.4) options.push({ pool: ohBack, w: dist.pipe, kind: 'PIPE' });
    if (!options.length) options.push({ pool: aP.court.filter(p => p.pos !== 'S'), w: 1, kind: 'OH' });
    tot = options.reduce((a, o) => a + o.w, 0); roll = rng() * tot;
    let chosen = options[0];
    for (const o of options) { roll -= o.w; if (roll <= 0) { chosen = o; break; } }
    const attacker = pick(chosen.pool);
    /* Bloc adverse : deux bloqueurs de première ligne */
    const dFront = frontRow(dSide).map(i => dP.court[i]).filter(p => p.pos !== 'L');
    const blockers = dFront.sort((a, b) => (b.attrs.blockRead + b.attrs.blockTime) - (a.attrs.blockRead + a.attrs.blockTime)).slice(0, 2);
    const blockSkill = blockers.length ? blockers.reduce((a, b) => a + (f(b.attrs.blockRead) + f(b.attrs.blockTime)) / 2, 0) / blockers.length : 60;
    const attSkill = (f(attacker.attrs.attPow) + f(attacker.attrs.attAcc)) / 2 + (setQ - 1.8) * 4 + (chosen.kind === 'MB' ? 4 : 0);
    const diff = attSkill - blockSkill;
    const killP = clamp(0.47 + diff * 0.005, 0.14, 0.78);
    const blockP = clamp(0.125 - diff * 0.0028 + ((plan.block === 'commit') ? 0.01 : 0), 0.02, 0.22);
    const attErrP = clamp(0.085 - (f(attacker.attrs.attAcc) - 80) * 0.0012 - (setQ - 1.8) * 0.012, 0.025, 0.2);
    st(aSide, attacker).att++;
    const r2 = rng();
    if (r2 < killP) {
      st(aSide, attacker).attKill++; st(aSide, attacker).pts++;
      if (setter.id !== attacker.id) st(aSide, setter).assists++;
      act('attack', atkSide, `Attaque gagnante de ${attacker.name} !`, `Kill by ${attacker.name}!`, 800);
      return finishRally(match, actions, atkSide, `Point ${aSide.team.name} — attaque de ${attacker.name}`);
    }
    if (r2 < killP + blockP) {
      const blocker = blockers[0];
      if (blocker) { st(dSide, blocker).blocks++; st(dSide, blocker).pts++; }
      act('block', 1 - atkSide, `BLOC de ${blocker ? blocker.name : dSide.team.name} !`, `BLOCK by ${blocker ? blocker.name : dSide.team.name}!`, 800);
      return finishRally(match, actions, 1 - atkSide, `Point ${dSide.team.name} — bloc`);
    }
    if (r2 < killP + blockP + attErrP) {
      st(aSide, attacker).attErr++;
      act('attack', atkSide, `Attaque faute de ${attacker.name}`, `Attack error by ${attacker.name}`, 750);
      return finishRally(match, actions, 1 - atkSide, `Point ${dSide.team.name} — faute d'attaque`);
    }
    /* Défense puis contre-attaque */
    const defenders = [dP.libero, ...dP.court.filter(p => !frontRow(dSide).map(i => dP.court[i]).includes(p))].filter(Boolean);
    const defender = defenders.sort((a, b) => b.attrs.defense - a.attrs.defense)[Math.floor(rng() * Math.min(3, defenders.length))] || dP.libero;
    st(dSide, defender).digs++;
    act('defense', 1 - atkSide, `Défense de ${defender.name} !`, `Dig by ${defender.name}!`, 700);
    firstTouchQ = rng() < 0.45 ? 2 : 1;
    firstToucher = defender;
    atkSide = 1 - atkSide;
  }
  const winner = rng() < 0.5 ? S : R;
  return finishRally(match, actions, winner, `Point ${match.sides[winner].team.name} — long échange`);
}
function finishRally(match, actions, winner, label) {
  actions.push({ t: 'point', team: winner === 0 ? 'home' : 'away', text: label, textEn: label, dur: 900, winner });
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
function simulateInstant(teamA, teamB) {
  const fakeState = { club: { country: teamA.country }, teams: [teamA, teamB], liveMatch: null, fixtures: [], matchday: 1, nextKickoff: new Date(0).toISOString() };
  const match = {
    id: uid(), type: 'instant', homeIdx: 0,
    sides: [teamA, teamB].map(team => ({ team, lineup: team.tactics.lineup.slice(), libero: team.tactics.libero, rotation: 0, subsUsed: 0, timeoutsUsed: 0, stats: {} })),
    sets: [], setIndex: 0, score: [0, 0], setsWon: [0, 0], serving: rng() < 0.5 ? 0 : 1,
    queue: [], journal: [], done: false, settings: teamA.tactics, otherMatches: [],
  };
  const pointSeq = [];
  let guard = 0;
  while (!match.done && guard++ < 400) {
    const actions = genRally(fakeState, match);
    const winner = actions[actions.length - 1].winner;
    pointSeq.push(winner);
    applyPoint(fakeState, match, winner);
  }
  return { sets: match.sets, setsWon: match.setsWon, pointSeq, report: matchReport(match), match };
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
  if (match.type !== 'league') return;
  const md = state.matchday;
  const round = state.fixtures[md - 1];
  const results = [];
  for (const fx of round) {
    if (fx.home === 0 || fx.away === 0) {
      const sets = match.sets;
      results.push({ home: fx.home, away: fx.away, sets });
      addReportToSeason(state.teams[fx.home], match.report, 0);
      addReportToSeason(state.teams[fx.away], match.report, 1);
      state.teams[fx.home].teamStats.ptsFor += sets.reduce((a, s) => a + s[0], 0);
      state.teams[fx.home].teamStats.ptsAgainst += sets.reduce((a, s) => a + s[1], 0);
      state.teams[fx.away].teamStats.ptsFor += sets.reduce((a, s) => a + s[1], 0);
      state.teams[fx.away].teamStats.ptsAgainst += sets.reduce((a, s) => a + s[0], 0);
    } else {
      const om = (match.otherMatches || []).find(o => o.home === fx.home && o.away === fx.away);
      const sim = om ? { sets: om.sets, report: om.report } : simulateInstant(state.teams[fx.home], state.teams[fx.away]);
      results.push({ home: fx.home, away: fx.away, sets: sim.sets });
      addReportToSeason(state.teams[fx.home], sim.report, 0);
      addReportToSeason(state.teams[fx.away], sim.report, 1);
    }
  }
  state.results[md] = results;
  /* Finances de la journée */
  const userFx = round.find(m => m.home === 0 || m.away === 0);
  const wages = state.teams[0].squad.reduce((a, p) => a + p.wage, 0);
  let income = 0;
  if (state.sponsor) income += state.sponsor.perMatch;
  if (userFx.home === 0) income += Math.round(2500 * (6 - state.club.division) * rand(0.8, 1.3));
  state.budget += income - wages;
  state.news.unshift(`Journée ${md} terminée. Revenus ${income} €, salaires ${wages} €.`);
  state.news = state.news.slice(0, 12);
  state.matchday++;
  state.nextKickoff = new Date(new Date(state.nextKickoff).getTime() + 24 * 3600 * 1000).toISOString();
  if (state.matchday > 18) endSeason(state);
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
  table.sort((a, b) => b.pts - a.pts || (b.setsW - b.setsL) - (a.setsW - a.setsL) || (b.ptsFor - b.ptsAgainst) - (a.ptsFor - a.ptsAgainst));
  table.forEach((t, i) => t.pos = i + 1);
  return table;
}
function endSeason(state) {
  const table = standingsOf(state);
  const myPos = table.find(t => t.me).pos;
  const country = countryByCode(state.club.country);
  let division = state.club.division;
  let msg;
  if (myPos === 1 && division > 1) { division--; msg = `CHAMPION ! ${state.club.name} monte en Division ${division} !`; }
  else if (myPos === 1) msg = `CHAMPION de Division 1 ! ${state.club.name} est au sommet de la pyramide !`;
  else if (myPos >= 8 && division < country.divisions) { division++; msg = `Relégation en Division ${division}. Il faudra rebondir.`; }
  else msg = `Saison terminée à la ${myPos}e place en Division ${division}.`;
  const prize = Math.round([0, 120000, 70000, 42000, 24000, 14000][division] * (11 - myPos) / 10);
  state.budget += prize;
  state.news.unshift(`${msg} Prime de fin de saison : ${prize} €.`);
  state.season++;
  state.club.division = division;
  state.club.group = randi(1, GROUPS[division]);
  /* Vieillissement et progression */
  for (const p of state.teams[0].squad) {
    p.age++;
    const growth = p.age < 24 ? rand(0, 3) : p.age > 32 ? rand(-3, 0) : rand(-1, 1.5);
    for (const a of ATTRS) p.attrs[a] = Math.max(5, Math.round(p.attrs[a] + growth + rand(-1, 1)));
    p.rating = ratingOf(p); p.value = valueOf(p); p.wage = wageOf(p);
    p.stats = emptyMatchStats();
  }
  state.teams[0].teamStats = { aces: 0, blocks: 0, att: 0, attKill: 0, rec: 0, recPos: 0, ptsFor: 0, ptsAgainst: 0 };
  const used = new Set([state.club.name]);
  state.teams = [state.teams[0]];
  for (let i = 0; i < 9; i++) state.teams.push(makeBotTeam(country, division, used));
  state.fixtures = makeFixtures();
  state.results = {};
  state.matchday = 1;
  state.sponsor = null;
  state.sponsorOffers = sponsorOffers(division);
  const a = assistantLineup(state.teams[0].squad, state.club.country, state.teams[0].tactics.system);
  state.teams[0].tactics.lineup = a.lineup; state.teams[0].tactics.libero = a.libero;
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
    const start = Math.round(player.value * rand(0.45, 0.7));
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
      state.news.unshift(`${a.player.name} vendu à ${a.leader} pour ${a.currentBid} €.`);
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
      state.news.unshift(`${a.player.name} rejoint ${state.club.name} pour ${a.currentBid} € !`);
    } else state.news.unshift(`Budget insuffisant pour finaliser le transfert de ${a.player.name}.`);
  }
  state.news = state.news.slice(0, 12);
}

/* ---------------- Quotidien / rattrapage ---------------- */
function ensureDaily(state) {
  const today = new Date().toISOString().slice(0, 10);
  if (state.lastDaily !== today) {
    if (state.lastDaily) { state.credits += 5; state.news.unshift('+5 crédits quotidiens.'); }
    state.lastDaily = today;
    state.trainDoneToday = false;
  }
  botBidStep(state);
  /* Matchs de ligue non joués depuis plus de 20h : simulés automatiquement */
  let guard = 0;
  while (state.matchday <= 18 && new Date(state.nextKickoff).getTime() + 20 * 3600 * 1000 < Date.now() && guard++ < 25) {
    if (state.liveMatch && state.liveMatch.type === 'league' && !state.liveMatch.done) break;
    const match = startMatch(state, 'league');
    let g2 = 0;
    while (!match.done && g2++ < 400) {
      const actions = genRally(state, match);
      applyPoint(state, match, actions[actions.length - 1].winner);
    }
    state.liveMatch = null;
    state.news.unshift('Match de ligue simulé automatiquement (absence).');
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
  return 'Entraînement terminé : +' + axis;
}
function applyTactics(state, input) {
  const squad = state.teams[0].squad;
  const ids = new Set(squad.map(p => p.id));
  if (!Array.isArray(input.lineup) || input.lineup.length !== 6 || !input.lineup.every(id => ids.has(id))) throw new Error('Six de départ invalide');
  if (!ids.has(input.libero) || input.lineup.includes(input.libero)) throw new Error('Libéro invalide');
  const t = state.teams[0].tactics;
  const trial = { lineup: input.lineup, libero: input.libero };
  if (foreignersOnCourt(squad, trial, state.club.country) > 3) throw new Error('Quota dépassé : 3 étrangers maximum parmi les 7 sur le terrain');
  t.lineup = input.lineup; t.libero = input.libero;
  if (input.system) t.system = input.system;
  if (input.k1) t.k1 = { ...t.k1, ...input.k1 };
  if (input.k2) t.k2 = { ...t.k2, ...input.k2 };
}
function matchTactics(state, match, input) {
  const userSideIdx = match.homeIdx === 0 ? 0 : 1;
  const side = match.sides[userSideIdx];
  if (input.settings) {
    if (input.settings.k1) match.settings.k1 = { ...match.settings.k1, ...input.settings.k1 };
    if (input.settings.k2) match.settings.k2 = { ...match.settings.k2, ...input.settings.k2 };
    if (input.settings.system) match.settings.system = input.settings.system;
  }
  if (input.timeout) {
    if (side.timeoutsUsed >= 2) throw new Error('Plus de temps mort dans ce set');
    side.timeoutsUsed++;
    match.journal.push(`Temps mort ${side.team.name}`);
  }
  if (input.subOut && input.subIn) {
    const squad = side.team.squad;
    const isLiberoSwap = input.subOut === side.libero || input.subIn === side.libero;
    if (!isLiberoSwap && side.subsUsed >= 6) throw new Error('6 changements maximum par set');
    const newLineup = side.lineup.map(id => id === input.subOut ? input.subIn : id);
    const newLibero = side.libero === input.subOut ? input.subIn : side.libero;
    if (new Set([...newLineup, newLibero]).size !== 7) throw new Error('Changement invalide');
    if (![...newLineup, newLibero].every(id => squad.some(p => p.id === id))) throw new Error('Joueur inconnu');
    const trial = { lineup: newLineup, libero: newLibero };
    if (foreignersOnCourt(squad, trial, state.club.country) > 3) throw new Error('Changement interdit : quota de 3 étrangers parmi les 7');
    side.lineup = newLineup; side.libero = newLibero;
    if (!isLiberoSwap) side.subsUsed++;
    const pIn = squad.find(p => p.id === input.subIn), pOut = squad.find(p => p.id === input.subOut);
    match.journal.push(`Changement : ${pIn.name} remplace ${pOut.name}`);
  }
}
function advanceMatch(state, match, mode) {
  if (match.done) return { actions: [], done: true, report: match.report };
  if (!match.queue.length) match.queue = genRally(state, match);
  if (mode === 'point') {
    const actions = match.queue; match.queue = [];
    const point = actions[actions.length - 1];
    applyPoint(state, match, point.winner);
    match.journal.push(`${point.text} (${match.sets.map(s => s.join('-')).join(' ')} ${match.score.join('-')})`);
    return { actions: [point], done: match.done, report: match.done ? match.report : undefined };
  }
  const action = match.queue.shift();
  if (action.t === 'point') {
    applyPoint(state, match, action.winner);
    match.journal.push(`${action.text} (${match.score.join('-')})`);
  }
  return { actions: [action], done: match.done, report: match.done ? match.report : undefined };
}
function skipMatch(state, match) {
  let guard = 0;
  while (!match.done && guard++ < 500) {
    if (match.queue.length) {
      const point = match.queue[match.queue.length - 1];
      match.queue = [];
      applyPoint(state, match, point.winner);
    } else {
      const actions = genRally(state, match);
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

/* ---------------- Vue publique de l'état ---------------- */
function matchView(state, match) {
  if (!match) return null;
  const userSideIdx = match.homeIdx === 0 ? 0 : 1;
  const side = match.sides[userSideIdx];
  const pointsPlayed = match.sets.reduce((a, s) => a + s[0] + s[1], 0) + match.score[0] + match.score[1];
  const otherScores = (match.otherMatches || []).map(om => {
    const seq = om.pointSeq.slice(0, pointsPlayed);
    let sets = [], cur = [0, 0], sw = [0, 0];
    for (const w of seq) {
      cur[w]++;
      const target = sets.length === 4 ? 15 : 25;
      if ((cur[0] >= target || cur[1] >= target) && Math.abs(cur[0] - cur[1]) >= 2) { sets.push(cur); sw[cur[0] > cur[1] ? 0 : 1]++; cur = [0, 0]; }
    }
    return { home: state.teams[om.home].name, away: state.teams[om.away].name, score: cur, sets, setsWon: sw };
  });
  return {
    id: match.id, type: match.type,
    home: teamView(match.sides[0].team), away: teamView(match.sides[1].team),
    sets: match.sets, setIndex: match.setIndex, score: match.score, setsWon: match.setsWon,
    serving: match.serving === 0 ? 'home' : 'away',
    subsUsed: side.subsUsed, timeoutsUsed: side.timeoutsUsed,
    foreigners: foreignersOnCourt(side.team.squad, side, state.club.country),
    onCourt: [...side.lineup, side.libero],
    bench: side.team.squad.filter(p => ![...side.lineup, side.libero].includes(p.id)).map(p => p.id),
    journal: match.journal.slice(-80), otherScores, done: match.done,
    settings: match.settings,
  };
}
function publicState(state) {
  const user = state.teams[0];
  const calendar = state.fixtures.map((round, i) => {
    const fx = round.find(m => m.home === 0 || m.away === 0);
    const res = state.results[i + 1];
    const myRes = res ? res.find(r => r.home === 0 || r.away === 0) : null;
    return {
      md: i + 1,
      date: new Date(new Date(state.nextKickoff).getTime() + (i + 1 - state.matchday) * 24 * 3600 * 1000).toISOString(),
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
  return {
    club: state.club, budget: state.budget, credits: state.credits,
    season: state.season, matchday: state.matchday, nextKickoff: state.nextKickoff,
    leagueDue: state.matchday <= 18 && new Date() >= new Date(state.nextKickoff),
    squad: user.squad, tactics: user.tactics,
    standings: standingsOf(state), calendar,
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
    wages: user.squad.reduce((a, p) => a + p.wage, 0),
  };
}

window.VPGame = {
  COUNTRIES, createGame, ensureDaily, publicState, matchView, startMatch, advanceMatch, skipMatch,
  matchTactics, applyTactics, assistantLineup, train, browseLeague, simulateInstant, setRng,
  foreignersOnCourt, standingsOf, _internals: { makePlayer, makeSquad, ratingOf, f },
};

})();
