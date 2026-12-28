'use strict';
/* Volley Pyramid (app) — couche locale : remplace le serveur du site.
   Aucun compte, aucun réseau : la partie est sauvegardée sur l'appareil
   (localStorage, persistant dans la WebView Capacitor). Le jeu est hors ligne. */
(function () {
  const game = window.VPGame;
  const KEY = 'vp-save-v1';
  let cache = undefined; // undefined = pas encore lu, null = pas de partie

  function load() {
    if (cache !== undefined) return cache;
    try {
      const raw = localStorage.getItem(KEY);
      cache = raw ? JSON.parse(raw) : null;
    } catch (e) { cache = null; }
    if (cache) { try { game.ensureDaily(cache); } catch (e) {} }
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

  async function handle(path, body) {
    body = body || {};
    const [p, qs] = String(path).split('?');
    const q = new URLSearchParams(qs || '');

    if (p === '/api/countries') return { countries: game.COUNTRIES };
    if (p === '/api/me') {
      const s = load(); save();
      return { user: { username: 'Manager' }, state: s ? game.publicState(s) : null };
    }
    if (p === '/api/reset') { cache = null; save(); return { ok: true }; }
    if (p === '/api/club') {
      if (load()) throw new Error('Club déjà créé');
      const name = String(body.name || '').trim();
      if (name.length < 3 || name.length > 32) throw new Error('Nom du club : 3 à 32 caractères');
      if (!/^#[0-9a-fA-F]{6}$/.test(body.color1 || '') || !/^#[0-9a-fA-F]{6}$/.test(body.color2 || ''))
        throw new Error('Choisis 2 couleurs');
      const jersey = Math.max(0, Math.min(5, parseInt(body.jersey, 10) || 0));
      cache = game.createGame({ name, country: body.country, color1: body.color1, color2: body.color2, jersey });
      save();
      return { state: game.publicState(cache) };
    }

    const state = needState();
    let result;
    if (p === '/api/state') result = { state: game.publicState(state) };
    else if (p === '/api/tactics') { game.applyTactics(state, body); result = { state: game.publicState(state) }; }
    else if (p === '/api/assistant') {
      const t = state.teams[0].tactics;
      const a = game.assistantLineup(state.teams[0].squad, state.club.country, t.system);
      t.lineup = a.lineup; t.libero = a.libero;
      result = { state: game.publicState(state) };
    }
    else if (p === '/api/train') { const message = game.train(state, body.axis); result = { state: game.publicState(state), message }; }
    else if (p === '/api/sponsor') {
      const offer = state.sponsorOffers.find(o => o.id === body.id);
      if (!offer) throw new Error('Offre introuvable');
      state.sponsor = offer; state.budget += offer.amount;
      state.news.unshift(`Sponsor signé : ${offer.name} (+${offer.amount} €).`);
      result = { state: game.publicState(state) };
    }
    else if (p === '/api/market/bid') {
      const a = state.auctions.find(x => x.id === body.auctionId && !x.done);
      if (!a) throw new Error('Enchère terminée');
      if (a.mine) throw new Error('Tu ne peux pas enchérir sur ton propre joueur');
      const amount = Math.round(Number(body.amount) || 0);
      const min = Math.max(a.price, Math.ceil(a.currentBid * 1.03));
      if (amount < min) throw new Error(`Enchère minimum : ${min} €`);
      if (amount > state.budget) throw new Error('Budget insuffisant');
      a.currentBid = amount; a.leader = 'you';
      a.bids.push({ by: 'you', amount, at: new Date().toISOString() });
      result = { state: game.publicState(state) };
    }
    else if (p === '/api/market/list') {
      const player = state.teams[0].squad.find(x => x.id === body.playerId);
      if (!player) throw new Error('Joueur introuvable');
      if (state.auctions.some(a => a.mine && !a.done && a.player.id === player.id)) throw new Error('Déjà en vente');
      const price = Math.max(500, Math.round(Number(body.price) || player.value * 0.6));
      state.auctions.push({
        id: Math.random().toString(36).slice(2, 10), player, seller: state.club.name,
        price, currentBid: 0, leader: null,
        endsAt: new Date(Date.now() + 12 * 3600 * 1000).toISOString(), bids: [], mine: true, done: false,
      });
      result = { state: game.publicState(state) };
    }
    else if (p === '/api/match/start') {
      if (state.liveMatch && !state.liveMatch.done) {
        if (state.liveMatch.type === body.type) result = { match: game.matchView(state, state.liveMatch) };
        else throw new Error('Un match est déjà en cours');
      } else {
        const match = game.startMatch(state, body.type === 'league' ? 'league' : 'friendly');
        result = { match: game.matchView(state, match) };
      }
    }
    else if (p === '/api/match/advance') {
      const match = state.liveMatch;
      if (!match || match.id !== body.matchId) throw new Error('Match introuvable');
      const r = game.advanceMatch(state, match, body.mode === 'point' ? 'point' : 'action');
      result = { actions: r.actions, match: game.matchView(state, match), done: r.done, report: r.report };
      if (r.done) state.liveMatch = null;
    }
    else if (p === '/api/match/skip') {
      const match = state.liveMatch;
      if (!match || match.id !== body.matchId) throw new Error('Match introuvable');
      const r = game.skipMatch(state, match);
      result = { match: game.matchView(state, match), done: true, report: r.report };
      state.liveMatch = null;
    }
    else if (p === '/api/match/tactics') {
      const match = state.liveMatch;
      if (!match || match.id !== body.matchId) throw new Error('Match introuvable');
      game.matchTactics(state, match, body);
      result = { match: game.matchView(state, match) };
    }
    else if (p === '/api/league') {
      result = game.browseLeague(state, q.get('country') || state.club.country, q.get('division'), q.get('group'));
    }
    else throw new Error('Route inconnue');
    save();
    return result;
  }

  window.VPLocalAPI = { handle, _resetCacheForTests: () => { cache = undefined; } };
})();
