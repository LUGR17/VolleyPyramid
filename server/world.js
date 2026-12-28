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
   - Pyramide complète : 195 pays, 3 à 5 divisions au départ, poules de 10
     (1/3/9/27/81 poules, puis x3 par division supplémentaire : 243, 729…).
     Attribution (règle Lucas) : un nouveau manager prend la place de l'IA
     la mieux placée de la DERNIÈRE division de son pays, toutes poules
     confondues (départages : points, différence de sets, points marqués,
     puis poule/slot croissants = identifiant stable de la place).
     Expansion (règle Lucas) : quand >= 80 % des équipes de la dernière
     division sont détenues par de vrais joueurs actifs (dernière
     connexion <= 60 jours), une division supplémentaire est programmée
     pour la saison suivante uniquement (jamais en cours de saison, jamais
     en double), y compris au-delà de 5 divisions. Les clubs théoriques ne sont pas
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
/* ---------- pyramide dynamique (attribution + expansion, règle Lucas) ----------
   Divisions de départ : 3 à 5 selon le pays (moteur). Poules par division :
   3^(division-1) (D1=1, D2=3, D3=9, D4=27, D5=81, D6=243, D7=729…), donc
   chaque division compte x3 poules vs celle du dessus : les 3 relégués de
   chaque poule du dessus font exactement 1 club par poule du dessous, et
   le champion de chaque poule du dessous fait 3 promus par poule du dessus.
   Le moteur synchronisé ne connaît que D1..D5 (DIV_BASE/GROUPS) : tout ce
   qui dépasse est extrapolé ici, côté serveur, sans éditer engine/. */
const ACTIVE_WINDOW_MS = 60 * DAY;
const EXPANSION_RATIO = 0.8;
const groupsOf = division => Math.pow(3, division - 1);
const divBase = division => (game.DIV_BASE[division] != null
  ? game.DIV_BASE[division]
  : Math.max(30, 48 - 6 * (division - 5))); /* D6=42, D7=36, plancher 30 */
const ticketPriceOf = division => (division <= 5
  ? [0, 18, 15, 12, 10, 8][division]
  : Math.max(4, 8 - 2 * (division - 5))); /* D6=6 €, D7=4 € */
function ensureWorldShape(world) {
  if (!world.pyramid) world.pyramid = {};
  if (!world.liveOfficials) world.liveOfficials = [];
  if (world.lastMarketAt === undefined) world.lastMarketAt = null;
  if (!world.auditBuffer) world.auditBuffer = [];
  if (!Array.isArray(world.loans)) world.loans = [];
  if (!Array.isArray(world.socialRequests)) world.socialRequests = [];
  return world;
}
function pyramidOf(world, code) {
  ensureWorldShape(world);
  if (!world.pyramid[code]) {
    const country = countryOf(code);
    world.pyramid[code] = {
      divisions: country ? country.divisions : 3, pending: null, history: [],
    };
  }
  return world.pyramid[code];
}
function divisionsOf(world, code) { return pyramidOf(world, code).divisions; }
function pendingExpansion(world, code) { return pyramidOf(world, code).pending || null; }
/* RNG déterministe (même famille que le moteur) pour la simulation
   officielle et l'agrégat des divisions étendues : graine = chaîne stable. */
function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function seededRng(seedStr) {
  let s = hashSeed(seedStr);
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function withSeed(seedStr, fn) {
  game.setRng(seededRng(seedStr));
  try { return fn(); } finally { game.setRng(null); }
}
/* Équipe bot d'une division quelconque : moteur tel quel jusqu'à D5 ;
   au-delà, équipe D5 décalée vers divBase(division) (attributs, note,
   valeur, salaire recalculés) pour ne jamais produire de NaN moteur. */
function makeBotTeamWorld(country, division, usedNames) {
  const team = I.makeBotTeam(country, Math.min(5, division), usedNames);
  if (division > 5) {
    const shift = divBase(division) - game.DIV_BASE[5];
    for (const p of team.squad) {
      for (const a of game.ATTRS) p.attrs[a] = Math.max(5, Math.round((p.attrs[a] + shift) * 10) / 10);
      p.rating = I.ratingOf(p); p.value = I.valueOf(p); p.wage = I.wageOf(p);
    }
    team.division = division;
  }
  return team;
}
/* Évolution d'un bot : moteur jusqu'à D5 ; au-delà, même esprit (croissance,
   moral/forme, recrutement si sous la cible divBase) sans NaN. */
function evolveBotTeamWorld(countryCode, division, team, intensity) {
  if (division <= 5) {
    I.evolveBotTeam({ club: { country: countryCode, division } }, team, intensity);
    return;
  }
  const target = divBase(division) + (team.trend || 0);
  for (const p of team.squad) {
    const growth = p.age < 25 ? Math.random() * intensity
      : p.age > 32 ? -(Math.random() * intensity)
        : (Math.random() - 0.4) * intensity;
    for (const a of game.ATTRS) p.attrs[a] = Math.max(5, Math.round((p.attrs[a] + growth) * 10) / 10);
    p.morale = clamp((p.morale || 65) + Math.round(Math.random() * 6 - 3), 20, 95);
    p.form = clamp((p.form || 60) + Math.round(Math.random() * 8 - 4), 20, 95);
    p.rating = I.ratingOf(p); p.value = I.valueOf(p); p.wage = I.wageOf(p);
  }
  const level = game.botLevel(team);
  if (Math.random() < (intensity >= 1 ? 0.9 : 0.25) && level < target + 4) {
    const weakest = team.squad.slice().sort((a, b) => a.rating - b.rating)[0];
    const recruit = I.makePlayer(weakest.pos, target + Math.random() * 6 - 1,
      Math.random() < 0.7 ? countryCode : COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)].code);
    team.squad = team.squad.map(p => (p.id === weakest.id ? recruit : p));
    team.budget = Math.max(0, (team.budget || 50000) - Math.round(recruit.value * 0.6));
  }
  team.trend = clamp((team.trend || 0) + (Math.random() * 2.4 - 1.2) * (intensity >= 1 ? 1 : 0.3), -6, 8);
  team.budget = (team.budget || 50000) + Math.round(2000 + Math.random() * 3000);
  const as = game.assistantLineup(team.squad, countryCode, team.tactics.system);
  team.tactics.lineup = as.lineup; team.tactics.libero = as.libero;
}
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
    pyramid: {}, liveOfficials: [], lastMarketAt: null,
    seq: { club: 0 }, auditBuffer: [],
  };
}
function audit(world, userId, action, detail) {
  world.auditBuffer.push({ at: iso(RealDate.now()), userId: userId || null, action, detail: detail || {} });
  if (world.auditBuffer.length > 500) world.auditBuffer = world.auditBuffer.slice(-500);
}

/* ---------- clubs et poules matérialisées ---------- */
const groupKey = (country, division, group) => `${country}:${division}:${group}`;
function materializeGroup(world, countryCode, division, group, nowMs, aggregateRows) {
  const key = groupKey(countryCode, division, group);
  if (world.groups[key]) return world.groups[key];
  const country = countryOf(countryCode);
  const used = new Set();
  const clubIds = [];
  withClock(nowMs, () => {
    for (let slot = 0; slot < 10; slot++) {
      const team = makeBotTeamWorld(country, division, used);
      /* Poule agrégée matérialisée : identité (nom/couleurs/maillot) et
         classement hérité de l'agrégat déterministe, slot par slot. Les
         résultats passés restent agrégés (baseStandings, baseThroughMd) :
         position et calendrier à venir sont conservés tels quels, les
         scores passés individuels ne sont pas inventés. */
      const agg = aggregateRows && aggregateRows.find(r => r.slot === slot);
      if (agg) {
        team.name = agg.name; team.color1 = agg.color1;
        team.color2 = agg.color2; team.jersey = agg.jersey;
        used.add(agg.name);
      }
      const id = 'club' + (++world.seq.club);
      world.clubs[id] = { id, ownerUserId: null, country: countryCode, division, group, slot, team };
      clubIds.push(id);
    }
  });
  world.groups[key] = { key, country: countryCode, division, group, clubIds, results: {} };
  if (aggregateRows) {
    world.groups[key].baseThroughMd = world.mdPlayed;
    world.groups[key].baseStandings = aggregateRows.map(r => ({
      slot: r.slot, pts: r.pts, w: r.w, l: r.l,
      setsW: r.setsW, setsL: r.setsL, ptsFor: r.ptsFor, ptsAgainst: r.ptsAgainst,
    }));
  }
  return world.groups[key];
}
/* Classement agrégé déterministe d'une poule non matérialisée.
   Division de départ du pays : agrégat du moteur (browseLeague, graine
   pays/division/poule/saison) + points marqués/encaissés estimés de façon
   déterministe (le moteur ne les fournit pas ; 0-0 avant la journée 1).
   Division étendue (> départ) : même formule, générée ici avec la même
   graine, le moteur bornant ses divisions à celles du pays. */
function aggregateStandings(world, countryCode, division, group, nowMs) {
  const country = countryOf(countryCode);
  const played = Math.min(18, world.mdPlayed);
  let rows;
  if (division <= country.divisions) {
    const fakeState = {
      club: { country: countryCode, division: 0, group: 0 },
      matchday: world.mdPlayed + 1, season: world.season,
    };
    const agg = withClock(nowMs, () => game.browseLeague(fakeState, countryCode, division, group));
    rows = agg.standings.map((r, i) => ({ ...r, slot: i }));
  } else {
    rows = withSeed(`agg-${countryCode}-${division}-${group}-${world.season}`, () => {
      const r = seededRng(`aggrows-${countryCode}-${division}-${group}-${world.season}`);
      const used = new Set();
      const out = [];
      for (let i = 0; i < 10; i++) {
        const strength = 1 - i / 12 + r() * 0.12;
        const w = Math.round(played * clamp(strength * 0.85, 0.05, 0.95));
        out.push({
          name: I.botClubName(used), color1: I.randomColor(), color2: I.randomColor(),
          jersey: Math.floor(r() * 6), slot: i,
          pts: Math.round(w * 2.6 + (played - w) * 0.4), w, l: played - w,
          setsW: Math.round(w * 3 + (played - w) * 1.1),
          setsL: Math.round((played - w) * 3 + w * 1.1),
        });
      }
      return out;
    });
  }
  for (const row of rows) {
    if (played === 0) { row.ptsFor = 0; row.ptsAgainst = 0; } else {
      const jitter = (hashSeed(`${countryCode}-${division}-${group}-${row.slot}-${world.season}`) % 17) - 8;
      row.ptsFor = Math.max(0, row.setsW * 24 + row.setsL * 19 + jitter);
      row.ptsAgainst = Math.max(0, row.setsL * 24 + row.setsW * 19 - jitter);
    }
    row.human = false; row.manager = null; row.me = false; row.aggregate = true;
  }
  rows.sort(compareStandingRows);
  rows.forEach((r, i) => { r.pos = i + 1; });
  return rows;
}
/* Départages officiels (attribution + classement) : points, différence de
   sets, points marqués, puis identifiant stable de la place (poule puis
   slot croissants ; à poule égale, slot croissant). */
function compareStandingRows(a, b) {
  return b.pts - a.pts
    || (b.setsW - b.setsL) - (a.setsW - a.setsL)
    || b.ptsFor - a.ptsFor
    || (a.group || 0) - (b.group || 0)
    || a.slot - b.slot;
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
    group: group.group,
  }));
  /* Classement hérité d'une poule agrégée matérialisée en cours de saison. */
  if (group.baseStandings) {
    const baseBySlot = Object.fromEntries(group.baseStandings.map(r => [r.slot, r]));
    for (const row of rows) {
      const base = baseBySlot[row.slot];
      if (!base) continue;
      row.pts += base.pts; row.w += base.w; row.l += base.l;
      row.setsW += base.setsW; row.setsL += base.setsL;
      row.ptsFor += base.ptsFor; row.ptsAgainst += base.ptsAgainst;
      if (group.baseThroughMd > 0) row.inherited = true;
    }
  }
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
  rows.sort(compareStandingRows);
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
  game.ensureTeamIdentity(club.team);
  if (priv.staff) club.team.staff = priv.staff;
  priv.club = {
    name: club.team.name, country: club.country, color1: club.team.color1,
    color2: club.team.color2, jersey: club.team.jersey,
    identity: club.team.identity,
    division: club.division, group: club.group,
    divisions: divisionsOf(world, club.country),
    groupsInDivision: groupsOf(club.division),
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
    pyramid: {
      country: club.country,
      divisions: divisionsOf(world, club.country),
      division: club.division, group: club.group,
      groupsInDivision: groupsOf(club.division),
      pendingExpansion: pendingExpansion(world, club.country),
    },
    serverNow: iso(nowMs),
    liveOfficial: liveSummaryFor(world, manager, nowMs),
    replays: (manager.replays || []).map(r => ({
      id: r.id, matchId: r.matchId || null, type: r.type, compLabel: r.compLabel, at: r.at,
      kickoffAt: r.kickoffAt || r.at,
      home: r.home.name, away: r.away.name, sets: r.sets, setsWon: r.setsWon, watched: !!r.watched,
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
  const pub = withClock(nowMs, () => game.publicState(assemble(world, manager, nowMs)));
  /* Classement du monde (classement hérité agrégé inclus, départages
     officiels) plutôt que celui du moteur, qui ne connaît que les
     résultats matérialisés. Même format de lignes que le moteur. */
  const club = managerClub(world, manager);
  const group = world.groups[groupKey(club.country, club.division, club.group)];
  const ordered = [club, ...groupClubs(world, group).filter(c => c.id !== club.id)
    .sort((a, b) => a.slot - b.slot)];
  const idxByClub = Object.fromEntries(ordered.map((c, i) => [c.id, i]));
  pub.standings = standings(world, group).map(r => {
    const rowClub = world.clubs[r.clubId];
    if (rowClub) game.ensureTeamIdentity(rowClub.team);
    return {
    idx: idxByClub[r.clubId], name: r.name, color1: r.color1, color2: r.color2,
    jersey: r.jersey, identity: rowClub ? rowClub.team.identity : null,
    crest: rowClub ? rowClub.team.identity.crest : null,
    me: r.clubId === club.id, human: r.human, manager: r.manager,
    pts: r.pts, w: r.w, l: r.l, setsW: r.setsW, setsL: r.setsL,
    ptsFor: r.ptsFor, ptsAgainst: r.ptsAgainst, pos: r.pos,
    penalty: r.penalty || 0, inherited: !!r.inherited,
    };
  });
  if (pub.stadium && pub.stadium.ticketPrice == null) {
    pub.stadium.ticketPrice = ticketPriceOf(club.division);
  }
  /* Officiel en direct : vue à l'état réel de l'horloge serveur (reprise
     après reconnexion), jamais d'avance possible côté client. */
  const live = liveOfficialFor(world, manager, nowMs);
  if (live) {
    const view = liveView(world, live, manager, nowMs);
    pub.online.liveOfficial = { ...liveSummaryFor(world, manager, nowMs), match: view };
    /* Même contrat que le local : state.liveMatch = direct officiel en
       cours (prioritaire sur un amical), repris à l'horloge serveur. */
    pub.liveMatch = view;
    pub.leagueDue = false;
  }
  /* Replays unifiés avec le local : state.replays (résumés), détail via
     GET /api/replay?id=… (non modifiable). */
  pub.replays = (manager.replays || []).map(r => ({
    id: r.id, matchId: r.matchId || null, type: r.type, compLabel: r.compLabel,
    kickoffAt: r.kickoffAt || r.at, finishedAt: r.at,
    home: r.home, away: r.away, sets: r.sets, setsWon: r.setsWon, watched: !!r.watched,
    analysis: r.analysis || null, resultCard: r.resultCard || null,
  }));
  /* Points 6-8 en ligne : prêts du monde, social réel, identité. */
  const loans = loansFor(world, manager);
  pub.loans = loans.loans;
  pub.loanOffers = loans.loanOffers;
  pub.loanClubs = loanClubsView(world, manager);
  pub.social = socialFor(world, manager);
  pub.identity = club.team.identity;
  pub.lastAnalysis = pub.replays.length ? pub.replays[0].analysis : pub.lastAnalysis;
  pub.lastResultCard = pub.replays.length ? pub.replays[0].resultCard : pub.lastResultCard;
  return pub;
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
  priv.loans = []; priv._loansSeeded = true; priv._onlineLoansCleared = true;
  priv.watchlist = [];
  return priv;
}
/* Attribution (règle Lucas) : le nouveau manager prend la place de l'IA
   la mieux placée de la dernière division du pays, TOUTES poules
   confondues. Poules matérialisées : classement réel. Poules agrégées :
   leader de l'agrégat déterministe (seul candidat possible de sa poule,
   tous les clubs y sont des IA) ; si elle gagne, la poule est matérialisée
   avec identité + classement hérité de l'agrégat (voir materializeGroup).
   Départages : points, différence de sets, points marqués, puis poule
   puis slot croissants. Le club repris conserve position, slot (donc
   calendrier) et effectif ; les finances du manager partent des règles
   anti-triche existantes (budget/crédits frais, jamais ceux du bot). */
function bestBotCandidate(world, countryCode, nowMs) {
  const division = divisionsOf(world, countryCode);
  const totalGroups = groupsOf(division);
  const candidates = [];
  for (let groupNo = 1; groupNo <= totalGroups; groupNo++) {
    const g = world.groups[groupKey(countryCode, division, groupNo)];
    if (g) {
      for (const row of standings(world, g)) {
        if (row.human) continue;
        candidates.push({
          kind: 'materialized', division, group: groupNo, slot: row.slot,
          clubId: row.clubId, pos: row.pos, pts: row.pts,
          setsW: row.setsW, setsL: row.setsL, ptsFor: row.ptsFor,
        });
      }
    } else {
      const rows = aggregateStandings(world, countryCode, division, groupNo, nowMs);
      const leader = rows[0];
      candidates.push({
        kind: 'aggregate', division, group: groupNo, slot: leader.slot,
        clubId: null, pos: leader.pos, pts: leader.pts,
        setsW: leader.setsW, setsL: leader.setsL, ptsFor: leader.ptsFor,
        aggregateRows: rows,
      });
    }
  }
  candidates.sort(compareStandingRows);
  return candidates[0] || null;
}
function assignBottomClub(world, countryCode, nowMs) {
  const best = bestBotCandidate(world, countryCode, nowMs);
  if (!best) throw new Error('Pyramide pleine dans ce pays : aucune IA à reprendre dans la dernière division');
  let club;
  if (best.kind === 'materialized') {
    club = world.clubs[best.clubId];
  } else {
    const group = materializeGroup(world, countryCode, best.division, best.group, nowMs, best.aggregateRows);
    club = groupClubs(world, group).find(c => c.slot === best.slot);
  }
  const assignment = {
    division: best.division, group: best.group, slot: best.slot, pos: best.pos,
    pts: best.pts, setsW: best.setsW, setsL: best.setsL, ptsFor: best.ptsFor,
    source: best.kind, clubId: club.id,
  };
  return { club, assignment };
}
/* ---------- expansion de la pyramide (règle Lucas) ----------
   Saturation = équipes de la dernière division détenues par de vrais
   joueurs actifs (dernière connexion <= 60 jours) / équipes totales de la
   division (poules x 10, agrégées comprises). À >= 80 % : division
   supplémentaire programmée pour la saison suivante uniquement, jamais
   en cours, jamais en double si déjà programmée. Une fois programmée,
   elle n'est pas annulée (stabilité du calendrier) ; la réévaluation a
   lieu chaque saison pour la division d'après. Au-delà de 5 divisions,
   la règle Lucas prime sur le plafond de départ. */
function managerLastLoginMs(manager) {
  const raw = manager.lastLoginAt || manager.joinedAt;
  const ms = raw ? RealDate.parse(raw) : NaN;
  return isFinite(ms) ? ms : null;
}
function saturationOf(world, countryCode, nowMs) {
  const division = divisionsOf(world, countryCode);
  const totalTeams = groupsOf(division) * 10;
  let humanTeams = 0, activeHumans = 0;
  for (const manager of Object.values(world.managers)) {
    const club = world.clubs[manager.clubId];
    if (!club || club.country !== countryCode || club.division !== division) continue;
    humanTeams++;
    const last = managerLastLoginMs(manager);
    if (last != null && nowMs - last <= ACTIVE_WINDOW_MS) activeHumans++;
  }
  return {
    country: countryCode, division, totalTeams, humanTeams, activeHumans,
    ratio: totalTeams ? activeHumans / totalTeams : 0,
    thresholdTeams: Math.ceil(EXPANSION_RATIO * totalTeams),
  };
}
function evaluateExpansion(world, countryCode, nowMs, reason) {
  const pyr = pyramidOf(world, countryCode);
  const sat = saturationOf(world, countryCode, nowMs);
  if (pyr.pending) return { scheduled: false, reason: 'already-pending', pending: pyr.pending, saturation: sat };
  if (sat.ratio < EXPANSION_RATIO) return { scheduled: false, reason: 'below-threshold', saturation: sat };
  pyr.pending = {
    division: sat.division + 1,
    effectiveSeason: world.season + 1,
    decidedSeason: world.season,
    decidedAt: iso(nowMs),
    activeHumans: sat.activeHumans, totalTeams: sat.totalTeams,
    ratio: Math.round(sat.ratio * 10000) / 10000,
  };
  audit(world, null, 'pyramid.expansionScheduled', {
    country: countryCode, ...pyr.pending, trigger: reason || null,
  });
  for (const manager of Object.values(world.managers)) {
    const club = world.clubs[manager.clubId];
    if (club && club.country === countryCode) {
      notify(world, manager.userId,
        `Pyramide ${countryCode} saturée (${sat.activeHumans}/${sat.totalTeams} équipes actives en Division ${sat.division}) : une Division ${pyr.pending.division} ouvrira la saison prochaine.`, nowMs);
    }
  }
  return { scheduled: true, pending: pyr.pending, saturation: sat };
}
function touchLogin(world, userId, nowMs) {
  ensureWorldShape(world);
  const manager = world.managers[userId];
  if (!manager) return null;
  manager.lastLoginAt = iso(nowMs);
  const club = world.clubs[manager.clubId];
  if (club) evaluateExpansion(world, club.country, nowMs, 'login');
  return manager;
}
function joinWorld(world, user, input, nowMs) {
  if (world.managers[user.id]) throw new Error('Club déjà créé pour ce compte');
  const country = countryOf(input.country);
  if (!country) throw new Error('Pays invalide');
  const { club, assignment } = assignBottomClub(world, input.country, nowMs);
  const priv = freshPriv(world, input, nowMs);
  /* Division étendue : offres sponsor à l'échelle de la division réelle
     (le moteur ne connaît que la division de départ du pays). */
  if (club.division > country.divisions && Array.isArray(priv.sponsorOffers)) {
    const factor = Math.pow(0.7, club.division - country.divisions);
    for (const offer of priv.sponsorOffers) {
      offer.amount = Math.round(offer.amount * factor);
      offer.perMatch = Math.round(offer.perMatch * factor);
    }
  }
  club.ownerUserId = user.id;
  club.team.bot = false;
  club.team.name = input.name;
  club.team.color1 = input.color1; club.team.color2 = input.color2;
  club.team.jersey = input.jersey;
  club.team.division = club.division;
  delete club.team.managerProfile;
  club.team.identity = game.defaultIdentity(club.team);
  if (input.identity) {
    club.team.identity = game.sanitizeIdentity(input.identity, club.team.identity);
    club.team.color1 = club.team.identity.kits.home.primary;
    club.team.color2 = club.team.identity.kits.home.secondary;
    club.team.jersey = club.team.identity.kits.home.style;
  }
  club.team.staff = priv.staff;
  priv.social = { managerName: user.username, friends: [], requests: [] };
  /* Effectif du club bot repris tel quel ; tactique de l'assistant par défaut. */
  const a = game.assistantLineup(club.team.squad, club.country, '5-1');
  club.team.tactics.lineup = a.lineup; club.team.tactics.libero = a.libero;
  club.team.tactics.system = '5-1';
  const manager = {
    userId: user.id, username: user.username, clubId: club.id, priv, replays: [], friends: [],
    joinedAt: iso(nowMs), lastLoginAt: iso(nowMs), assignment,
  };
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
    `Bienvenue dans le monde en ligne, ${input.name} ! Tu prends la place de l'IA la mieux placée de la dernière division (${country.fr}) : Division ${club.division}, poule ${club.group}, ${assignment.pos}e avec ${assignment.pts} pts. Ligue à 19h00 UTC, coupe à 13h00 UTC, continentales à 16h00 UTC.`,
    ...(world.mdPlayed > 0 ? [`Saison déjà commencée (journée ${world.mdPlayed}/18 jouée) : tu hérites de la position, du calendrier et de l'effectif du club repris.`] : []),
  ];
  withClock(nowMs, () => I.addJournal(priv, 'season', `Arrivée dans le monde en ligne : Division ${club.division}, poule ${club.group}.`));
  audit(world, user.id, 'club.create', {
    club: input.name, country: club.country, division: club.division, group: club.group,
    assignment,
  });
  /* L'arrivée peut faire franchir le seuil de saturation du pays. */
  evaluateExpansion(world, club.country, nowMs, 'join');
  replenishBotAuctions(world, nowMs);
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
  if (Array.isArray(raw.traits)) p.traits = raw.traits.filter(id => game.TRAITS[id]).slice(0, 3);
  if (Array.isArray(raw.formHistory)) {
    p.formHistory = raw.formHistory.slice(-60).map(h => ({
      season: clamp(parseInt(h.season) || 1, 1, 999),
      form: clamp(Number(h.form) || 60, 0, 100),
      morale: clamp(Number(h.morale) || 65, 0, 100),
      rating: clamp(Number(h.rating) || p.rating, 0, 300),
    }));
  }
  game.ensurePlayerIdentity(p);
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
  if (clubIn.identity && typeof clubIn.identity === 'object') {
    try {
      club.team.identity = game.sanitizeIdentity(clubIn.identity, club.team.identity);
      club.team.color1 = club.team.identity.kits.home.primary;
      club.team.color2 = club.team.identity.kits.home.secondary;
      club.team.jersey = club.team.identity.kits.home.style;
    } catch (e) { adjustments.push('Identité du club local illisible : blason par défaut aux couleurs du club.'); }
  }
  if (local.staff && typeof local.staff === 'object') {
    for (const role of game.STAFF_ROLES) {
      const rawStaff = local.staff[role];
      if (!rawStaff || typeof rawStaff !== 'object') continue;
      const level = clamp(parseInt(rawStaff.level) || 1, 1, 5);
      const member = I.makeStaffMember(role, level);
      const staffName = String(rawStaff.name || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 40);
      if (staffName) member.name = staffName;
      if (role === 'preparer' && game.STAFF_SECTORS[rawStaff.sector]) member.sector = rawStaff.sector;
      priv.staff[role] = member;
    }
    club.team.staff = priv.staff;
  }
  if ((Array.isArray(local.loans) && local.loans.length)
      || (Array.isArray(local.watchlist) && local.watchlist.length)) {
    adjustments.push('Prêts et liste de surveillance locaux non importés (marché en ligne partagé).');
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
      const base = divBase(medianDiv) + (Math.random() * 13 - 4);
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
  ensureSquadPositions(club.team, club.country, club.division);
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
/* Marché : résolutions et surenchères bots traitées de façon
   chronologique et déterministe par tranche de 15 minutes (graine
   enchère+tranche). Serveur endormi ou éveillé, la même tranche donne le
   même résultat ; les résolutions dues avant un coup d'envoi officiel
   sont appliquées avant lui, celles dues pendant un direct sont
   différées à la fin du match (aucun transfert en plein match). */
function tickMarket(world, nowMs, opts) {
  const resolve = !opts || opts.resolve !== false;
  let changed = false;
  if (resolve) {
    const due = world.auctions
      .filter(a => !a.done && RealDate.parse(a.endsAt) <= nowMs)
      .sort((a, b) => RealDate.parse(a.endsAt) - RealDate.parse(b.endsAt) || a.id.localeCompare(b.id));
    for (const a of due) { resolveAuction(world, a, RealDate.parse(a.endsAt)); changed = true; }
  }
  /* Enchérisseurs bots rationnels : plafond près de la valeur du joueur,
     au plus une surenchère bot par quart d'heure et par enchère. */
  const bucket = Math.floor(nowMs / (15 * 60 * 1000));
  for (const a of world.auctions) {
    if (a.done || nowMs - (a.lastBotBidAt || 0) < 15 * 60 * 1000) continue;
    const rnd = seededRng(`botbid-${a.id}-${bucket}`);
    const cap = a.player.value * (0.85 + rnd() * 0.23);
    const current = Math.max(a.price, a.currentBid);
    if (current >= cap) continue;
    const chance = a.sellerClubId ? 0.5 : 0.32;
    if (rnd() >= chance) continue;
    const amount = Math.min(Math.round(cap), Math.round(current * (1.04 + rnd() * 0.08)));
    if (amount <= a.currentBid) continue;
    a.currentBid = amount;
    a.leaderUserId = null;
    a.leaderName = withSeed(`botbidname-${a.id}-${bucket}`, () => I.botClubName(new Set([a.sellerName])));
    a.bids.push({ by: a.leaderName, byUserId: null, amount, at: iso(nowMs) });
    a.lastBotBidAt = nowMs;
    if (RealDate.parse(a.endsAt) - nowMs < 5 * 60 * 1000) a.endsAt = iso(nowMs + 5 * 60 * 1000);
    changed = true;
  }
  const before = world.auctions.length;
  replenishBotAuctions(world, nowMs);
  if (world.auctions.length !== before) changed = true;
  world.auctions = world.auctions.filter(a => !a.done || nowMs - RealDate.parse(a.endsAt) < 3600 * 1000);
  world.lastMarketAt = iso(nowMs);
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

/* ---------- officiels en direct temps réel (règle Lucas) ----------
   Coupe 13h, continentales 16h, ligue 19h, barrages 13h UTC : à l'heure
   dite, TOUS les matchs concernés démarrent simultanément côté serveur.
   La simulation complète est calculée au coup d'envoi (graine
   déterministe par match : saison + événement + clubs) puis révélée
   action par action selon l'horloge serveur, au rythme des durées
   d'action du moteur (environ 9 à 13 minutes par match selon le nombre
   de points). Aucun endpoint ne peut accélérer, passer ou modifier un
   officiel en cours : avance/passage/tactique sont rejetés explicitement,
   la reprise (reconnexion, autre appareil) renvoie l'état réel à
   l'instant serveur. Les scores des autres matchs sont révélés à la
   même horloge. Résultats, classements et finances ne sont appliqués
   qu'à la fin du direct (aucun spoiler par le classement).
   Serveur endormi : au réveil, les événements dus sont préparés et
   appliqués dans l'ordre chronologique, à leur heure de coup d'envoi,
   avec les mêmes graines : à effectifs/tactiques égaux au coup d'envoi,
   les résultats sont identiques à ceux d'un serveur éveillé. */
function actionRevealOffsets(actions) {
  const offsets = [];
  let cum = 0;
  for (const a of actions || []) {
    cum += a.dur || 650;
    offsets.push(cum);
  }
  return { offsets, totalMs: cum };
}
function pointRevealOffsets(actions) {
  const { offsets } = actionRevealOffsets(actions);
  const out = [];
  (actions || []).forEach((a, i) => { if (a.t === 'point') out.push(offsets[i]); });
  return out;
}
function synthPointActions(pointSeq, homeName, awayName) {
  return (pointSeq || []).map(winner => ({
    t: 'point', winner, dur: 3900,
    text: `Point pour ${winner === 0 ? homeName : awayName}`,
  }));
}
function liveOfficialFor(world, manager, nowMs) {
  ensureWorldShape(world);
  if (!manager) return null;
  const clubId = manager.clubId;
  for (const live of world.liveOfficials) {
    if (nowMs < live.kickoffAt || nowMs >= live.endsAt) continue;
    const match = live.matches.find(m => m.homeClubId === clubId || m.awayClubId === clubId);
    if (match) return { live, match };
  }
  return null;
}
function liveSummaryFor(world, manager, nowMs) {
  const found = liveOfficialFor(world, manager, nowMs);
  if (!found) return null;
  const { live, match } = found;
  return {
    id: match.id, type: match.type, compLabel: match.compLabel,
    kickoffAt: iso(live.kickoffAt), endsAt: iso(live.endsAt),
    matchEndsAt: iso(live.kickoffAt + match.durationMs),
    serverNow: iso(nowMs), live: true, official: true,
    home: match.home, away: match.away,
  };
}
function matchActionsOf(match) {
  return match.actions && match.actions.length
    ? match.actions
    : synthPointActions(match.pointSeq, match.home.name, match.away.name);
}
function revealedCursor(match, elapsedMs) {
  const actions = matchActionsOf(match);
  const { offsets } = actionRevealOffsets(actions);
  let cursor = 0;
  while (cursor < offsets.length && offsets[cursor] <= elapsedMs) cursor++;
  return { actions, offsets, cursor };
}
/* État courant d'une équipe dans le direct : checkpoint du dernier point
   révélé, ou changement tactique en attente (effectif au prochain point)
   pour que le panneau Tactique montre la composition demandée. */
function currentSideState(match, sideIdx, revealedPoints) {
  const pending = match.pendingSides && match.pendingFromPoint != null
    && revealedPoints < match.pendingFromPoint;
  if (pending) return match.pendingSides[sideIdx];
  const cp = match.checkpoints && revealedPoints > 0
    ? match.checkpoints[Math.min(revealedPoints, match.checkpoints.length) - 1] : null;
  const base = match.sidesState && match.sidesState[sideIdx];
  if (cp && cp.sides[sideIdx]) {
    return { ...cp.sides[sideIdx], settings: base ? base.settings : undefined };
  }
  return base || null;
}
function sidesDataOf(match, managerSideIdx, revealedPoints) {
  const { homeTeam, awayTeam } = match._teams || {};
  return [0, 1].map(i => {
    const stored = match.sidesData && match.sidesData[i];
    const cur = currentSideState(match, i, revealedPoints);
    const team = i === 0 ? homeTeam : awayTeam;
    return {
      name: (stored && stored.name) || (i === 0 ? match.home.name : match.away.name),
      color1: stored ? stored.color1 : (i === 0 ? match.home.color1 : match.away.color1),
      color2: stored ? stored.color2 : (i === 0 ? match.home.color2 : match.away.color2),
      jersey: stored ? stored.jersey : (i === 0 ? match.home.jersey : match.away.jersey),
      lineup: cur ? cur.lineup.slice() : (stored ? stored.lineup.slice() : []),
      libero: cur ? cur.libero : (stored ? stored.libero : null),
      rotation: cur && cur.rotation != null ? cur.rotation % 6 : 0,
      players: stored ? stored.players
        : (team ? team.squad.map((pl, j) => ({ id: pl.id, name: pl.name, pos: pl.pos, number: j + 1 })) : []),
    };
  });
}
function liveView(world, found, manager, nowMs) {
  const { live, match } = found;
  const elapsedMs = Math.max(0, nowMs - live.kickoffAt);
  const { actions, offsets, cursor } = revealedCursor(match, elapsedMs);
  const club = managerClub(world, manager);
  const sideIdx = match.homeClubId === club.id ? 0 : 1;
  const revealedPoints = actions.slice(0, cursor).filter(a => a.t === 'point').length;
  const cur = currentSideState(match, sideIdx, revealedPoints);
  const lineup = cur ? cur.lineup : club.team.tactics.lineup;
  const libero = cur ? cur.libero : club.team.tactics.libero;
  const { homeTeam, awayTeam } = resolveMatchTeams(world, match);
  match._teams = { homeTeam, awayTeam };
  const view = replayView({
    id: match.id, type: match.type, compLabel: match.compLabel,
    opponentInfo: match.opponentInfoByClub ? match.opponentInfoByClub[club.id] || null : null,
    home: match.home, away: match.away, sets: match.sets, setsWon: match.setsWon,
    actions, cursor, otherScores: match.otherScores || [],
    lineup, libero,
    bench: club.team.squad.filter(pl => ![...lineup, libero].includes(pl.id)).map(pl => pl.id),
    settings: (cur && cur.settings) || club.team.tactics,
    foreigners: game.foreignersOnCourt(club.team.squad, { lineup, libero }, club.country),
    serving0: match.serving || 0,
    sides: sidesDataOf(match, sideIdx, revealedPoints),
    homeIdx: sideIdx === 0 ? 0 : 1,
    subsUsed: cur ? cur.subsUsed || 0 : 0,
    timeoutsUsed: cur ? cur.timeoutsUsed || 0 : 0,
  }, elapsedMs);
  delete match._teams;
  view.live = true;
  view.replay = false;
  view.kickoffAt = iso(live.kickoffAt);
  view.endsAt = iso(live.endsAt);
  view.matchEndsAt = iso(live.kickoffAt + match.durationMs);
  view.serverNow = nowMs;
  view.serverNowIso = iso(nowMs);
  view.elapsedMs = elapsedMs;
  view.cursor = cursor;
  view.nextActionAt = cursor < actions.length ? live.kickoffAt + offsets[cursor] : null;
  view.done = cursor >= actions.length;
  view.tacticsPendingFromPoint = (match.pendingFromPoint != null && revealedPoints < match.pendingFromPoint)
    ? match.pendingFromPoint : null;
  return view;
}
/* Avance du direct : révèle uniquement les actions dues à l'horloge
   serveur depuis le curseur du client. Aucun mode ne peut dépasser
   l'horloge (ni 'point', ni appels répétés). */
function advanceLive(world, manager, matchId, since, nowMs) {
  const found = liveOfficialFor(world, manager, nowMs);
  if (!found || found.match.id !== matchId) throw new Error('Match introuvable');
  const { live, match } = found;
  const elapsedMs = Math.max(0, nowMs - live.kickoffAt);
  const { actions, offsets, cursor } = revealedCursor(match, elapsedMs);
  const from = Math.max(0, Math.min(Number.isInteger(since) ? since : cursor, cursor));
  const due = actions.slice(from, cursor).map((a, i) => ({
    ...a, at: live.kickoffAt + offsets[from + i] - (a.dur || 650),
  }));
  const view = liveView(world, found, manager, nowMs);
  return {
    actions: due, match: view, done: view.done,
    report: view.done ? match.report : undefined,
    nextActionAt: view.nextActionAt, serverNow: nowMs,
  };
}

/* ---------- tactique en direct officiel (re-simulation du reste) ----------
   Décision Lucas : bouton Tactique pendant les matchs, en ligne comme en
   local. Le match pré-simulé au coup d'envoi n'est pas figé : un
   changement (réglages K1/K2/système, remplacement, temps mort, assistant
   = composition complète comptée en changements) s'applique au prochain
   point. Le rallye en cours et tout le passé déjà révélé à l'horloge
   restent strictement inchangés ; seul le reste est re-simulé depuis le
   checkpoint du point frontière, avec une graine déterministe. Les autres
   matchs simultanés ne changent pas (seul leur affichage « autres scores »
   de CE match est mis à jour). Si la durée totale change, la fin du
   direct (application des résultats) suit la plus longue durée. */
function legacyCheckpoint(match, prefixActions, sideStates) {
  /* Direct préparé avant les checkpoints : score/sets/rotations exacts
     reconstruits depuis les points, stats du préfixe inconnues (bilan
     partiel) — ne concerne que d'anciens directs persistés. */
  let score = [0, 0], sets = [], setsWon = [0, 0], serving = match.serving || 0;
  const rotations = [0, 0];
  for (const a of prefixActions) {
    if (a.t !== 'point') continue;
    if (a.court && a.court.rotations) { rotations[0] = a.court.rotations[0]; rotations[1] = a.court.rotations[1]; }
    score[a.winner]++;
    if (a.winner !== serving) { serving = a.winner; rotations[a.winner] = (rotations[a.winner] + 1) % 6; }
    const target = sets.length === 4 ? 15 : 25;
    if ((score[0] >= target || score[1] >= target) && Math.abs(score[0] - score[1]) >= 2) {
      sets.push(score.slice()); setsWon[score[0] > score[1] ? 0 : 1]++;
      score = [0, 0]; rotations[0] = 0; rotations[1] = 0;
    }
  }
  return {
    sets, score, setsWon, setIndex: sets.length, serving,
    done: setsWon[0] === 3 || setsWon[1] === 3,
    sides: sideStates.map((st, i) => ({
      lineup: st.lineup.slice(), libero: st.libero, rotation: rotations[i],
      subsUsed: 0, timeoutsUsed: 0, stats: {},
    })),
  };
}
function applyLiveTactics(world, manager, input, nowMs) {
  const found = liveOfficialFor(world, manager, nowMs);
  if (!found) throw new Error('Aucun match officiel en direct');
  const { live, match } = found;
  const club = managerClub(world, manager);
  const sideIdx = match.homeClubId === club.id ? 0 : 1;
  const elapsedMs = Math.max(0, nowMs - live.kickoffAt);
  const { actions, offsets, cursor } = revealedCursor(match, elapsedMs);
  if (!match.actions || !match.actions.length) {
    throw new Error('Match officiel en direct : tactique non modifiable sur ce match');
  }
  /* Frontière : fin du rallye en cours (premier point non encore révélé).
     Tout ce qui précède, révélé ou non, est figé. */
  let boundaryIdx = -1;
  for (let i = cursor; i < actions.length; i++) {
    if (actions[i].t === 'point') { boundaryIdx = i; break; }
  }
  if (boundaryIdx < 0) throw new Error('Match terminé : tactique non modifiable');
  const prefix = actions.slice(0, boundaryIdx + 1);
  const boundaryPoint = prefix.filter(a => a.t === 'point').length;
  const prefixDurationMs = offsets[boundaryIdx];
  const sideStates = match.sidesState || [0, 1].map(i => {
    const { homeTeam, awayTeam } = resolveMatchTeams(world, match);
    const team = i === 0 ? homeTeam : awayTeam;
    return { lineup: team.tactics.lineup.slice(), libero: team.tactics.libero,
      rotation: 0, subsUsed: 0, timeoutsUsed: 0,
      settings: JSON.parse(JSON.stringify(team.tactics)) };
  });
  const checkpoint = match.checkpoints && match.checkpoints[boundaryPoint - 1]
    ? JSON.parse(JSON.stringify(match.checkpoints[boundaryPoint - 1]))
    : legacyCheckpoint(match, prefix, sideStates);
  if (checkpoint.done) throw new Error('Match terminé : tactique non modifiable');
  /* Réglages courants des deux équipes réinjectés (le checkpoint compact
     ne les répète pas) ; l'adversaire humain garde les siens. */
  checkpoint.sides.forEach((sd, i) => {
    sd.settings = JSON.parse(JSON.stringify(sideStates[i].settings));
  });
  const { homeTeam, awayTeam } = resolveMatchTeams(world, match);
  const fakeMatch = {
    id: match.id, type: 'instant', homeIdx: sideIdx === 0 ? 0 : 1,
    sides: [homeTeam, awayTeam].map((team, i) => ({
      team, lineup: checkpoint.sides[i].lineup.slice(), libero: checkpoint.sides[i].libero,
      rotation: checkpoint.sides[i].rotation, subsUsed: checkpoint.sides[i].subsUsed || 0,
      timeoutsUsed: checkpoint.sides[i].timeoutsUsed || 0, stats: {},
      settings: checkpoint.sides[i].settings,
    })),
    settings: checkpoint.sides[sideIdx].settings,
    journal: [], done: false,
  };
  const fakeState = { club: { country: club.country }, teams: [homeTeam, awayTeam] };
  game.matchTactics(fakeState, fakeMatch, input || {});
  checkpoint.sides.forEach((sd, i) => {
    sd.lineup = fakeMatch.sides[i].lineup.slice();
    sd.libero = fakeMatch.sides[i].libero;
    sd.subsUsed = fakeMatch.sides[i].subsUsed;
    sd.timeoutsUsed = fakeMatch.sides[i].timeoutsUsed;
    sd.settings = fakeMatch.sides[i].settings;
  });
  const changeNo = (match.tacticsChanges || []).length;
  const rem = withSeed(`vp-live-tactics:${match.id}:${boundaryPoint}:${changeNo}`,
    () => withClock(nowMs, () => game.simulateRemainder(homeTeam, awayTeam, checkpoint,
      { actions: true, checkpoints: true })));
  for (const a of rem.actions) a.atOffset = (a.atOffset || 0) + prefixDurationMs;
  match.actions = prefix.concat(rem.actions);
  match.pointSeq = prefix.filter(a => a.t === 'point').map(a => a.winner).concat(rem.pointSeq);
  match.pointOffsets = pointRevealOffsets(match.actions);
  match.sets = rem.sets; match.setsWon = rem.setsWon; match.report = rem.report;
  match.checkpoints = (match.checkpoints || []).slice(0, boundaryPoint).concat(rem.checkpoints);
  match.durationMs = prefixDurationMs + rem.durationMs;
  match.sidesState = checkpoint.sides.map(sd => ({
    lineup: sd.lineup.slice(), libero: sd.libero, rotation: sd.rotation,
    subsUsed: sd.subsUsed, timeoutsUsed: sd.timeoutsUsed,
    settings: JSON.parse(JSON.stringify(sd.settings)),
  }));
  match.pendingSides = JSON.parse(JSON.stringify(match.sidesState));
  match.pendingFromPoint = boundaryPoint;
  match.tacticsChanges = [...(match.tacticsChanges || []),
    { at: iso(nowMs), clubId: club.id, fromPoint: boundaryPoint }];
  match.lineupByClub[club.id] = {
    lineup: checkpoint.sides[sideIdx].lineup.slice(), libero: checkpoint.sides[sideIdx].libero,
  };
  match.foreignersByClub[club.id] = game.foreignersOnCourt(
    club.team.squad, match.lineupByClub[club.id], club.country);
  /* Autres matchs : inchangés, sauf l'affichage de ce score chez eux. */
  for (const other of live.matches) {
    for (const entry of other.otherScores || []) {
      if (entry.matchId === match.id) {
        entry.sets = match.sets; entry.pointSeq = match.pointSeq;
        entry.pointOffsets = match.pointOffsets;
      }
    }
  }
  /* Ligue : le résultat de poule appliqué en fin de direct suit. */
  if (live.payload && Array.isArray(live.payload.groups)) {
    for (const gp of live.payload.groups) {
      const idx = gp.matchIds.indexOf(match.id);
      if (idx >= 0 && gp.results[idx]) gp.results[idx].sets = match.sets;
    }
  }
  live.endsAt = live.kickoffAt
    + Math.max(1000, ...live.matches.map(m => m.durationMs || 0));
  audit(world, manager.userId, 'match.liveTactics', { matchId: match.id, fromPoint: boundaryPoint });
  const view = liveView(world, found, manager, nowMs);
  const due = actions.slice(
    Math.max(0, Math.min(Number.isInteger(input && input.since) ? input.since : cursor, cursor)),
    cursor).map((a, i, arr) => ({ ...a, at: live.kickoffAt + offsets[cursor - arr.length + i] - (a.dur || 650) }));
  return {
    match: view, actions: due, done: false,
    appliedFromPoint: boundaryPoint,
    journalNote: fakeMatch.journal[fakeMatch.journal.length - 1] || null,
    nextActionAt: view.nextActionAt, serverNow: nowMs,
  };
}
/* Détail replay (GET /api/replay?id=) : résultat figé, aucune mutation du
   résultat ; seul le marqueur « vu » est posé. */
function replayDetail(world, manager, replayId) {
  const replay = (manager.replays || []).find(r => r.id === replayId);
  if (!replay) throw new Error('Replay introuvable');
  replay.watched = true;
  return {
    id: replay.id, matchId: replay.matchId || null, type: replay.type,
    compLabel: replay.compLabel, kickoffAt: replay.kickoffAt || replay.at,
    finishedAt: replay.at, home: replay.home, away: replay.away,
    homeIdx: replay.homeIdx != null ? replay.homeIdx : 0,
    sets: replay.sets, setsWon: replay.setsWon,
    actions: replay.actions, report: replay.report, sides: replay.sides || null,
    analysis: replay.analysis || game.analyzeMatch(replay, {
      analystLevel: manager.priv.staff && manager.priv.staff.analyst
        ? manager.priv.staff.analyst.level : 1 }),
    resultCard: replay.resultCard || game.resultCardData(replay, { manager: manager.username }),
    settings: replay.settings,
    otherScores: (replay.otherScores || []).map(o => ({
      home: o.home, away: o.away, sets: o.sets, setsWon: o.setsWon,
      score: o.sets && o.sets.length ? o.sets[o.sets.length - 1] : [0, 0], done: true,
    })),
  };
}
const LIVE_LOCK_MESSAGE = 'Match officiel en direct : ni accélérer ni passer. Le serveur révèle le match en temps réel depuis le coup d\'envoi ; la tactique en direct (bouton Tactique) s\'applique au prochain point.';
function assertNoLiveOfficial(world, manager, nowMs) {
  if (liveOfficialFor(world, manager, nowMs)) throw new Error(LIVE_LOCK_MESSAGE);
}

/* ---------- simulation officielle (serveur, à l'heure dite) ---------- */
/* Garde-fou effectif : l'assistant du moteur suppose chaque poste présent
   (S2 OH3 MB3 OPP2 L2). Un effectif amputé (ventes, retraites, fins de
   contrat) est complété par un joueur libre au niveau de la division
   plutôt que de faire échouer un match officiel ou une bascule. */
function ensureSquadPositions(team, countryCode, division) {
  const need = { S: 2, OH: 3, MB: 3, OPP: 2, L: 2 };
  for (const pos of Object.keys(need)) {
    while (team.squad.filter(pl => pl.pos === pos).length < need[pos]) {
      const player = I.makePlayer(pos, divBase(division || 5), countryCode);
      player.contractSeasons = 2;
      team.squad.push(player);
    }
  }
}
function validateClubTactics(world, club, nowMs) {
  ensureSquadPositions(club.team, club.country, club.division);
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
function simulateOfficial(world, homeClub, awayClub, nowMs, seedKey) {
  validateClubTactics(world, homeClub, nowMs);
  validateClubTactics(world, awayClub, nowMs);
  const involvesHuman = !!(homeClub.ownerUserId || awayClub.ownerUserId);
  const run = () => {
    /* Le bot s'adapte au manager humain qu'il affronte (moteur v2). */
    if (!homeClub.ownerUserId && awayClub.ownerUserId) {
      const mgr = world.managers[awayClub.ownerUserId];
      if (mgr) withClock(nowMs, () => game.adaptBotTactics(assemble(world, mgr, nowMs), homeClub.team));
    } else if (!awayClub.ownerUserId && homeClub.ownerUserId) {
      const mgr = world.managers[homeClub.ownerUserId];
      if (mgr) withClock(nowMs, () => game.adaptBotTactics(assemble(world, mgr, nowMs), awayClub.team));
    }
    return withClock(nowMs, () => game.simulateInstant(homeClub.team, awayClub.team, { actions: involvesHuman, checkpoints: involvesHuman }));
  };
  /* Graine déterministe par match : rattrapage après sommeil = mêmes
     résultats qu'à l'heure dite, à effectifs/tactiques égaux. */
  const sim = seedKey ? withSeed(seedKey, run) : run();
  sim.serving = sim.match ? sim.match.serving : 0;
  delete sim.match;
  return sim;
}
/* Statistiques de saison appliquées seulement à la fin du direct. */
function applyMatchStats(homeTeam, awayTeam, sim) {
  for (const [team, side] of [[homeTeam, 0], [awayTeam, 1]]) {
    const oldName = sim.report.teams[side].name;
    if (oldName !== team.name) {
      sim.report.teams[side].name = team.name;
      for (const rp of sim.report.players) if (rp.team === oldName) rp.team = team.name;
    }
  }
  I.addReportToSeason(homeTeam, sim.report, 0);
  I.addReportToSeason(awayTeam, sim.report, 1);
  homeTeam.teamStats.ptsFor += sim.sets.reduce((a, s) => a + s[0], 0);
  homeTeam.teamStats.ptsAgainst += sim.sets.reduce((a, s) => a + s[1], 0);
  awayTeam.teamStats.ptsFor += sim.sets.reduce((a, s) => a + s[1], 0);
  awayTeam.teamStats.ptsAgainst += sim.sets.reduce((a, s) => a + s[0], 0);
}
function matchRecord(world, ctx) {
  const { type, compLabel, homeClub, awayClub, sim, opponentInfoByClub } = ctx;
  const actions = sim.actions || [];
  const { totalMs } = actionRevealOffsets(actions.length ? actions : synthPointActions(sim.pointSeq, '', ''));
  const lineupByClub = {};
  const foreignersByClub = {};
  for (const club of [homeClub, awayClub]) {
    if (!club.id) continue;
    lineupByClub[club.id] = {
      lineup: club.team.tactics.lineup.slice(), libero: club.team.tactics.libero,
    };
    foreignersByClub[club.id] = game.foreignersOnCourt(club.team.squad, club.team.tactics, club.country);
  }
  const sidesState = [homeClub, awayClub].map(club => ({
    lineup: club.team.tactics.lineup.slice(), libero: club.team.tactics.libero,
    rotation: 0, subsUsed: 0, timeoutsUsed: 0,
    settings: JSON.parse(JSON.stringify(club.team.tactics)),
  }));
  const sidesData = [homeClub, awayClub].map((club, i) => ({
    ...teamViewOf(club.team),
    lineup: sidesState[i].lineup.slice(), libero: sidesState[i].libero,
    players: club.team.squad.map((pl, j) => ({ id: pl.id, name: pl.name, pos: pl.pos, number: j + 1 })),
  }));
  return {
    id: ctx.id || uid('live'), type, compLabel,
    homeClubId: homeClub.id || null, awayClubId: awayClub.id || null,
    home: teamViewOf(homeClub.team), away: teamViewOf(awayClub.team),
    homeTeamData: homeClub.id ? null : homeClub.team,
    awayTeamData: awayClub.id ? null : awayClub.team,
    sets: sim.sets, setsWon: sim.setsWon, pointSeq: sim.pointSeq,
    pointOffsets: pointRevealOffsets(actions.length ? actions : synthPointActions(sim.pointSeq, '', '')),
    actions, report: sim.report, serving: sim.serving || 0,
    checkpoints: sim.checkpoints || null,
    sidesState, sidesData, tacticsChanges: [],
    pendingSides: null, pendingFromPoint: null,
    durationMs: totalMs, opponentInfoByClub: opponentInfoByClub || {},
    lineupByClub, foreignersByClub, otherScores: [],
  };
}
function resolveMatchTeams(world, match) {
  const homeTeam = match.homeClubId && world.clubs[match.homeClubId]
    ? world.clubs[match.homeClubId].team : match.homeTeamData;
  const awayTeam = match.awayClubId && world.clubs[match.awayClubId]
    ? world.clubs[match.awayClubId].team : match.awayTeamData;
  return { homeTeam, awayTeam };
}
function simOfMatch(match) {
  const finalCp = match.checkpoints && match.checkpoints.length
    ? match.checkpoints[match.checkpoints.length - 1] : null;
  return {
    sets: match.sets, setsWon: match.setsWon, pointSeq: match.pointSeq,
    actions: match.actions, report: match.report, serving: match.serving,
    matchId: match.id, kickoffAt: match.kickoffAt || null,
    sidesData: match.sidesData || null,
    finalSides: finalCp ? finalCp.sides : (match.sidesState || null),
    sidesState: match.sidesState || null,
    foreignersByClub: match.foreignersByClub || {},
  };
}
function attachOtherScores(matches) {
  for (const match of matches) {
    match.otherScores = matches.filter(m => m !== match).map(m => ({
      matchId: m.id, home: m.home.name, away: m.away.name, sets: m.sets,
      pointSeq: m.pointSeq, pointOffsets: m.pointOffsets,
    }));
  }
}
/* Simulation contre un adversaire éphémère agrégé (bot de coupe/continental/
   barrage qui n'est pas un club matérialisé de la pyramide). */
function simulateVsEphemeral(world, club, oppTeam, home, nowMs, seedKey) {
  validateClubTactics(world, club, nowMs);
  const mgr = world.managers[club.ownerUserId];
  const oppClub = { id: null, ownerUserId: null, country: oppTeam.country, division: oppTeam.division, team: oppTeam };
  const homeClub = home ? club : oppClub;
  const awayClub = home ? oppClub : club;
  const run = () => {
    if (mgr) withClock(nowMs, () => game.adaptBotTactics(assemble(world, mgr, nowMs), oppTeam));
    return withClock(nowMs, () => game.simulateInstant(homeClub.team, awayClub.team, { actions: true, checkpoints: true }));
  };
  const sim = seedKey ? withSeed(seedKey, run) : run();
  sim.serving = sim.match ? sim.match.serving : 0;
  delete sim.match;
  return { sim, oppClub, homeClub, awayClub };
}
function teamViewOf(team) {
  game.ensureTeamIdentity(team);
  return { name: team.name, color1: team.color1, color2: team.color2, jersey: team.jersey,
    identity: team.identity, crest: team.identity.crest };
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
  const mySide = home ? 0 : 1;
  const finalSide = sim.finalSides && sim.finalSides[mySide];
  const myLineup = finalSide ? finalSide.lineup.slice() : club.team.tactics.lineup.slice();
  const myLibero = finalSide ? finalSide.libero : club.team.tactics.libero;
  const mySettings = sim.sidesState && sim.sidesState[mySide] && sim.sidesState[mySide].settings
    ? JSON.parse(JSON.stringify(sim.sidesState[mySide].settings))
    : JSON.parse(JSON.stringify(club.team.tactics));
  const sides = sim.sidesData
    ? sim.sidesData.map((sd, i) => ({
        ...sd,
        lineup: sim.finalSides && sim.finalSides[i] ? sim.finalSides[i].lineup.slice() : sd.lineup,
        libero: sim.finalSides && sim.finalSides[i] ? sim.finalSides[i].libero : sd.libero,
      }))
    : [ctx.homeTeam, ctx.awayTeam].map(team => ({
        ...teamViewOf(team), lineup: team.tactics.lineup.slice(), libero: team.tactics.libero,
        players: team.squad.map((pl, j) => ({ id: pl.id, name: pl.name, pos: pl.pos, number: j + 1 })),
      }));
  storeReplay(world, manager, {
    type, compLabel, at: iso(nowMs), matchId: sim.matchId || null,
    kickoffAt: sim.kickoffAt || null, homeIdx: home ? 0 : 1,
    home: teamViewOf(ctx.homeTeam), away: teamViewOf(ctx.awayTeam),
    sets: sim.sets, setsWon: sim.setsWon,
    actions: sim.actions && sim.actions.length ? sim.actions
      : synthPointActions(sim.pointSeq, ctx.homeTeam.name, ctx.awayTeam.name),
    report: sim.report, opponentInfo: ctx.opponentInfo || null,
    otherScores: otherScores || [], sides,
    lineup: myLineup, libero: myLibero,
    bench: sides[mySide].players.map(pl => pl.id)
      .filter(id => ![...myLineup, myLibero].includes(id)),
    settings: mySettings,
    foreigners: game.foreignersOnCourt(club.team.squad, { lineup: myLineup, libero: myLibero }, club.country),
    serving0: sim.serving || 0,
    analysis: game.analyzeMatch({
      actions: sim.actions || [], report: sim.report, sets: sim.sets,
      setsWon: sim.setsWon, type, compLabel, serving0: sim.serving || 0,
      home: teamViewOf(ctx.homeTeam), away: teamViewOf(ctx.awayTeam),
    }, { analystLevel: priv.staff && priv.staff.analyst ? priv.staff.analyst.level : 1 }),
    resultCard: game.resultCardData({
      id: sim.matchId || null, type, compLabel, kickoffAt: sim.kickoffAt || null,
      home: teamViewOf(ctx.homeTeam), away: teamViewOf(ctx.awayTeam),
      sets: sim.sets, setsWon: sim.setsWon, report: sim.report,
    }, { manager: manager.username }),
  });
  return { userWon, userSets, oppSets };
}
function gateFor(world, manager, oppName, nowMs) {
  return withClock(nowMs, () => {
    const state = assemble(world, manager, nowMs);
    const division = state.club.division;
    state.club.division = Math.min(5, division); /* tables moteur D1..D5 */
    const gate = game.gateIncome(state, oppName);
    state.club.division = division;
    const income = gate.attendance * ticketPriceOf(division);
    I.addFinance(state, `Billetterie vs ${oppName} (${gate.attendance} spectateurs)`, income);
    return income;
  });
}

/* ---------- ligue : journée commune 19h00 UTC, direct simultané ---------- */
function prepareLeague(world, md, kickoffAt) {
  const fixtures = I.makeFixtures()[md - 1];
  const matches = [];
  const groupsPayload = [];
  for (const group of Object.values(world.groups)) {
    const clubs = groupClubs(world, group);
    const bySlot = Object.fromEntries(clubs.map(c => [c.slot, c]));
    const results = [];
    const matchIds = [];
    const groupMatches = [];
    for (const fx of fixtures) {
      const homeClub = bySlot[fx.home], awayClub = bySlot[fx.away];
      const sim = simulateOfficial(world, homeClub, awayClub, kickoffAt,
        `vp-live:${world.season}:league:${md}:${homeClub.id}:${awayClub.id}`);
      const match = matchRecord(world, {
        type: 'league', compLabel: `Championnat — journée ${md}`,
        homeClub, awayClub, sim,
        opponentInfoByClub: {
          [homeClub.id]: { name: awayClub.team.name, country: awayClub.country, division: awayClub.division, level: game.botLevel(awayClub.team) },
          [awayClub.id]: { name: homeClub.team.name, country: homeClub.country, division: homeClub.division, level: game.botLevel(homeClub.team) },
        },
      });
      match.groupKey = group.key; match.homeSlot = fx.home; match.awaySlot = fx.away;
      matches.push(match); groupMatches.push(match); matchIds.push(match.id);
      results.push({ home: fx.home, away: fx.away, sets: sim.sets });
    }
    attachOtherScores(groupMatches); /* autres matchs de la poule, même horloge */
    groupsPayload.push({ key: group.key, results, matchIds });
  }
  return { matches, payload: { md, groups: groupsPayload } };
}
function applyLeague(world, live, endsAt) {
  return withSeed(`vp-apply:${world.season}:league:${live.payload.md}`, () => applyLeagueInner(world, live, endsAt));
}
function applyLeagueInner(world, live, endsAt) {
  const md = live.payload.md;
  const byId = Object.fromEntries(live.matches.map(m => [m.id, m]));
  for (const gp of live.payload.groups) {
    const group = world.groups[gp.key];
    if (!group) continue;
    group.results[md] = gp.results;
    for (const matchId of gp.matchIds) {
      const match = byId[matchId];
      const { homeTeam, awayTeam } = resolveMatchTeams(world, match);
      if (homeTeam && awayTeam) applyMatchStats(homeTeam, awayTeam, simOfMatch(match));
      for (const [clubId, home] of [[match.homeClubId, true], [match.awayClubId, false]]) {
        const club = clubId ? world.clubs[clubId] : null;
        if (!club || !club.ownerUserId) continue;
        const manager = world.managers[club.ownerUserId];
        if (!manager) continue;
        const oppClub = world.clubs[home ? match.awayClubId : match.homeClubId];
        const { userWon, userSets, oppSets } = bookkeep(world, manager, {
          type: 'league', compLabel: match.compLabel, home, sim: simOfMatch(match),
          oppName: oppClub.team.name, homeTeam, awayTeam,
          opponentInfo: match.opponentInfoByClub[club.id],
          otherScores: match.otherScores,
        }, endsAt);
        withClock(endsAt, () => {
          const state = assemble(world, manager, endsAt);
          const wages = club.team.squad.reduce((a, pl) => a + pl.wage, 0)
            + game.staffEffects(manager.priv.staff).totalWage
            + loanWageAdjustmentWorld(world, club.id);
          let income = 0;
          if (manager.priv.sponsor) {
            income += manager.priv.sponsor.perMatch;
            I.addFinance(state, `Sponsor ${manager.priv.sponsor.name} (journée ${md})`, manager.priv.sponsor.perMatch);
          }
          if (home) income += gateFor(world, manager, oppClub.team.name, endsAt);
          I.addFinance(state, `Salaires journée ${md}`, -wages);
          I.addJournal(state, 'finance', `Journée ${md} : revenus ${income} €, salaires ${wages} €, budget ${manager.priv.budget} €.`);
          I.lockerEvent(state);
          I.addNews(state, `Ligue J${md} : ${club.team.name} ${userSets}-${oppSets} ${oppClub.team.name} ${userWon ? '(victoire)' : '(défaite)'}. Replay disponible dans l'onglet Match.`);
          game.checkDeficit(state);
        });
      }
    }
    /* Les bots de la poule vivent aussi : progression/recrutement en saison
       (graine déterministe par journée/poule, rattrapage identique). */
    withSeed(`vp-bots:${world.season}:league:${md}:${group.key}`, () => {
      withClock(endsAt, () => {
        const rnd = seededRng(`vp-bots-chance:${world.season}:league:${md}:${group.key}`);
        for (const club of groupClubs(world, group)) {
          if (!club.ownerUserId && rnd() < 0.6) {
            evolveBotTeamWorld(group.country, group.division, club.team, 0.4);
          }
        }
      });
    });
  }
  world.mdPlayed = md;
  audit(world, null, 'tick.league', { season: world.season, md, groups: Object.keys(world.groups).length });
  if (md === 18) beginIntersaison(world, endsAt);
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
    /* Montées/descentes ajustées à la pyramide de la saison prochaine :
       si une expansion est programmée, le 7e de l'ancienne dernière
       division joue un barrage de maintien contre la nouvelle division,
       et les 8e-10e y descendent (voir rollover). */
    const pending = pendingExpansion(world, club.country);
    const divisionsNext = pending ? pending.division : divisionsOf(world, club.country);
    const mkPlayoff = (kind, oppDivision, home) => {
      withClock(nowMs, () => {
        const used = new Set(groupClubs(world, group).map(c => c.team.name));
        const opp = makeBotTeamWorld(country, oppDivision, used);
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
    else if (myPos === 7 && club.division < divisionsNext) mkPlayoff('maintien', club.division + 1, true);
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
    withSeed(`vp-cupdraw:${world.season}:${countryCode}:${roundIndex}:${m.userId}`, () => {
      withClock(nowMs, () => {
        const opp = I.drawCupOpponent(state, roundIndex);
        m.priv.cup.opponentTeam = opp;
        m.priv.cup.opponentInfo = { name: opp.name, country: opp.country, division: opp.division, level: game.botLevel(opp) };
        m.priv.cup.home = seededRng(`vp-cuphome:${world.season}:${roundIndex}:${m.userId}`)() < 0.5;
      });
    });
  }
  for (const m of winners) {
    m.priv.cup.nextKickoff = iso(kickoffMs(world, game.CUP_ROUNDS[roundIndex].md, 13));
  }
}
function prepareCup(world, md, kickoffAt) {
  const roundIndex = game.CUP_ROUNDS.findIndex(r => r.md === md);
  const roundName = game.CUP_ROUNDS[roundIndex].name;
  const entrants = Object.values(world.managers).filter(m =>
    m.priv.cup.alive && m.priv.cup.roundIndex === roundIndex && m.priv.cup.season === world.season);
  const donePairs = new Set();
  const countriesTouched = new Set();
  const matches = [];
  const entries = [];
  for (const manager of entrants) {
    const club = managerClub(world, manager);
    countriesTouched.add(club.country);
    const cup = manager.priv.cup;
    const home = cup.home;
    if (cup.opponentClubId) {
      const pairKey = [club.id, cup.opponentClubId].sort().join('|');
      if (donePairs.has(pairKey)) continue;
      donePairs.add(pairKey);
      const oppClub = world.clubs[cup.opponentClubId];
      if (!oppClub) continue;
      const homeClub = home ? club : oppClub;
      const awayClub = home ? oppClub : club;
      const sim = simulateOfficial(world, homeClub, awayClub, kickoffAt,
        `vp-live:${world.season}:cup:${roundIndex}:${homeClub.id}:${awayClub.id}`);
      const match = matchRecord(world, {
        type: 'cup', compLabel: `Coupe nationale — ${roundName}`, homeClub, awayClub, sim,
        opponentInfoByClub: {
          [homeClub.id]: { name: awayClub.team.name, country: awayClub.country, division: awayClub.division, level: game.botLevel(awayClub.team) },
          [awayClub.id]: { name: homeClub.team.name, country: homeClub.country, division: homeClub.division, level: game.botLevel(homeClub.team) },
        },
      });
      matches.push(match);
      entries.push({ userId: manager.userId, matchId: match.id, home });
      if (oppClub.ownerUserId && world.managers[oppClub.ownerUserId]) {
        entries.push({ userId: oppClub.ownerUserId, matchId: match.id, home: !home });
      }
      continue;
    }
    if (!cup.opponentTeam) continue; /* pas d'adversaire : tour sauté proprement */
    const oppTeam = cup.opponentTeam;
    const { sim, homeClub, awayClub } = simulateVsEphemeral(world, club, oppTeam, home, kickoffAt,
      `vp-live:${world.season}:cup:${roundIndex}:${club.id}:bot:${oppTeam.name}`);
    const match = matchRecord(world, {
      type: 'cup', compLabel: `Coupe nationale — ${roundName}`, homeClub, awayClub, sim,
      opponentInfoByClub: { [club.id]: cup.opponentInfo },
    });
    matches.push(match);
    entries.push({ userId: manager.userId, matchId: match.id, home });
  }
  attachOtherScores(matches);
  return {
    matches,
    payload: { md, roundIndex, roundName, entries, countriesTouched: [...countriesTouched], entrants: entrants.length },
  };
}
function applyCup(world, live, endsAt) {
  const { roundIndex, roundName, entries, countriesTouched } = live.payload;
  const winPrize = [2000, 3000, 5000, 8000, 12000, 20000, 40000][roundIndex];
  const byId = Object.fromEntries(live.matches.map(m => [m.id, m]));
  for (const match of live.matches) {
    const { homeTeam, awayTeam } = resolveMatchTeams(world, match);
    if (homeTeam && awayTeam) applyMatchStats(homeTeam, awayTeam, simOfMatch(match));
  }
  withSeed(`vp-apply:${world.season}:cup:${roundIndex}`, () => {
    for (const entry of entries) {
      const manager = world.managers[entry.userId];
      if (!manager) continue;
      const match = byId[entry.matchId];
      const { homeTeam, awayTeam } = resolveMatchTeams(world, match);
      applyCupResult(world, manager, {
        sim: simOfMatch(match), home: entry.home, homeTeam, awayTeam,
        roundIndex, roundName, winPrize, otherScores: match.otherScores,
      }, endsAt);
    }
  });
  /* Appariement du tour suivant entre vainqueurs humains du même pays. */
  if (roundIndex < game.CUP_ROUNDS.length - 1) {
    for (const code of countriesTouched) pairCupWinners(world, code, roundIndex + 1, endsAt);
  } else {
    /* Finale : champion agrégé pour les pays suivis sans vainqueur humain. */
    for (const code of Object.keys(world.cupState)) {
      const cs = world.cupState[code];
      if (cs.season === world.season && !cs.champion) {
        withSeed(`vp-cupchamp:${world.season}:${code}`, () => {
          withClock(endsAt, () => {
            const champ = I.makeBotTeam(countryOf(code), 1, new Set());
            cs.champion = champ.name; cs.championDivision = 1; cs.real = false;
          });
        });
      }
    }
  }
  audit(world, null, 'tick.cup', { season: world.season, round: roundName, entrants: live.payload.entrants });
}
function applyCupResult(world, manager, ctx, nowMs) {
  const club = managerClub(world, manager);
  const cup = manager.priv.cup;
  const oppName = ctx.home ? ctx.awayTeam.name : ctx.homeTeam.name;
  const oppDivision = (ctx.home ? ctx.awayTeam : ctx.homeTeam).division || club.division;
  const { userWon, userSets, oppSets } = bookkeep(world, manager, {
    type: 'cup', compLabel: `Coupe nationale — ${ctx.roundName}`, home: ctx.home, sim: ctx.sim,
    oppName, homeTeam: ctx.homeTeam, awayTeam: ctx.awayTeam, moraleBonus: 2,
    opponentInfo: cup.opponentInfo, otherScores: ctx.otherScores || [],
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
function prepareContinental(world, md, kickoffAt) {
  const stageIndex = game.CONT_ROUNDS.findIndex(r => r.md === md);
  const stage = game.CONT_ROUNDS[stageIndex];
  const matches = [];
  const entries = [];
  if (stage.stage === 'group') {
    for (const cg of world.contGroups.filter(g => g.season === world.season)) {
      const cgMatches = [];
      for (const [ia, ib] of CONT_GROUP_PAIRS[stageIndex]) {
        const [mA, mB] = [cg.members[ia], cg.members[ib]];
        const clubA = mA.clubId ? world.clubs[mA.clubId] : { id: null, ownerUserId: null, country: mA.team.country, division: mA.team.division, team: mA.team };
        const clubB = mB.clubId ? world.clubs[mB.clubId] : { id: null, ownerUserId: null, country: mB.team.country, division: mB.team.division, team: mB.team };
        const sim = simulateOfficial(world, clubA, clubB, kickoffAt,
          `vp-live:${world.season}:cont:${stageIndex}:${cg.continent}:${cg.comp}:${clubA.id || clubA.team.name}:${clubB.id || clubB.team.name}`);
        const match = matchRecord(world, {
          type: cg.comp,
          compLabel: `${cg.comp === 'continental1' ? 'Ligue continentale (élite)' : 'Coupe continentale'} — ${stage.label}`,
          homeClub: clubA, awayClub: clubB, sim,
          opponentInfoByClub: {
            ...(clubA.id ? { [clubA.id]: { name: clubB.team.name, country: clubB.country, division: clubB.division, level: game.botLevel(clubB.team) } } : {}),
            ...(clubB.id ? { [clubB.id]: { name: clubA.team.name, country: clubA.country, division: clubA.division, level: game.botLevel(clubA.team) } } : {}),
          },
        });
        match.contGroupId = cg.id; match.memberA = ia; match.memberB = ib;
        matches.push(match); cgMatches.push(match);
        for (const [member, home] of [[mA, true], [mB, false]]) {
          if (!member.clubId) continue;
          const club = world.clubs[member.clubId];
          if (club && club.ownerUserId) {
            entries.push({ userId: club.ownerUserId, matchId: match.id, home, contGroupId: cg.id, memberIdx: member.memberIdx });
          }
        }
      }
      attachOtherScores(cgMatches);
    }
  } else {
    const entrants = Object.values(world.managers).filter(m =>
      m.priv.continental.alive && m.priv.continental.stageIndex === stageIndex
      && m.priv.continental.season === world.season);
    const donePairs = new Set();
    for (const manager of entrants) {
      const club = managerClub(world, manager);
      const cont = manager.priv.continental;
      const compLabel = `${cont.comp === 'continental1' ? 'Ligue continentale (élite)' : 'Coupe continentale'} — ${stage.label}`;
      if (cont.opponentClubId) {
        const pairKey = [club.id, cont.opponentClubId].sort().join('|');
        if (donePairs.has(pairKey)) continue;
        donePairs.add(pairKey);
        const oppClub = world.clubs[cont.opponentClubId];
        if (!oppClub) continue;
        const homeClub = cont.home ? club : oppClub;
        const awayClub = cont.home ? oppClub : club;
        const sim = simulateOfficial(world, homeClub, awayClub, kickoffAt,
          `vp-live:${world.season}:cont:${stageIndex}:${homeClub.id}:${awayClub.id}`);
        const match = matchRecord(world, {
          type: cont.comp, compLabel, homeClub, awayClub, sim,
          opponentInfoByClub: {
            [homeClub.id]: { name: awayClub.team.name, country: awayClub.country, division: awayClub.division, level: game.botLevel(awayClub.team) },
            [awayClub.id]: { name: homeClub.team.name, country: homeClub.country, division: homeClub.division, level: game.botLevel(homeClub.team) },
          },
        });
        matches.push(match);
        entries.push({ userId: manager.userId, matchId: match.id, home: cont.home });
        if (oppClub.ownerUserId && world.managers[oppClub.ownerUserId]) {
          entries.push({ userId: oppClub.ownerUserId, matchId: match.id, home: !cont.home });
        }
      } else if (cont.opponentTeam) {
        const oppTeam = cont.opponentTeam;
        const { sim, homeClub, awayClub } = simulateVsEphemeral(world, club, oppTeam, cont.home, kickoffAt,
          `vp-live:${world.season}:cont:${stageIndex}:${club.id}:bot:${oppTeam.name}`);
        const match = matchRecord(world, {
          type: cont.comp, compLabel, homeClub, awayClub, sim,
          opponentInfoByClub: { [club.id]: cont.opponentInfo },
        });
        matches.push(match);
        entries.push({ userId: manager.userId, matchId: match.id, home: cont.home });
      }
    }
    attachOtherScores(matches);
  }
  return { matches, payload: { md, stageIndex, entries } };
}
function applyContinental(world, live, endsAt) {
  const stageIndex = live.payload.stageIndex;
  const stage = game.CONT_ROUNDS[stageIndex];
  const byId = Object.fromEntries(live.matches.map(m => [m.id, m]));
  for (const match of live.matches) {
    const { homeTeam, awayTeam } = resolveMatchTeams(world, match);
    if (homeTeam && awayTeam) applyMatchStats(homeTeam, awayTeam, simOfMatch(match));
  }
  withSeed(`vp-apply:${world.season}:cont:${stageIndex}`, () => {
    if (stage.stage === 'group') {
      const cgs = world.contGroups.filter(g => g.season === world.season);
      for (const cg of cgs) {
        for (const match of live.matches.filter(m => m.contGroupId === cg.id)) {
          const rowA = cg.table[match.memberA], rowB = cg.table[match.memberB];
          rowA.pts += I.leaguePoints(match.setsWon);
          rowB.pts += I.leaguePoints([match.setsWon[1], match.setsWon[0]]);
          rowA.setsW += match.setsWon[0]; rowA.setsL += match.setsWon[1];
          rowB.setsW += match.setsWon[1]; rowB.setsL += match.setsWon[0];
          if (match.setsWon[0] > match.setsWon[1]) { rowA.w++; rowB.l++; } else { rowB.w++; rowA.l++; }
        }
      }
      for (const entry of live.payload.entries) {
        const manager = world.managers[entry.userId];
        if (!manager || !manager.priv.continental.alive) continue;
        const cg = cgs.find(g => g.id === entry.contGroupId);
        const match = byId[entry.matchId];
        const { homeTeam, awayTeam } = resolveMatchTeams(world, match);
        const oppTeam = entry.home ? awayTeam : homeTeam;
        const { userWon, userSets } = bookkeep(world, manager, {
          type: cg.comp, compLabel: match.compLabel,
          home: entry.home, sim: simOfMatch(match), oppName: oppTeam.name,
          homeTeam, awayTeam, moraleBonus: 2,
          opponentInfo: { name: oppTeam.name, country: oppTeam.country, division: oppTeam.division, level: game.botLevel(oppTeam) },
          otherScores: match.otherScores,
        }, endsAt);
        const cont = manager.priv.continental;
        cont.history.push({ stage: stage.label, opponent: oppTeam.name, opponentCountry: oppTeam.country, sets: match.sets, won: userWon, home: entry.home });
        contPointsAdd(manager, userWon ? 2 : (userSets === 2 ? 1 : 0));
        withClock(endsAt, () => {
          const state = assemble(world, manager, endsAt);
          if (entry.home) gateFor(world, manager, oppTeam.name, endsAt);
          if (userWon) I.addFinance(state, 'Prime victoire de poule continentale', cg.comp === 'continental1' ? 6000 : 3000);
          game.checkDeficit(state);
        });
        if (stageIndex < 2) {
          cont.stageIndex = stageIndex + 1;
          cont.home = (CONT_GROUP_PAIRS[stageIndex + 1].find(pr => pr.includes(entry.memberIdx)) || [])[0] === entry.memberIdx;
          cont.nextKickoff = iso(kickoffMs(world, game.CONT_ROUNDS[stageIndex + 1].md, 16));
          const nextOpp = contOpponentMember(cg, stageIndex + 1, entry.memberIdx);
          const nextTeam = memberTeam(world, nextOpp);
          cont.opponentInfo = { name: nextTeam.name, country: nextTeam.country, division: nextTeam.division, level: game.botLevel(nextTeam) };
          cont.opponentClubId = nextOpp.clubId || null;
        }
      }
      if (stageIndex === 2) {
        for (const cg of cgs) {
          const ranked = cg.table.map((row, i) => ({ row, i }))
            .sort((x, y) => y.row.pts - x.row.pts || (y.row.setsW - y.row.setsL) - (x.row.setsW - x.row.setsL));
          ranked.forEach(({ i }, rankIdx) => { cg.table[i].rank = rankIdx + 1; });
          for (const member of cg.members) {
            if (!member.clubId) continue;
            const club = world.clubs[member.clubId];
            if (!club || !club.ownerUserId) continue;
            const manager = world.managers[club.ownerUserId];
            if (!manager) continue;
            const cont = manager.priv.continental;
            const rank = cg.table[member.memberIdx].rank;
            if (rank <= 2) {
              contPointsAdd(manager, 3);
              cont.stageIndex = 3;
              cont.opponentClubId = null; cont.opponentTeam = null; cont.opponentInfo = null;
              cont.home = rank === 1;
              notify(world, manager.userId, `Poule continentale terminée ${rank}e : quart de finale !`, endsAt);
            } else {
              cont.alive = false; cont.eliminatedStage = 'poule';
              notify(world, manager.userId, `Élimination continentale en poule (${rank}e de la poule).`, endsAt);
            }
          }
        }
        pairContinentalKnockout(world, 3, endsAt);
      }
    } else {
      for (const entry of live.payload.entries) {
        const manager = world.managers[entry.userId];
        if (!manager) continue;
        const match = byId[entry.matchId];
        const { homeTeam, awayTeam } = resolveMatchTeams(world, match);
        applyContinentalKnockout(world, manager, {
          sim: simOfMatch(match), home: entry.home, homeTeam, awayTeam,
          stageIndex, stage, otherScores: match.otherScores,
        }, endsAt);
      }
      if (stageIndex < 5) pairContinentalKnockout(world, stageIndex + 1, endsAt);
    }
  });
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
        withSeed(`vp-contdraw:${world.season}:${stageIndex}:${m.userId}`, () => {
          withClock(nowMs, () => {
            const opp = I.drawContinentalOpponent(state, cont.comp);
            cont.opponentTeam = opp;
            cont.opponentInfo = { name: opp.name, country: opp.country, division: opp.division, level: game.botLevel(opp) };
          });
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
    moraleBonus: 2, opponentInfo: cont.opponentInfo, otherScores: ctx.otherScores || [],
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
function preparePlayoff(world, kickoffAt) {
  const matches = [];
  const entries = [];
  for (const manager of Object.values(world.managers)) {
    const playoff = manager.priv.playoff;
    if (!playoff || !playoff.pending || !playoff.opponentTeam) continue;
    const club = managerClub(world, manager);
    const oppTeam = playoff.opponentTeam;
    const { sim, homeClub, awayClub } = simulateVsEphemeral(world, club, oppTeam, playoff.home, kickoffAt,
      `vp-live:${world.season}:playoff:${club.id}:bot:${oppTeam.name}`);
    const match = matchRecord(world, {
      type: 'playoff',
      compLabel: playoff.kind === 'promotion' ? 'Barrage de montée' : 'Barrage de maintien',
      homeClub, awayClub, sim,
      opponentInfoByClub: { [club.id]: playoff.opponentInfo },
    });
    matches.push(match);
    entries.push({ userId: manager.userId, matchId: match.id, home: playoff.home, kind: playoff.kind });
  }
  attachOtherScores(matches);
  return { matches, payload: { entries } };
}
function applyPlayoff(world, live, endsAt) {
  const byId = Object.fromEntries(live.matches.map(m => [m.id, m]));
  for (const match of live.matches) {
    const { homeTeam, awayTeam } = resolveMatchTeams(world, match);
    if (homeTeam && awayTeam) applyMatchStats(homeTeam, awayTeam, simOfMatch(match));
  }
  withSeed(`vp-apply:${world.season}:playoff`, () => {
    for (const entry of live.payload.entries) {
      const manager = world.managers[entry.userId];
      if (!manager) continue;
      const playoff = manager.priv.playoff;
      const match = byId[entry.matchId];
      const { homeTeam, awayTeam } = resolveMatchTeams(world, match);
      const oppName = entry.home ? awayTeam.name : homeTeam.name;
      const { userWon } = bookkeep(world, manager, {
        type: 'playoff', compLabel: match.compLabel, home: entry.home,
        sim: simOfMatch(match), oppName, homeTeam, awayTeam,
        opponentInfo: playoff.opponentInfo, otherScores: match.otherScores,
      }, endsAt);
      playoff.pending = false;
      playoff.result = { won: userWon, opponent: oppName, sets: match.sets, kind: entry.kind };
      withClock(endsAt, () => {
        const state = assemble(world, manager, endsAt);
        if (entry.home) gateFor(world, manager, oppName, endsAt);
        if (userWon) {
          I.addFinance(state, 'Prime de barrage gagné', 10000);
          manager.priv.manager.playoffsWon++;
          I.addNews(state, `Barrage gagné contre ${oppName} !`);
        } else I.addNews(state, `Barrage perdu contre ${oppName}.`);
        game.checkDeficit(state);
      });
    }
  });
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
      let roll = seededRng(`vp-contchamp:${finishedSeason}:${continent}:${comp}`)()
        * weights.reduce((a, b) => a + b, 0), chosen = entries[0];
      for (let i = 0; i < entries.length; i++) { roll -= weights[i]; if (roll <= 0) { chosen = entries[i]; break; } }
      return withSeed(`vp-contchampname:${finishedSeason}:${continent}:${comp}`,
        () => withClock(nowMs, () => ({ club: I.botClubName(new Set()), country: chosen.code, real: false })));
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
  ensureWorldFeatures(world);
  processWorldLoansSeasonEnd(world, nowMs);
  /* Expansions programmées : la nouvelle division n'existe qu'à partir
     de cette saison (jamais en cours de saison précédente). */
  for (const [code, pyr] of Object.entries(world.pyramid)) {
    if (pyr.pending && pyr.pending.effectiveSeason <= finishedSeason + 1) {
      pyr.divisions = pyr.pending.division;
      pyr.history.push({ ...pyr.pending, appliedSeason: finishedSeason + 1 });
      audit(world, null, 'pyramid.expansionApplied', {
        country: code, division: pyr.divisions,
        groups: groupsOf(pyr.divisions), season: finishedSeason + 1,
      });
      pyr.pending = null;
    }
  }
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
  for (const club of Object.values(world.clubs)) {
    ensureSquadPositions(club.team, club.country, club.division);
  }
  for (const manager of managers) {
    const club = managerClub(world, manager);
    const group = world.groups[groupKey(club.country, club.division, club.group)];
    const table = standings(world, group);
    const pos = table.find(r => r.clubId === club.id).pos;
    const cupWon = manager.priv.cup.champion === club.team.name;
    const wasBankrupt = !!manager.priv.bankruptcyPending;
    const playoffResult = manager.priv.playoff && manager.priv.playoff.result;
    /* Division cible calculée par le monde (pyramide dynamique) : le
       moteur ne connaît que les divisions de départ du pays, donc on lui
       présente une division bornée à 5 pour ses tables (prime, sponsor,
       académie) et on écrase son issue sportive par la règle du monde :
       1er monte, 2e monte si barrage gagné, 8e-10e descendent, 7e descend
       si barrage de maintien perdu — y compris vers/depuis une division
       étendue. Faillite : repart en dernière division. */
    const divisionsNext = divisionsOf(world, club.country);
    let targetDivision = group.division;
    if (wasBankrupt) targetDivision = divisionsNext;
    else if (pos === 1 && group.division > 1) targetDivision = group.division - 1;
    else if (pos === 2 && playoffResult && playoffResult.kind === 'promotion' && playoffResult.won && group.division > 1) targetDivision = group.division - 1;
    else if (pos >= 8 && group.division < divisionsNext) targetDivision = group.division + 1;
    else if (pos === 7 && playoffResult && playoffResult.kind === 'maintien' && !playoffResult.won && group.division < divisionsNext) targetDivision = group.division + 1;
    if (manager.priv.seasonOutcome) {
      manager.priv.seasonOutcome = {
        ...manager.priv.seasonOutcome,
        division: Math.min(5, group.division),
      };
    }
    const state = assemble(world, manager, nowMs);
    state.club.division = Math.min(5, group.division);
    withSeed(`vp-endseason:${finishedSeason}:${manager.userId}`, () => {
      withClock(nowMs, () => game.endSeason(state));
    });
    /* Offres sponsor à l'échelle de la division cible réelle. */
    if (targetDivision > 5 && Array.isArray(manager.priv.sponsorOffers)) {
      const factor = Math.pow(0.7, targetDivision - 5);
      for (const offer of manager.priv.sponsorOffers) {
        offer.amount = Math.round(offer.amount * factor);
        offer.perMatch = Math.round(offer.perMatch * factor);
      }
    }
    if (!isFinite(manager.priv.budget)) manager.priv.budget = 0;
    outcomes.set(manager.userId, {
      manager, club, pos, divisionPlayed: group.division, cupWon,
      targetDivision,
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
              botClub.team.squad.push(I.makePlayer(pos, divBase(division) + (Math.random() * 6 - 2),
                Math.random() < 0.72 ? code : COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)].code));
            }
            evolveBotTeamWorld(code, division, botClub.team, 2);
          });
        } else {
          const used = new Set(clubIds.map(id => world.clubs[id].team.name));
          const team = withClock(nowMs, () => makeBotTeamWorld(countryOf(code), division, used));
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
  for (const loan of world.loans.filter(l => l.status === 'active')) {
    if (!aliveClubIds.has(loan.toClubId) && aliveClubIds.has(loan.fromClubId)) {
      const borrower = world.clubs[loan.toClubId];
      const lender = world.clubs[loan.fromClubId];
      const player = borrower && borrower.team.squad.find(p => p.id === loan.playerId);
      if (player && lender.team.squad.length < 18) {
        lender.team.squad.push(player);
        loan.status = 'returned'; loan.reason = 'borrower-dematerialized';
      } else if (player) {
        loan.status = 'returned'; loan.reason = 'borrower-dematerialized-squad-full';
      }
    }
    if (!aliveClubIds.has(loan.fromClubId) && aliveClubIds.has(loan.toClubId)) {
      loan.status = 'returned'; loan.reason = 'lender-dematerialized';
    }
  }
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
  /* Réévaluation de saturation chaque saison, sur la nouvelle dernière
     division (une expansion de plus ne peut viser que la saison d'après). */
  const countriesWithManagers = [...new Set(managers.map(m => managerClub(world, m).country))];
  for (const code of countriesWithManagers) evaluateExpansion(world, code, nowMs, 'rollover');
  audit(world, null, 'tick.rollover', { fromSeason: finishedSeason, toSeason: world.season, managers: managers.length });
}

/* ---------- tick maître : direct temps réel + rattrapage chronologique ----------
   Ordre strict : marché dû avant un coup d'envoi, préparation du direct
   à l'heure dite (graines déterministes), application à la fin du direct,
   marché différé pendant un direct. Serveur endormi plusieurs jours :
   la boucle rejoue chaque événement à son heure, dans l'ordre, donc les
   résultats sont ceux d'un serveur éveillé (à actions des managers
   égales). Un direct en cours à l'instant `now` reste en mémoire
   (world.liveOfficials, persisté) et se révèle à l'horloge serveur. */
function prepareEvent(world, ev) {
  let prepared;
  if (ev.type === 'league') prepared = prepareLeague(world, ev.md, ev.at);
  else if (ev.type === 'cup') prepared = prepareCup(world, ev.md, ev.at);
  else if (ev.type === 'continental') prepared = prepareContinental(world, ev.md, ev.at);
  else if (ev.type === 'playoff') prepared = preparePlayoff(world, ev.at);
  else return null;
  for (const m of prepared.matches) m.kickoffAt = iso(ev.at);
  const durationMs = prepared.matches.reduce((mx, m) => Math.max(mx, m.durationMs), 0);
  return {
    key: ev.key, type: ev.type, md: ev.md, season: world.season,
    kickoffAt: ev.at, endsAt: ev.at + Math.max(durationMs, 1000),
    matches: prepared.matches, payload: prepared.payload,
  };
}
function applyLive(world, live) {
  if (live.type === 'league') applyLeague(world, live, live.endsAt);
  else if (live.type === 'cup') applyCup(world, live, live.endsAt);
  else if (live.type === 'continental') applyContinental(world, live, live.endsAt);
  else if (live.type === 'playoff') applyPlayoff(world, live, live.endsAt);
}
function tick(world, nowMs) {
  ensureWorldFeatures(world);
  let changed = false;
  let guard = 0;
  while (guard++ < 2000) {
    const liveDue = world.liveOfficials
      .filter(l => l.endsAt <= nowMs)
      .sort((a, b) => a.endsAt - b.endsAt)[0];
    const evDue = seasonEvents(world)
      .filter(e => !world.processed[e.key] && e.at <= nowMs)
      .sort((a, b) => a.at - b.at)[0];
    const liveInProgress = world.liveOfficials.some(l => l.kickoffAt <= nowMs && nowMs < l.endsAt);
    /* Prochaine borne chronologique à traiter. */
    const nextAt = Math.min(
      liveDue ? liveDue.endsAt : Infinity,
      evDue ? evDue.at : Infinity,
    );
    if (nextAt === Infinity) {
      /* Rien de dû : marché jusqu'à maintenant, sauf résolutions pendant
         un direct (différées à sa fin, aucun transfert en plein match). */
      if (tickMarket(world, nowMs, { resolve: !liveInProgress })) changed = true;
      break;
    }
    if (liveDue && liveDue.endsAt <= (evDue ? evDue.at : Infinity)) {
      world.liveOfficials = world.liveOfficials.filter(l => l !== liveDue);
      applyLive(world, liveDue);
      changed = true;
      continue;
    }
    /* Coup d'envoi dû : marché résolu jusqu'à l'heure dite d'abord. */
    tickMarket(world, evDue.at, { resolve: true });
    world.processed[evDue.key] = iso(evDue.at);
    if (evDue.type === 'rollover') {
      rollover(world, evDue.at);
    } else {
      const live = prepareEvent(world, evDue);
      if (live) world.liveOfficials.push(live);
    }
    changed = true;
  }
  /* Saturation réévaluée au fil de l'eau (connexions/jours qui passent) :
     au plus une fois par jour et par pays habité, en plus des évaluations
     à l'arrivée, à la connexion et à la bascule de saison. */
  const today = iso(nowMs).slice(0, 10);
  if (world.lastExpansionCheckDay !== today) {
    world.lastExpansionCheckDay = today;
    const codes = [...new Set(Object.values(world.managers)
      .map(m => world.clubs[m.clubId]).filter(Boolean).map(c => c.country))];
    for (const code of codes) evaluateExpansion(world, code, nowMs, 'daily');
  }
  world.lastTickAt = iso(nowMs);
  stripDerived(world);
  return changed;
}

/* ---------- consultation des poules (réel si matérialisée, agrégat sinon) ---------- */
function browseLeague(world, manager, countryCode, division, group, nowMs) {
  const country = countryOf(countryCode);
  if (!country) throw new Error('Pays invalide');
  const divisions = divisionsOf(world, countryCode);
  if (!Number.isInteger(division) || division < 1 || division > divisions) throw new Error('Division invalide pour ce pays');
  if (!Number.isInteger(group) || group < 1 || group > groupsOf(division)) throw new Error('Poule invalide pour cette division');
  const pending = pendingExpansion(world, countryCode);
  const g = world.groups[groupKey(countryCode, division, group)];
  if (g) {
    return {
      country: countryCode, division, group, divisions, groups: groupsOf(division),
      pendingExpansion: pending,
      materialized: true, aggregate: false,
      baseThroughMd: g.baseThroughMd || 0,
      standings: standings(world, g).map(r => ({ ...r, me: manager ? r.clubId === manager.clubId : false })),
    };
  }
  return {
    country: countryCode, division, group, divisions, groups: groupsOf(division),
    pendingExpansion: pending,
    materialized: false, aggregate: true,
    standings: aggregateStandings(world, countryCode, division, group, nowMs),
  };
}

/* ---------- replay des matchs officiels déjà simulés ---------- */
function replayView(replay, elapsedMs) {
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
    /* Direct : autres matchs révélés à la même horloge serveur (offsets
       de points). Replay après match : synchronisés au nombre de points. */
    let revealed = pointsPlayed;
    if (elapsedMs != null && Array.isArray(om.pointOffsets)) {
      revealed = om.pointOffsets.filter(off => off <= elapsedMs).length;
    }
    const seq = (om.pointSeq || []).slice(0, revealed);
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
  const lastAction = actions[actions.length - 1];
  return {
    id: replay.id, type: replay.type, compLabel: replay.compLabel,
    opponentInfo: replay.opponentInfo, home: replay.home, away: replay.away,
    homeIdx: replay.homeIdx != null ? replay.homeIdx : 0,
    sets, setIndex: sets.length, score, setsWon,
    serving: serving === 0 ? 'home' : 'away',
    subsUsed: replay.subsUsed || 0, timeoutsUsed: replay.timeoutsUsed || 0,
    foreigners: replay.foreigners,
    onCourt: [...replay.lineup, replay.libero], bench: replay.bench,
    sides: replay.sides || null,
    court: lastAction && lastAction.court ? lastAction.court
      : (replay.actions[0] && replay.actions[0].court) || null,
    cursor: replay.cursor,
    journal: journal.slice(-80), otherScores, done,
    settings: replay.settings, replay: true, official: true,
  };
}
function startReplay(world, manager, type, nowMs) {
  /* Direct en cours : reprise à l'état réel de l'horloge serveur,
     quel que soit l'instant de (re)connexion. */
  const found = liveOfficialFor(world, manager, nowMs);
  if (found) {
    if (found.match.type === type) return liveView(world, found, manager, nowMs);
    throw new Error(`Match officiel en direct (${found.match.compLabel}) : aucun autre officiel ne peut démarrer avant sa fin.`);
  }
  const replay = (manager.replays || []).find(r => r.type === type && !r.watched)
    || (manager.replays || []).find(r => r.type === type);
  if (!replay) {
    const labels = { league: 'de ligue (19h00 UTC)', cup: 'de coupe (13h00 UTC)', continental1: 'continental (16h00 UTC)', continental2: 'continental (16h00 UTC)', playoff: 'de barrage (13h00 UTC)' };
    throw new Error(`Aucun match ${labels[type] || ''} en direct ni en replay pour le moment : le serveur lance automatiquement le direct à l'heure dite, avec ta tactique en place.`);
  }
  replay.cursor = 0;
  replay.watched = false;
  return replayView(replay);
}
function advanceReplay(world, manager, replayId, mode, nowMs) {
  const found = nowMs != null ? liveOfficialFor(world, manager, nowMs) : null;
  if (found && found.match.id === replayId) throw new Error(LIVE_LOCK_MESSAGE);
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
function skipReplay(world, manager, replayId, nowMs) {
  const found = nowMs != null ? liveOfficialFor(world, manager, nowMs) : null;
  if (found && found.match.id === replayId) throw new Error(LIVE_LOCK_MESSAGE);
  const replay = (manager.replays || []).find(r => r.id === replayId);
  if (!replay) throw new Error('Match introuvable');
  replay.cursor = replay.actions.length;
  replay.watched = true;
  return { match: replayView(replay), done: true, report: replay.report };
}

/* ---------- suppression de compte : le club redevient bot ----------
   Pendant un direct, le match figé continue pour le club redevenu bot ;
   aucun bookkeep manager ne lui est appliqué à la fin. */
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
  for (const m of Object.values(world.managers)) {
    m.friends = (m.friends || []).filter(id => id !== userId);
  }
  world.socialRequests = (world.socialRequests || [])
    .filter(r => r.fromUserId !== userId && r.toUserId !== userId);
  for (const loan of world.loans || []) {
    if (loan.status === 'pending' && loan.proposerUserId === userId) loan.status = 'refused';
  }
  if (club) { game.ensureBotManagerProfile(club.team); game.ensureStaff(club.team, true, club.team); }
  delete world.managers[userId];
  audit(world, null, 'account.delete', {});
}


/* =====================================================================
   POINTS 3-8 — monde en ligne : prêts entre managers, amis, profils,
   classement des managers, identité, analyse/cartes des replays.
   ===================================================================== */
function ensureWorldFeatures(world) {
  ensureWorldShape(world);
  if (!Array.isArray(world.loans)) world.loans = [];
  if (!Array.isArray(world.socialRequests)) world.socialRequests = [];
  for (const club of Object.values(world.clubs)) {
    game.ensureTeamIdentity(club.team);
    if (!club.ownerUserId) {
      game.ensureStaff(club.team, true, club.team);
      game.ensureBotManagerProfile(club.team);
    }
    for (const pl of club.team.squad || []) game.ensurePlayerIdentity(pl);
  }
  for (const a of world.auctions || []) if (a.player) game.ensurePlayerIdentity(a.player);
  for (const cg of world.contGroups || []) {
    for (const member of cg.members || []) {
      if (member.team) {
        game.ensureTeamIdentity(member.team);
        game.ensureStaff(member.team, true, member.team);
        game.ensureBotManagerProfile(member.team);
        for (const pl of member.team.squad || []) game.ensurePlayerIdentity(pl);
      }
    }
  }
  for (const manager of Object.values(world.managers)) {
    if (!Array.isArray(manager.friends)) manager.friends = [];
    if (!manager.priv.social) manager.priv.social = { managerName: manager.username, friends: [], requests: [] };
    manager.priv.social.managerName = manager.username;
    if (!Array.isArray(manager.priv.watchlist)) manager.priv.watchlist = [];
    /* Les prêts solo (indices d'équipes locaux) ne sont pas importés :
       les prêts en ligne vivent dans world.loans. */
    if (!manager.priv._onlineLoansCleared) {
      manager.priv.loans = [];
      manager.priv._loansSeeded = true;
      manager.priv._onlineLoansCleared = true;
    }
  }
  return world;
}
function loanView(world, loan, manager) {
  const myClubId = manager ? manager.clubId : null;
  return {
    ...loan,
    direction: loan.toClubId === myClubId ? 'in' : loan.fromClubId === myClubId ? 'out' : loan.direction,
    mine: loan.fromClubId === myClubId || loan.toClubId === myClubId,
    canRespond: loan.status === 'pending' && loan.respondClubId === myClubId,
    canRecall: loan.status === 'active' && loan.fromClubId === myClubId,
  };
}
function loansFor(world, manager) {
  ensureWorldFeatures(world);
  const loans = world.loans
    .filter(l => l.fromClubId === manager.clubId || l.toClubId === manager.clubId)
    .map(l => loanView(world, l, manager));
  return { loans, loanOffers: loans.filter(l => l.status === 'pending') };
}
function loanFakeState(world, lenderClub, borrowerClub) {
  return {
    club: { country: borrowerClub.country },
    teams: [borrowerClub.team, lenderClub.team],
    loans: world.loans, auctions: world.auctions,
  };
}
function validateWorldLoan(world, player, lenderClub, borrowerClub) {
  I.validateLoanMove(loanFakeState(world, lenderClub, borrowerClub), player,
    lenderClub.team, borrowerClub.team,
    { borrowerCountry: borrowerClub.country, lenderCountry: lenderClub.country });
}
function fixClubTactics(world, club, nowMs) {
  const ids = new Set(club.team.squad.map(p => p.id));
  const t = club.team.tactics;
  if (!t.lineup.every(id => ids.has(id)) || !ids.has(t.libero)
      || game.foreignersOnCourt(club.team.squad, t, club.country) > 3) {
    const a = game.assistantLineup(club.team.squad, club.country, t.system || '5-1');
    t.lineup = a.lineup; t.libero = a.libero;
  }
}
function executeWorldLoan(world, loan, nowMs) {
  const lender = world.clubs[loan.fromClubId];
  const borrower = world.clubs[loan.toClubId];
  if (!lender || !borrower) throw new Error('Club du prêt introuvable');
  const player = lender.team.squad.find(p => p.id === loan.playerId);
  validateWorldLoan(world, player, lender, borrower);
  lender.team.squad = lender.team.squad.filter(p => p.id !== player.id);
  borrower.team.squad.push(player);
  loan.status = 'active'; loan.wage = player.wage;
  fixClubTactics(world, lender, nowMs);
  fixClubTactics(world, borrower, nowMs);
  for (const club of [lender, borrower]) {
    if (club.ownerUserId) {
      notify(world, club.ownerUserId,
        `Prêt : ${player.name} rejoint ${borrower.team.name} pour ${loan.seasons} saison(s), salaire partagé ${loan.wageShare} % par l'emprunteur.`, nowMs);
    }
  }
  audit(world, loan.proposerUserId, 'loan.execute', { loan: loan.id, player: player.name });
  return loan;
}
function proposeLoanWorld(world, manager, input, nowMs) {
  ensureWorldFeatures(world);
  input = input || {};
  const seasons = clamp(parseInt(input.seasons) || 1, 1, 2);
  const wageShare = clamp(parseInt(input.wageShare == null ? 50 : input.wageShare), 0, 100);
  const myClub = managerClub(world, manager);
  let lender, borrower, player, direction;
  if (input.direction === 'in' || input.fromClubId) {
    lender = world.clubs[input.fromClubId];
    borrower = myClub; direction = 'in';
    if (!lender || lender.id === myClub.id) throw new Error('Club prêteur invalide');
    player = lender.team.squad.find(p => p.id === input.playerId);
    if (!player) throw new Error('Joueur introuvable chez le club prêteur');
  } else {
    lender = myClub; direction = 'out';
    borrower = world.clubs[input.toClubId];
    if (!borrower || borrower.id === myClub.id) throw new Error('Club emprunteur invalide');
    player = myClub.team.squad.find(p => p.id === input.playerId);
    if (!player) throw new Error('Joueur introuvable dans ton effectif');
  }
  validateWorldLoan(world, player, lender, borrower);
  const loan = {
    id: uid('loan'), playerId: player.id, playerName: player.name, pos: player.pos,
    age: player.age, nat: player.nat, rating: player.rating,
    direction, proposer: 'you', proposerUserId: manager.userId,
    fromClubId: lender.id, toClubId: borrower.id,
    fromClub: lender.team.name, toClub: borrower.team.name,
    respondClubId: direction === 'out' ? borrower.id : lender.id,
    seasons, seasonsLeft: seasons, wageShare, wage: player.wage,
    status: 'pending', reason: null,
    createdSeason: world.season, returnSeason: world.season + seasons,
    createdAt: iso(nowMs),
  };
  world.loans.push(loan);
  const other = direction === 'out' ? borrower : lender;
  if (other.ownerUserId) {
    notify(world, other.ownerUserId,
      `Offre de prêt : ${player.name} (${player.age} ans, ${player.pos}) — ${lender.team.name} → ${borrower.team.name}, ${seasons} saison(s), ${wageShare} % du salaire par l'emprunteur. À accepter ou refuser.`, nowMs);
  } else {
    /* Club bot : décision rationnelle immédiate. */
    let accept, reason;
    if (direction === 'out') {
      const d = I.botLoanDecision(loanFakeState(world, lender, borrower), player, borrower.team, wageShare);
      accept = d.accept; reason = d.reason;
    } else {
      accept = wageShare >= 40 && player.rating <= game.botLevel(lender.team) + 6;
      reason = accept ? 'playing-time' : 'lender-refused';
    }
    loan.reason = reason;
    if (accept) executeWorldLoan(world, loan, nowMs);
    else loan.status = 'rejected';
  }
  audit(world, manager.userId, 'loan.propose', { loan: loan.id, direction, status: loan.status });
  return loanView(world, loan, manager);
}
function respondLoanWorld(world, manager, loanId, accept, nowMs) {
  ensureWorldFeatures(world);
  const loan = world.loans.find(l => l.id === loanId);
  if (!loan) throw new Error('Offre de prêt introuvable');
  if (loan.status !== 'pending') throw new Error('Offre de prêt déjà traitée');
  if (loan.respondClubId !== manager.clubId) throw new Error('Cette offre ne t\u2019est pas adressée');
  if (!accept) {
    loan.status = 'refused'; loan.reason = 'refused-by-manager';
    const proposer = world.managers[loan.proposerUserId];
    if (proposer) notify(world, proposer.userId, `Prêt refusé pour ${loan.playerName}.`, nowMs);
    return loanView(world, loan, manager);
  }
  executeWorldLoan(world, loan, nowMs);
  return loanView(world, loan, manager);
}
function recallLoanWorld(world, manager, loanId, nowMs) {
  ensureWorldFeatures(world);
  const loan = world.loans.find(l => l.id === loanId);
  if (!loan || loan.status !== 'active' || loan.fromClubId !== manager.clubId) {
    throw new Error('Rappel impossible : prêt sortant actif introuvable');
  }
  const lender = world.clubs[loan.fromClubId];
  const borrower = world.clubs[loan.toClubId];
  const player = borrower && borrower.team.squad.find(p => p.id === loan.playerId);
  if (!player) throw new Error('Joueur prêté introuvable');
  if (lender.team.squad.length >= 18) throw new Error('Effectif plein (18 maximum) : rappel impossible');
  if (borrower.team.squad.length <= 12) throw new Error('Effectif emprunteur trop court pour un rappel');
  borrower.team.squad = borrower.team.squad.filter(p => p.id !== player.id);
  lender.team.squad.push(player);
  loan.status = 'recalled';
  fixClubTactics(world, lender, nowMs);
  fixClubTactics(world, borrower, nowMs);
  if (borrower.ownerUserId) notify(world, borrower.ownerUserId, `Rappel de prêt : ${player.name} repart à ${lender.team.name}.`, nowMs);
  audit(world, manager.userId, 'loan.recall', { loan: loan.id, player: player.name });
  return loanView(world, loan, manager);
}
function loanWageAdjustmentWorld(world, clubId) {
  let adj = 0;
  for (const loan of (world.loans || []).filter(l => l.status === 'active')) {
    const share = clamp(loan.wageShare == null ? 50 : loan.wageShare, 0, 100) / 100;
    if (loan.fromClubId === clubId) adj += Math.round((loan.wage || 0) * (1 - share));
    if (loan.toClubId === clubId) adj -= Math.round((loan.wage || 0) * (1 - share));
  }
  return adj;
}
function processWorldLoansSeasonEnd(world, nowMs) {
  ensureWorldFeatures(world);
  const returned = [];
  for (const loan of world.loans.filter(l => l.status === 'active')) {
    loan.seasonsLeft = (loan.seasonsLeft == null ? loan.seasons : loan.seasonsLeft) - 1;
    if (loan.seasonsLeft > 0) continue;
    const lender = world.clubs[loan.fromClubId];
    const borrower = world.clubs[loan.toClubId];
    const player = borrower && borrower.team.squad.find(p => p.id === loan.playerId);
    if (!lender || !borrower || !player) { loan.status = 'returned'; continue; }
    if (lender.team.squad.length >= 18 || borrower.team.squad.length <= 12) {
      loan.seasonsLeft = 1; loan.reason = 'return-postponed-squad-size'; continue;
    }
    borrower.team.squad = borrower.team.squad.filter(p => p.id !== player.id);
    lender.team.squad.push(player);
    loan.status = 'returned';
    returned.push(loan);
    if (lender.ownerUserId) notify(world, lender.ownerUserId, `Fin de prêt : ${player.name} revient à ${lender.team.name}.`, nowMs);
  }
  return returned;
}
/* Clubs empruntables/prêteurs visibles (marché des prêts) : clubs
   matérialisés du pays avec leurs jeunes. */
function loanClubsView(world, manager) {
  ensureWorldFeatures(world);
  const myClub = managerClub(world, manager);
  return Object.values(world.clubs)
    .filter(c => (c.country === myClub.country || c.ownerUserId) && c.id !== myClub.id)
    .map(c => ({
      clubId: c.id, club: c.team.name, division: c.division, group: c.group,
      human: !!c.ownerUserId,
      manager: c.ownerUserId && world.managers[c.ownerUserId] ? world.managers[c.ownerUserId].username : null,
      squadSize: c.team.squad.length,
      crest: c.team.identity.crest, identity: c.team.identity,
      youngPlayers: c.team.squad.filter(p => p.age <= 24).map(p => ({
        id: p.id, name: p.name, pos: p.pos, age: p.age, nat: p.nat,
        rating: p.rating, wage: p.wage, traits: p.traits,
        potentialEstimate: game.potentialEstimate(p,
          manager.priv.staff && manager.priv.staff.scout ? manager.priv.staff.scout.level : 1),
      })),
    }));
}

/* ---- Social en ligne : profils, amis, classement pays ---- */
function managerProfileWorld(world, manager) {
  const club = managerClub(world, manager);
  game.ensureTeamIdentity(club.team);
  const group = world.groups[groupKey(club.country, club.division, club.group)];
  const row = group ? standings(world, group).find(r => r.clubId === club.id) : null;
  const profile = {
    id: manager.userId, userId: manager.userId, username: manager.username,
    bot: false, club: club.team.name, clubId: club.id, country: club.country,
    division: club.division, group: club.group,
    seasons: manager.priv.manager ? manager.priv.manager.seasons : 0,
    titles: manager.priv.manager ? manager.priv.manager.titles : 0,
    cupWins: manager.priv.manager ? manager.priv.manager.cupWins : 0,
    promotions: manager.priv.manager ? manager.priv.manager.promotions : 0,
    wins: manager.priv.manager ? manager.priv.manager.wins : 0,
    losses: manager.priv.manager ? manager.priv.manager.losses : 0,
    trophies: manager.priv.trophies || [],
    leaguePts: row ? row.pts : 0, leaguePos: row ? row.pos : null,
    crest: club.team.identity.crest, identity: club.team.identity,
  };
  profile.score = game.managerScore(profile, profile.leaguePts);
  return profile;
}
function botProfileWorld(world, club) {
  const prof = game.ensureBotManagerProfile(club.team);
  const group = world.groups[groupKey(club.country, club.division, club.group)];
  const row = group ? standings(world, group).find(r => r.clubId === club.id) : null;
  const profile = {
    ...prof, clubId: club.id, country: club.country, division: club.division,
    group: club.group, leaguePts: row ? row.pts : 0, leaguePos: row ? row.pos : null,
    crest: club.team.identity.crest, identity: club.team.identity,
  };
  profile.score = game.managerScore(profile, profile.leaguePts);
  return profile;
}
function socialFor(world, manager) {
  ensureWorldFeatures(world);
  const myClub = managerClub(world, manager);
  const ranking = [];
  for (const m of Object.values(world.managers)) {
    const club = managerClub(world, m);
    if (!club || club.country !== myClub.country) continue;
    ranking.push({ ...managerProfileWorld(world, m), me: m.userId === manager.userId });
  }
  for (const club of Object.values(world.clubs)) {
    if (club.country !== myClub.country || club.ownerUserId) continue;
    ranking.push({ ...botProfileWorld(world, club), me: false });
  }
  /* Managers bots des divisions non matérialisées du pays : agrégat
     déterministe vivant (points selon journées jouées), comme en solo. */
  const country = countryOf(myClub.country);
  const played = Math.min(18, world.mdPlayed || 0);
  for (let i = 0; i < 24; i++) {
    const division = 1 + (i % country.divisions);
    const r = seededRng(`countrymgr-${myClub.country}-${i}`);
    const clubName = withSeed(`countryclub-${myClub.country}-${i}`,
      () => I.botClubName(new Set(Object.values(world.clubs).map(c => c.team.name))));
    const fakeTeam = { name: clubName, country: myClub.country,
      color1: ['#c9a227', '#1d4ed8', '#b91c1c', '#047857', '#6d28d9'][i % 5],
      color2: '#0d1220', jersey: i % 6, division };
    game.ensureTeamIdentity(fakeTeam);
    const prof = game.ensureBotManagerProfile(fakeTeam);
    const leaguePts = Math.round(played * (0.6 + r() * 2.2));
    const row = { ...prof, id: `botmgr-country-${myClub.country}-${i}`,
      club: clubName, country: myClub.country, division,
      group: 1 + Math.floor(r() * groupsOf(division)),
      leaguePts, leaguePos: null, me: false, aggregate: true,
      crest: fakeTeam.identity.crest, identity: fakeTeam.identity };
    row.score = game.managerScore(row, leaguePts);
    ranking.push(row);
  }
  ranking.sort((a, b) => b.score - a.score || a.username.localeCompare(b.username));
  ranking.forEach((r, i) => { r.rank = i + 1; });
  const byId = Object.fromEntries(ranking.map(r => [r.id, r]));
  const friends = (manager.friends || [])
    .map(id => world.managers[id] ? { ...managerProfileWorld(world, world.managers[id]), me: false } : byId[id])
    .filter(Boolean);
  const requests = world.socialRequests
    .filter(r => r.fromUserId === manager.userId || r.toUserId === manager.userId)
    .map(r => ({
      ...r,
      direction: r.fromUserId === manager.userId ? 'outgoing' : 'incoming',
      profile: world.managers[r.fromUserId === manager.userId ? r.toUserId : r.fromUserId]
        ? managerProfileWorld(world, world.managers[r.fromUserId === manager.userId ? r.toUserId : r.fromUserId])
        : null,
    }));
  return {
    profile: { ...managerProfileWorld(world, manager), me: true },
    friends, requests, managerRanking: ranking, country: myClub.country,
  };
}
function requestFriendWorld(world, manager, target, nowMs) {
  ensureWorldFeatures(world);
  const targetManager = world.managers[target]
    || Object.values(world.managers).find(m => m.username.toLowerCase() === String(target || '').toLowerCase());
  if (!targetManager) throw new Error('Manager introuvable');
  if (targetManager.userId === manager.userId) throw new Error('Tu ne peux pas t\u2019ajouter toi-même');
  if ((manager.friends || []).includes(targetManager.userId)) throw new Error('Déjà ami');
  if (world.socialRequests.some(r => r.status === 'pending'
      && ((r.fromUserId === manager.userId && r.toUserId === targetManager.userId)
        || (r.fromUserId === targetManager.userId && r.toUserId === manager.userId)))) {
    throw new Error('Demande déjà en attente');
  }
  const req = {
    id: uid('friend'), fromUserId: manager.userId, toUserId: targetManager.userId,
    fromUsername: manager.username, toUsername: targetManager.username,
    status: 'pending', at: iso(nowMs),
  };
  world.socialRequests.push(req);
  notify(world, targetManager.userId, `${manager.username} te demande en ami.`, nowMs);
  audit(world, manager.userId, 'social.friendRequest', { to: targetManager.username });
  return { request: req, social: socialFor(world, manager) };
}
function respondFriendWorld(world, manager, requestId, accept, nowMs) {
  ensureWorldFeatures(world);
  const req = world.socialRequests.find(r => r.id === requestId);
  if (!req) throw new Error('Demande d\u2019ami introuvable');
  if (req.status !== 'pending') throw new Error('Demande déjà traitée');
  if (req.toUserId !== manager.userId) throw new Error('Cette demande ne t\u2019est pas adressée');
  req.status = accept ? 'accepted' : 'refused';
  req.respondedAt = iso(nowMs);
  if (accept) {
    const other = world.managers[req.fromUserId];
    if (!manager.friends.includes(req.fromUserId)) manager.friends.push(req.fromUserId);
    if (other && !other.friends.includes(manager.userId)) other.friends.push(manager.userId);
    if (other) notify(world, other.userId, `${manager.username} a accepté ta demande d'ami.`, nowMs);
  }
  audit(world, manager.userId, 'social.friendRespond', { accept: !!accept });
  return { request: req, social: socialFor(world, manager) };
}
function removeFriendWorld(world, manager, targetUserId) {
  ensureWorldFeatures(world);
  manager.friends = (manager.friends || []).filter(id => id !== targetUserId);
  const other = world.managers[targetUserId];
  if (other) other.friends = (other.friends || []).filter(id => id !== manager.userId);
  return socialFor(world, manager);
}
function updateClubIdentityWorld(world, manager, input, nowMs) {
  ensureWorldFeatures(world);
  const club = managerClub(world, manager);
  game.ensureTeamIdentity(club.team);
  club.team.identity = game.sanitizeIdentity(input, club.team.identity);
  club.team.color1 = club.team.identity.kits.home.primary;
  club.team.color2 = club.team.identity.kits.home.secondary;
  club.team.jersey = club.team.identity.kits.home.style;
  audit(world, manager.userId, 'club.identity', {});
  return club.team.identity;
}
function analysisFor(world, manager, id) {
  const replay = id ? (manager.replays || []).find(r => r.id === id || r.matchId === id)
    : (manager.replays || [])[0];
  if (!replay) throw new Error('Analyse introuvable');
  const level = manager.priv.staff && manager.priv.staff.analyst
    ? manager.priv.staff.analyst.level : 1;
  return {
    analysis: replay.analysis || game.analyzeMatch(replay, { analystLevel: level }),
    resultCard: replay.resultCard || game.resultCardData(replay, { manager: manager.username }),
  };
}

module.exports = {
  createWorld, tick, joinWorld, migrateLocal, removeManager,
  assemble, stripDerived, publicStateFor, ensureDailyShared,
  placeBid, listPlayer, browseLeague, coefficientTable,
  startReplay, advanceReplay, skipReplay, replayView,
  standings, groupKey, managerClub, nextEvent, seasonEvents, kickoffMs,
  withClock, countryOf, audit,
  /* Pyramide dynamique + direct temps réel */
  ensureWorldShape, divisionsOf, groupsOf, divBase, pendingExpansion,
  bestBotCandidate, aggregateStandings, saturationOf, evaluateExpansion,
  touchLogin, liveOfficialFor, liveSummaryFor, liveView, assertNoLiveOfficial,
  advanceLive, applyLiveTactics, replayDetail,
  LIVE_LOCK_MESSAGE, ACTIVE_WINDOW_MS, EXPANSION_RATIO,
  /* points 3-8 */
  ensureWorldFeatures, loansFor, proposeLoanWorld, respondLoanWorld,
  recallLoanWorld, loanClubsView, loanWageAdjustmentWorld,
  processWorldLoansSeasonEnd, socialFor, requestFriendWorld,
  respondFriendWorld, removeFriendWorld, managerProfileWorld,
  updateClubIdentityWorld, analysisFor,
};
