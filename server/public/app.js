'use strict';
/* Net Ascent — client web (vanilla JS, aucun framework) */

/* ================= i18n ================= */
const I18N = {
fr:{
  tagline:"Le manager de volley en ligne. Crée ton club, grimpe la pyramide des divisions et deviens le meilleur manager du monde.",
  fCountries:"pays au choix", fCountriesD:"Choisis ton pays, ta division de départ et construis ta dynastie.",
  fDiv:"équipes par division", fDivD:"Promotions et relégations chaque saison de 3 semaines, en aller-retour.",
  fMatch:"UTC, chaque jour", fMatchD:"Un match de ligue par jour, en direct, point par point, action par action.",
  fAuction:"Enchères", fAuctionD:"Recrute et vends tes joueurs aux enchères contre de vrais managers et des bots.",
  login:"Connexion", register:"Inscription", username:"Pseudo", password:"Mot de passe",
  playNow:"Commencer immédiatement", haveAccount:"J'ai déjà un compte", noAccount:"Pas encore de compte ?",
  logout:"Déconnexion", loading:"Chargement…",
  createClub:"Crée ton club", createClubSub:"Choisis ton pays, tes couleurs et ton maillot. Tu démarres au bas de la pyramide : à toi de grimper.",
  continent:"Continent", country:"Pays", clubName:"Nom du club", clubNamePh:"Ex. Les Aigles de Lyon",
  color1:"Couleur principale", color2:"Couleur secondaire", jerseyStyle:"Style de maillot",
  j0:"Uni", j1:"Rayures verticales", j2:"Rayures horizontales", j3:"Diagonale", j4:"Moitié-moitié", j5:"Chevron V",
  createBtn:"Créer mon club",
  tabMatch:"Match", tabSquad:"Effectif", tabTactics:"Tactique", tabLeague:"Ligue", tabMarket:"Marché", tabClub:"Club",
  season:"Saison", matchday:"Journée", division:"Division", group:"Poule",
  nextMatch:"Prochain match de ligue", kickoffIn:"Coup d'envoi dans", kickoffAt:"Coup d'envoi à 19h UTC (20h en France)",
  leagueReady:"Ton match de ligue est prêt !", playLeague:"Jouer le match de ligue",
  friendly:"Match amical", friendlyD:"Un amical instantané contre un club bot, à tout moment, sans enjeu de classement.",
  playFriendly:"Jouer un amical", standings:"Classement", news:"Actualités", noNews:"Aucune actualité pour le moment.",
  calendar:"Calendrier", pos:"Pos", team:"Équipe", pts:"Pts", w:"V", l:"D", sets:"Sets",
  age:"ans", rating:"Note", potential:"Potentiel", value:"Valeur", wage:"Salaire/sem.",
  form:"Forme", morale:"Moral", height:"Taille", compare:"Comparer", compareWith:"Comparer avec…",
  close:"Fermer", attrs:"Attributs",
  a_servePow:"Puissance service", a_serveAcc:"Précision service", a_reception:"Réception", a_defense:"Défense",
  a_setAcc:"Précision passe", a_setTempo:"Tempo passe", a_attPow:"Puissance attaque", a_attAcc:"Précision attaque",
  a_blockRead:"Lecture bloc", a_blockTime:"Timing bloc", a_endurance:"Endurance", a_composure:"Sang-froid",
  st_pts:"Points", st_aces:"Aces", st_blocks:"Blocs", st_attPct:"% attaque", st_recPct:"% réception",
  st_assists:"Passes déc.", st_digs:"Défenses", st_kills:"Attaques gagnantes",
  tacticsTitle:"Feuille de match", tacticsHelp:"Glisse-dépose les joueurs sur le terrain, ou touche un joueur puis une position. Le libéro se place à part.",
  libero:"Libéro", bench:"Banc", system:"Système", assistant:"Assistant auto", saveTactics:"Enregistrer la tactique",
  saved:"Tactique enregistrée", foreigners:"Étrangers sur le terrain", foreignersMax:"maximum 3 (libéro inclus)",
  foreignersOver:"Trop d'étrangers : 3 maximum sur le terrain, libéro inclus.",
  k1:"Réception (K1)", k2:"Service / contre-attaque (K2)",
  serveRisk:"Risque au service", serveTarget:"Cible du service", t_weak:"Le plus faible", t_libero:"Le libéro", t_oh:"L'ailier",
  recFormation:"Réceptionneurs", distribution:"Distribution des passes (%)", tempo:"Tempo",
  d_oh:"Ailier", d_mb:"Central", d_opp:"Pointu", d_pipe:"Pipe (arrière)",
  blockMode:"Bloc", b_commit:"Engagé", b_read:"Lecture",
  leagueTitle:"Explorer les ligues", leagueHelp:"Toutes les divisions et poules de tous les pays du monde.",
  statsPlayers:"Statistiques joueurs", statsTeams:"Statistiques équipes", player:"Joueur", club:"Club",
  marketTitle:"Marché des transferts", auctions:"Enchères en cours", noAuction:"Aucune enchère en cours.",
  seller:"Vendeur", currentBid:"Enchère actuelle", leader:"Meneur", endsIn:"Se termine dans", ended:"Terminée",
  bid:"Enchérir", yourBid:"Ton enchère (€)", bidHistory:"Historique des enchères", noBid:"Aucune enchère pour l'instant.",
  sellPlayer:"Mettre un joueur en vente", sellPrice:"Prix de départ (€)", sell:"Mettre en vente",
  budget:"Budget", credits:"Crédits", wages:"Masse salariale / sem.", sponsor:"Sponsor",
  sponsorOffers:"Offres de sponsor", perMatch:"par match", choose:"Choisir", currentSponsor:"Sponsor actuel",
  noSponsor:"Aucun sponsor. Choisis une offre ci-dessous.",
  training:"Entraînement du jour", trainingD:"Un entraînement par jour : choisis l'axe à travailler pour tout l'effectif.",
  trainDone:"Entraînement du jour déjà fait. Reviens demain !",
  ax_serve:"Service", ax_reception:"Réception", ax_set:"Passe", ax_attack:"Attaque",
  ax_block:"Bloc", ax_defense:"Défense", ax_physical:"Physique", ax_mental:"Mental",
  live:"En direct", set:"Set", serving:"Au service", otherScores:"Autres scores de la poule",
  btnTactics:"Tactique", btnFast:"Avance rapide", btnSkip:"Passer le match",
  skipConfirm:"Passer tout le match et voir directement le résultat ?",
  resume:"Reprendre le match", matchOver:"Match terminé", backToClub:"Retour au club",
  reportTeams:"Bilan par équipe", reportPlayers:"Bilan par joueur",
  subs:"Changements", subOut:"Sortant", subIn:"Entrant", makeSub:"Effectuer le changement",
  timeout:"Temps mort", timeoutUsed:"Temps mort utilisé", subsUsed:"Changements utilisés",
  applySettings:"Appliquer les réglages", settings:"Réglages en direct",
  errGeneric:"Une erreur est survenue. Réessaie.", errNet:"Connexion impossible au serveur.",
  you:"(toi)", free:"Libre", vs:"contre", home:"Domicile", away:"Extérieur",
  continentNames:{Europe:"Europe",Africa:"Afrique",Asia:"Asie","North America":"Amérique du Nord","South America":"Amérique du Sud",Oceania:"Océanie",Americas:"Amériques",EU:"Europe",AF:"Afrique",AS:"Asie",NA:"Amérique du Nord",SA:"Amérique du Sud",OC:"Océanie"}
},
en:{
  tagline:"The online volleyball manager. Create your club, climb the pyramid of divisions and become the best manager in the world.",
  fCountries:"countries to choose from", fCountriesD:"Pick your country and starting division, then build your dynasty.",
  fDiv:"teams per division", fDivD:"Promotions and relegations every 3-week season, home and away.",
  fMatch:"UTC, every day", fMatchD:"One league match a day, live, point by point, action by action.",
  fAuction:"Auctions", fAuctionD:"Sign and sell players at auction against real managers and bots.",
  login:"Log in", register:"Sign up", username:"Username", password:"Password",
  playNow:"Start playing now", haveAccount:"I already have an account", noAccount:"No account yet?",
  logout:"Log out", loading:"Loading…",
  createClub:"Create your club", createClubSub:"Pick your country, your colours and your jersey. You start at the bottom of the pyramid: climb your way up.",
  continent:"Continent", country:"Country", clubName:"Club name", clubNamePh:"E.g. Lyon Eagles",
  color1:"Main colour", color2:"Secondary colour", jerseyStyle:"Jersey style",
  j0:"Plain", j1:"Vertical stripes", j2:"Horizontal stripes", j3:"Diagonal", j4:"Half and half", j5:"V chevron",
  createBtn:"Create my club",
  tabMatch:"Match", tabSquad:"Squad", tabTactics:"Tactics", tabLeague:"League", tabMarket:"Market", tabClub:"Club",
  season:"Season", matchday:"Matchday", division:"Division", group:"Group",
  nextMatch:"Next league match", kickoffIn:"Kick-off in", kickoffAt:"Kick-off at 19:00 UTC",
  leagueReady:"Your league match is ready!", playLeague:"Play the league match",
  friendly:"Friendly match", friendlyD:"An instant friendly against a bot club, any time, with nothing at stake.",
  playFriendly:"Play a friendly", standings:"Standings", news:"News", noNews:"No news yet.",
  calendar:"Fixtures", pos:"Pos", team:"Team", pts:"Pts", w:"W", l:"L", sets:"Sets",
  age:"y/o", rating:"Rating", potential:"Potential", value:"Value", wage:"Wage/week",
  form:"Form", morale:"Morale", height:"Height", compare:"Compare", compareWith:"Compare with…",
  close:"Close", attrs:"Attributes",
  a_servePow:"Serve power", a_serveAcc:"Serve accuracy", a_reception:"Reception", a_defense:"Defense",
  a_setAcc:"Set accuracy", a_setTempo:"Set tempo", a_attPow:"Attack power", a_attAcc:"Attack accuracy",
  a_blockRead:"Block reading", a_blockTime:"Block timing", a_endurance:"Endurance", a_composure:"Composure",
  st_pts:"Points", st_aces:"Aces", st_blocks:"Blocks", st_attPct:"Attack %", st_recPct:"Reception %",
  st_assists:"Assists", st_digs:"Digs", st_kills:"Kills",
  tacticsTitle:"Team sheet", tacticsHelp:"Drag and drop players onto the court, or tap a player then a position. The libero sits apart.",
  libero:"Libero", bench:"Bench", system:"System", assistant:"Auto assistant", saveTactics:"Save tactics",
  saved:"Tactics saved", foreigners:"Foreigners on court", foreignersMax:"maximum 3 (libero included)",
  foreignersOver:"Too many foreigners: maximum 3 on court, libero included.",
  k1:"Reception (K1)", k2:"Serve / counter-attack (K2)",
  serveRisk:"Serve risk", serveTarget:"Serve target", t_weak:"Weakest receiver", t_libero:"The libero", t_oh:"The outside hitter",
  recFormation:"Receivers", distribution:"Set distribution (%)", tempo:"Tempo",
  d_oh:"Outside", d_mb:"Middle", d_opp:"Opposite", d_pipe:"Pipe (back row)",
  blockMode:"Block", b_commit:"Commit", b_read:"Read",
  leagueTitle:"Browse leagues", leagueHelp:"Every division and group in every country in the world.",
  statsPlayers:"Player statistics", statsTeams:"Team statistics", player:"Player", club:"Club",
  marketTitle:"Transfer market", auctions:"Live auctions", noAuction:"No live auctions.",
  seller:"Seller", currentBid:"Current bid", leader:"Leader", endsIn:"Ends in", ended:"Ended",
  bid:"Bid", yourBid:"Your bid (€)", bidHistory:"Bid history", noBid:"No bids yet.",
  sellPlayer:"List a player for sale", sellPrice:"Starting price (€)", sell:"List for sale",
  budget:"Budget", credits:"Credits", wages:"Weekly wage bill", sponsor:"Sponsor",
  sponsorOffers:"Sponsor offers", perMatch:"per match", choose:"Choose", currentSponsor:"Current sponsor",
  noSponsor:"No sponsor yet. Pick an offer below.",
  training:"Today's training", trainingD:"One training session a day: pick the focus for the whole squad.",
  trainDone:"Today's training is done. Come back tomorrow!",
  ax_serve:"Serve", ax_reception:"Reception", ax_set:"Setting", ax_attack:"Attack",
  ax_block:"Block", ax_defense:"Defense", ax_physical:"Physical", ax_mental:"Mental",
  live:"Live", set:"Set", serving:"Serving", otherScores:"Other scores in the group",
  btnTactics:"Tactics", btnFast:"Fast forward", btnSkip:"Skip match",
  skipConfirm:"Skip the whole match and see the result right away?",
  resume:"Resume match", matchOver:"Match over", backToClub:"Back to club",
  reportTeams:"Team report", reportPlayers:"Player report",
  subs:"Substitutions", subOut:"Coming off", subIn:"Coming on", makeSub:"Make substitution",
  timeout:"Time-out", timeoutUsed:"Time-out used", subsUsed:"Substitutions used",
  applySettings:"Apply settings", settings:"Live settings",
  errGeneric:"Something went wrong. Try again.", errNet:"Could not reach the server.",
  you:"(you)", free:"Free agent", vs:"vs", home:"Home", away:"Away",
  continentNames:{Europe:"Europe",Africa:"Africa",Asia:"Asia","North America":"North America","South America":"South America",Oceania:"Oceania",Americas:"Americas",EU:"Europe",AF:"Africa",AS:"Asia",NA:"North America",SA:"South America",OC:"Oceania"}
}};
let lang = localStorage.getItem('vp-lang') || 'fr';
if (!I18N[lang]) lang = 'fr';
const t = k => (I18N[lang][k] !== undefined ? I18N[lang][k] : (I18N.fr[k] !== undefined ? I18N.fr[k] : k));
const continentName = c => (I18N[lang].continentNames[c] || c);

/* ================= helpers ================= */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtMoney = n => (n == null ? '—' : Math.round(n).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB') + ' €');
const fmtNum = n => (n == null ? '—' : Number(n).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
function fmtCountdown(ms){
  if (ms <= 0) return '00:00:00';
  const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
  const p = n => String(n).padStart(2, '0');
  return (h > 0 ? p(h) + ':' : '') + p(m) + ':' + p(sec);
}
let toastTimer = null;
function toast(msg, ok){
  const el = $('#toast');
  el.textContent = msg;
  el.className = 'show' + (ok ? ' ok' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = ''; }, 3800);
}
async function api(path, opts){
  let res;
  try {
    res = await fetch(path, Object.assign({headers:{'Content-Type':'application/json'}}, opts || {}));
  } catch(e){ toast(t('errNet')); throw e; }
  let data = {};
  try { data = await res.json(); } catch(e){}
  if (!res.ok || data.error){
    toast(data.error || t('errGeneric'));
    const err = new Error(data.error || ('HTTP ' + res.status));
    err.data = data;
    throw err;
  }
  return data;
}
const post = (path, body) => api(path, {method:'POST', body: JSON.stringify(body || {})});

/* ================= SVG : maillot (6 styles) ================= */
let svgUid = 0;
function jerseySVG(color1, color2, style, size){
  const c1 = esc(color1 || '#c9a227'), c2 = esc(color2 || '#0d1220');
  const id = 'j' + (++svgUid);
  const body = 'M22 8 L36 3 Q50 13 64 3 L78 8 L92 26 L76 34 L76 92 Q50 98 24 92 L24 34 L8 26 Z';
  let inner = '';
  const s = Number(style) || 0;
  if (s === 0) inner = `<rect x="0" y="0" width="100" height="100" fill="${c1}"/><path d="M36 3 Q50 13 64 3 L60 0 Q50 8 40 0 Z" fill="${c2}"/><rect x="24" y="86" width="52" height="7" fill="${c2}"/>`;
  else if (s === 1) inner = `<rect x="0" y="0" width="100" height="100" fill="${c1}"/>` + [30,44,58].map(x => `<rect x="${x}" y="0" width="8" height="100" fill="${c2}"/>`).join('');
  else if (s === 2) inner = `<rect x="0" y="0" width="100" height="100" fill="${c1}"/>` + [30,48,66].map(y => `<rect x="0" y="${y}" width="100" height="9" fill="${c2}"/>`).join('');
  else if (s === 3) inner = `<rect x="0" y="0" width="100" height="100" fill="${c1}"/><polygon points="0,100 100,18 100,48 26,100" fill="${c2}"/>`;
  else if (s === 4) inner = `<rect x="0" y="0" width="50" height="100" fill="${c1}"/><rect x="50" y="0" width="50" height="100" fill="${c2}"/>`;
  else inner = `<rect x="0" y="0" width="100" height="100" fill="${c1}"/><polygon points="24,26 50,58 76,26 76,44 50,76 24,44" fill="${c2}"/>`;
  const w = size || 40;
  return `<svg width="${w}" height="${w}" viewBox="0 0 100 100" role="img" aria-hidden="true"><defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g><path d="${body}" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="2.5"/></svg>`;
}

/* ================= SVG : visage déterministe ================= */
function faceSVG(seed, size){
  let h = 2166136261;
  const str = String(seed == null ? '0' : seed);
  for (let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  const rnd = () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) % 1000) / 1000; };
  const skins = ['#f2c9a4','#e8b48c','#d69a6d','#b97a4e','#8d5a33','#6b4023'];
  const hairs = ['#191512','#2e2118','#4a3220','#6e4f2a','#8a6a3b','#b5a642','#3a3a3a','#7a2d1d'];
  const skin = skins[Math.floor(rnd() * skins.length)];
  const hair = hairs[Math.floor(rnd() * hairs.length)];
  const hairStyle = Math.floor(rnd() * 4);       // 0 court, 1 rasé, 2 mi-long, 3 crête
  const beard = rnd() < 0.45;
  const browY = 40 + rnd() * 3, eyeGap = 13 + rnd() * 3, jaw = 26 + rnd() * 5;
  const w = size || 44;
  let hairPath = '';
  if (hairStyle === 0) hairPath = `<path d="M24 42 Q22 16 50 15 Q78 16 76 42 Q72 27 50 26 Q28 27 24 42Z" fill="${hair}"/>`;
  else if (hairStyle === 1) hairPath = `<path d="M25 38 Q24 17 50 16 Q76 17 75 38 Q70 24 50 23 Q30 24 25 38Z" fill="${hair}" opacity=".55"/>`;
  else if (hairStyle === 2) hairPath = `<path d="M22 58 Q18 14 50 13 Q82 14 78 58 L70 58 Q74 28 50 26 Q26 28 30 58Z" fill="${hair}"/>`;
  else hairPath = `<path d="M38 30 Q40 8 52 7 Q62 9 62 30 Q50 22 38 30Z" fill="${hair}"/>`;
  const beardPath = beard ? `<path d="M30 62 Q32 ${84 + jaw * 0.2} 50 86 Q68 ${84 + jaw * 0.2} 70 62 Q66 78 50 79 Q34 78 30 62Z" fill="${hair}" opacity=".9"/>` : '';
  return `<svg class="face" width="${w}" height="${w}" viewBox="0 0 100 100" role="img" aria-hidden="true">
    <rect width="100" height="100" fill="#1d2742"/>
    <path d="M18 100 Q22 84 50 83 Q78 84 82 100Z" fill="#2a3554"/>
    <rect x="43" y="72" width="14" height="14" rx="4" fill="${skin}"/>
    <ellipse cx="50" cy="50" rx="26" ry="32" fill="${skin}"/>
    <ellipse cx="24" cy="52" rx="4" ry="7" fill="${skin}"/><ellipse cx="76" cy="52" rx="4" ry="7" fill="${skin}"/>
    ${beardPath}
    <path d="M${50 - eyeGap - 6} ${browY} h11 M${50 + eyeGap - 5} ${browY} h11" stroke="${hair}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="${50 - eyeGap}" cy="50" r="2.6" fill="#1c1712"/><circle cx="${50 + eyeGap}" cy="50" r="2.6" fill="#1c1712"/>
    <path d="M50 52 L47 63 Q50 65 53 63" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2" stroke-linecap="round"/>
    <path d="M42 72 Q50 76 58 72" fill="none" stroke="rgba(0,0,0,.5)" stroke-width="2.5" stroke-linecap="round"/>
    ${hairPath}
  </svg>`;
}
/* Emblème Net Ascent : filet en marches ascendantes (bandeau blanc, mailles
   or sur graphite), ballon doré au sommet de la dernière marche. */
function netAscentSVG(size){
  const w = size || 180;
  const steps = [[10,64],[32,50],[54,36],[76,22]]; /* [x, y du bandeau], marche de 22, base y=82 */
  let g = '';
  steps.forEach((s, i) => {
    const x = s[0], y = s[1];
    g += `<rect x="${x}" y="${y}" width="22" height="${82 - y}" fill="rgba(201,162,39,${(0.14 + i * 0.1).toFixed(2)})" stroke="rgba(230,198,90,.55)" stroke-width="1.5"/>`;
    g += `<rect x="${x}" y="${y}" width="22" height="4" fill="${i === steps.length - 1 ? '#e6c65a' : '#f5f7ff'}"/>`;
    for (let mx = x + 7; mx < x + 22; mx += 7)
      g += `<path d="M${mx} ${y + 4}V82" stroke="rgba(230,198,90,.45)" stroke-width="1"/>`;
    for (let my = y + 13; my < 82; my += 9)
      g += `<path d="M${x} ${my}H${x + 22}" stroke="rgba(230,198,90,.45)" stroke-width="1"/>`;
  });
  g += '<circle cx="87" cy="11" r="9" fill="#e6c65a" stroke="#fff7dd" stroke-width="1.5"/>'
     + '<path d="M79 6Q87 11 95 6M80 16Q87 11 94 16" fill="none" stroke="#0d1220" stroke-width="1.4"/>';
  return `<svg class="net-emblem" width="${w}" height="${w * 0.82}" viewBox="0 0 112 92" role="img" aria-hidden="true">${g}</svg>`;
}
const logoSVG = netAscentSVG(30);

/* ================= état global ================= */
let user = null;          // {username} | null
let state = null;         // game state | null
let countries = null;     // cache /api/countries
let tab = 'match';
let authMode = 'register';
let timers = [];
function clearTimers(){ timers.forEach(clearInterval); timers = []; }
function every(ms, fn){ const id = setInterval(fn, ms); timers.push(id); return id; }

const playerById = id => (state && state.squad || []).find(p => String(p.id) === String(id));
const countryName = code => {
  const c = (countries || []).find(x => x.code === code);
  return c ? (lang === 'fr' ? c.fr : c.en) : (code || '');
};
async function loadCountries(){
  if (!countries){
    const d = await api('/api/countries');
    countries = d.countries || [];
  }
  return countries;
}
async function refreshState(){
  const d = await api('/api/state');
  state = d.state;
  return state;
}

function topbarHTML(){
  const club = state && state.club;
  return `<div class="topbar">
    <div class="logo">${logoSVG}<span>Net <em>Ascent</em></span></div>
    <div class="spacer"></div>
    ${club ? `<div class="clubchip">${jerseySVG(club.color1, club.color2, club.jersey, 34)}<span>${esc(club.name)}<small>${esc(countryName(club.country))} · D${club.division} · ${t('group')} ${club.group}</small></span></div>` : ''}
    <button class="iconbtn" id="langBtn" aria-label="Language">${lang === 'fr' ? 'EN' : 'FR'}</button>
    ${user ? `<button class="iconbtn" id="logoutBtn">${t('logout')}</button>` : ''}
  </div>`;
}
function bindTopbar(){
  const lb = $('#langBtn');
  if (lb) lb.onclick = () => {
    lang = lang === 'fr' ? 'en' : 'fr';
    localStorage.setItem('vp-lang', lang);
    document.documentElement.lang = lang;
    render();
  };
  const lo = $('#logoutBtn');
  if (lo) lo.onclick = async () => {
    stopMatchLoop();
    try { await post('/api/logout'); } catch(e){}
    user = null; state = null; tab = 'match';
    render();
  };
}

/* ================= écran 1 : accueil / auth ================= */
function renderLanding(){
  $('#app').className = 'no-nav';
  $('#app').innerHTML = `${topbarHTML()}
  <section class="hero">
    ${netAscentSVG(190)}
    <h1>Net <em>Ascent</em></h1>
    <p class="sub">${t('tagline')}</p>
  </section>
  <div class="feats">
    <div class="feat"><div class="n">195</div><div class="cond">${t('fCountries')}</div><div class="d">${t('fCountriesD')}</div></div>
    <div class="feat"><div class="n">10</div><div class="cond">${t('fDiv')}</div><div class="d">${t('fDivD')}</div></div>
    <div class="feat"><div class="n">19h</div><div class="cond">${t('fMatch')}</div><div class="d">${t('fMatchD')}</div></div>
    <div class="feat"><div class="n">€</div><div class="cond">${t('fAuction')}</div><div class="d">${t('fAuctionD')}</div></div>
  </div>
  <div class="card">
    <div class="tabs-auth">
      <button id="tabRegister" class="${authMode === 'register' ? 'on' : ''}">${t('register')}</button>
      <button id="tabLogin" class="${authMode === 'login' ? 'on' : ''}">${t('login')}</button>
    </div>
    <form id="authForm">
      <label class="f"><span>${t('username')}</span><input type="text" id="authUser" autocomplete="username" required maxlength="40"></label>
      <label class="f"><span>${t('password')}</span><input type="password" id="authPass" autocomplete="${authMode === 'register' ? 'new-password' : 'current-password'}" required minlength="8" maxlength="128"></label>
      <button class="btn primary block" type="submit">${authMode === 'register' ? t('playNow') : t('login')}</button>
    </form>
  </div>`;
  bindTopbar();
  $('#tabRegister').onclick = () => { authMode = 'register'; render(); };
  $('#tabLogin').onclick = () => { authMode = 'login'; render(); };
  $('#authForm').onsubmit = async e => {
    e.preventDefault();
    const username = $('#authUser').value.trim(), password = $('#authPass').value;
    try {
      await post(authMode === 'register' ? '/api/register' : '/api/login', {username, password});
      const me = await api('/api/me');
      user = me.user; state = me.state;
      if (state && !countries) loadCountries().then(render).catch(() => {});
      render();
    } catch(err){}
  };
}

/* ================= écran 2 : création de club ================= */
let clubDraft = null;
async function renderCreateClub(){
  $('#app').className = 'no-nav';
  $('#app').innerHTML = `${topbarHTML()}<div class="loading">${t('loading')}</div>`;
  bindTopbar();
  try { await loadCountries(); } catch(e){ return; }
  if (!clubDraft) clubDraft = {name:'', country:'FR', color1:'#c9a227', color2:'#0d1220', jersey:0};
  const continents = [...new Set(countries.map(c => c.continent))];
  const cur = countries.find(c => c.code === clubDraft.country) || countries[0];
  if (cur) clubDraft.country = cur.code;
  const continent = cur ? cur.continent : continents[0];
  const inContinent = countries.filter(c => c.continent === continent)
    .sort((a, b) => (lang === 'fr' ? a.fr : a.en).localeCompare(lang === 'fr' ? b.fr : b.en));
  $('#app').innerHTML = `${topbarHTML()}
  <div class="card">
    <h2>${t('createClub')}</h2>
    <p class="muted small" style="margin-bottom:var(--s21)">${t('createClubSub')}</p>
    <div class="grid2">
      <label class="f"><span>${t('continent')}</span>
        <select id="ccContinent">${continents.map(c => `<option value="${esc(c)}" ${c === continent ? 'selected' : ''}>${esc(continentName(c))}</option>`).join('')}</select></label>
      <label class="f"><span>${t('country')}</span>
        <select id="ccCountry">${inContinent.map(c => `<option value="${esc(c.code)}" ${c.code === clubDraft.country ? 'selected' : ''}>${esc(lang === 'fr' ? c.fr : c.en)} (${c.divisions} div.)</option>`).join('')}</select></label>
    </div>
    <label class="f"><span>${t('clubName')}</span>
      <input type="text" id="ccName" maxlength="32" placeholder="${t('clubNamePh')}" value="${esc(clubDraft.name)}"></label>
    <div class="grid2">
      <label class="f"><span>${t('color1')}</span>
        <span class="row"><input type="color" id="ccC1" value="${esc(clubDraft.color1)}">
        <input type="text" id="ccC1Hex" value="${esc(clubDraft.color1)}" maxlength="7" style="flex:1"></span></label>
      <label class="f"><span>${t('color2')}</span>
        <span class="row"><input type="color" id="ccC2" value="${esc(clubDraft.color2)}">
        <input type="text" id="ccC2Hex" value="${esc(clubDraft.color2)}" maxlength="7" style="flex:1"></span></label>
    </div>
    <label class="f"><span>${t('jerseyStyle')}</span></label>
    <div class="jerseys" id="ccJerseys">
      ${[0,1,2,3,4,5].map(s => `<button type="button" data-j="${s}" class="${clubDraft.jersey === s ? 'on' : ''}">${jerseySVG(clubDraft.color1, clubDraft.color2, s, 56)}${t('j' + s)}</button>`).join('')}
    </div>
    <div class="row" style="justify-content:center;margin:var(--s21) 0">
      <span id="ccPreview">${jerseySVG(clubDraft.color1, clubDraft.color2, clubDraft.jersey, 110)}</span>
    </div>
    <button class="btn primary block" id="ccCreate">${t('createBtn')}</button>
  </div>`;
  bindTopbar();
  const redrawJerseys = () => {
    $$('#ccJerseys button').forEach(b => {
      const s = Number(b.dataset.j);
      b.className = clubDraft.jersey === s ? 'on' : '';
      b.innerHTML = jerseySVG(clubDraft.color1, clubDraft.color2, s, 56) + t('j' + s);
    });
    $('#ccPreview').innerHTML = jerseySVG(clubDraft.color1, clubDraft.color2, clubDraft.jersey, 110);
  };
  $('#ccContinent').onchange = e => {
    const first = countries.find(c => c.continent === e.target.value);
    if (first) clubDraft.country = first.code;
    clubDraft.name = $('#ccName').value;
    renderCreateClub();
  };
  $('#ccCountry').onchange = e => { clubDraft.country = e.target.value; };
  const bindColor = (pick, hex, key) => {
    $(pick).oninput = e => { clubDraft[key] = e.target.value; $(hex).value = e.target.value; redrawJerseys(); };
    $(hex).onchange = e => {
      let v = e.target.value.trim();
      if (/^#[0-9a-fA-F]{6}$/.test(v)){ clubDraft[key] = v; $(pick).value = v; redrawJerseys(); }
      else e.target.value = clubDraft[key];
    };
  };
  bindColor('#ccC1', '#ccC1Hex', 'color1');
  bindColor('#ccC2', '#ccC2Hex', 'color2');
  $$('#ccJerseys button').forEach(b => b.onclick = () => { clubDraft.jersey = Number(b.dataset.j); redrawJerseys(); });
  $('#ccCreate').onclick = async () => {
    clubDraft.name = $('#ccName').value.trim();
    clubDraft.country = $('#ccCountry').value;
    try {
      const d = await post('/api/club', clubDraft);
      state = d.state; clubDraft = null; tab = 'match';
      render();
    } catch(e){}
  };
}

/* ================= écran 3 : jeu ================= */
const TABS = [
  ['match','tabMatch','<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3.5 8h17M3.5 16h17"/>'],
  ['squad','tabSquad','<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5M16 5.5a3.5 3.5 0 0 1 0 6M18.5 14.8c1.7.8 2.8 2.4 2.8 5.2"/>'],
  ['tactics','tabTactics','<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 12h16M9 7.5h.01M15 7.5h.01M12 16.5h.01"/>'],
  ['league','tabLeague','<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>'],
  ['market','tabMarket','<path d="M4 7h16l-1.5 9h-13zM8 7a4 4 0 0 1 8 0"/>'],
  ['club','tabClub','<path d="M12 3l8 4v5c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V7z"/>']
];
function renderGame(){
  $('#app').className = '';
  $('#app').innerHTML = `${topbarHTML()}<main id="view"></main>
  <nav class="bottomnav">${TABS.map(([id, key, icon]) =>
    `<button data-tab="${id}" class="${tab === id ? 'on' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">${icon}</svg>${t(key)}</button>`).join('')}
  </nav>`;
  bindTopbar();
  $$('.bottomnav button').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });
  ({match:viewMatch, squad:viewSquad, tactics:viewTactics, league:viewLeague, market:viewMarket, club:viewClub}[tab] || viewMatch)();
}
function standingsTable(rows, highlightMe){
  if (!rows || !rows.length) return `<div class="empty">${t('noNews')}</div>`;
  return `<div style="overflow-x:auto"><table>
    <tr><th>${t('pos')}</th><th>${t('team')}</th><th>${t('pts')}</th><th>${t('w')}</th><th>${t('l')}</th><th>${t('sets')}</th></tr>
    ${rows.map((r, i) => {
      const pos = r.pos || i + 1;
      const cls = [highlightMe && r.me ? 'me' : '', pos >= 9 ? 'releg' : '', pos <= 2 ? 'promo' : ''].join(' ');
      return `<tr class="${cls}"><td>${pos}</td>
        <td><span class="teamcell">${jerseySVG(r.color1, r.color2, r.jersey, 24)}<span>${esc(r.name)}${r.me ? ' <span class="gold">' + t('you') + '</span>' : ''}</span></span></td>
        <td><strong>${r.pts}</strong></td><td>${r.w}</td><td>${r.l}</td><td>${r.setsW}–${r.setsL}</td></tr>`;
    }).join('')}
  </table></div>`;
}

/* ---------- onglet Match ---------- */
function viewMatch(){
  const club = state.club;
  const cal = (state.calendar || []).find(c => c.md === state.matchday) ||
              (state.calendar || []).find(c => !c.score);
  let oppHTML = '';
  if (cal){
    const meHome = cal.home === club.name;
    const oppName = meHome ? cal.away : cal.home;
    const oppRow = (state.standings || []).find(r => r.name === oppName) || {};
    oppHTML = `<div class="vs">
      <div>${jerseySVG(club.color1, club.color2, club.jersey, 64)}<div class="tn">${esc(club.name)}</div><div class="muted small">${meHome ? t('home') : t('away')}</div></div>
      <div class="x">VS</div>
      <div>${jerseySVG(oppRow.color1, oppRow.color2, oppRow.jersey, 64)}<div class="tn">${esc(oppName)}</div><div class="muted small">${meHome ? t('away') : t('home')}</div></div>
    </div>`;
  }
  $('#view').innerHTML = `
  <div class="card">
    <h2>${t('nextMatch')} · ${t('season')} ${state.season} · ${t('matchday')} ${state.matchday}/18</h2>
    ${oppHTML}
    ${state.leagueDue
      ? `<p class="gold" style="text-align:center;font-weight:800;margin:var(--s13) 0">${t('leagueReady')}</p>
         <button class="btn primary block" id="playLeague">${t('playLeague')}</button>`
      : `<p class="muted small" style="text-align:center">${t('kickoffIn')}</p>
         <div class="countdown" id="cd">--:--:--</div>
         <p class="muted small" style="text-align:center">${t('kickoffAt')}</p>`}
    ${state.liveMatch ? `<button class="btn block" id="resumeBtn" style="margin-top:var(--s13)">${t('resume')}</button>` : ''}
  </div>
  ${(state.online && state.online.replays || []).filter(r => !r.watched).map(r => `<div class="card">
    <h2>${esc(r.compLabel)}</h2>
    <p class="muted small">${esc(r.home)} – ${esc(r.away)} · ${esc((r.sets || []).map(x => x.join('-')).join(' '))}</p>
    <button class="btn primary block" data-replay-type="${esc(r.type)}" style="margin-top:var(--s13)">${t('playLeague')}</button>
  </div>`).join('')}
  <div class="card">
    <h2>${t('friendly')}</h2>
    <p class="muted small" style="margin-bottom:var(--s13)">${t('friendlyD')}</p>
    <button class="btn block" id="playFriendly">${t('playFriendly')}</button>
  </div>
  <div class="card"><h2>${t('standings')} · D${club.division} ${t('group')} ${club.group}</h2>${standingsTable(state.standings, true)}</div>
  <div class="card"><h2>${t('news')}</h2>
    ${(state.news && state.news.length) ? `<ul class="news">${state.news.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : `<div class="empty">${t('noNews')}</div>`}
  </div>
  <div class="card"><h2>${t('calendar')}</h2>
    <table><tr><th>${t('matchday')}</th><th>${t('team')}</th><th>${t('sets')}</th></tr>
    ${(state.calendar || []).map(c => `<tr class="${c.home === club.name || c.away === club.name ? 'me' : ''}">
      <td>${c.md}</td><td style="text-align:left">${esc(c.home)} – ${esc(c.away)}</td>
      <td>${c.score ? esc(Array.isArray(c.score) ? c.score.join('–') : c.score) : '·'}</td></tr>`).join('')}
    </table></div>`;
  const pl = $('#playLeague'); if (pl) pl.onclick = () => startMatch('league');
  $$('[data-replay-type]').forEach(b => b.onclick = () => startMatch(b.dataset.replayType));
  $('#playFriendly').onclick = () => startMatch('friendly');
  const rb = $('#resumeBtn'); if (rb) rb.onclick = () => enterMatch(state.liveMatch, false);
  const cd = $('#cd');
  if (cd && state.nextKickoff){
    const tick = () => {
      const ms = new Date(state.nextKickoff) - Date.now();
      cd.textContent = fmtCountdown(ms);
      if (ms <= 0){ clearTimers(); refreshState().then(render).catch(() => {}); }
    };
    tick(); every(1000, tick);
  }
}

/* ---------- onglet Effectif ---------- */
const ATTRS = ['servePow','serveAcc','reception','defense','setAcc','setTempo','attPow','attAcc','blockRead','blockTime','endurance','composure'];
function playerRow(p){
  return `<button class="player" data-pid="${esc(p.id)}">
    ${faceSVG(p.faceSeed, 46)}
    <span><span class="nm">${esc(p.name)}</span> <span class="pos ${esc(p.pos)}">${esc(p.pos)}</span>
    <span class="meta" style="display:block">${esc(countryName(p.nat) || p.nat)} · ${p.age} ${t('age')} · ${p.height ? p.height + ' cm' : ''}</span></span>
    <span class="rating">${p.rating}</span></button>`;
}
function viewSquad(){
  const order = {S:0, OH:1, MB:2, OPP:3, L:4};
  const squad = [...(state.squad || [])].sort((a, b) => (order[a.pos] - order[b.pos]) || (b.rating - a.rating));
  $('#view').innerHTML = `<div class="card"><h2>${t('tabSquad')} (${squad.length})</h2>
    ${squad.map(playerRow).join('') || `<div class="empty">—</div>`}</div>`;
  $$('.player').forEach(el => el.onclick = () => openPlayer(playerById(el.dataset.pid)));
}
function attrBars(p, other){
  return ATTRS.map(k => {
    const v = (p.attrs || {})[k] || 0;
    const pct = Math.min(100, v / 1.5); // échelle relative : 150 = barre pleine, >100 possible
    let diff = '';
    if (other){
      const d = v - ((other.attrs || {})[k] || 0);
      diff = `<span class="diff ${d > 0 ? 'green' : d < 0 ? 'red' : 'muted'}">${d > 0 ? '+' : ''}${d}</span>`;
    }
    return `<div class="attr"><span class="muted">${t('a_' + k)}</span>
      <span class="bar"><span class="fill ${v > 100 ? 'over' : ''}" style="width:${pct}%"></span></span>
      <span class="val">${v} ${diff}</span></div>`;
  }).join('');
}
function openPlayer(p, compareId){
  if (!p) return;
  const other = compareId ? playerById(compareId) : null;
  const st = p.stats || {};
  const attPct = st.att ? Math.round(100 * (st.attKill || 0) / st.att) : 0;
  const recPct = st.rec ? Math.round(100 * (st.recPos || 0) / st.rec) : 0;
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.innerHTML = `<div class="sheet">
    <div class="row">
      ${faceSVG(p.faceSeed, 72)}
      <div><div style="font-size:22px;font-weight:800">${esc(p.name)} <span class="pos ${esc(p.pos)}">${esc(p.pos)}</span></div>
      <div class="muted small">${esc(countryName(p.nat) || p.nat)} · ${p.age} ${t('age')} · ${p.height ? p.height + ' cm' : ''}</div>
      <div class="small">${t('rating')} <strong class="gold">${p.rating}</strong> · ${t('potential')} <strong>${p.potential}</strong></div></div>
      <div style="flex:1"></div>
      <button class="iconbtn" id="closeSheet">${t('close')}</button>
    </div>
    <div class="kpi" style="margin:var(--s21) 0">
      <div class="box"><div class="v">${fmtMoney(p.value)}</div><div class="l">${t('value')}</div></div>
      <div class="box"><div class="v">${fmtMoney(p.wage)}</div><div class="l">${t('wage')}</div></div>
      <div class="box"><div class="v">${p.form != null ? p.form : '—'}</div><div class="l">${t('form')}</div></div>
      <div class="box"><div class="v">${p.morale != null ? p.morale : '—'}</div><div class="l">${t('morale')}</div></div>
    </div>
    <h3 class="cond">${t('attrs')}${other ? ' · ' + t('vs') + ' ' + esc(other.name) : ''}</h3>
    ${attrBars(p, other)}
    <h3 class="cond" style="margin-top:var(--s21)">${t('statsPlayers')}</h3>
    <table><tr><th>${t('st_pts')}</th><th>${t('st_aces')}</th><th>${t('st_blocks')}</th><th>${t('st_kills')}</th><th>${t('st_attPct')}</th><th>${t('st_recPct')}</th><th>${t('st_digs')}</th><th>${t('st_assists')}</th></tr>
    <tr><td>${st.pts || 0}</td><td>${st.aces || 0}</td><td>${st.blocks || 0}</td><td>${st.attKill || 0}</td><td>${attPct}%</td><td>${recPct}%</td><td>${st.digs || 0}</td><td>${st.assists || 0}</td></tr></table>
    <h3 class="cond" style="margin-top:var(--s21)">${t('compare')}</h3>
    <select id="cmpSel"><option value="">${t('compareWith')}</option>
      ${(state.squad || []).filter(x => String(x.id) !== String(p.id))
        .map(x => `<option value="${esc(x.id)}" ${other && String(other.id) === String(x.id) ? 'selected' : ''}>${esc(x.name)} (${esc(x.pos)} · ${x.rating})</option>`).join('')}
    </select>
  </div>`;
  document.body.appendChild(ov);
  const close = () => ov.remove();
  ov.onclick = e => { if (e.target === ov) close(); };
  $('#closeSheet', ov).onclick = close;
  $('#cmpSel', ov).onchange = e => { close(); openPlayer(p, e.target.value || null); };
}

/* ---------- onglet Tactique ---------- */
let tac = null;       // copie locale éditable
let tacSel = null;    // id joueur sélectionné (tap)
function defaultSettings(s){
  return Object.assign({serveRisk:3, serveTarget:'weak', recFormation:3,
    distribution:{oh:40, mb:25, opp:25, pipe:10}, tempo:2, block:'read'}, s || {});
}
function initTac(){
  const s = state.tactics || {};
  tac = {
    lineup: [...(s.lineup || [])].slice(0, 6),
    libero: s.libero || null,
    system: s.system || '5-1',
    k1: defaultSettings(s.k1), k2: defaultSettings(s.k2)
  };
  while (tac.lineup.length < 6) tac.lineup.push(null);
  tacSel = null;
}
const isForeign = p => p && state.club && p.nat !== state.club.country;
function foreignersCount(){
  const ids = [...tac.lineup, tac.libero].filter(Boolean);
  return ids.map(playerById).filter(isForeign).length;
}
// positions terrain (vue de dessus, filet en haut de notre moitié) : P4 P3 P2 / P5 P6 P1
const SLOT_XY = [[78,80],[78,58],[50,58],[22,58],[22,80],[50,80]];
const SLOT_LABEL = ['P1','P2','P3','P4','P5','P6'];
function chipHTML(p, sel){
  return `<div class="chip ${sel ? 'sel' : ''} ${isForeign(p) ? 'foreign' : ''}" draggable="true" data-pid="${esc(p.id)}">
    ${faceSVG(p.faceSeed, 34)}
    <div class="pn">${esc(p.name.split(' ').slice(-1)[0])}</div>
    <div class="pp">${esc(p.pos)} · ${p.rating}${isForeign(p) ? ' · ' + esc(p.nat) : ''}</div></div>`;
}
function settingsHTML(prefix, s){
  const dist = s.distribution || {};
  return `<div class="card"><h2>${t(prefix)}</h2>
    <label class="f"><span>${t('serveRisk')} : <strong class="gold" id="${prefix}-riskV">${s.serveRisk}</strong>/5</span>
      <input type="range" min="1" max="5" step="1" value="${s.serveRisk}" id="${prefix}-risk"></label>
    <div class="grid2">
      <label class="f"><span>${t('serveTarget')}</span>
        <select id="${prefix}-target">${['weak','libero','oh'].map(v => `<option value="${v}" ${s.serveTarget === v ? 'selected' : ''}>${t('t_' + v)}</option>`).join('')}</select></label>
      <label class="f"><span>${t('recFormation')}</span>
        <select id="${prefix}-rec">${[3,4].map(v => `<option value="${v}" ${Number(s.recFormation) === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="f"><span>${t('tempo')}</span>
        <select id="${prefix}-tempo">${[1,2,3].map(v => `<option value="${v}" ${Number(s.tempo) === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="f"><span>${t('blockMode')}</span>
        <select id="${prefix}-block">${['commit','read'].map(v => `<option value="${v}" ${s.block === v ? 'selected' : ''}>${t('b_' + v)}</option>`).join('')}</select></label>
    </div>
    <label class="f"><span>${t('distribution')}</span></label>
    <div class="dist">${['oh','mb','opp','pipe'].map(k =>
      `<label class="f"><span>${t('d_' + k)}</span><input type="number" min="0" max="100" id="${prefix}-dist-${k}" value="${dist[k] != null ? dist[k] : 0}"></label>`).join('')}
    </div></div>`;
}
function readSettings(prefix){
  return {
    serveRisk: Number($('#' + prefix + '-risk').value),
    serveTarget: $('#' + prefix + '-target').value,
    recFormation: Number($('#' + prefix + '-rec').value),
    tempo: Number($('#' + prefix + '-tempo').value),
    block: $('#' + prefix + '-block').value,
    distribution: Object.fromEntries(['oh','mb','opp','pipe'].map(k => [k, Number($('#' + prefix + '-dist-' + k).value) || 0]))
  };
}
function viewTactics(){
  if (!tac) initTac();
  const onCourt = new Set([...tac.lineup, tac.libero].filter(Boolean).map(String));
  const bench = (state.squad || []).filter(p => !onCourt.has(String(p.id)));
  const fc = foreignersCount();
  const lib = tac.libero ? playerById(tac.libero) : null;
  $('#view').innerHTML = `
  <div class="card">
    <h2>${t('tacticsTitle')}</h2>
    <p class="muted small" style="margin-bottom:var(--s13)">${t('tacticsHelp')}</p>
    <div class="row" style="margin-bottom:var(--s13)">
      <label class="f" style="flex:1;min-width:140px;margin:0"><span>${t('system')}</span>
        <select id="tacSystem"><option value="5-1" ${tac.system === '5-1' ? 'selected' : ''}>5-1</option>
        <option value="6-2" ${tac.system === '6-2' ? 'selected' : ''}>6-2</option></select></label>
      <button class="btn sm" id="assistantBtn" style="align-self:flex-end">${t('assistant')}</button>
    </div>
    <div class="court" id="court">
      ${tac.lineup.map((id, i) => {
        const p = id ? playerById(id) : null;
        return `<div class="slot" data-slot="${i}" style="left:${SLOT_XY[i][0]}%;top:${SLOT_XY[i][1]}%">
          ${p ? chipHTML(p, String(tacSel) === String(p.id)) : `<div class="empty-slot">${SLOT_LABEL[i]}</div>`}
        </div>`;
      }).join('')}
    </div>
    <div class="foreignbar ${fc > 3 ? 'over' : ''}">
      <span>${t('foreigners')} : ${fc}/3</span>
      <span class="muted small">${fc > 3 ? t('foreignersOver') : t('foreignersMax')}</span>
    </div>
    <h3 class="cond">${t('libero')}</h3>
    <div class="slot" data-slot="libero" style="position:relative;transform:none;width:auto;min-width:110px;display:inline-block">
      ${lib ? chipHTML(lib, String(tacSel) === String(lib.id)) : `<div class="empty-slot">${t('libero')}</div>`}
    </div>
    <h3 class="cond" style="margin-top:var(--s21)">${t('bench')}</h3>
    <div class="bench" id="bench">
      ${bench.map(p => `<button class="benchchip ${String(tacSel) === String(p.id) ? 'sel' : ''} ${isForeign(p) ? 'foreign' : ''}" draggable="true" data-pid="${esc(p.id)}">
        ${faceSVG(p.faceSeed, 26)}<span>${esc(p.name)} <span class="muted">${esc(p.pos)} · ${p.rating}</span></span></button>`).join('') || '<span class="muted small">—</span>'}
    </div>
  </div>
  ${settingsHTML('k1', tac.k1)}
  ${settingsHTML('k2', tac.k2)}
  <button class="btn primary block" id="saveTac" ${fc > 3 ? 'disabled' : ''}>${t('saveTactics')}</button>`;

  const place = (pid, slot) => {
    // retire le joueur de son emplacement actuel, échange avec l'occupant
    const curIdx = tac.lineup.findIndex(id => String(id) === String(pid));
    const wasLibero = String(tac.libero) === String(pid);
    if (slot === 'libero'){
      const occupant = tac.libero;
      tac.libero = pid;
      if (curIdx >= 0) tac.lineup[curIdx] = occupant || null;
    } else {
      const occupant = tac.lineup[slot];
      tac.lineup[slot] = pid;
      if (curIdx >= 0) tac.lineup[curIdx] = occupant || null;
      else if (wasLibero) tac.libero = occupant || null;
    }
    tacSel = null;
    viewTactics();
  };
  $$('#view [data-pid]').forEach(el => {
    el.addEventListener('dragstart', e => e.dataTransfer.setData('text/plain', el.dataset.pid));
    el.addEventListener('click', () => {
      const slotEl = el.closest('.slot');
      if (tacSel && String(tacSel) !== String(el.dataset.pid) && slotEl){
        place(tacSel, slotEl.dataset.slot === 'libero' ? 'libero' : Number(slotEl.dataset.slot));
        return;
      }
      tacSel = String(tacSel) === String(el.dataset.pid) ? null : el.dataset.pid;
      viewTactics();
    });
  });
  $$('#view .slot').forEach(el => {
    el.addEventListener('dragover', e => e.preventDefault());
    el.addEventListener('drop', e => {
      e.preventDefault();
      const pid = e.dataTransfer.getData('text/plain');
      if (pid) place(pid, el.dataset.slot === 'libero' ? 'libero' : Number(el.dataset.slot));
    });
    el.addEventListener('click', e => {
      if (tacSel && !e.target.closest('[data-pid]'))
        place(tacSel, el.dataset.slot === 'libero' ? 'libero' : Number(el.dataset.slot));
    });
  });
  const benchEl = $('#bench');
  benchEl.addEventListener('dragover', e => e.preventDefault());
  benchEl.addEventListener('drop', e => {
    e.preventDefault();
    const pid = e.dataTransfer.getData('text/plain');
    tac.lineup = tac.lineup.map(id => String(id) === String(pid) ? null : id);
    if (String(tac.libero) === String(pid)) tac.libero = null;
    viewTactics();
  });
  $('#tacSystem').onchange = e => { tac.system = e.target.value; };
  ['k1','k2'].forEach(p => {
    $('#' + p + '-risk').oninput = e => { $('#' + p + '-riskV').textContent = e.target.value; };
  });
  $('#assistantBtn').onclick = async () => {
    try {
      const d = await post('/api/assistant');
      state = d.state; tac = null;
      viewTactics();
      toast(t('saved'), true);
    } catch(e){}
  };
  $('#saveTac').onclick = async () => {
    if (foreignersCount() > 3){ toast(t('foreignersOver')); return; }
    try {
      const d = await post('/api/tactics', {
        lineup: tac.lineup.filter(Boolean), libero: tac.libero, system: tac.system,
        k1: readSettings('k1'), k2: readSettings('k2')
      });
      state = d.state; tac = null;
      viewTactics();
      toast(t('saved'), true);
    } catch(e){}
  };
}

/* ---------- onglet Ligue ---------- */
let leagueSel = null;   // {continent, country, division, group}
let leagueData = null;
async function viewLeague(){
  const club = state.club;
  if (!countries){ try { await loadCountries(); } catch(e){} }
  if (!leagueSel){
    const mine = (countries || []).find(c => c.code === club.country);
    leagueSel = {continent: mine ? mine.continent : '', country: club.country,
                 division: club.division, group: club.group};
  }
  const continents = [...new Set((countries || []).map(c => c.continent))];
  const inContinent = (countries || []).filter(c => c.continent === leagueSel.continent)
    .sort((a, b) => (lang === 'fr' ? a.fr : a.en).localeCompare(lang === 'fr' ? b.fr : b.en));
  const divisions = leagueData && leagueData.country === leagueSel.country ? leagueData.divisions
    : ((countries || []).find(c => c.code === leagueSel.country) || {}).divisions || 5;
  const groups = leagueData && leagueData.country === leagueSel.country && leagueData.division === leagueSel.division
    ? leagueData.groups : 1;
  const stats = state.stats || {};
  $('#view').innerHTML = `
  <div class="card">
    <h2>${t('leagueTitle')}</h2>
    <p class="muted small" style="margin-bottom:var(--s13)">${t('leagueHelp')}</p>
    <div class="grid2">
      <label class="f"><span>${t('continent')}</span>
        <select id="lgContinent">${continents.map(c => `<option value="${esc(c)}" ${c === leagueSel.continent ? 'selected' : ''}>${esc(continentName(c))}</option>`).join('')}</select></label>
      <label class="f"><span>${t('country')}</span>
        <select id="lgCountry">${inContinent.map(c => `<option value="${esc(c.code)}" ${c.code === leagueSel.country ? 'selected' : ''}>${esc(lang === 'fr' ? c.fr : c.en)}</option>`).join('')}</select></label>
      <label class="f"><span>${t('division')}</span>
        <select id="lgDivision">${Array.from({length: divisions}, (_, i) => i + 1)
          .map(d => `<option value="${d}" ${d === leagueSel.division ? 'selected' : ''}>D${d}</option>`).join('')}</select></label>
      <label class="f"><span>${t('group')}</span>
        <select id="lgGroup">${Array.from({length: groups}, (_, i) => i + 1)
          .map(g => `<option value="${g}" ${g === leagueSel.group ? 'selected' : ''}>${g}</option>`).join('')}</select></label>
    </div>
    <div id="lgTable">${leagueData ? standingsTable(leagueData.standings, true) : `<div class="loading">${t('loading')}</div>`}</div>
  </div>
  <div class="card"><h2>${t('statsPlayers')}</h2>
    ${(stats.players && stats.players.length) ? `<div style="overflow-x:auto"><table>
      <tr><th>${t('player')}</th><th>${t('club')}</th><th>${t('st_pts')}</th><th>${t('st_aces')}</th><th>${t('st_blocks')}</th><th>${t('st_attPct')}</th><th>${t('st_recPct')}</th><th>${t('st_assists')}</th></tr>
      ${[...stats.players].sort((a, b) => (b.pts || 0) - (a.pts || 0)).slice(0, 30).map(p =>
        `<tr><td style="text-align:left">${esc(p.name)}</td><td style="text-align:left" class="muted">${esc(p.club)}</td>
         <td><strong>${p.pts || 0}</strong></td><td>${p.aces || 0}</td><td>${p.blocks || 0}</td>
         <td>${p.attPct != null ? p.attPct + '%' : '—'}</td><td>${p.recPct != null ? p.recPct + '%' : '—'}</td><td>${p.assists || 0}</td></tr>`).join('')}
    </table></div>` : `<div class="empty">—</div>`}
  </div>
  <div class="card"><h2>${t('statsTeams')}</h2>
    ${(stats.teams && stats.teams.length) ? `<div style="overflow-x:auto"><table>
      <tr><th>${t('team')}</th><th>${t('pts')}</th><th>${t('w')}</th><th>${t('l')}</th><th>${t('sets')}</th></tr>
      ${stats.teams.map(r => `<tr class="${r.me ? 'me' : ''}">
        <td><span class="teamcell">${r.color1 ? jerseySVG(r.color1, r.color2, r.jersey, 22) : ''}<span>${esc(r.name)}</span></span></td>
        <td><strong>${r.pts != null ? r.pts : '—'}</strong></td><td>${r.w != null ? r.w : '—'}</td>
        <td>${r.l != null ? r.l : '—'}</td><td>${r.setsW != null ? r.setsW + '–' + r.setsL : '—'}</td></tr>`).join('')}
    </table></div>` : `<div class="empty">—</div>`}
  </div>`;
  const reload = async () => {
    try {
      leagueData = await api(`/api/league?country=${encodeURIComponent(leagueSel.country)}&division=${leagueSel.division}&group=${leagueSel.group}`);
      if (leagueSel.group > (leagueData.groups || 1)) leagueSel.group = 1;
    } catch(e){ leagueData = null; }
    if (tab === 'league') viewLeague();
  };
  $('#lgContinent').onchange = e => {
    leagueSel.continent = e.target.value;
    const first = (countries || []).find(c => c.continent === leagueSel.continent);
    if (first){ leagueSel.country = first.code; leagueSel.division = 1; leagueSel.group = 1; }
    leagueData = null; viewLeague(); reload();
  };
  $('#lgCountry').onchange = e => { leagueSel.country = e.target.value; leagueSel.division = 1; leagueSel.group = 1; leagueData = null; viewLeague(); reload(); };
  $('#lgDivision').onchange = e => { leagueSel.division = Number(e.target.value); leagueSel.group = 1; reload(); };
  $('#lgGroup').onchange = e => { leagueSel.group = Number(e.target.value); reload(); };
  if (!leagueData) reload();
}

/* ---------- onglet Marché ---------- */
function viewMarket(){
  const auctions = state.auctions || [];
  $('#view').innerHTML = `
  <div class="card"><h2>${t('marketTitle')}</h2>
    <div class="kpi" style="grid-template-columns:1fr 1fr">
      <div class="box"><div class="v">${fmtMoney(state.budget)}</div><div class="l">${t('budget')}</div></div>
      <div class="box"><div class="v">${fmtNum(state.credits)}</div><div class="l">${t('credits')}</div></div>
    </div></div>
  <h3 class="cond" style="margin:var(--s13) 0">${t('auctions')} (${auctions.length})</h3>
  ${auctions.length ? auctions.map(a => {
    const p = a.player || {};
    const price = a.currentBid != null && a.currentBid > 0 ? a.currentBid : a.price;
    return `<div class="card auction">
      <div class="head">
        ${faceSVG(p.faceSeed, 52)}
        <div style="flex:1"><strong>${esc(p.name || '')}</strong> <span class="pos ${esc(p.pos || '')}">${esc(p.pos || '')}</span>
          <div class="muted small">${esc(countryName(p.nat) || p.nat || '')} · ${p.age || ''} ${t('age')} · ${t('rating')} ${p.rating || ''} · ${t('potential')} ${p.potential || ''}</div>
          <div class="muted small">${t('seller')} : ${esc(a.seller || t('free'))}</div></div>
        <div style="text-align:right"><div class="price">${fmtMoney(price)}</div>
          <div class="muted small">${t('currentBid')}</div>
          <div class="small">${t('leader')} : <strong>${esc(a.leader || '—')}</strong></div>
          <div class="small gold" data-ends="${esc(a.endsAt || '')}">…</div></div>
      </div>
      <div class="row" style="margin-top:var(--s13)">
        <input type="number" min="0" step="1000" id="bid-${esc(a.id)}" placeholder="${t('yourBid')}"
               value="${Math.round((price || 0) * 1.05 / 1000) * 1000}" style="flex:1">
        <button class="btn primary sm" data-bid="${esc(a.id)}">${t('bid')}</button>
      </div>
      <ul class="bidhist"><li class="cond" style="color:var(--muted)">${t('bidHistory')}</li>
        ${(a.bids && a.bids.length) ? [...a.bids].reverse().slice(0, 8).map(b =>
          `<li>${esc(b.by)} — <strong>${fmtMoney(b.amount)}</strong></li>`).join('') : `<li>${t('noBid')}</li>`}
      </ul></div>`;
  }).join('') : `<div class="card"><div class="empty">${t('noAuction')}</div></div>`}
  <div class="card"><h2>${t('sellPlayer')}</h2>
    <label class="f"><span>${t('player')}</span>
      <select id="sellPlayer">${(state.squad || []).map(p =>
        `<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.pos)} · ${p.rating} · ${fmtMoney(p.value)})</option>`).join('')}</select></label>
    <label class="f"><span>${t('sellPrice')}</span><input type="number" min="0" step="1000" id="sellPrice" value="50000"></label>
    <button class="btn block" id="sellBtn">${t('sell')}</button>
  </div>`;
  const tick = () => $$('[data-ends]').forEach(el => {
    const ms = new Date(el.dataset.ends) - Date.now();
    el.textContent = ms > 0 ? t('endsIn') + ' ' + fmtCountdown(ms) : t('ended');
  });
  tick(); every(1000, tick);
  $$('[data-bid]').forEach(b => b.onclick = async () => {
    const amount = Number($('#bid-' + CSS.escape(b.dataset.bid)).value);
    try {
      const d = await post('/api/market/bid', {auctionId: b.dataset.bid, amount});
      state = d.state; render();
    } catch(e){}
  });
  $('#sellBtn').onclick = async () => {
    try {
      const d = await post('/api/market/list', {playerId: $('#sellPlayer').value, price: Number($('#sellPrice').value)});
      state = d.state; render();
    } catch(e){}
  };
}

/* ---------- onglet Club ---------- */
function viewClub(){
  const wages = (state.squad || []).reduce((s, p) => s + (p.wage || 0), 0);
  const axes = ['serve','reception','set','attack','block','defense','physical','mental'];
  $('#view').innerHTML = `
  <div class="card"><h2>${esc(state.club.name)}</h2>
    <div class="kpi">
      <div class="box"><div class="v">${fmtMoney(state.budget)}</div><div class="l">${t('budget')}</div></div>
      <div class="box"><div class="v">${fmtNum(state.credits)}</div><div class="l">${t('credits')}</div></div>
      <div class="box"><div class="v">${fmtMoney(wages)}</div><div class="l">${t('wages')}</div></div>
      <div class="box"><div class="v">D${state.club.division}</div><div class="l">${t('division')} · ${t('group')} ${state.club.group}</div></div>
    </div>
    <h3>${t('wages')}</h3>
    <table>${[...(state.squad || [])].sort((a, b) => (b.wage || 0) - (a.wage || 0)).map(p =>
      `<tr><td style="text-align:left">${esc(p.name)} <span class="muted">${esc(p.pos)}</span></td><td>${fmtMoney(p.wage)}</td></tr>`).join('')}
    </table></div>
  <div class="card"><h2>${t('sponsor')}</h2>
    ${state.sponsor
      ? `<p>${t('currentSponsor')} : <strong class="gold">${esc(state.sponsor.name)}</strong>
         · ${fmtMoney(state.sponsor.amount)} + ${fmtMoney(state.sponsor.perMatch)} ${t('perMatch')}</p>`
      : `<p class="muted small">${t('noSponsor')}</p>`}
    <h3>${t('sponsorOffers')}</h3>
    ${(state.sponsorOffers || []).map(o => `<div class="row" style="justify-content:space-between;padding:var(--s8) 0;border-bottom:1px solid #222c49">
      <span><strong>${esc(o.name)}</strong><span class="muted small" style="display:block">${fmtMoney(o.amount)} + ${fmtMoney(o.perMatch)} ${t('perMatch')}</span></span>
      <button class="btn sm ${state.sponsor && String(state.sponsor.id) === String(o.id) ? '' : 'primary'}" data-sponsor="${esc(o.id)}">${t('choose')}</button>
    </div>`).join('') || `<div class="empty">—</div>`}
  </div>
  <div class="card"><h2>${t('training')}</h2>
    ${state.trainDoneToday
      ? `<p class="muted">${t('trainDone')}</p>`
      : `<p class="muted small" style="margin-bottom:var(--s13)">${t('trainingD')}</p>
         <div class="axisgrid">${axes.map(a => `<button class="btn sm" data-axis="${a}">${t('ax_' + a)}</button>`).join('')}</div>`}
  </div>`;
  $$('[data-sponsor]').forEach(b => b.onclick = async () => {
    try {
      const d = await post('/api/sponsor', {id: b.dataset.sponsor});
      state = d.state; render();
    } catch(e){}
  });
  $$('[data-axis]').forEach(b => b.onclick = async () => {
    try {
      const d = await post('/api/train', {axis: b.dataset.axis});
      state = d.state;
      if (d.message) toast(d.message, true);
      render();
    } catch(e){}
  });
}

/* ================= écran 4 : match en direct ================= */
let match = null;          // objet match courant
let matchRunning = false;  // boucle /advance active
let matchFast = false;     // avance rapide (mode point ~1/sec)
let matchReport = null;
let matchTacticsOpen = false;
let matchJournal = [];     // lignes affichées localement (survit aux re-rendus)

async function startMatch(type){
  try {
    const d = await post('/api/match/start', {type});
    enterMatch(d.match, true);
  } catch(e){}
}
function enterMatch(m, autoRun){
  match = m; matchReport = null; matchFast = false; matchTacticsOpen = false;
  matchJournal = (m.journal || []).map(line => ({text: line, cls: 'info'}));
  renderMatch();
  if (autoRun) runMatchLoop();
}
function stopMatchLoop(){ matchRunning = false; }

function scoreboardHTML(){
  const m = match;
  const sets = (m.sets || []).map((s, i) =>
    `<span class="st ${i === m.setIndex ? 'cur' : ''}">${s[0]}–${s[1]}</span>`).join('');
  return `<div class="card scoreboard">
    <div class="badge gold">${t('live')} · ${m.type === 'league' ? t('tabLeague') : t('friendly')} · ${t('set')} ${(m.setIndex || 0) + 1}</div>
    <div class="teams" style="margin-top:var(--s13)">
      <div>${jerseySVG(m.home.color1, m.home.color2, m.home.jersey, 52)}
        <div class="tn">${m.serving === 'home' ? '<span class="serve-dot"></span>' : ''}${esc(m.home.name)}</div></div>
      <div class="big">${(m.score || [0,0])[0]}<span class="sep">–</span>${(m.score || [0,0])[1]}</div>
      <div>${jerseySVG(m.away.color1, m.away.color2, m.away.jersey, 52)}
        <div class="tn">${esc(m.away.name)}${m.serving === 'away' ? '<span class="serve-dot"></span>' : ''}</div></div>
    </div>
    <div class="muted small">${t('sets')} : <strong class="gold">${(m.setsWon || [0,0])[0]} – ${(m.setsWon || [0,0])[1]}</strong></div>
    <div class="setsline">${sets}</div>
  </div>`;
}
function otherScoresHTML(){
  const os = match.otherScores || [];
  if (!os.length) return '';
  return `<div class="card"><h2>${t('otherScores')}</h2>
    <table>${os.map(o => `<tr><td style="text-align:left">${esc(o.home)} – ${esc(o.away)}</td>
      <td>${o.sets ? esc(Array.isArray(o.sets) ? o.sets.join('–') : o.sets) : ''}</td>
      <td><strong>${o.score ? esc(Array.isArray(o.score) ? o.score.join('–') : o.score) : ''}</strong></td></tr>`).join('')}
    </table></div>`;
}
function matchTacticsHTML(){
  const m = match;
  const onCourt = (m.onCourt || []).map(playerById).filter(Boolean);
  const bench = (m.bench || []).map(playerById).filter(Boolean);
  const cur = defaultSettings((state.tactics || {}).k1);
  return `<div class="card" id="matchTacticsPanel">
    <h2>${t('btnTactics')}</h2>
    <div class="foreignbar ${m.foreigners > 3 ? 'over' : ''}">
      <span>${t('foreigners')} : ${m.foreigners != null ? m.foreigners : '?'}/3</span>
      <span class="muted small">${t('foreignersMax')}</span>
    </div>
    <p class="muted small">${t('subsUsed')} : ${m.subsUsed || 0} · ${m.timeoutUsed ? t('timeoutUsed') : t('timeout') + ' : 1'}</p>
    <h3>${t('subs')}</h3>
    <div class="grid2">
      <label class="f"><span>${t('subOut')}</span>
        <select id="subOut">${onCourt.map(p => `<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.pos)} · ${p.rating})</option>`).join('')}</select></label>
      <label class="f"><span>${t('subIn')}</span>
        <select id="subIn">${bench.map(p => `<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.pos)} · ${p.rating})${isForeign(p) ? ' · ' + esc(p.nat) : ''}</option>`).join('')}</select></label>
    </div>
    <button class="btn block" id="makeSub" ${bench.length ? '' : 'disabled'}>${t('makeSub')}</button>
    <h3>${t('settings')}</h3>
    <label class="f"><span>${t('serveRisk')} : <strong class="gold" id="mt-riskV">${cur.serveRisk}</strong>/5</span>
      <input type="range" min="1" max="5" step="1" value="${cur.serveRisk}" id="mt-risk"></label>
    <div class="grid2">
      <label class="f"><span>${t('serveTarget')}</span>
        <select id="mt-target">${['weak','libero','oh'].map(v => `<option value="${v}" ${cur.serveTarget === v ? 'selected' : ''}>${t('t_' + v)}</option>`).join('')}</select></label>
      <label class="f"><span>${t('tempo')}</span>
        <select id="mt-tempo">${[1,2,3].map(v => `<option value="${v}" ${Number(cur.tempo) === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="f"><span>${t('blockMode')}</span>
        <select id="mt-block">${['commit','read'].map(v => `<option value="${v}" ${cur.block === v ? 'selected' : ''}>${t('b_' + v)}</option>`).join('')}</select></label>
      <label class="f"><span>${t('recFormation')}</span>
        <select id="mt-rec">${[3,4].map(v => `<option value="${v}" ${Number(cur.recFormation) === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    </div>
    <div class="row">
      <button class="btn sm" id="applySettings" style="flex:1">${t('applySettings')}</button>
      <button class="btn sm" id="timeoutBtn" style="flex:1" ${(m.timeoutsUsed || 0) >= 2 ? 'disabled' : ''}>${t('timeout')}</button>
    </div>
  </div>`;
}
function reportHTML(){
  const r = matchReport || {};
  const teams = r.teams || [];
  const players = r.players || [];
  return `<div class="card"><h2>${t('matchOver')}</h2>
    <h3>${t('reportTeams')}</h3>
    ${teams.length ? `<div style="overflow-x:auto"><table>
      <tr><th>${t('team')}</th><th>${t('st_pts')}</th><th>${t('st_aces')}</th><th>${t('st_blocks')}</th><th>${t('st_attPct')}</th><th>${t('st_recPct')}</th></tr>
      ${teams.map(x => `<tr><td style="text-align:left">${esc(x.name || x.team || '')}</td>
        <td>${x.pts != null ? x.pts : '—'}</td><td>${x.aces != null ? x.aces : '—'}</td><td>${x.blocks != null ? x.blocks : '—'}</td>
        <td>${x.attPct != null ? x.attPct + '%' : '—'}</td><td>${x.recPct != null ? x.recPct + '%' : '—'}</td></tr>`).join('')}
    </table></div>` : '<div class="empty">—</div>'}
    <h3>${t('reportPlayers')}</h3>
    ${players.length ? `<div style="overflow-x:auto"><table>
      <tr><th>${t('player')}</th><th>${t('team')}</th><th>${t('st_pts')}</th><th>${t('st_aces')}</th><th>${t('st_blocks')}</th><th>${t('st_kills')}</th><th>${t('st_digs')}</th><th>${t('st_assists')}</th></tr>
      ${[...players].sort((a, b) => (b.pts || 0) - (a.pts || 0)).map(x =>
        `<tr><td style="text-align:left">${esc(x.name)}</td><td style="text-align:left" class="muted">${esc(x.team || '')}</td>
         <td><strong>${x.pts || 0}</strong></td><td>${x.aces || 0}</td><td>${x.blocks || 0}</td>
         <td>${x.attKill != null ? x.attKill : (x.kills || 0)}</td><td>${x.digs || 0}</td><td>${x.assists || 0}</td></tr>`).join('')}
    </table></div>` : '<div class="empty">—</div>'}
    <button class="btn primary block" id="backBtn" style="margin-top:var(--s21)">${t('backToClub')}</button>
  </div>`;
}
function renderMatch(){
  clearTimers();
  $('#app').className = 'no-nav';
  const done = !!matchReport;
  $('#app').innerHTML = `${topbarHTML()}
    <div id="scoreboard">${scoreboardHTML()}</div>
    ${done ? reportHTML() : `
    <div class="matchbtns">
      <button class="btn sm ${matchTacticsOpen ? 'on' : ''}" id="mtBtn">${t('btnTactics')}</button>
      ${match.official ? '' : `<button class="btn sm ${matchFast ? 'on' : ''}" id="fastBtn">${t('btnFast')}</button>
      <button class="btn sm danger" id="skipBtn">${t('btnSkip')}</button>`}
    </div>
    ${matchRunning ? '' : `<button class="btn primary block" id="resumeMatch" style="margin-bottom:var(--s13)">${t('resume')}</button>`}
    <div id="mtPanel">${matchTacticsOpen ? matchTacticsHTML() : ''}</div>
    <div class="card"><div class="journal" id="journal">
      ${matchJournal.slice(-120).map(l => `<div class="jl ${esc(l.cls)}">${esc(l.text)}</div>`).join('')}
    </div></div>`}
    <div id="otherScores">${otherScoresHTML()}</div>`;
  bindTopbar();
  const j = $('#journal'); if (j) j.scrollTop = j.scrollHeight;
  if (done){
    $('#backBtn').onclick = async () => {
      match = null; matchReport = null; tac = null; leagueData = null;
      try { await refreshState(); } catch(e){}
      tab = 'match'; render();
    };
    return;
  }
  $('#mtBtn').onclick = () => { matchTacticsOpen = !matchTacticsOpen; renderMatch(); };
  const fb = $('#fastBtn'); if (fb) fb.onclick = () => { matchFast = !matchFast; renderMatch(); if (!matchRunning) runMatchLoop(); };
  const skb = $('#skipBtn'); if (skb) skb.onclick = async () => {
    if (!confirm(t('skipConfirm'))) return;
    stopMatchLoop();
    try {
      const d = await post('/api/match/skip', {matchId: match.id});
      match = d.match; matchReport = d.report || {};
      renderMatch();
    } catch(e){ runMatchLoop(); }
  };
  const rm = $('#resumeMatch');
  if (rm) rm.onclick = () => runMatchLoop();
  bindMatchTactics();
}
function bindMatchTactics(){
  const risk = $('#mt-risk');
  if (risk) risk.oninput = e => { $('#mt-riskV').textContent = e.target.value; };
  const apply = async payload => {
    try {
      const d = await post('/api/match/tactics', Object.assign({matchId: match.id, since: match.cursor || 0}, payload));
      (d.actions || []).forEach(a => appendJournal([a]));
      if (d.journalNote) appendJournal([{t: 'info', text: d.journalNote}]);
      if (d.match) match = d.match;
      renderMatch();
    } catch(e){}
  };
  const sub = $('#makeSub');
  if (sub) sub.onclick = () => apply({subOut: $('#subOut').value, subIn: $('#subIn').value});
  const as = $('#applySettings');
  if (as) as.onclick = () => {
    const plan = {
      serveRisk: Number($('#mt-risk').value), serveTarget: $('#mt-target').value,
      tempo: Number($('#mt-tempo').value), block: $('#mt-block').value,
      recFormation: Number($('#mt-rec').value)
    };
    apply({settings: {k1: plan, k2: plan}});
  };
  const to = $('#timeoutBtn');
  if (to) to.onclick = () => apply({timeout: true});
}
function appendJournal(actions){
  const j = $('#journal');
  if (!j) return;
  actions.forEach(a => {
    if (matchFast && a.t !== 'point' && a.t !== 'info') return;
    const cls = (a.t === 'point' ? 'point ' : a.t === 'info' ? 'info ' : '') + (a.team || '');
    matchJournal.push({text: a.text || '', cls});
    const div = document.createElement('div');
    div.className = 'jl ' + cls;
    div.textContent = a.text || '';
    j.appendChild(div);
  });
  while (j.children.length > 220) j.removeChild(j.firstChild);
  j.scrollTop = j.scrollHeight;
}
async function runMatchLoop(){
  if (matchRunning || !match || matchReport) return;
  matchRunning = true;
  const rb = $('#resumeMatch'); if (rb) rb.remove();
  while (matchRunning && match && !matchReport){
    let d;
    try {
      d = await post('/api/match/advance', {matchId: match.id, since: match.cursor || 0, mode: (!match.official && matchFast) ? 'point' : 'action'});
    } catch(e){ break; }
    if (!matchRunning) break;
    const actions = d.actions || [];
    if (d.match) match = d.match;
    // rythme temps réel : chaque action s'affiche puis on attend sa durée, sans pause entre services
    for (const a of actions){
      if (!matchRunning) break;
      appendJournal([a]);
      const sb = $('#scoreboard'); if (sb) sb.innerHTML = scoreboardHTML();
      const os = $('#otherScores'); if (os) os.innerHTML = otherScoresHTML();
      await sleep(matchFast ? 1000 : (a.dur != null ? a.dur : 800));
    }
    if (d.done){
      matchReport = d.report || {};
      matchRunning = false;
      renderMatch();
      return;
    }
    if (!actions.length) await sleep(600);
  }
  matchRunning = false;
  if (match && !matchReport && $('#journal')) renderMatch();
}

/* ================= routage / démarrage ================= */
function render(){
  clearTimers();
  if (!user) return renderLanding();
  if (!state || !state.club) return renderCreateClub();
  if (match) return renderMatch();
  renderGame();
}
(async function boot(){
  document.documentElement.lang = lang;
  $('#app').innerHTML = `<div class="loading">${t('loading')}</div>`;
  try {
    const me = await api('/api/me');
    user = me.user; state = me.state;
    if (state) loadCountries().then(() => { if (!match) render(); }).catch(() => {});
  } catch(e){ user = null; state = null; }
  render();
})();
