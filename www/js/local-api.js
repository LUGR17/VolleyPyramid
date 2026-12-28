'use strict';
/* Volley Pyramid (app) — couche locale : remplace le serveur du site.
   Aucun compte, aucun réseau : la partie est sauvegardée sur l'appareil
   (localStorage, persistant dans la WebView Capacitor). Le jeu est hors ligne.
   Les endpoints /api/* ci-dessous forment le contrat que le futur serveur
   distant devra implémenter à l'identique (voir la couche api() dans app.js,
   bascule via window.VP_SERVER_URL / réglage « vp-server-url », repli local).
   Toutes les règles métier vivent dans le moteur (window.VPGame) : cette
   couche ne fait que router, persister et remonter les erreurs telles quelles. */
(function () {
  const game = window.VPGame;
  const KEY = 'vp-save-v1';
  const MATCH_TYPES = ['league', 'cup', 'continental1', 'continental2', 'playoff', 'friendly'];
  let cache = undefined; // undefined = pas encore lu, null = pas de partie

  function load() {
    if (cache !== undefined) return cache;
    try {
      const raw = localStorage.getItem(KEY);
      cache = raw ? JSON.parse(raw) : null;
    } catch (e) { cache = null; }
    if (cache && (!cache.club || !Array.isArray(cache.teams))) cache = null; // sauvegarde illisible
    if (cache) {
      /* Migration des anciennes parties (schéma v1 -> v2) puis rattrapage
         quotidien : récompense de connexion, objectifs, résumé d'absence,
         matchs en retard simulés. Idempotent côté moteur. */
      try { game.migrate(cache); game.ensureDaily(cache); } catch (e) { /* partie conservée telle quelle */ }
    }
    return cache;
  }
  function save() {
    try {
      if (cache) localStorage.setItem(KEY, JSON.stringify(cache));
      else localStorage.removeItem(KEY);
    } catch (e) { /* stockage plein/indisponible : la partie continue en mémoire */ }
  }
  function needState() {
    const s = load();
    if (!s) throw new Error('Crée d\'abord ton club');
    return s;
  }
  const pub = s => game.publicState(s);

  async function handle(path, body) {
    body = body || {};
    const [p, qs] = String(path).split('?');
    const q = new URLSearchParams(qs || '');

    if (p === '/api/countries') return { countries: game.COUNTRIES };
    if (p === '/api/me') {
      const s = load(); save(); // persiste migration + rattrapage quotidien
      return { user: { username: 'Manager' }, state: s ? pub(s) : null };
    }
    if (p === '/api/reset') { cache = null; save(); return { ok: true }; }
    if (p === '/api/club') {
      if (load()) throw new Error('Club déjà créé');
      const name = String(body.name || '').trim();
      if (name.length < 3 || name.length > 32) throw new Error('Nom du club : 3 à 32 caractères');
      if (!/^#[0-9a-fA-F]{6}$/.test(body.color1 || '') || !/^#[0-9a-fA-F]{6}$/.test(body.color2 || ''))
        throw new Error('Choisis 2 couleurs');
      const jersey = Math.max(0, Math.min(5, parseInt(body.jersey, 10) || 0));
      cache = game.createGame({ name, country: body.country, color1: body.color1, color2: body.color2, jersey, identity: body.identity });
      save();
      return { state: pub(cache) };
    }

    const state = needState();
    /* Officiels horloge : démarrage auto au coup d'envoi et reprise à
       l'état réel à chaque requête — sauf advance/skip/tactics du match,
       qui doivent recevoir les actions dues sans les consommer ici. */
    if (!['/api/match/advance', '/api/match/skip', '/api/match/tactics'].includes(p)) {
      try { game.syncOfficialMatches(state, Date.now()); } catch (e) { /* état conservé */ }
    }
    let result;
    if (p === '/api/state') result = { state: pub(state) };
    else if (p === '/api/coefficients') result = { coefficients: { continent: state.coefficients.continent, table: game.coefficientTable(state), champions: state.continentalChampions } };
    else if (p === '/api/mark-seen' || p === '/api/markSeen') { game.markSeen(state); result = { ok: true, state: pub(state) }; }
    else if (p === '/api/tactics') {
      /* Pendant un officiel en direct : feuille appliquée au prochain
         point (changements comptés) + tactique du club pour la suite. */
      const live = state.liveMatch && !state.liveMatch.done && game.isOfficialType(state.liveMatch.type)
        ? state.liveMatch : null;
      if (live) {
        const trial = { club: state.club, teams: [JSON.parse(JSON.stringify(state.teams[0]))] };
        game.applyTactics(trial, body);
        game.matchTactics(state, live, {
          lineupFull: { lineup: body.lineup, libero: body.libero },
          settings: { system: body.system, k1: body.k1, k2: body.k2 },
        });
      }
      game.applyTactics(state, body);
      result = { state: pub(state), ...(live ? { match: game.matchView(state, live) } : {}) };
    }
    else if (p === '/api/assistant') {
      const t = state.teams[0].tactics;
      const system = (body.system === '5-1' || body.system === '6-2') ? body.system : t.system;
      const a = game.assistantLineup(state.teams[0].squad, state.club.country, system);
      const live = state.liveMatch && !state.liveMatch.done && game.isOfficialType(state.liveMatch.type)
        ? state.liveMatch : null;
      if (live) {
        game.matchTactics(state, live, {
          lineupFull: { lineup: a.lineup, libero: a.libero }, settings: { system },
        });
      }
      t.system = system; t.lineup = a.lineup; t.libero = a.libero;
      result = { state: pub(state), ...(live ? { match: game.matchView(state, live) } : {}) };
    }
    else if (p === '/api/train') { const message = game.train(state, body.axis); result = { state: pub(state), message }; }
    else if (p === '/api/sponsor') { const sponsor = game.acceptSponsor(state, body.id || body.offerId); result = { state: pub(state), sponsor }; }
    else if (p === '/api/contract/renew') {
      const r = game.renewContract(state, body.playerId, body.seasons);
      result = { state: pub(state), result: r };
    }
    else if (p === '/api/academy/promote') {
      const player = game.promoteYouth(state, body.youthId || body.playerId);
      result = { state: pub(state), player: { id: player.id, name: player.name, pos: player.pos } };
    }
    else if (p === '/api/academy/upgrade') { const r = game.upgradeAcademy(state); result = { state: pub(state), result: r }; }
    else if (p === '/api/stadium/upgrade') { const r = game.upgradeStadium(state); result = { state: pub(state), result: r }; }
    else if (p === '/api/stat/buy') {
      const r = game.buyStatPoint(state, body.playerId, body.attr, body.points);
      result = { state: pub(state), result: r };
    }
    else if (p === '/api/market/bid') {
      game.placeBid(state, body.auctionId, Number(body.amount) || 0);
      result = { state: pub(state) };
    }
    else if (p === '/api/market/list') {
      const auction = game.sellPlayer(state, body.playerId);
      const price = Math.round(Number(body.price) || 0);
      if (price >= 500) auction.price = price; // prix de départ choisi par le manager
      result = { state: pub(state), auctionId: auction.id };
    }
    else if (p === '/api/match/start') {
      const type = body.type || 'friendly';
      if (!MATCH_TYPES.includes(type)) throw new Error('Type de match inconnu : ' + type);
      if (state.liveMatch && !state.liveMatch.done) {
        if (state.liveMatch.type === type) result = { match: game.matchView(state, state.liveMatch) };
        else throw new Error('Un match est déjà en cours (' + (state.liveMatch.compLabel || state.liveMatch.type) + ')');
      } else {
        const match = game.startMatch(state, type);
        result = { match: game.matchView(state, match), done: match.done, report: match.done ? match.report : undefined };
        if (match.done) state.liveMatch = null;
      }
    }
    else if (p === '/api/replay') {
      const replay = (state.replays || []).find(r => r.id === q.get('id'));
      if (!replay) throw new Error('Replay introuvable');
      result = { replay: { ...replay,
        analysis: replay.analysis || game.analyzeForState(state, replay),
        resultCard: replay.resultCard || game.resultCardData(replay) } };
    }
    else if (p === '/api/match/advance') {
      const match = state.liveMatch;
      if (!match || match.id !== body.matchId) {
        /* Amical interrompu par un coup d'envoi officiel simultané :
           basculer l'UI sur le direct officiel. */
        try { game.syncOfficialMatches(state, Date.now()); } catch (e) {}
        if (state.liveMatch && !state.liveMatch.done && game.isOfficialType(state.liveMatch.type)) {
          result = { interrupted: true, actions: [], match: game.matchView(state, state.liveMatch), done: false };
        } else throw new Error('Match introuvable');
      } else {
        /* Officiel : seules les actions dues à l'horloge sont révélées,
           quel que soit le mode demandé (aucune avance rapide). */
        const r = game.advanceMatch(state, match, body.mode === 'point' ? 'point' : 'action');
        result = { actions: r.actions, match: game.matchView(state, match), done: r.done,
          report: r.report, nextActionAt: r.nextActionAt, serverNow: r.serverNow };
        if (r.done) state.liveMatch = null;
      }
    }
    else if (p === '/api/match/skip') {
      const match = state.liveMatch;
      if (!match || match.id !== body.matchId) {
        const replay = (state.replays || []).find(r => r.id === body.matchId);
        if (replay) result = { done: true, report: replay.report, replayId: replay.id };
        else throw new Error('Match introuvable');
      } else {
        /* Officiel en direct : le moteur rejette (impossible de passer). */
        const r = game.skipMatch(state, match);
        result = { match: game.matchView(state, match), done: true, report: r.report };
        state.liveMatch = null;
      }
    }
    else if (p === '/api/match/tactics') {
      const match = state.liveMatch;
      if (!match || match.id !== body.matchId) throw new Error('Match introuvable');
      const journalBefore = match.journal.length;
      game.matchTactics(state, match, body);
      result = { match: game.matchView(state, match), done: match.done, actions: [],
        journalNote: match.journal.length > journalBefore ? match.journal[match.journal.length - 1] : null,
        report: match.done ? match.report : undefined };
      if (match.done) state.liveMatch = null;
    }
    /* ---- Points 3-8 : analyse, staff, marché, identité, social ---- */
    else if (p === '/api/analysis' || p === '/api/match/analysis') {
      const id = q.get('id') || body.id || body.replayId || body.matchId;
      const replay = id ? (state.replays || []).find(r => r.id === id) : (state.replays || [])[state.replays.length - 1];
      if (replay) {
        result = { analysis: replay.analysis || game.analyzeForState(state, replay),
          resultCard: replay.resultCard || game.resultCardData(replay) };
      } else if (!id && state.lastMatchAnalysis) {
        result = { analysis: state.lastMatchAnalysis, resultCard: state.lastResultCard };
      } else throw new Error('Analyse introuvable');
    }
    else if (p === '/api/staff') {
      result = { staff: state.staff, staffMarket: game.staffMarketView(state),
        effects: game.staffEffects(state.staff) };
    }
    else if (p === '/api/staff/hire') {
      const r = game.hireStaff(state, body.candidateId || body.id);
      result = { state: pub(state), result: r };
    }
    else if (p === '/api/staff/sector') {
      const r = game.setPreparerSector(state, body.sector);
      result = { state: pub(state), result: r };
    }
    else if (p === '/api/market') {
      const filters = { ...Object.fromEntries(q.entries()), ...body };
      result = { market: game.marketView(state, filters) };
    }
    else if (p === '/api/market/watch' || p === '/api/watchlist/toggle') {
      const r = game.toggleWatch(state, body.auctionId || body.id);
      result = { state: pub(state), ...r };
    }
    else if (p === '/api/watchlist') {
      result = { watchlist: game.watchlistView(state) };
    }
    else if (p === '/api/loans') {
      result = { loans: state.loans || [],
        loanOffers: (state.loans || []).filter(l => l.status === 'pending') };
    }
    else if (p === '/api/loans/propose') {
      const loan = game.proposeLoan(state, body);
      result = { state: pub(state), loan };
    }
    else if (p === '/api/loans/respond') {
      const loan = game.respondLoan(state, body.loanId || body.id, body.accept !== false);
      result = { state: pub(state), loan };
    }
    else if (p === '/api/loans/recall') {
      const loan = game.recallLoan(state, body.loanId || body.id);
      result = { state: pub(state), loan };
    }
    else if (p === '/api/club/identity') {
      const identity = game.updateClubIdentity(state, body.identity || body);
      result = { state: pub(state), identity };
    }
    else if (p === '/api/social' || p === '/api/social/ranking') {
      result = { social: game.socialView(state) };
    }
    else if (p === '/api/social/friend') {
      const r = game.requestFriend(state, body.managerId || body.id);
      result = { state: pub(state), ...r };
    }
    else if (p === '/api/social/friend/remove') {
      result = { state: pub(state), social: game.removeFriend(state, body.managerId || body.id) };
    }
    else if (p === '/api/result-card') {
      const id = q.get('id') || body.id;
      const replay = id ? (state.replays || []).find(r => r.id === id) : null;
      if (replay) result = { resultCard: replay.resultCard || game.resultCardData(replay) };
      else if (state.lastResultCard) result = { resultCard: state.lastResultCard };
      else throw new Error('Carte de résultat introuvable');
    }
    else if (p === '/api/league') {
      result = game.browseLeague(state, q.get('country') || state.club.country, q.get('division'), q.get('group'));
    }
    else throw new Error('Route inconnue : ' + p);
    save();
    return result;
  }

  window.VPLocalAPI = { handle, _resetCacheForTests: () => { cache = undefined; } };
})();
