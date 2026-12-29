'use strict';
/* Filet statique responsive paysage (toujours exécuté, même sans
   Chromium) : l'audit de layout réel est test/responsive.audit.js
   (640x360 -> 1180x820). Ici on verrouille les causes racines :
   aucun scroll horizontal de masquage ou interne, aucune bannière
   permanente (fonds de menus + retour), safe areas, orientation
   native paysage Android/iOS, contrôles officiels sans avance
   rapide/passer. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'www/style.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const app = fs.readFileSync(path.join(root, 'www/js/app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'www/index.html'), 'utf8');
const manifest = fs.readFileSync(path.join(root, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
const plist = fs.readFileSync(path.join(root, 'ios/App/App/Info.plist'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

assert.ok(html.includes('width=device-width'), 'viewport device-width');
assert.ok(html.includes('viewport-fit=cover'), 'viewport-fit cover (safe areas)');
assert.ok(!/overflow-x\s*:\s*(auto|scroll|hidden)/.test(css),
  'CSS : aucun overflow-x auto/scroll/hidden (pas de masquage, pas de swipe interne)');
assert.ok(!app.includes('overflow-x'), 'JS : aucun wrapper overflow-x');
assert.ok(!/min-width:\s*(110|140)px/.test(app), 'JS : aucune largeur fixe inline bloquante');

/* Orientation native paysage verrouillée */
assert.ok(manifest.includes('android:screenOrientation="landscape"'),
  'Android : screenOrientation landscape');
assert.ok(!plist.includes('UIInterfaceOrientationPortrait'),
  'iOS : aucune orientation portrait');
assert.ok((plist.match(/UIInterfaceOrientationLandscape/g) || []).length >= 4,
  'iOS : paysage gauche/droite (iPhone + iPad)');

for (const needle of [
  '#app{max-width:none;height:100dvh;display:flex;flex-direction:column', /* shell paysage */
  '#view{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto', /* contenu défilant */
  '.menu-bg{position:fixed;inset:0;z-index:0',         /* fond de menu plein écran */
  '.menu-bg::after{content:"";position:absolute;inset:0', /* voile sombre lisibilité */
  'rgba(13,18,32,.52)',                                /* voile menu (alpha >= .5) */
  '.menu-bg.bg-dim .menu-art{opacity:.34}',            /* données : fond très atténué */
  '.backbtn{position:fixed;z-index:45',                /* retour discret en coin */
  '#app.has-back #view{padding-top:calc(var(--s55)',   /* contenu jamais sous le retour */
  'env(safe-area-inset-left)', 'env(safe-area-inset-right)', /* encoches latérales */
  '.hometiles{flex:1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr))', /* 4 pôles */
  '.polegrid{flex:1;display:grid',                     /* menu du pôle */
  '.polebtn{position:relative;display:flex',           /* grosses entrées du menu */
  '.homehead{display:flex',                            /* infos club sur l'accueil */
  '.matchlayout{display:grid',                        /* terrain + journal à côté */
  '.court-land{aspect-ratio:16/10',                   /* feuille de match horizontale */
  '.clubname{min-width:0',
  'th,td{overflow-wrap:anywhere}',
  'grid-template-columns:repeat(3,minmax(0,1fr))',
  '.tut-card', 'width:min(920px,100%)',
  '.court-bench{display:none}',
  '@media(prefers-reduced-motion:reduce)',
]) assert.ok(css.includes(needle), 'CSS contient : ' + needle);
assert.ok((css.match(/min-width:0/g) || []).length >= 15, 'min-width:0 systématique flex/grid');
assert.ok(css.includes('@media(max-width:760px)'), 'breakpoint petit paysage');
assert.ok(css.includes('@media(max-height:430px)'), 'breakpoint hauteur téléphone paysage');

/* Aucune bannière permanente, ni en haut ni en bas, ni sous-navigation */
for (const banned of ['.topbar', '.bottomnav', '.subnav', '--nav:', '--topbar:'])
  assert.ok(!css.includes(banned), 'CSS sans bannière : ' + banned);
for (const banned of ['topbarHTML', 'bottomnavHTML', 'subnavHTML', 'id="topbar"',
                      'id="bottomnav"', 'data-tab='])
  assert.ok(!app.includes(banned), 'JS sans bannière : ' + banned);

/* Navigation accueil -> menu du pôle -> page, retour partout */
for (const needle of [
  "['club','tabClub'", "['team','navTeam'",
  "['tournaments','navTournaments'", "['transfers','navTransfers'",
  'function viewHome()', 'function viewPole(pole)', 'function viewClubFinances()',
  'function viewStaff()', 'function viewIdentity()', 'function viewSocial()',
  'function viewWatchlist()', 'function auctionRowHTML(', 'function openAuction(',
  'function analysisHTML(',
  'function shareResultCard(', 'function menuArtSVG(kind)', 'function goBack()',
  'function handleBack()', "addEventListener('popstate'",
  "addListener('backButton'", 'id="navBack"', 'id="homeClubInfo"',
  "'homeLiveBtn'", "'poleLiveBtn'", "'tournamentsLiveBtn'",
  'id="poleMenu"', 'data-bg="',
  "dismissedLiveId", 'function leaveMatch()', 'function enterLive()',
]) assert.ok(app.includes(needle), 'JS contient : ' + needle);
/* Prêts supprimés (29 décembre 2026) : aucune trace dans l'interface */
for (const banned of ['viewLoans', 'subLoans', 'data-loan-', '/api/loans', 'loanOffers'])
  assert.ok(!app.includes(banned), 'JS sans prêts : ' + banned);
/* Fonds différents par pôle, aucun texte ni URL externe dans les scènes */
for (const kind of ['club', 'team', 'tournaments', 'transfers'])
  assert.ok(app.includes("kind === '" + kind + "'"), 'fond du pôle ' + kind);
const art = app.slice(app.indexOf('function menuArtSVG(kind){'),
  app.indexOf('function backdropHTML('));
assert.ok(!art.includes('<text'), 'fonds : aucun texte dans les images');
assert.ok(!/https?:/.test(art), 'fonds : aucune URL externe');
/* Bouton retour Android : plugin Capacitor App déclaré */
assert.ok(pkg.dependencies['@capacitor/app'], '@capacitor/app installé (retour Android)');
/* Tutoriel : plus de mention des barres, navigation retour expliquée */
assert.ok(!app.includes('navigation toujours en bas'), 'tutoriel FR sans barre du bas');
assert.ok(!app.includes('navigation always at the bottom'), 'tutoriel EN sans barre du bas');
assert.ok(app.includes('appuie sur Retour'), 'tutoriel FR explique le retour');
assert.ok(app.includes('press Back'), 'tutoriel EN explique le retour');

/* Officiel : le markup du direct ne contient ni avance rapide ni passer ;
   l'amical les garde, le replay a ses contrôles de lecture. */
const renderMatch = app.slice(app.indexOf('function renderMatch(){'),
  app.indexOf('function bindMatchTactics(){'));
const officialBranch = renderMatch.slice(renderMatch.indexOf(': official'),
  renderMatch.indexOf(': `<div class="matchbtns">'));
assert.ok(officialBranch.includes('mtBtn'), 'officiel : bouton Tactique présent');
assert.ok(!officialBranch.includes('fastBtn') && !officialBranch.includes('skipBtn'),
  'officiel : ni avance rapide ni passer');
assert.ok(renderMatch.includes('id="fastBtn"') && renderMatch.includes('id="skipBtn"'),
  'amical : contrôles conservés');
assert.ok(renderMatch.includes('id="replayPauseBtn"'), 'replay : contrôles de lecture');
assert.ok(app.includes("mode: (!official && matchFast) ? 'point' : 'action'"),
  'boucle : mode point jamais demandé en officiel');
/* Terrain horizontal */
assert.ok(app.includes('const COURT_W = 720, COURT_H = 440'),
  'terrain animé horizontal 720x440');

console.log('TESTS RESPONSIVE CSS/DOM STATIQUES (PAYSAGE, SANS BANNIÈRES) : OK');
