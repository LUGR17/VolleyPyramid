'use strict';
/* =====================================================================
   Volley Pyramid — monde en ligne permanent partagé (serveur autoritaire)

   Principes :
   - Le moteur v2 de l'app (engine/game.js, synchronisé par
     scripts/sync-engine.js) est la source unique des règles : match
     action par action, économie, coupe 13h UTC, continentales 16h,
     ligue 19h, coefficients, stats achetables plafonnées.
   - Le monde est commun : une saison de 21 jours pour tous, mêmes
     heures de coup d'envoi, simulation côté serveur à l'heure dite
     (tick + rattrapage), résultat garanti même manager absent.
   - Pyramide complète : 195 pays, 3 à 5 divisions, poules de 10
     (1/3/9/27/81 poules). Les 103 380 clubs théoriques ne sont pas
     tous matérialisés : seules les poules contenant au moins un humain
     (ou l'ayant contenu cette saison) existent en détail (effectifs,
     tactiques, résultats réels). Les autres poules sont consultables
     en agrégat déterministe (browseLeague du moteur, graine pays/
     division/poule/saison) et se matérialisent quand un humain y
     arrive. Voir README « Réel vs agrégé ».
   - Le client n'envoie que des intentions validées ; tout calcul
     sensible (matchs, économie, crédits, enchères) est ici.
   ===================================================================== */
const game = require('./engine/game');
const I = game._internals;
const { COUNTRIES } = game;
const GROUPS = game.GROUPS;
const DAY = 24 * 3600 * 1000;

/* ---------- horloge injectée ----------
   Le moteur lit new Date()/Date.now() : on fige l'horloge globale le
   temps (synchrone) d'une opération monde. Le serveur fournit `now`
   (heure réelle, ou horloge de test VP_TEST_CLOCK). */
const RealDate = Date;
function withClock(nowMs, fn) {
  class FakeDate extends RealDate {
    constructor(...args) { super(...(args.length ? args : [nowMs])); }
    static now() { return nowMs; }
  }
  const previous = global.Date;
  global.Date = FakeDate;
  try { return fn(); } finally { global.Date = previous; }
}
const iso = ms => new RealDate(ms).toISOString();
const dayMs = dayStr => RealDate.parse(dayStr + 'T00:00:00.000Z');
const addDays = (dayStr, n) => iso(dayMs(dayStr) + n * DAY).slice(0, 10);
const countryOf = code => COUNTRIES.find(c => c.code === code);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const uid = prefix => prefix + Math.random().toString(36).slice(2, 10) + RealDate.now().toString(36).slice(-4);

/* ---------- calendrier mondial commun (saison de 21 jours, UTC) ---------- */
function kickoffMs(world, md, hour) { return dayMs(world.seasonStartDay) + (md - 1) * DAY + hour * 3600 * 1000; }
function seasonEvents(world) {
  const ev = [];
  for (const r of game.CUP_ROUNDS) ev.push({ key: `cup:${r.md}`, type: 'cup', md: r.md, at: kickoffMs(world, r.md, 13) });
  for (const r of game.CONT_ROUNDS) ev.push({ key: `cont:${r.md}`, type: 'continental', md: r.md, at: kickoffMs(world, r.md, 16) });
  for (let md = 1; md <= 18; md++) ev.push({ key: `league:${md}`, type: 'league', md, at: kickoffMs(world, md, 19) });
  ev.push({ key: 'playoff:20', type: 'playoff', md: 20, at: kickoffMs(world, 20, 13) });
  /* Bascule de saison : minuit UTC le lendemain du jour 21 (repos/mercato). */
  ev.push({ key: 'rollover', type: 'rollover', md: 22, at: dayMs(world.seasonStartDay) + 21 * DAY });
  return ev.sort((a, b) => a.at - b.at || a.key.localeCompare(b.key));
}
function nextEvent(world, nowMs) {
  const ev = seasonEvents(world).find(e => !world.processed[e.key] && e.at > nowMs)
    || seasonEvents(world).find(e => !world.processed[e.key]);
  return ev ? { type: ev.type, md: ev.md, at: iso(ev.at) } : null;
}

/* ---------- création du monde ---------- */
function createWorld(nowMs, seasonStartDay) {
  let startDay = seasonStartDay;
  if (!startDay) {
    const d = new RealDate(nowMs);
    /* Jour 1 = aujourd'hui si le coup d'envoi de ligue (19h UTC) n'est pas
       passé, sinon demain : un nouveau manager joue dès le premier soir. */
    startDay = iso(nowMs).slice(0, 10);
    if (d.getUTCHours() >= 19) startDay = addDays(startDay, 1);
  }
  const coefficients = {};
  const continentalChampions = {};
  for (const continent of [...new Set(COUNTRIES.map(c => c.continent))]) {
    coefficients[continent] = withClock(nowMs, () => I.initCoefficients(continent, 1));
    continentalChampions[continent] = [];
  }
  return {
    version: 1, season: 1, seasonStartDay: startDay, createdAt: iso(nowMs),
    mdPlayed: 0, phase: 'league', processed: {}, lastTickAt: null,
    clubs: {}, groups: {}, managers: {}, auctions: [],
    coefficients, continentalChampions, cupState: {}, contGroups: [],
    seq: { club: 0 }, auditBuffer: [],
  };
}
function audit(world, userId, action, detail) {
  world.auditBuffer.push({ at: iso(RealDate.now()), userId: userId || null, action, detail: detail || {} });
  if (world.auditBuffer.length > 500) world.auditBuffer = world.auditBuffer.slice(-500);
}

/* ---------- clubs et poules matérialisées ---------- */
const groupKey = (country, division, group) => `${country}:${division}:${group}`;
function materializeGroup(world, countryCode, division, group, nowMs) {
  const key = groupKey(countryCode, division, group);
  if (world.groups[key]) return world.groups[key];
  const country = countryOf(countryCode);
  const used = new Set();
  const clubIds = [];
  withClock(nowMs, () => {
    for (let slot = 0; slot < 10; slot++) {
      const team = I.makeBotTeam(country, division, used);
      const id = 'club' + (++world.seq.club);
      world.clubs[id] = { id, ownerUserId: null, country: countryCode, division, group, slot, team };
      clubIds.push(id);
    }
  });
  world.groups[key] = { key, country: countryCode, division, group, clubIds, results: {} };
  return world.groups[key];
}
function groupClubs(world, group) { return group.clubIds.map(id => world.clubs[id]).filter(Boolean); }
function humanCount(world, group) { return groupClubs(world, group).filter(c => c.ownerUserId).length; }
function standings(world, group) {
  const rows = groupClubs(world, group).map(club => ({
    clubId: club.id, slot: club.slot, name: club.team.name,
    color1: club.team.color1, color2: club.team.color2, jersey: club.team.jersey,
    human: !!club.ownerUserId,
    manager: club.ownerUserId && world.managers[club.ownerUserId]
      ? world.managers[club.ownerUserId].username : null,
    pts: 0, w: 0, l: 0, setsW: 0, setsL: 0, ptsFor: 0, ptsAgainst: 0,
  }));
  const bySlot = Object.fromEntries(rows.map(r => [r.slot, r]));
  for (const md in group.results) {
    for (const r of group.results[md]) {
      const sw = [r.sets.filter(s => s[0] > s[1]).length, r.sets.filter(s => s[1] > s[0]).length];
      const home = bySlot[r.home], away = bySlot[r.away];
      if (!home || !away) continue;
      home.pts += I.leaguePoints(sw); away.pts += I.leaguePoints([sw[1], sw[0]]);
      home.setsW += sw[0]; home.setsL += sw[1]; away.setsW += sw[1]; away.setsL += sw[0];
      home.ptsFor += r.sets.reduce((a, s) => a + s[0], 0);
      home.ptsAgainst += r.sets.reduce((a, s) => a + s[1], 0);
      away.ptsFor += r.sets.reduce((a, s) => a + s[1], 0);
      away.ptsAgainst += r.sets.reduce((a, s) => a + s[0], 0);
      if (sw[0] > sw[1]) { home.w++; away.l++; } else { away.w++; home.l++; }
    }
  }
  for (const row of rows) {
    const club = world.clubs[row.clubId];
    const mgr = club.ownerUserId ? world.managers[club.ownerUserId] : null;
    const pen = mgr && mgr.priv.finance ? (mgr.priv.finance.pointsPenalty || 0) : 0;
    if (pen) { row.pts -= pen; row.penalty = pen; }
  }
  rows.sort((a, b) => b.pts - a.pts || (b.setsW - b.setsL) - (a.setsW - a.setsL)
    || (b.ptsFor - b.ptsAgainst) - (a.ptsFor - a.ptsAgainst) || a.slot - b.slot);
  rows.forEach((r, i) => { r.pos = i + 1; });
  return rows;
}

/* ---------- assemblage de l'état moteur d'un manager ----------
   priv = champs privés du moteur (budget, crédits, académie, coupe…).
   Les champs dérivés du monde partagé (teams, fixtures, results,
   coefficients, auctions, online) sont injectés ici et retirés avant
   persistance (stripDerived). Les objets team sont les références
   partagées des clubs de la poule : une mutation moteur sur l'adversaire
   humain/bot est donc la mutation du monde, sans copie divergente. */
function managerClub(world, manager) { return world.clubs[manager.clubId]; }
function assemble(world, manager, nowMs) {
  const priv = manager.priv;
  const club = managerClub(world, manager);
  const group = world.groups[groupKey(club.country, club.division, club.group)];
  const clubs = groupClubs(world, group);
  const ordered = [club, ...clubs.filter(c => c.id !== club.id).sort((a, b) => a.slot - b.slot)];
  const idxBySlot = {};
  ordered.forEach((c, i) => { idxBySlot[c.slot] = i; });
  priv.teams = ordered.map(c => c.team);
  priv.fixtures = I.makeFixtures().map(round => round.map(m => ({ home: idxBySlot[m.home], away: idxBySlot[m.away] })));
  priv.results = {};
  for (const md in group.results) {
    priv.results[md] = group.results[md].map(r => ({ home: idxBySlot[r.home], away: idxBySlot[r.away], sets: r.sets }));
  }
  priv.pointsPenalties = ordered.map(c => {
    const mgr = c.ownerUserId ? world.managers[c.ownerUserId] : null;
    return mgr && mgr.priv.finance ? (mgr.priv.finance.pointsPenalty || 0) : 0;
  });
  priv.club = {
    name: club.team.name, country: club.country, color1: club.team.color1,
    color2: club.team.color2, jersey: club.team.jersey,
    division: club.division, group: club.group,
  };
  priv.season = world.season;
  priv.matchday = Math.min(19, world.mdPlayed + 1);
  priv.phase = world.phase;
  priv.seasonStart = iso(kickoffMs(world, 1, 19));
  priv.nextKickoff = iso(kickoffMs(world, Math.min(19, world.mdPlayed + 1), 19));
  const continent = countryOf(club.country).continent;
  priv.coefficients = world.coefficients[continent];
  priv.continentalChampions = world.continentalChampions[continent];
  priv.auctions = world.auctions.filter(a => !a.done).map(a => publicAuction(world, manager, a));
  /* Adversaires réels (humains) résolus depuis le monde, jamais copiés. */
  if (priv.cup && priv.cup.opponentClubId && world.clubs[priv.cup.opponentClubId]) {
    priv.cup.opponentTeam = world.clubs[priv.cup.opponentClubId].team;
  }
  const cont = priv.continental;
  if (cont && cont.comp) {
    const cg = world.contGroups.find(g => g.id === cont.contGroupId);
    if (cg && cont.stageIndex < 3) {
      cont.group = cg.table.map(row => ({ ...row, me: row.clubId === club.id }));
      cont.groupTeams = cg.members.filter(m => m.clubId !== club.id).map(m => memberTeam(world, m));
      const oppMember = contOpponentMember(cg, cont.stageIndex, cont.memberIdx);
      if (oppMember) {
        cont.opponentTeam = memberTeam(world, oppMember);
        cont.opponentClubId = oppMember.clubId || null;
      }
    } else if (cont.opponentClubId && world.clubs[cont.opponentClubId]) {
      cont.opponentTeam = world.clubs[cont.opponentClubId].team;
    }
  }
  priv.online = {
    mode: 'online', username: manager.username,
    world: {
      season: world.season, seasonStartDay: world.seasonStartDay,
      mdPlayed: world.mdPlayed, phase: world.phase,
      managers: Object.keys(world.managers).length,
      nextEvent: nextEvent(world, nowMs),
    },
    groupHumans: clubs.filter(c => c.ownerUserId).map(c => ({
      club: c.team.name,
      manager: world.managers[c.ownerUserId] ? world.managers[c.ownerUserId].username : null,
      me: c.id === club.id,
    })),
    replays: (manager.replays || []).map(r => ({
      id: r.id, type: r.type, compLabel: r.compLabel, at: r.at,
      home: r.home.name, away: r.away.name, sets: r.sets, watched: !!r.watched,
    })),
  };
  return priv;
}
function memberTeam(world, member) {
  return member.clubId && world.clubs[member.clubId] ? world.clubs[member.clubId].team : member.team;
}
const CONT_GROUP_PAIRS = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
function contOpponentMember(cg, stageIndex, memberIdx) {
  const pair = (CONT_GROUP_PAIRS[stageIndex] || []).find(p => p.includes(memberIdx));
  if (!pair) return null;
  return cg.members[pair[0] === memberIdx ? pair[1] : pair[0]];
}
function stripDerived(world) {
  for (const manager of Object.values(world.managers)) {
    const priv = manager.priv;
    delete priv.teams; delete priv.fixtures; delete priv.results;
    delete priv.pointsPenalties; delete priv.online;
    delete priv.coefficients; delete priv.continentalChampions;
    priv.auctions = [];
    if (priv.cup && priv.cup.opponentClubId) priv.cup.opponentTeam = null;
    const cont = priv.continental;
    if (cont) {
      if (cont.contGroupId && cont.stageIndex < 3) { cont.groupTeams = []; cont.opponentTeam = null; }
      else if (cont.opponentClubId) cont.opponentTeam = null;
    }
  }
}
function publicStateFor(world, manager, nowMs) {
  return withClock(nowMs, () => game.publicState(assemble(world, manager, nowMs)));
}
function ensureDailyShared(world, manager, nowMs) {
  withClock(nowMs, () => game.ensureDaily(assemble(world, manager, nowMs), { shared: true }));
}

/* ---------- arrivée d'un manager : reprise d'un club bot ---------- */
function freshPriv(world, input, nowMs) {
  const state = withClock(nowMs, () => game.createGame(input));
  const priv = { ...state };
  delete priv.teams; delete priv.fixtures; delete priv.results;
  delete priv.coefficients; delete priv.continentalChampions;
  priv.auctions = []; priv.liveMatch = null;
  return priv;
}
function assignBottomClub(world, countryCode, nowMs) {
  const country = countryOf(countryCode);
  const division = country.divisions; /* bas de la pyramide */
  /* Remplir d'abord une poule déjà habitée par des humains (humain contre
     humain dès que possible), sinon matérialiser la première poule libre. */
  const inhabited = Object.values(world.groups)
    .filter(g => g.country === countryCode && g.division === division && humanCount(world, g) < 10)
    .sort((a, b) => humanCount(world, b) - humanCount(world, a) || a.group - b.group);
  let group = inhabited[0];
  if (!group) {
    let g = 1;
    while (world.groups[groupKey(countryCode, division, g)] && g <= GROUPS[division]) g++;
    if (g > GROUPS[division]) throw new Error('Pyramide pleine dans ce pays');
    group = materializeGroup(world, countryCode, division, g, nowMs);
  }
  const bot = groupClubs(world, group).find(c => !c.ownerUserId);
  if (!bot) throw new Error('Aucun club bot disponible dans ce pays');
  return bot;
}
function joinWorld(world, user, input, nowMs) {
  if (world.managers[user.id]) throw new Error('Club déjà créé pour ce compte');
  const country = countryOf(input.country);
  if (!country) throw new Error('Pays invalide');
  const club = assignBottomClub(world, input.country, nowMs);
  const priv = freshPriv(world, input, nowMs);
  club.ownerUserId = user.id;
  club.team.bot = false;
  club.team.name = input.name;
  club.team.color1 = input.color1; club.team.color2 = input.color2;
  club.team.jersey = input.jersey;
  club.team.division = club.division;
  /* Effectif du club bot repris tel quel ; tactique de l'assistant par défaut. */
  const a = game.assistantLineup(club.team.squad, club.country, '5-1');
  club.team.tactics.lineup = a.lineup; club.team.tactics.libero = a.libero;
  club.team.tactics.system = '5-1';
  const manager = { userId: user.id, username: user.username, clubId: club.id, priv, replays: [], joinedAt: iso(nowMs) };
  world.managers[user.id] = manager;
  /* Coupe : entrer au premier tour à venir du calendrier commun. */
  const state = assemble(world, manager, nowMs);
  const nextRound = game.CUP_ROUNDS.findIndex(r => kickoffMs(world, r.md, 13) > nowMs);
  if (nextRound < 0) {
    const cs = world.cupState[club.country];
    priv.cup = {
      season: world.season, roundIndex: game.CUP_ROUNDS.length - 1, alive: false,
      champion: cs && cs.season === world.season ? cs.champion : null,
      eliminatedRound: null, opponentClubId: null, opponentTeam: null, opponentInfo: null,
      home: true, nextKickoff: null, history: [], otherResults: [],
    };
  } else {
    priv.cup.roundIndex = nextRound;
    priv.cup.season = world.season;
    priv.cup.history = [];
    priv.cup.opponentClubId = null;
    withClock(nowMs, () => {
      const opp = I.drawCupOpponent(state, nextRound);
      priv.cup.opponentTeam = opp;
      priv.cup.opponentInfo = { name: opp.name, country: opp.country, division: opp.division, level: game.botLevel(opp) };
      priv.cup.home = Math.random() < 0.5;
    });
    priv.cup.nextKickoff = iso(kickoffMs(world, game.CUP_ROUNDS[nextRound].md, 13));
  }
  /* Appariement coupe immédiat : si un autre humain du pays attend le même
     tour avec un adversaire bot, les deux se rencontrent à la place. */
  if (priv.cup.alive) {
    const other = Object.values(world.managers).find(m => m.userId !== user.id
      && managerClub(world, m).country === club.country
      && m.priv.cup.alive && m.priv.cup.roundIndex === priv.cup.roundIndex
      && !m.priv.cup.opponentClubId);
    if (other) {
      const otherClub = managerClub(world, other);
      priv.cup.opponentClubId = otherClub.id; priv.cup.opponentTeam = null; priv.cup.home = false;
      priv.cup.opponentInfo = { name: otherClub.team.name, country: otherClub.country, division: otherClub.division, level: game.botLevel(otherClub.team) };
      other.priv.cup.opponentClubId = club.id; other.priv.cup.opponentTeam = null; other.priv.cup.home = true;
      other.priv.cup.opponentInfo = { name: club.team.name, country: club.country, division: club.division, level: game.botLevel(club.team) };
    }
  }
  if (!world.cupState[club.country] || world.cupState[club.country].season !== world.season) {
    world.cupState[club.country] = { season: world.season, champion: null };
  }
  priv.news = [
    `Bienvenue dans le monde en ligne, ${input.name} ! Reprise d'un club en Division ${club.division}, poule ${club.group} (${country.fr}). Ligue à 19h00 UTC, coupe à 13h00 UTC, continentales à 16h00 UTC.`,
    ...(world.mdPlayed > 0 ? [`Saison déjà commencée (journée ${world.mdPlayed}/18 jouée) : tu hérites du classement du club repris.`] : []),
  ];
  withClock(nowMs, () => I.addJournal(priv, 'season', `Arrivée dans le monde en ligne : Division ${club.division}, poule ${club.group}.`));
  audit(world, user.id, 'club.create', { club: input.name, country: club.country, division: club.division, group: club.group });
  return manager;
}

/* ---------- migration d'une partie locale vers le compte ----------
   La sauvegarde locale n'est pas vérifiable (elle vit sur l'appareil) :
   l'import est donc assaini et borné côté serveur, sinon ce serait une
   porte de triche dans le monde partagé. Conservés : identité du club,
   effectif (attributs bornés), centre de formation, stade, palmarès,
   carrière du manager. Bornés : budget (≤ 150 000 €), crédits (≤ 100).
   Réinitialisés : division (bas de la pyramide du monde commun),
   classement, sponsor, statistiques de la saison en cours. Chaque
   ajustement est retourné au client et affiché avant confirmation. */
function sanitizePlayer(raw, clubCountry, adjustments) {
  if (!raw || typeof raw !== 'object') throw new Error('Joueur invalide dans la sauvegarde locale');
  const pos = raw.pos;
  if (!['S', 'OH', 'MB', 'OPP', 'L'].includes(pos)) throw new Error('Poste invalide dans la sauvegarde locale');
  const name = String(raw.name || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 40);
  if (!name) throw new Error('Joueur sans nom dans la sauvegarde locale');
  const attrs = {};
  for (const attr of game.ATTRS) {
    const v = Number(raw.attrs && raw.attrs[attr]);
    if (!isFinite(v)) throw new Error(`Attribut ${attr} invalide dans la sauvegarde locale`);
    if (v > 120) adjustments.push(`Attribut ${attr} de ${name} borné à 120 (valeur locale non vérifiable).`);
    attrs[attr] = clamp(Math.round(v * 10) / 10, 5, 120);
  }
  const p = {
    id: uid('p'), name, nat: countryOf(raw.nat) ? raw.nat : clubCountry,
    age: clamp(parseInt(raw.age) || 25, 16, 40),
    height: clamp(parseInt(raw.height) || 195, 160, 220), pos, attrs,
    form: clamp(Number(raw.form) || 60, 0, 100), morale: clamp(Number(raw.morale) || 65, 0, 100),
    contractSeasons: clamp(parseInt(raw.contractSeasons) || 2, 1, 6),
    boughtPoints: 0, matchesPlayed: 0, benchStreak: 0,
    faceSeed: clamp(parseInt(raw.faceSeed) || 1, 1, 999999),
    stats: I.emptyMatchStats(),
  };
  p.rating = I.ratingOf(p);
  p.potential = clamp(parseInt(raw.potential) || p.rating, p.rating - 10, p.rating + 30);
  p.value = I.valueOf(p); p.wage = I.wageOf(p);
  return p;
}
function migrateLocal(world, user, local, nowMs) {
  if (world.managers[user.id]) throw new Error('Ce compte a déjà un club en ligne : migration impossible');
  if (!local || typeof local !== 'object' || !local.club) throw new Error('Sauvegarde locale introuvable ou illisible');
  const adjustments = [];
  const clubIn = local.club;
  const name = String(clubIn.name || '').trim();
  if (name.length < 3 || name.length > 32) throw new Error('Nom du club local invalide');
  if (!countryOf(clubIn.country)) throw new Error('Pays du club local invalide');
  const colorOk = c => /^#[0-9a-fA-F]{6}$/.test(c || '');
  const input = {
    name, country: clubIn.country,
    color1: colorOk(clubIn.color1) ? clubIn.color1 : '#c9a227',
    color2: colorOk(clubIn.color2) ? clubIn.color2 : '#0d1220',
    jersey: clamp(parseInt(clubIn.jersey) || 0, 0, 5),
  };
  const rawSquad = (local.teams && local.teams[0] && local.teams[0].squad) || local.squad;
  if (!Array.isArray(rawSquad) || rawSquad.length < 12 || rawSquad.length > 18) {
    throw new Error('Effectif local invalide (12 à 18 joueurs requis)');
  }
  const squad = rawSquad.map(p => sanitizePlayer(p, input.country, adjustments));
  const need = { S: 2, OH: 3, MB: 3, OPP: 2, L: 2 };
  for (const pos in need) {
    if (squad.filter(p => p.pos === pos).length < need[pos]) {
      throw new Error(`Effectif local incomplet au poste ${pos} (minimum ${need[pos]})`);
    }
  }
  const manager = joinWorld(world, user, input, nowMs);
  const club = managerClub(world, manager);
  const priv = manager.priv;
  club.team.squad = squad;
  const a = game.assistantLineup(squad, club.country, '5-1');
  club.team.tactics.lineup = a.lineup; club.team.tactics.libero = a.libero;
  club.team.teamStats = { aces: 0, blocks: 0, att: 0, attKill: 0, rec: 0, recPos: 0, ptsFor: 0, ptsAgainst: 0 };
  const localBudget = Number(local.budget);
  priv.budget = isFinite(localBudget) ? clamp(Math.round(localBudget), 0, 150000) : 60000;
  if (isFinite(localBudget) && localBudget > 150000) adjustments.push('Budget borné à 150 000 € (montant local non vérifiable).');
  const localCredits = Number(local.credits);
  priv.credits = isFinite(localCredits) ? clamp(Math.round(localCredits), 0, 100) : 25;
  if (isFinite(localCredits) && localCredits > 100) adjustments.push('Crédits bornés à 100 (montant local non vérifiable).');
  if (clubIn.division && clubIn.division !== club.division) {
    adjustments.push(`Division locale (D${clubIn.division}) non reprise : départ en bas de la pyramide du monde commun (D${club.division}).`);
  }
  if (local.academy && Array.isArray(local.academy.youths)) {
    priv.academy = {
      level: clamp(parseInt(local.academy.level) || 1, 1, 5),
      youths: local.academy.youths.slice(0, 8).map(y => sanitizePlayer(y, input.country, adjustments)),
      _seeded: true,
    };
  }
  if (local.stadium) {
    const level = clamp(parseInt(local.stadium.level) || 1, 1, 7);
    priv.stadium = { level, capacity: [1500, 3000, 5000, 8000, 12000, 18000, 25000][level - 1] };
  }
  if (Array.isArray(local.trophies)) {
    priv.trophies = local.trophies.slice(0, 50).map(t => ({
      season: clamp(parseInt(t.season) || 1, 1, 999),
      type: String(t.type || 'league').slice(0, 24),
      label: String(t.label || '').replace(/[\u0000-\u001f<>]/g, '').slice(0, 120),
      division: clamp(parseInt(t.division) || club.division, 1, 5),
    })).filter(t => t.label);
  }
  if (local.manager && typeof local.manager === 'object') {
    for (const k of Object.keys(priv.manager)) {
      const v = Number(local.manager[k]);
      if (isFinite(v)) priv.manager[k] = clamp(Math.round(v), 0, 100000);
    }
  }
  if (local.records && typeof local.records === 'object') {
    for (const k of ['mostWinsSeason', 'longestWinStreak', 'currentWinStreak', 'totalWins', 'totalLosses']) {
      const v = Number(local.records[k]);
      if (isFinite(v)) priv.records[k] = clamp(Math.round(v), 0, 100000);
    }
    const best = Number(local.records.bestLeaguePos);
    priv.records.bestLeaguePos = isFinite(best) && best >= 1 && best <= 10 ? best : null;
  }
  if (local.boughtPoints && isFinite(Number(local.boughtPoints.count))) {
    priv.boughtPoints.count = clamp(Math.round(Number(local.boughtPoints.count)), 0, priv.boughtPoints.cap);
  }
  priv.finance = { history: [], debtLevel: 0, pointsPenalty: 0, penaltySeason: null };
  withClock(nowMs, () => {
    I.addFinance(priv, 'Migration de la partie locale (budget repris, borné)', 0);
    priv.finance.history[priv.finance.history.length - 1].balance = priv.budget;
    I.addJournal(priv, 'season', `Partie locale migrée vers le compte en ligne (${squad.length} joueurs repris).`);
  });
  priv.news.unshift(`Partie locale migrée : ${name} rejoint le monde en ligne avec son effectif. La copie locale reste sur l'appareil, la source de vérité est désormais le serveur.`);
  audit(world, user.id, 'club.migrateLocal', { club: name, squad: squad.length, budget: priv.budget, credits: priv.credits, adjustments: adjustments.length });
  return { manager, adjustments };
}

/* ---------- marché aux enchères partagé ---------- */
function publicAuction(world, manager, a) {
  const myClubId = manager ? manager.clubId : null;
  return {
    id: a.id, player: a.player, seller: a.sellerName,
    price: a.price, currentBid: a.currentBid,
    leader: !a.leaderUserId && !a.leaderName ? null
      : (manager && a.leaderUserId === manager.userId ? 'you' : a.leaderName),
    endsAt: a.endsAt, bids: a.bids.map(b => ({ by: b.by, amount: b.amount, at: b.at })),
    mine: !!myClubId && a.sellerClubId === myClubId, done: a.done,
  };
}
function replenishBotAuctions(world, nowMs) {
  const activeBot = world.auctions.filter(a => !a.done && !a.sellerClubId).length;
  const divisions = Object.values(world.managers).map(m => managerClub(world, m).division);
  const medianDiv = divisions.length ? divisions.sort((x, y) => x - y)[Math.floor(divisions.length / 2)] : 3;
  let guard = 0;
  withClock(nowMs, () => {
    while (world.auctions.filter(a => !a.done && !a.sellerClubId).length < 8 && guard++ < 20) {
      const pos = ['S', 'OH', 'OH', 'MB', 'MB', 'OPP', 'L'][Math.floor(Math.random() * 7)];
      const base = game.DIV_BASE[medianDiv] + (Math.random() * 13 - 4);
      const nat = Math.random() < 0.55 && divisions.length
        ? managerClub(world, Object.values(world.managers)[0]).country
        : COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)].code;
      const player = I.makePlayer(pos, base, nat);
      world.auctions.push({
        id: uid('auc'), player, sellerClubId: null,
        sellerName: I.botClubName(new Set()),
        price: Math.round(player.value * (0.45 + Math.random() * 0.25)),
        currentBid: 0, leaderUserId: null, leaderName: null, bids: [],
        endsAt: iso(nowMs + (5 + Math.random() * 15) * 3600 * 1000),
        done: false, lastBotBidAt: 0,
      });
    }
  });
  return activeBot;
}
function notify(world, userId, text, nowMs) {
  const mgr = world.managers[userId];
  if (!mgr) return;
  withClock(nowMs, () => I.addNews(mgr.priv, text));
}
function fixTacticsAfterSale(world, club) {
  const t = club.team.tactics;
  const ids = new Set(club.team.squad.map(p => p.id));
  if (!t.lineup.every(id => ids.has(id)) || !ids.has(t.libero)) {
    const a = game.assistantLineup(club.team.squad, club.country, t.system || '5-1');
    t.lineup = a.lineup; t.libero = a.libero;
  }
}
function resolveAuction(world, a, nowMs) {
  a.done = true;
  const sellerClub = a.sellerClubId ? world.clubs[a.sellerClubId] : null;
  const winnerMgr = a.leaderUserId ? world.managers[a.leaderUserId] : null;
  const amount = a.currentBid;
  const done = (action, detail) => audit(world, a.leaderUserId, action, detail);
  if (!amount || (!winnerMgr && !a.leaderName)) {
    if (sellerClub && sellerClub.ownerUserId) {
      notify(world, sellerClub.ownerUserId, `Aucune enchère pour ${a.player.name}, il reste au club.`, nowMs);
    }
    done('auction.resolve', { auction: a.id, result: 'no-bid', player: a.player.name });
    return;
  }
  if (winnerMgr) {
    const buyerClub = managerClub(world, winnerMgr);
    if (winnerMgr.priv.budget < amount) {
      notify(world, winnerMgr.userId, `Budget insuffisant pour finaliser le transfert de ${a.player.name} (${amount} €) : enchère annulée.`, nowMs);
      if (sellerClub && sellerClub.ownerUserId) notify(world, sellerClub.ownerUserId, `Transfert de ${a.player.name} annulé : l'acheteur ne pouvait plus payer.`, nowMs);
      done('auction.resolve', { auction: a.id, result: 'buyer-insufficient', amount });
      return;
    }
    if (buyerClub.team.squad.length >= 18) {
      notify(world, winnerMgr.userId, `Effectif plein (18) : transfert de ${a.player.name} annulé, aucun débit.`, nowMs);
      done('auction.resolve', { auction: a.id, result: 'squad-full', amount });
      return;
    }
    withClock(nowMs, () => I.addFinance(winnerMgr.priv, `Transfert entrant : ${a.player.name}`, -amount));
    a.player.stats = I.emptyMatchStats();
    a.player.contractSeasons = 2 + Math.floor(Math.random() * 2);
    buyerClub.team.squad.push(a.player);
    notify(world, winnerMgr.userId, `${a.player.name} rejoint ${buyerClub.team.name} pour ${amount} € !`, nowMs);
  }
  if (sellerClub) {
    sellerClub.team.squad = sellerClub.team.squad.filter(p => p.id !== a.player.id);
    fixTacticsAfterSale(world, sellerClub);
    if (sellerClub.ownerUserId && world.managers[sellerClub.ownerUserId]) {
      const sellerMgr = world.managers[sellerClub.ownerUserId];
      withClock(nowMs, () => I.addFinance(sellerMgr.priv, `Transfert sortant : ${a.player.name}`, amount));
      notify(world, sellerClub.ownerUserId, `${a.player.name} vendu à ${a.leaderName} pour ${amount} €.`, nowMs);
    }
  }
  done('auction.resolve', {
    auction: a.id, result: 'sold', amount, player: a.player.name,
    seller: a.sellerName, buyer: a.leaderName,
  });
}
function tickMarket(world, nowMs) {
  let changed = false;
  for (const a of world.auctions) {
    if (!a.done && RealDate.parse(a.endsAt) <= nowMs) { resolveAuction(world, a, nowMs); changed = true; }
  }
  /* Enchérisseurs bots rationnels : plafond près de la valeur du joueur,
     au plus une surenchère bot par quart d'heure et par enchère. */
  for (const a of world.auctions) {
    if (a.done || nowMs - (a.lastBotBidAt || 0) < 15 * 60 * 1000) continue;
    const cap = a.player.value * (0.85 + Math.random() * 0.23);
    const current = Math.max(a.price, a.currentBid);
    if (current >= cap) continue;
    const chance = a.sellerClubId ? 0.5 : 0.32;
    if (Math.random() >= chance) continue;
    const amount = Math.min(Math.round(cap), Math.round(current * (1.04 + Math.random() * 0.08)));
    if (amount <= a.currentBid) continue;
    a.currentBid = amount;
    a.leaderUserId = null;
    a.leaderName = I.botClubName(new Set([a.sellerName]));
    a.bids.push({ by: a.leaderName, byUserId: null, amount, at: iso(nowMs) });
    a.lastBotBidAt = nowMs;
    if (RealDate.parse(a.endsAt) - nowMs < 5 * 60 * 1000) a.endsAt = iso(nowMs + 5 * 60 * 1000);
    changed = true;
  }
  const before = world.auctions.length;
  replenishBotAuctions(world, nowMs);
  if (world.auctions.length !== before) changed = true;
  world.auctions = world.auctions.filter(a => !a.done || nowMs - RealDate.parse(a.endsAt) < 3600 * 1000);
  return changed;
}
function placeBid(world, manager, auctionId, amount, nowMs) {
  if (typeof auctionId !== 'string' || !auctionId) throw new Error('Enchère invalide');
  if (!Number.isInteger(amount) || amount <= 0 || amount > 100000000) throw new Error('Montant invalide (entier positif)');
  const a = world.auctions.find(x => x.id === auctionId && !x.done);
  if (!a) throw new Error('Enchère introuvable ou terminée');
  if (RealDate.parse(a.endsAt) <= nowMs) throw new Error('Enchère terminée');
  if (a.sellerClubId === manager.clubId) throw new Error('Tu ne peux pas enchérir sur ton propre joueur');
  if (a.leaderUserId === manager.userId) throw new Error('Tu mènes déjà cette enchère');
  const min = Math.max(a.price, a.currentBid + 1);
  if (amount < min) throw new Error(`Enchère minimum : ${min} €`);
  if (amount > manager.priv.budget) throw new Error('Enchère supérieure au budget');
  const club = managerClub(world, manager);
  a.currentBid = amount;
  a.leaderUserId = manager.userId;
  a.leaderName = club.team.name;
  a.bids.push({ by: club.team.name, byUserId: manager.userId, amount, at: iso(nowMs) });
  if (RealDate.parse(a.endsAt) - nowMs < 5 * 60 * 1000) a.endsAt = iso(nowMs + 5 * 60 * 1000); /* anti-snipe */
  withClock(nowMs, () => {
    const state = assemble(world, manager, nowMs);
    I.progressObjective(state, 'bid', 1);
    I.addJournal(state, 'auction', `Enchère de ${amount} € sur ${a.player.name}.`);
  });
  audit(world, manager.userId, 'auction.bid', { auction: a.id, amount, player: a.player.name });
  return a;
}
function listPlayer(world, manager, playerId, price, nowMs) {
  if (typeof playerId !== 'string' || !playerId) throw new Error('Joueur invalide');
  if (!Number.isInteger(price) || price < 500 || price > 10000000) throw new Error('Prix de départ invalide (500 € minimum)');
  const club = managerClub(world, manager);
  const player = club.team.squad.find(p => p.id === playerId);
  if (!player) throw new Error('Joueur introuvable dans l\'effectif');
  if (club.team.squad.length <= 11) throw new Error('Effectif trop court pour vendre (12 joueurs minimum après la vente)');
  if (world.auctions.some(a => !a.done && a.sellerClubId === club.id && a.player.id === player.id)) {
    throw new Error('Déjà en vente');
  }
  const auction = {
    id: uid('auc'), player, sellerClubId: club.id, sellerName: club.team.name,
    price, currentBid: 0, leaderUserId: null, leaderName: null, bids: [],
    endsAt: iso(nowMs + 12 * 3600 * 1000), done: false, lastBotBidAt: 0,
  };
  world.auctions.push(auction);
  withClock(nowMs, () => I.addJournal(assemble(world, manager, nowMs), 'auction',
    `${player.name} mis aux enchères (prix de départ ${price} €, fin dans 12 h).`));
  audit(world, manager.userId, 'auction.list', { auction: auction.id, player: player.name, price });
  return auction;
}

/* ---------- simulation officielle (serveur, à l'heure dite) ---------- */
function validateClubTactics(world, club, nowMs) {
  const t = club.team.tactics;
  const ids = new Set(club.team.squad.map(p => p.id));
  const valid = Array.isArray(t.lineup) && t.lineup.length === 6
    && new Set(t.lineup).size === 6 && t.lineup.every(id => ids.has(id))
    && ids.has(t.libero) && !t.lineup.includes(t.libero)
    && game.foreignersOnCourt(club.team.squad, t, club.country) <= 3;
  if (!valid) {
    /* Rien de réglé ou composition devenue invalide (vente…) : assistant. */
    const a = game.assistantLineup(club.team.squad, club.country, t.system || '5-1');
    t.lineup = a.lineup; t.libero = a.libero;
    if (club.ownerUserId) {
      notify(world, club.ownerUserId, 'Composition invalide ou non réglée : l\'assistant a choisi le six de départ pour le match officiel.', nowMs);
    }
  }
  return t;
}
function simulateOfficial(world, homeClub, awayClub, nowMs) {
  validateClubTactics(world, homeClub, nowMs);
  validateClubTactics(world, awayClub, nowMs);
  /* Le bot s'adapte au manager humain qu'il affronte (moteur v2). */
  if (!homeClub.ownerUserId && awayClub.ownerUserId) {
    const mgr = world.managers[awayClub.ownerUserId];
    withClock(nowMs, () => game.adaptBotTactics(assemble(world, mgr, nowMs), homeClub.team));
  } else if (!awayClub.ownerUserId && homeClub.ownerUserId) {
    const mgr = world.managers[homeClub.ownerUserId];
    withClock(nowMs, () => game.adaptBotTactics(assemble(world, mgr, nowMs), awayClub.team));
  }
  const involvesHuman = !!(homeClub.ownerUserId || awayClub.ownerUserId);
  const sim = withClock(nowMs, () => game.simulateInstant(homeClub.team, awayClub.team, { actions: involvesHuman }));
  I.addReportToSeason(homeClub.team, sim.report, 0);
  I.addReportToSeason(awayClub.team, sim.report, 1);
  homeClub.team.teamStats.ptsFor += sim.sets.reduce((a, s) => a + s[0], 0);
  homeClub.team.teamStats.ptsAgainst += sim.sets.reduce((a, s) => a + s[1], 0);
  awayClub.team.teamStats.ptsFor += sim.sets.reduce((a, s) => a + s[1], 0);
  awayClub.team.teamStats.ptsAgainst += sim.sets.reduce((a, s) => a + s[0], 0);
  return sim;
}
/* Simulation contre un adversaire éphémère agrégé (bot de coupe/continental/
   barrage qui n'est pas un club matérialisé de la pyramide). */
function simulateVsEphemeral(world, club, oppTeam, home, nowMs) {
  validateClubTactics(world, club, nowMs);
  const mgr = world.managers[club.ownerUserId];
  const oppClub = { id: null, ownerUserId: null, country: oppTeam.country, division: oppTeam.division, team: oppTeam };
  withClock(nowMs, () => game.adaptBotTactics(assemble(world, mgr, nowMs), oppTeam));
  const homeTeam = home ? club.team : oppTeam;
  const awayTeam = home ? oppTeam : club.team;
  const sim = withClock(nowMs, () => game.simulateInstant(homeTeam, awayTeam, { actions: true }));
  I.addReportToSeason(homeTeam, sim.report, 0);
  I.addReportToSeason(awayTeam, sim.report, 1);
  return { sim, oppClub };
}
function teamViewOf(team) {
  return { name: team.name, color1: team.color1, color2: team.color2, jersey: team.jersey };
}
function storeReplay(world, manager, data) {
  const replay = { id: uid('rep'), watched: false, cursor: 0, ...data };
  manager.replays = [replay, ...(manager.replays || [])].slice(0, 6);
  return replay;
}
/* Comptabilité commune d'un match officiel pour un manager humain :
   objectifs, carrière, records, rivalité, moral, journal, replay.
   Les finances spécifiques (billetterie, primes, salaires) sont gérées
   par chaque compétition, comme dans le moteur solo. */
function bookkeep(world, manager, ctx, nowMs) {
  const { type, compLabel, home, sim, oppName, otherScores } = ctx;
  const priv = manager.priv;
  const club = managerClub(world, manager);
  const userSets = home ? sim.setsWon[0] : sim.setsWon[1];
  const oppSets = home ? sim.setsWon[1] : sim.setsWon[0];
  const userWon = userSets > oppSets;
  withClock(nowMs, () => {
    const state = assemble(world, manager, nowMs);
    I.progressObjective(state, 'play', 1);
    if (userWon) I.progressObjective(state, 'win', 1);
    I.progressObjective(state, 'sets', userSets);
    I.recordRivalry(state, oppName, userSets, oppSets, type);
    priv.manager.matches++;
    if (userWon) { priv.manager.wins++; priv.records.totalWins++; priv.records.currentWinStreak++; }
    else { priv.manager.losses++; priv.records.totalLosses++; priv.records.currentWinStreak = 0; }
    priv.records.longestWinStreak = Math.max(priv.records.longestWinStreak, priv.records.currentWinStreak);
    const margin = sim.sets.reduce((a, s) => a + (home ? s[0] - s[1] : s[1] - s[0]), 0);
    if (userWon && (!priv.records.biggestWin || margin > priv.records.biggestWin.margin)) {
      priv.records.biggestWin = { opponent: oppName, score: `${userSets}-${oppSets}`, margin, season: world.season, comp: type };
    }
    const fakeMatch = {
      homeIdx: home ? 0 : 1, setsWon: sim.setsWon,
      sides: [
        { team: ctx.homeTeam, lineup: ctx.homeTeam.tactics.lineup, libero: ctx.homeTeam.tactics.libero },
        { team: ctx.awayTeam, lineup: ctx.awayTeam.tactics.lineup, libero: ctx.awayTeam.tactics.libero },
      ],
    };
    I.applyMoraleAfterMatch(state, fakeMatch, userWon, ctx.moraleBonus || 0);
    I.addJournal(state, 'result',
      `${compLabel} : ${club.team.name} ${userSets}-${oppSets} ${oppName} (${sim.sets.map(s => s.join('-')).join(' ')}).`);
  });
  storeReplay(world, manager, {
    type, compLabel, at: iso(nowMs),
    home: teamViewOf(ctx.homeTeam), away: teamViewOf(ctx.awayTeam),
    sets: sim.sets, setsWon: sim.setsWon, actions: sim.actions || [],
    report: sim.report, opponentInfo: ctx.opponentInfo || null,
    otherScores: otherScores || [],
    lineup: club.team.tactics.lineup.slice(), libero: club.team.tactics.libero,
    bench: club.team.squad.filter(p => ![...club.team.tactics.lineup, club.team.tactics.libero].includes(p.id)).map(p => p.id),
    settings: JSON.parse(JSON.stringify(club.team.tactics)),
    foreigners: game.foreignersOnCourt(club.team.squad, club.team.tactics, club.country),
    serving0: sim.match ? sim.match.serving : 0,
  });
  return { userWon, userSets, oppSets };
}
function gateFor(world, manager, oppName, nowMs) {
  return withClock(nowMs, () => {
    const state = assemble(world, manager, nowMs);
    const gate = game.gateIncome(state, oppName);
    I.addFinance(state, `Billetterie vs ${oppName} (${gate.attendance} spectateurs)`, gate.income);
    return gate.income;
  });
}

/* ---------- ligue : journée commune 19h00 UTC ---------- */
function tickLeague(world, md, nowMs) {
  const fixtures = I.makeFixtures()[md - 1];
  for (const group of Object.values(world.groups)) {
    const clubs = groupClubs(world, group);
    const bySlot = Object.fromEntries(clubs.map(c => [c.slot, c]));
    const results = [];
    const sims = [];
    for (const fx of fixtures) {
      const homeClub = bySlot[fx.home], awayClub = bySlot[fx.away];
      const sim = simulateOfficial(world, homeClub, awayClub, nowMs);
      results.push({ home: fx.home, away: fx.away, sets: sim.sets });
      sims.push({ fx, homeClub, awayClub, sim });
    }
    group.results[md] = results;
    for (const { fx, homeClub, awayClub, sim } of sims) {
      const otherScores = sims.filter(s => s !== sims.find(x => x.sim === sim)).map(s => ({
        home: s.homeClub.team.name, away: s.awayClub.team.name,
        sets: s.sim.sets, pointSeq: s.sim.pointSeq,
      }));
      for (const [club, home] of [[homeClub, true], [awayClub, false]]) {
        if (!club.ownerUserId) continue;
        const manager = world.managers[club.ownerUserId];
        if (!manager) continue;
        const oppClub = home ? awayClub : homeClub;
        const { userWon, userSets, oppSets } = bookkeep(world, manager, {
          type: 'league', compLabel: `Championnat — journée ${md}`, home, sim,
          oppName: oppClub.team.name, homeTeam: homeClub.team, awayTeam: awayClub.team,
          opponentInfo: { name: oppClub.team.name, country: oppClub.country, division: oppClub.division, level: game.botLevel(oppClub.team) },
          otherScores,
        }, nowMs);
        withClock(nowMs, () => {
          const state = assemble(world, manager, nowMs);
          const wages = club.team.squad.reduce((a, p) => a + p.wage, 0);
          let income = 0;
          if (manager.priv.sponsor) {
            income += manager.priv.sponsor.perMatch;
            I.addFinance(state, `Sponsor ${manager.priv.sponsor.name} (journée ${md})`, manager.priv.sponsor.perMatch);
          }
          if (home) income += gateFor(world, manager, oppClub.team.name, nowMs);
          I.addFinance(state, `Salaires journée ${md}`, -wages);
          I.addJournal(state, 'finance', `Journée ${md} : revenus ${income} €, salaires ${wages} €, budget ${manager.priv.budget} €.`);
          I.lockerEvent(state);
          I.addNews(state, `Ligue J${md} : ${club.team.name} ${userSets}-${oppSets} ${oppClub.team.name} ${userWon ? '(victoire)' : '(défaite)'}. Replay disponible dans l'onglet Match.`);
          game.checkDeficit(state);
        });
      }
    }
    /* Les bots de la poule vivent aussi : progression/recrutement en saison. */
    withClock(nowMs, () => {
      const fakeState = { club: { country: group.country, division: group.division } };
      for (const club of clubs) {
        if (!club.ownerUserId && Math.random() < 0.6) I.evolveBotTeam(fakeState, club.team, 0.4);
      }
    });
  }
  world.mdPlayed = md;
  audit(world, null, 'tick.league', { season: world.season, md, groups: Object.keys(world.groups).length });
  if (md === 18) beginIntersaison(world, nowMs);
}
function beginIntersaison(world, nowMs) {
  world.phase = 'intersaison';
  for (const manager of Object.values(world.managers)) {
    const club = managerClub(world, manager);
    const group = world.groups[groupKey(club.country, club.division, club.group)];
    const table = standings(world, group);
    const myPos = table.find(r => r.clubId === club.id).pos;
    manager.priv.seasonOutcome = {
      pos: myPos, division: club.division,
      table: table.map(r => ({ name: r.name, pts: r.pts, pos: r.pos, me: r.clubId === club.id })),
    };
    manager.priv.playoff = { pending: false, kind: null, opponentClubId: null, opponentTeam: null, opponentInfo: null, home: true, nextKickoff: null, result: null };
    const country = countryOf(club.country);
    const mkPlayoff = (kind, oppDivision, home) => {
      withClock(nowMs, () => {
        const used = new Set(groupClubs(world, group).map(c => c.team.name));
        const opp = I.makeBotTeam(country, oppDivision, used);
        manager.priv.playoff = {
          pending: true, kind, opponentClubId: null, opponentTeam: opp,
          opponentInfo: { name: opp.name, country: opp.country, division: opp.division, level: game.botLevel(opp) },
          home, nextKickoff: iso(kickoffMs(world, 20, 13)), result: null,
        };
        I.addNews(assemble(world, manager, nowMs),
          kind === 'promotion'
            ? `2e place : barrage de montée contre ${opp.name} (Division ${oppDivision}) le jour 20 à 13h00 UTC !`
            : `7e place : barrage de maintien contre ${opp.name} (Division ${oppDivision}) le jour 20 à 13h00 UTC.`);
      });
    };
    if (myPos === 2 && club.division > 1) mkPlayoff('promotion', club.division - 1, false);
    else if (myPos === 7 && club.division < country.divisions) mkPlayoff('maintien', club.division + 1, true);
  }
  audit(world, null, 'tick.intersaison', { season: world.season });
}

/* ---------- coupe nationale 13h00 UTC ---------- */
function pairCupWinners(world, countryCode, roundIndex, nowMs) {
  const winners = Object.values(world.managers).filter(m => {
    const club = managerClub(world, m);
    return club.country === countryCode && m.priv.cup.alive
      && m.priv.cup.roundIndex === roundIndex && !m.priv.cup.opponentClubId && !m.priv.cup.opponentTeam;
  });
  for (let i = 0; i + 1 < winners.length; i += 2) {
    const [mA, mB] = [winners[i], winners[i + 1]];
    const [clubA, clubB] = [managerClub(world, mA), managerClub(world, mB)];
    mA.priv.cup.opponentClubId = clubB.id; mA.priv.cup.opponentTeam = null; mA.priv.cup.home = true;
    mA.priv.cup.opponentInfo = { name: clubB.team.name, country: clubB.country, division: clubB.division, level: game.botLevel(clubB.team) };
    mB.priv.cup.opponentClubId = clubA.id; mB.priv.cup.opponentTeam = null; mB.priv.cup.home = false;
    mB.priv.cup.opponentInfo = { name: clubA.team.name, country: clubA.country, division: clubA.division, level: game.botLevel(clubA.team) };
  }
  for (const m of winners) {
    if (m.priv.cup.opponentClubId) continue;
    const state = assemble(world, m, nowMs);
    withClock(nowMs, () => {
      const opp = I.drawCupOpponent(state, roundIndex);
      m.priv.cup.opponentTeam = opp;
      m.priv.cup.opponentInfo = { name: opp.name, country: opp.country, division: opp.division, level: game.botLevel(opp) };
      m.priv.cup.home = Math.random() < 0.5;
    });
  }
  for (const m of winners) {
    m.priv.cup.nextKickoff = iso(kickoffMs(world, game.CUP_ROUNDS[roundIndex].md, 13));
  }
}
function tickCup(world, md, nowMs) {
  const roundIndex = game.CUP_ROUNDS.findIndex(r => r.md === md);
  const roundName = game.CUP_ROUNDS[roundIndex].name;
  const winPrize = [2000, 3000, 5000, 8000, 12000, 20000, 40000][roundIndex];
  const entrants = Object.values(world.managers).filter(m =>
    m.priv.cup.alive && m.priv.cup.roundIndex === roundIndex && m.priv.cup.season === world.season);
  const donePairs = new Set();
  const countriesTouched = new Set();
  for (const manager of entrants) {
    const club = managerClub(world, manager);
    countriesTouched.add(club.country);
    const cup = manager.priv.cup;
    let sim, homeTeam, awayTeam, oppName, oppDivision, home = cup.home;
    if (cup.opponentClubId) {
      const pairKey = [club.id, cup.opponentClubId].sort().join('|');
      if (donePairs.has(pairKey)) continue;
      donePairs.add(pairKey);
      const oppClub = world.clubs[cup.opponentClubId];
      const homeClub = home ? club : oppClub;
      const awayClub = home ? oppClub : club;
      sim = simulateOfficial(world, homeClub, awayClub, nowMs);
      homeTeam = homeClub.team; awayTeam = awayClub.team;
      /* Appliquer aux deux managers humains. */
      for (const [mgr, isHome] of [[manager, home], [world.managers[oppClub.ownerUserId], !home]]) {
        if (!mgr) continue;
        applyCupResult(world, mgr, { sim, home: isHome, homeTeam, awayTeam, roundIndex, roundName, winPrize }, nowMs);
      }
      continue;
    }
    if (!cup.opponentTeam) continue; /* pas d'adversaire : tour sauté proprement */
    const oppTeam = cup.opponentTeam;
    ({ sim } = simulateVsEphemeral(world, club, oppTeam, home, nowMs));
    homeTeam = home ? club.team : oppTeam;
    awayTeam = home ? oppTeam : club.team;
    applyCupResult(world, manager, { sim, home, homeTeam, awayTeam, roundIndex, roundName, winPrize }, nowMs);
  }
  /* Appariement du tour suivant entre vainqueurs humains du même pays. */
  if (roundIndex < game.CUP_ROUNDS.length - 1) {
    for (const code of countriesTouched) pairCupWinners(world, code, roundIndex + 1, nowMs);
  } else {
    /* Finale : champion agrégé pour les pays suivis sans vainqueur humain. */
    for (const code of Object.keys(world.cupState)) {
      const cs = world.cupState[code];
      if (cs.season === world.season && !cs.champion) {
        withClock(nowMs, () => {
          const champ = I.makeBotTeam(countryOf(code), 1, new Set());
          cs.champion = champ.name; cs.championDivision = 1; cs.real = false;
        });
      }
    }
  }
  audit(world, null, 'tick.cup', { season: world.season, round: roundName, entrants: entrants.length });
}
function applyCupResult(world, manager, ctx, nowMs) {
  const club = managerClub(world, manager);
  const cup = manager.priv.cup;
  const oppName = ctx.home ? ctx.awayTeam.name : ctx.homeTeam.name;
  const oppDivision = (ctx.home ? ctx.awayTeam : ctx.homeTeam).division || club.division;
  const { userWon, userSets, oppSets } = bookkeep(world, manager, {
    type: 'cup', compLabel: `Coupe nationale — ${ctx.roundName}`, home: ctx.home, sim: ctx.sim,
    oppName, homeTeam: ctx.homeTeam, awayTeam: ctx.awayTeam, moraleBonus: 2,
    opponentInfo: cup.opponentInfo,
  }, nowMs);
  cup.history.push({ round: ctx.roundName, opponent: oppName, opponentDivision: oppDivision, sets: ctx.sim.sets, won: userWon, home: ctx.home });
  withClock(nowMs, () => {
    const state = assemble(world, manager, nowMs);
    I.simulateOtherCupResults(state);
    if (ctx.home) gateFor(world, manager, oppName, nowMs);
    if (userWon && ctx.roundIndex >= game.CUP_ROUNDS.length - 1) {
      cup.alive = false; cup.champion = club.team.name; cup.championDivision = club.division;
      I.addFinance(state, 'Prime vainqueur de la coupe nationale', ctx.winPrize);
      manager.priv.trophies.push({ season: world.season, type: 'cup', label: `Coupe nationale — saison ${world.season}`, division: club.division });
      manager.priv.manager.cupWins++;
      I.addNews(state, `🏆 ${club.team.name} REMPORTE LA COUPE NATIONALE ! Prime ${ctx.winPrize} €.`);
      world.cupState[club.country] = { season: world.season, champion: club.team.name, championDivision: club.division, real: true };
    } else if (userWon) {
      I.addFinance(state, `Prime coupe (${ctx.roundName})`, ctx.winPrize);
      cup.roundIndex++;
      cup.opponentClubId = null; cup.opponentTeam = null; cup.opponentInfo = null;
      I.addNews(state, `Coupe : qualification pour les ${game.CUP_ROUNDS[cup.roundIndex].name}, prime ${ctx.winPrize} €.`);
    } else {
      cup.alive = false; cup.eliminatedRound = ctx.roundName;
      I.addFinance(state, 'Prime de participation coupe', 1000);
      I.addNews(state, `Coupe nationale : élimination en ${ctx.roundName} contre ${oppName}.`);
    }
    game.checkDeficit(state);
  });
  return { userWon, userSets, oppSets };
}

/* ---------- continentales 16h00 UTC ---------- */
function contPointsAdd(manager, raw) {
  const factor = manager.priv.continental.comp === 'continental1' ? 1.5 : 1;
  manager.priv.continental.pointsEarned = Math.round(((manager.priv.continental.pointsEarned || 0) + raw * factor) * 100) / 100;
}
function tickContinental(world, md, nowMs) {
  const stageIndex = game.CONT_ROUNDS.findIndex(r => r.md === md);
  const stage = game.CONT_ROUNDS[stageIndex];
  if (stage.stage === 'group') {
    for (const cg of world.contGroups.filter(g => g.season === world.season)) {
      const pairs = CONT_GROUP_PAIRS[stageIndex];
      for (const [ia, ib] of pairs) {
        const [mA, mB] = [cg.members[ia], cg.members[ib]];
        const clubA = mA.clubId ? world.clubs[mA.clubId] : { id: null, ownerUserId: null, country: mA.team.country, division: mA.team.division, team: mA.team };
        const clubB = mB.clubId ? world.clubs[mB.clubId] : { id: null, ownerUserId: null, country: mB.team.country, division: mB.team.division, team: mB.team };
        const sim = simulateOfficial(world, clubA, clubB, nowMs);
        /* Tableau de poule partagé, mis à jour une seule fois. */
        const rowA = cg.table[ia], rowB = cg.table[ib];
        rowA.pts += I.leaguePoints(sim.setsWon); rowB.pts += I.leaguePoints([sim.setsWon[1], sim.setsWon[0]]);
        rowA.setsW += sim.setsWon[0]; rowA.setsL += sim.setsWon[1];
        rowB.setsW += sim.setsWon[1]; rowB.setsL += sim.setsWon[0];
        if (sim.setsWon[0] > sim.setsWon[1]) { rowA.w++; rowB.l++; } else { rowB.w++; rowA.l++; }
        for (const [member, home] of [[mA, true], [mB, false]]) {
          if (!member.clubId) continue;
          const club = world.clubs[member.clubId];
          if (!club.ownerUserId) continue;
          const manager = world.managers[club.ownerUserId];
          if (!manager || !manager.priv.continental.alive) continue;
          const oppTeam = home ? clubB.team : clubA.team;
          const { userWon, userSets } = bookkeep(world, manager, {
            type: cg.comp, compLabel: `${cg.comp === 'continental1' ? 'Ligue continentale (élite)' : 'Coupe continentale'} — ${stage.label}`,
            home, sim, oppName: oppTeam.name, homeTeam: clubA.team, awayTeam: clubB.team, moraleBonus: 2,
            opponentInfo: { name: oppTeam.name, country: oppTeam.country, division: oppTeam.division, level: game.botLevel(oppTeam) },
          }, nowMs);
          const cont = manager.priv.continental;
          cont.history.push({ stage: stage.label, opponent: oppTeam.name, opponentCountry: oppTeam.country, sets: sim.sets, won: userWon, home });
          contPointsAdd(manager, userWon ? 2 : (userSets === 2 ? 1 : 0));
          withClock(nowMs, () => {
            const state = assemble(world, manager, nowMs);
            if (home) gateFor(world, manager, oppTeam.name, nowMs);
            if (userWon) I.addFinance(state, 'Prime victoire de poule continentale', cg.comp === 'continental1' ? 6000 : 3000);
            game.checkDeficit(state);
          });
          if (stageIndex < 2) {
            cont.stageIndex = stageIndex + 1;
            cont.home = (CONT_GROUP_PAIRS[stageIndex + 1].find(p => p.includes(member.memberIdx)) || [])[0] === member.memberIdx;
            cont.nextKickoff = iso(kickoffMs(world, game.CONT_ROUNDS[stageIndex + 1].md, 16));
            const nextOpp = contOpponentMember(cg, stageIndex + 1, member.memberIdx);
            const nextTeam = memberTeam(world, nextOpp);
            cont.opponentInfo = { name: nextTeam.name, country: nextTeam.country, division: nextTeam.division, level: game.botLevel(nextTeam) };
          }
        }
      }
      if (stageIndex === 2) {
        const ranked = cg.table.map((row, i) => ({ row, i }))
          .sort((x, y) => y.row.pts - x.row.pts || (y.row.setsW - y.row.setsL) - (x.row.setsW - x.row.setsL));
        ranked.forEach(({ row, i }, rankIdx) => { cg.table[i].rank = rankIdx + 1; });
        for (const member of cg.members) {
          if (!member.clubId) continue;
          const club = world.clubs[member.clubId];
          if (!club.ownerUserId) continue;
          const manager = world.managers[club.ownerUserId];
          if (!manager) continue;
          const cont = manager.priv.continental;
          const rank = cg.table[member.memberIdx].rank;
          if (rank <= 2) {
            contPointsAdd(manager, 3);
            cont.stageIndex = 3;
            cont.opponentClubId = null; cont.opponentTeam = null; cont.opponentInfo = null;
            cont.home = rank === 1;
            notify(world, manager.userId, `Poule continentale terminée ${rank}e : quart de finale !`, nowMs);
          } else {
            cont.alive = false; cont.eliminatedStage = 'poule';
            notify(world, manager.userId, `Élimination continentale en poule (${rank}e de la poule).`, nowMs);
          }
        }
      }
    }
    if (stageIndex === 2) pairContinentalKnockout(world, 3, nowMs);
  } else {
    /* Phases à élimination directe : appariement humain contre humain quand
       possible (fait après l'étape précédente), sinon bot agrégé. */
    const entrants = Object.values(world.managers).filter(m =>
      m.priv.continental.alive && m.priv.continental.stageIndex === stageIndex
      && m.priv.continental.season === world.season);
    const donePairs = new Set();
    for (const manager of entrants) {
      const club = managerClub(world, manager);
      const cont = manager.priv.continental;
      if (cont.opponentClubId) {
        const pairKey = [club.id, cont.opponentClubId].sort().join('|');
        if (donePairs.has(pairKey)) continue;
        donePairs.add(pairKey);
        const oppClub = world.clubs[cont.opponentClubId];
        const homeClub = cont.home ? club : oppClub;
        const awayClub = cont.home ? oppClub : club;
        const sim = simulateOfficial(world, homeClub, awayClub, nowMs);
        for (const [mgr, isHome] of [[manager, cont.home], [world.managers[oppClub.ownerUserId], !cont.home]]) {
          if (mgr) applyContinentalKnockout(world, mgr, { sim, home: isHome, homeTeam: homeClub.team, awayTeam: awayClub.team, stageIndex, stage }, nowMs);
        }
      } else if (cont.opponentTeam) {
        const oppTeam = cont.opponentTeam;
        const { sim } = simulateVsEphemeral(world, club, oppTeam, cont.home, nowMs);
        applyContinentalKnockout(world, manager, {
          sim, home: cont.home,
          homeTeam: cont.home ? club.team : oppTeam,
          awayTeam: cont.home ? oppTeam : club.team, stageIndex, stage,
        }, nowMs);
      }
    }
    if (stageIndex < 5) pairContinentalKnockout(world, stageIndex + 1, nowMs);
  }
  audit(world, null, 'tick.continental', { season: world.season, stage: stage.label });
}
function pairContinentalKnockout(world, stageIndex, nowMs) {
  const byKey = {};
  for (const m of Object.values(world.managers)) {
    const cont = m.priv.continental;
    if (!cont.alive || cont.stageIndex !== stageIndex || cont.opponentClubId || cont.opponentTeam) continue;
    const continent = countryOf(managerClub(world, m).country).continent;
    const key = continent + '|' + cont.comp;
    (byKey[key] = byKey[key] || []).push(m);
  }
  for (const list of Object.values(byKey)) {
    for (let i = 0; i + 1 < list.length; i += 2) {
      const [mA, mB] = [list[i], list[i + 1]];
      const [clubA, clubB] = [managerClub(world, mA), managerClub(world, mB)];
      mA.priv.continental.opponentClubId = clubB.id; mA.priv.continental.home = true;
      mA.priv.continental.opponentInfo = { name: clubB.team.name, country: clubB.country, division: clubB.division, level: game.botLevel(clubB.team) };
      mB.priv.continental.opponentClubId = clubA.id; mB.priv.continental.home = false;
      mB.priv.continental.opponentInfo = { name: clubA.team.name, country: clubA.country, division: clubA.division, level: game.botLevel(clubA.team) };
    }
    for (const m of list) {
      const cont = m.priv.continental;
      if (!cont.opponentClubId && !cont.opponentTeam) {
        const state = assemble(world, m, nowMs);
        withClock(nowMs, () => {
          const opp = I.drawContinentalOpponent(state, cont.comp);
          cont.opponentTeam = opp;
          cont.opponentInfo = { name: opp.name, country: opp.country, division: opp.division, level: game.botLevel(opp) };
        });
      }
      cont.nextKickoff = iso(kickoffMs(world, game.CONT_ROUNDS[stageIndex].md, 16));
    }
  }
}
function applyContinentalKnockout(world, manager, ctx, nowMs) {
  const club = managerClub(world, manager);
  const cont = manager.priv.continental;
  const elite = cont.comp === 'continental1';
  const oppName = ctx.home ? ctx.awayTeam.name : ctx.homeTeam.name;
  const oppCountry = (ctx.home ? ctx.awayTeam : ctx.homeTeam).country;
  const { userWon } = bookkeep(world, manager, {
    type: cont.comp,
    compLabel: `${elite ? 'Ligue continentale (élite)' : 'Coupe continentale'} — ${ctx.stage.label}`,
    home: ctx.home, sim: ctx.sim, oppName, homeTeam: ctx.homeTeam, awayTeam: ctx.awayTeam,
    moraleBonus: 2, opponentInfo: cont.opponentInfo,
  }, nowMs);
  cont.history.push({ stage: ctx.stage.label, opponent: oppName, opponentCountry: oppCountry, sets: ctx.sim.sets, won: userWon, home: ctx.home });
  withClock(nowMs, () => {
    const state = assemble(world, manager, nowMs);
    if (ctx.home) gateFor(world, manager, oppName, nowMs);
    if (userWon && ctx.stage.stage === 'finale') {
      contPointsAdd(manager, 8);
      cont.alive = false; cont.champion = club.team.name;
      const prize = elite ? 60000 : 30000;
      I.addFinance(state, `Prime vainqueur ${elite ? 'Ligue continentale' : 'Coupe continentale'}`, prize);
      manager.priv.trophies.push({ season: world.season, type: cont.comp, label: `${elite ? 'Ligue continentale (élite)' : 'Coupe continentale'} — saison ${world.season}`, division: club.division });
      manager.priv.manager.continentalTitles++;
      I.addNews(state, `🏆 ${club.team.name} REMPORTE ${elite ? 'LA LIGUE CONTINENTALE' : 'LA COUPE CONTINENTALE'} ! Prime ${prize} €.`);
    } else if (userWon) {
      contPointsAdd(manager, ctx.stage.stage === 'quart' ? 4 : 5);
      I.addFinance(state, `Prime continentale (${ctx.stage.label})`,
        elite ? (ctx.stage.stage === 'quart' ? 15000 : 25000) : (ctx.stage.stage === 'quart' ? 8000 : 12000));
      cont.stageIndex++;
      cont.opponentClubId = null; cont.opponentTeam = null; cont.opponentInfo = null;
      I.addNews(state, `Continental : qualification pour la ${game.CONT_ROUNDS[cont.stageIndex].label.toLowerCase()} !`);
    } else {
      cont.alive = false; cont.eliminatedStage = ctx.stage.label;
      I.addNews(state, `Élimination continentale en ${ctx.stage.label.toLowerCase()} contre ${oppName}.`);
    }
    game.checkDeficit(state);
  });
}

/* ---------- barrages intersaison, jour 20 à 13h00 UTC ---------- */
function tickPlayoff(world, nowMs) {
  for (const manager of Object.values(world.managers)) {
    const playoff = manager.priv.playoff;
    if (!playoff || !playoff.pending || !playoff.opponentTeam) continue;
    const club = managerClub(world, manager);
    const oppTeam = playoff.opponentTeam;
    const { sim } = simulateVsEphemeral(world, club, oppTeam, playoff.home, nowMs);
    const homeTeam = playoff.home ? club.team : oppTeam;
    const awayTeam = playoff.home ? oppTeam : club.team;
    const { userWon } = bookkeep(world, manager, {
      type: 'playoff',
      compLabel: playoff.kind === 'promotion' ? 'Barrage de montée' : 'Barrage de maintien',
      home: playoff.home, sim, oppName: oppTeam.name, homeTeam, awayTeam,
      opponentInfo: playoff.opponentInfo,
    }, nowMs);
    playoff.pending = false;
    playoff.result = { won: userWon, opponent: oppTeam.name, sets: sim.sets, kind: playoff.kind };
    withClock(nowMs, () => {
      const state = assemble(world, manager, nowMs);
      if (playoff.home) gateFor(world, manager, oppTeam.name, nowMs);
      if (userWon) {
        I.addFinance(state, 'Prime de barrage gagné', 10000);
        manager.priv.manager.playoffsWon++;
        I.addNews(state, `Barrage gagné contre ${oppTeam.name} !`);
      } else I.addNews(state, `Barrage perdu contre ${oppTeam.name}.`);
      game.checkDeficit(state);
    });
  }
  audit(world, null, 'tick.playoff', { season: world.season });
}

/* ---------- coefficients pays : réel humain + agrégat bots ----------
   Pour chaque continent et chaque pays : les points continentaux réels
   des clubs humains engagés comptent tels quels ; les places restantes
   (places élite + coupe2 moins clubs humains engagés) sont simulées en
   agrégat probabiliste par le moteur (simulateCountrySeason). Moyenne
   par place, coefficient = somme des 5 dernières saisons, places
   bornées et lissées (±1) par rankCoefficients du moteur. */
function closeCoefficients(world, finishedSeason, nowMs) {
  for (const continent of Object.keys(world.coefficients)) {
    const coef = world.coefficients[continent];
    if (coef.lastSeasonComputed >= finishedSeason) continue;
    const engaged = {}; /* code pays -> {points, count} réels humains */
    const humanChampions = {};
    for (const manager of Object.values(world.managers)) {
      const club = managerClub(world, manager);
      if (countryOf(club.country).continent !== continent) continue;
      const cont = manager.priv.continental;
      if (cont && cont.comp && cont.season === finishedSeason) {
        const e = engaged[club.country] || (engaged[club.country] = { points: 0, count: 0 });
        e.points += cont.pointsEarned || 0;
        e.count++;
        if (cont.champion === club.team.name) {
          humanChampions[cont.comp] = { club: club.team.name, country: club.country, real: true };
        }
      }
    }
    const fakeState = { coefficients: coef, club: { country: null } };
    for (const entry of Object.values(coef.countries)) {
      const places = entry.placesElite + entry.placesCup2;
      const real = engaged[entry.code] || { points: 0, count: 0 };
      const simClubs = Math.max(0, places - real.count);
      const total = real.points
        + withClock(nowMs, () => I.simulateCountrySeason(fakeState, entry, simClubs, finishedSeason));
      const points = Math.round((total / Math.max(1, places)) * 100) / 100;
      entry.history.push({ season: finishedSeason, points, humanClubs: real.count, humanPoints: Math.round(real.points * 100) / 100 });
      if (entry.history.length > 10) entry.history = entry.history.slice(-10);
      entry.coefficient = Math.round(entry.history.slice(-5).reduce((a, h) => a + h.points, 0) * 100) / 100;
    }
    I.rankCoefficients(coef, true);
    for (const entry of Object.values(coef.countries)) {
      const h = entry.history[entry.history.length - 1];
      if (h) { h.coefficient = entry.coefficient; h.rank = entry.rank; h.placesElite = entry.placesElite; h.placesCup2 = entry.placesCup2; }
    }
    coef.lastSeasonComputed = finishedSeason;
    const pickChampion = comp => {
      if (humanChampions[comp]) return humanChampions[comp];
      const entries = Object.values(coef.countries);
      const weights = entries.map(e => (0.4 + e.coefficient / 30) * (comp === 'continental1' ? e.placesElite : e.placesCup2));
      let roll = Math.random() * weights.reduce((a, b) => a + b, 0), chosen = entries[0];
      for (let i = 0; i < entries.length; i++) { roll -= weights[i]; if (roll <= 0) { chosen = entries[i]; break; } }
      return withClock(nowMs, () => ({ club: I.botClubName(new Set()), country: chosen.code, real: false }));
    };
    world.continentalChampions[continent].push({
      season: finishedSeason,
      continental1: pickChampion('continental1'),
      continental2: pickChampion('continental2'),
    });
    if (world.continentalChampions[continent].length > 10) {
      world.continentalChampions[continent] = world.continentalChampions[continent].slice(-10);
    }
  }
  audit(world, null, 'tick.coefficients', { season: finishedSeason });
}
function coefficientTable(world, continent) {
  const coef = world.coefficients[continent];
  if (!coef) throw new Error('Continent invalide');
  return Object.values(coef.countries).sort((a, b) => a.rank - b.rank).map(e => {
    const c = countryOf(e.code);
    return {
      code: e.code, fr: c.fr, en: c.en, rank: e.rank, coefficient: e.coefficient,
      placesElite: e.placesElite, placesCup2: e.placesCup2, history: e.history.slice(-6),
    };
  });
}

/* ---------- bascule de saison (jour 22, minuit UTC) ----------
   Réutilise endSeason du moteur par manager (prime, trophées, vieillissement,
   contrats, académie, sponsor, qualification calculée avec les places à
   jour), puis le monde replace les clubs humains dans la pyramide :
   regroupés par pays/division (humain contre humain maximisé), poules
   complétées par des bots persistants du même niveau ou de nouveaux bots.
   Les poules sans humain sont dématérialisées (retour à l'agrégat). */
function rollover(world, nowMs) {
  const finishedSeason = world.season;
  closeCoefficients(world, finishedSeason, nowMs);
  const managers = Object.values(world.managers);
  const outcomes = new Map();
  /* endSeason reconstruit aussi les bots de la poule (vision solo) : on
     photographie les équipes bots pour les restaurer telles quelles, le
     monde gère lui-même leur vieillissement à la reformation des poules. */
  const botSnapshot = new Map();
  for (const club of Object.values(world.clubs)) {
    if (!club.ownerUserId) botSnapshot.set(club.id, JSON.parse(JSON.stringify(club.team)));
  }
  for (const manager of managers) {
    const club = managerClub(world, manager);
    const group = world.groups[groupKey(club.country, club.division, club.group)];
    const table = standings(world, group);
    const pos = table.find(r => r.clubId === club.id).pos;
    const cupWon = manager.priv.cup.champion === club.team.name;
    const state = assemble(world, manager, nowMs);
    withClock(nowMs, () => game.endSeason(state));
    /* endSeason a fait vieillir l'effectif, payé la prime, régénéré sponsor/
       coupe/continental solo : on ne garde que le privé et l'issue sportive. */
    outcomes.set(manager.userId, {
      manager, club, pos, divisionPlayed: group.division, cupWon,
      targetDivision: clamp(manager.priv.club.division, 1, countryOf(club.country).divisions),
      desiredComp: manager.priv.continental.comp || null,
    });
    manager.priv.liveMatch = null;
    manager.replays = [];
  }
  for (const [id, team] of botSnapshot) {
    if (world.clubs[id]) world.clubs[id].team = team;
  }
  /* Places continentales par pays : plafonner aux places du coefficient. */
  const byCountry = {};
  for (const o of outcomes.values()) (byCountry[o.club.country] = byCountry[o.club.country] || []).push(o);
  for (const [code, list] of Object.entries(byCountry)) {
    const continent = countryOf(code).continent;
    const entry = world.coefficients[continent].countries[code];
    const priority = (a, b) => a.divisionPlayed - b.divisionPlayed || a.pos - b.pos
      || (b.cupWon ? 1 : 0) - (a.cupWon ? 1 : 0);
    const elitePool = list.filter(o => o.desiredComp === 'continental1').sort(priority);
    const cup2Pool = list.filter(o => o.desiredComp === 'continental2').sort(priority);
    elitePool.forEach((o, i) => { o.comp = i < entry.placesElite ? 'continental1' : null; });
    const overflow = elitePool.filter(o => !o.comp);
    [...overflow, ...cup2Pool].sort(priority).forEach((o, i) => {
      if (!o.comp) o.comp = i < entry.placesCup2 ? 'continental2' : null;
    });
    for (const o of list) if (o.comp === undefined) o.comp = null;
  }
  /* Pool de bots persistants par pays/division avant dématérialisation. */
  const botPool = {};
  for (const group of Object.values(world.groups)) {
    for (const club of groupClubs(world, group)) {
      if (club.ownerUserId) continue;
      const key = club.country + ':' + club.division;
      (botPool[key] = botPool[key] || []).push(club);
    }
  }
  const oldGroups = world.groups;
  world.groups = {};
  /* Placement des humains : par pays/division cible, poules de 10 remplies
     d'abord par les humains (triés par division jouée puis classement). */
  const placement = {};
  for (const o of outcomes.values()) {
    const key = o.club.country + ':' + o.targetDivision;
    (placement[key] = placement[key] || []).push(o);
  }
  const reusedBotIds = new Set();
  for (const [key, list] of Object.entries(placement)) {
    const [code, divStr] = key.split(':');
    const division = parseInt(divStr, 10);
    list.sort((a, b) => a.divisionPlayed - b.divisionPlayed || a.pos - b.pos);
    for (let start = 0, groupNo = 1; start < list.length; start += 10, groupNo++) {
      const humans = list.slice(start, start + 10);
      const clubIds = [];
      humans.forEach((o, slot) => {
        o.club.division = division; o.club.group = groupNo; o.club.slot = slot;
        o.club.team.division = division;
        o.club.team.teamStats = { aces: 0, blocks: 0, att: 0, attKill: 0, rec: 0, recPos: 0, ptsFor: 0, ptsAgainst: 0 };
        clubIds.push(o.club.id);
      });
      const pool = (botPool[key] || []).filter(c => !reusedBotIds.has(c.id));
      for (let slot = humans.length; slot < 10; slot++) {
        let botClub = pool.shift();
        if (botClub) {
          reusedBotIds.add(botClub.id);
          withClock(nowMs, () => {
            for (const p of botClub.team.squad) { p.age++; p.contractSeasons = (p.contractSeasons || 2) - 1; p.stats = I.emptyMatchStats(); }
            botClub.team.squad = botClub.team.squad.filter(p => p.age < 37 && p.contractSeasons > 0);
            while (botClub.team.squad.length < 14) {
              const comp = ['S', 'OH', 'MB', 'OPP', 'L'];
              const pos = comp.find(x => botClub.team.squad.filter(p => p.pos === x).length < (x === 'OH' || x === 'MB' ? 4 : 2)) || 'OH';
              botClub.team.squad.push(I.makePlayer(pos, game.DIV_BASE[division] + (Math.random() * 6 - 2),
                Math.random() < 0.72 ? code : COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)].code));
            }
            I.evolveBotTeam({ club: { country: code, division } }, botClub.team, 2);
          });
        } else {
          const used = new Set(clubIds.map(id => world.clubs[id].team.name));
          const team = withClock(nowMs, () => I.makeBotTeam(countryOf(code), division, used));
          const id = 'club' + (++world.seq.club);
          botClub = { id, ownerUserId: null, country: code, division, group: groupNo, slot, team };
          world.clubs[id] = botClub;
        }
        botClub.division = division; botClub.group = groupNo; botClub.slot = slot;
        botClub.team.division = division;
        botClub.team.teamStats = { aces: 0, blocks: 0, att: 0, attKill: 0, rec: 0, recPos: 0, ptsFor: 0, ptsAgainst: 0 };
        clubIds.push(botClub.id);
      }
      const gk = groupKey(code, division, groupNo);
      world.groups[gk] = { key: gk, country: code, division, group: groupNo, clubIds, results: {} };
    }
  }
  /* Bots non réutilisés : dématérialisés (leurs poules redeviennent agrégées). */
  const aliveClubIds = new Set();
  for (const g of Object.values(world.groups)) for (const id of g.clubIds) aliveClubIds.add(id);
  for (const id of Object.keys(world.clubs)) {
    if (!aliveClubIds.has(id)) delete world.clubs[id];
  }
  for (const a of world.auctions) {
    if (a.sellerClubId && !world.clubs[a.sellerClubId]) a.sellerClubId = null;
  }
  void oldGroups;
  /* Nouvelle saison : calendrier, coupe appariée, continentales groupées. */
  world.season = finishedSeason + 1;
  world.seasonStartDay = addDays(world.seasonStartDay, 21);
  world.mdPlayed = 0;
  world.phase = 'league';
  world.processed = {};
  world.contGroups = [];
  for (const manager of managers) {
    manager.priv.season = world.season;
    manager.priv.cup = {
      season: world.season, roundIndex: 0, alive: true, champion: null, eliminatedRound: null,
      opponentClubId: null, opponentTeam: null, opponentInfo: null, home: true,
      nextKickoff: iso(kickoffMs(world, game.CUP_ROUNDS[0].md, 13)), history: [], otherResults: [],
    };
    const o = outcomes.get(manager.userId);
    manager.priv.continental = {
      season: world.season, comp: o.comp, alive: !!o.comp, champion: null, stageIndex: 0,
      group: [], groupTeams: [], opponentClubId: null, opponentTeam: null, opponentInfo: null,
      home: true, nextKickoff: o.comp ? iso(kickoffMs(world, game.CONT_ROUNDS[0].md, 16)) : null,
      history: [], pointsEarned: 0, eliminatedStage: null, contGroupId: null, memberIdx: null,
    };
    const club = managerClub(world, manager);
    withClock(nowMs, () => I.addNews(assemble(world, manager, nowMs),
      `Saison ${world.season} : Division ${club.division}, poule ${club.group}. Coupe 13h00 UTC, continental 16h00 UTC, ligue 19h00 UTC.`));
  }
  /* Coupe : appariement humain contre humain par pays, impair contre bot. */
  const cupByCountry = {};
  for (const m of managers) {
    const code = managerClub(world, m).country;
    (cupByCountry[code] = cupByCountry[code] || []).push(m);
    world.cupState[code] = { season: world.season, champion: null };
  }
  for (const [code, list] of Object.entries(cupByCountry)) pairCupWinners(world, code, 0, nowMs);
  /* Continentales : poules de 4 regroupant les humains qualifiés du même
     continent et de la même compétition, complétées par des bots agrégés. */
  const contByKey = {};
  for (const m of managers) {
    const cont = m.priv.continental;
    if (!cont.comp) continue;
    const continent = countryOf(managerClub(world, m).country).continent;
    const key = continent + '|' + cont.comp;
    (contByKey[key] = contByKey[key] || []).push(m);
  }
  for (const [key, list] of Object.entries(contByKey)) {
    const [continent, comp] = key.split('|');
    for (let start = 0; start < list.length; start += 4) {
      const humans = list.slice(start, start + 4);
      const members = humans.map((m, i) => ({ clubId: m.clubId, team: null, memberIdx: i }));
      const firstState = assemble(world, humans[0], nowMs);
      while (members.length < 4) {
        const team = withClock(nowMs, () => I.drawContinentalOpponent(firstState, comp));
        members.push({ clubId: null, team, memberIdx: members.length });
      }
      /* Noms uniques dans la poule (tableau partagé). */
      const seen = new Set();
      for (const member of members) {
        const team = memberTeam(world, member);
        if (seen.has(team.name)) team.name = team.name + ' ' + (member.memberIdx + 1);
        seen.add(team.name);
      }
      const cg = {
        id: uid('cg'), season: world.season, continent, comp, members,
        table: members.map(member => {
          const team = memberTeam(world, member);
          return {
            name: team.name, country: team.country, clubId: member.clubId,
            me: false, pts: 0, w: 0, l: 0, setsW: 0, setsL: 0,
          };
        }),
      };
      world.contGroups.push(cg);
      humans.forEach((m, i) => {
        const cont = m.priv.continental;
        cont.contGroupId = cg.id;
        cont.memberIdx = i;
        const opp = contOpponentMember(cg, 0, i);
        const oppTeam = memberTeam(world, opp);
        cont.opponentClubId = opp.clubId || null;
        cont.opponentInfo = { name: oppTeam.name, country: oppTeam.country, division: oppTeam.division, level: game.botLevel(oppTeam) };
        cont.home = (CONT_GROUP_PAIRS[0].find(p => p.includes(i)) || [])[0] === i;
        withClock(nowMs, () => I.addNews(assemble(world, m, nowMs),
          `Qualification continentale : ${comp === 'continental1' ? 'Ligue continentale (élite)' : 'Coupe continentale'} cette saison (matchs à 16h00 UTC).`));
      });
    }
  }
  tickMarket(world, nowMs);
  audit(world, null, 'tick.rollover', { fromSeason: finishedSeason, toSeason: world.season, managers: managers.length });
}

/* ---------- tick maître : événements dus + rattrapage ---------- */
function tick(world, nowMs) {
  let changed = tickMarket(world, nowMs);
  let guard = 0;
  while (guard++ < 1000) {
    const due = seasonEvents(world).filter(e => !world.processed[e.key] && e.at <= nowMs);
    if (!due.length) break;
    const ev = due[0];
    world.processed[ev.key] = iso(nowMs);
    if (ev.type === 'league') tickLeague(world, ev.md, nowMs);
    else if (ev.type === 'cup') tickCup(world, ev.md, nowMs);
    else if (ev.type === 'continental') tickContinental(world, ev.md, nowMs);
    else if (ev.type === 'playoff') tickPlayoff(world, nowMs);
    else if (ev.type === 'rollover') rollover(world, nowMs);
    changed = true;
  }
  world.lastTickAt = iso(nowMs);
  stripDerived(world);
  return changed;
}

/* ---------- consultation des poules (réel si matérialisée, agrégat sinon) ---------- */
function browseLeague(world, manager, countryCode, division, group, nowMs) {
  const country = countryOf(countryCode);
  if (!country) throw new Error('Pays invalide');
  if (!Number.isInteger(division) || division < 1 || division > country.divisions) throw new Error('Division invalide pour ce pays');
  if (!Number.isInteger(group) || group < 1 || group > GROUPS[division]) throw new Error('Poule invalide pour cette division');
  const g = world.groups[groupKey(countryCode, division, group)];
  if (g) {
    return {
      country: countryCode, division, group, divisions: country.divisions, groups: GROUPS[division],
      materialized: true, aggregate: false,
      standings: standings(world, g).map(r => ({ ...r, me: manager ? r.clubId === manager.clubId : false })),
    };
  }
  const fakeState = {
    club: { country: countryCode, division: 0, group: 0 },
    matchday: world.mdPlayed + 1, season: world.season,
  };
  const agg = withClock(nowMs, () => game.browseLeague(fakeState, countryCode, division, group));
  return { ...agg, materialized: false, aggregate: true };
}

/* ---------- replay des matchs officiels déjà simulés ---------- */
function replayView(replay) {
  const actions = replay.actions.slice(0, replay.cursor);
  const sets = [];
  let score = [0, 0], setsWon = [0, 0], serving = replay.serving0 || 0;
  let pointsPlayed = 0;
  const journal = [];
  for (const a of actions) {
    if (a.t !== 'point') continue;
    pointsPlayed++;
    score[a.winner]++;
    if (a.winner !== serving) serving = a.winner;
    const target = sets.length === 4 ? 15 : 25;
    if ((score[0] >= target || score[1] >= target) && Math.abs(score[0] - score[1]) >= 2) {
      sets.push(score.slice());
      setsWon[score[0] > score[1] ? 0 : 1]++;
      journal.push(`Set ${sets.length} : ${score[0]}-${score[1]}`);
      score = [0, 0];
    }
    journal.push(`${a.text} (${sets.map(s => s.join('-')).join(' ')} ${score.join('-')})`);
  }
  const done = replay.cursor >= replay.actions.length;
  const otherScores = (replay.otherScores || []).map(om => {
    const seq = (om.pointSeq || []).slice(0, pointsPlayed);
    const oSets = []; let cur = [0, 0]; const sw = [0, 0];
    for (const w of seq) {
      cur[w]++;
      const target = oSets.length === 4 ? 15 : 25;
      if ((cur[0] >= target || cur[1] >= target) && Math.abs(cur[0] - cur[1]) >= 2) {
        oSets.push(cur.slice()); sw[cur[0] > cur[1] ? 0 : 1]++; cur = [0, 0];
      }
    }
    return { home: om.home, away: om.away, score: cur, sets: oSets, setsWon: sw };
  });
  return {
    id: replay.id, type: replay.type, compLabel: replay.compLabel,
    opponentInfo: replay.opponentInfo, home: replay.home, away: replay.away,
    sets, setIndex: sets.length, score, setsWon,
    serving: serving === 0 ? 'home' : 'away',
    subsUsed: 0, timeoutsUsed: 0, foreigners: replay.foreigners,
    onCourt: [...replay.lineup, replay.libero], bench: replay.bench,
    journal: journal.slice(-80), otherScores, done,
    settings: replay.settings, replay: true, official: true,
  };
}
function startReplay(world, manager, type, nowMs) {
  const replay = (manager.replays || []).find(r => r.type === type && !r.watched)
    || (manager.replays || []).find(r => r.type === type);
  if (!replay) {
    const labels = { league: 'de ligue (19h00 UTC)', cup: 'de coupe (13h00 UTC)', continental1: 'continental (16h00 UTC)', continental2: 'continental (16h00 UTC)', playoff: 'de barrage (13h00 UTC)' };
    throw new Error(`Aucun match ${labels[type] || ''} simulé pour le moment : le serveur simule automatiquement à l'heure dite, avec ta tactique en place.`);
  }
  replay.cursor = 0;
  replay.watched = false;
  return replayView(replay);
}
function advanceReplay(world, manager, replayId, mode) {
  const replay = (manager.replays || []).find(r => r.id === replayId);
  if (!replay) throw new Error('Match introuvable');
  let actions = [];
  if (mode === 'point') {
    while (replay.cursor < replay.actions.length) {
      const a = replay.actions[replay.cursor++];
      actions.push(a);
      if (a.t === 'point') { actions = [a]; break; }
    }
  } else if (replay.cursor < replay.actions.length) {
    actions = [replay.actions[replay.cursor++]];
  }
  const view = replayView(replay);
  if (view.done) replay.watched = true;
  return { actions, match: view, done: view.done, report: view.done ? replay.report : undefined };
}
function skipReplay(world, manager, replayId) {
  const replay = (manager.replays || []).find(r => r.id === replayId);
  if (!replay) throw new Error('Match introuvable');
  replay.cursor = replay.actions.length;
  replay.watched = true;
  return { match: replayView(replay), done: true, report: replay.report };
}

/* ---------- suppression de compte : le club redevient bot ---------- */
function removeManager(world, userId, nowMs) {
  const manager = world.managers[userId];
  if (!manager) return;
  const club = managerClub(world, manager);
  if (club) {
    club.ownerUserId = null;
    club.team.bot = true;
    const group = world.groups[groupKey(club.country, club.division, club.group)];
    const used = new Set(group ? groupClubs(world, group).map(c => c.team.name) : []);
    withClock(nowMs, () => { club.team.name = I.botClubName(used); });
    club.team.budget = 20000 + Math.floor(Math.random() * 70000);
  }
  for (const a of world.auctions) {
    if (a.done) continue;
    if (a.sellerClubId === manager.clubId) { a.done = true; }
    if (a.leaderUserId === userId) {
      a.bids = a.bids.filter(b => b.byUserId !== userId);
      const last = a.bids[a.bids.length - 1];
      a.currentBid = last ? last.amount : 0;
      a.leaderUserId = last ? last.byUserId : null;
      a.leaderName = last ? last.by : null;
    } else {
      a.bids = a.bids.filter(b => b.byUserId !== userId);
    }
  }
  delete world.managers[userId];
  audit(world, null, 'account.delete', {});
}

module.exports = {
  createWorld, tick, joinWorld, migrateLocal, removeManager,
  assemble, stripDerived, publicStateFor, ensureDailyShared,
  placeBid, listPlayer, browseLeague, coefficientTable,
  startReplay, advanceReplay, skipReplay, replayView,
  standings, groupKey, managerClub, nextEvent, seasonEvents, kickoffMs,
  withClock, countryOf, audit,
};
