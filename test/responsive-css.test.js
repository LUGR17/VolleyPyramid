'use strict';
/* Filet statique responsive paysage (toujours exécuté, même sans
   Chromium) : l'audit de layout réel est test/responsive.audit.js
   (640x360 -> 1180x820). Ici on verrouille les causes racines :
   aucun scroll horizontal de masquage ou interne, barres persistantes
   en flux flex, safe areas latérales, orientation native paysage
   Android/iOS, contrôles officiels sans avance rapide/passer. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'www/style.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const app = fs.readFileSync(path.join(root, 'www/js/app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'www/index.html'), 'utf8');
const manifest = fs.readFileSync(path.join(root, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
const plist = fs.readFileSync(path.join(root, 'ios/App/App/Info.plist'), 'utf8');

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
  '#view{flex:1;min-height:0;overflow-y:auto',        /* contenu central défilant */
  '.bottomnav{position:static;flex:none',             /* barre basse jamais recouverte */
  'env(safe-area-inset-left)', 'env(safe-area-inset-right)', /* encoches latérales */
  '.hometiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))', /* 4 pôles */
  '.subnav{position:sticky',                          /* sous-navigation du pôle */
  '.matchlayout{display:grid',                        /* terrain + journal à côté */
  '.court-land{aspect-ratio:16/10',                   /* feuille de match horizontale */
  '.bottomnav button{min-width:0',
  '.clubname{min-width:0',
  'th,td{overflow-wrap:anywhere}',
  'grid-template-columns:repeat(3,minmax(0,1fr))',
  '.tut-card', 'width:min(920px,100%)',
  '.court-bench{display:none}',
]) assert.ok(css.includes(needle), 'CSS contient : ' + needle);
assert.ok((css.match(/min-width:0/g) || []).length >= 15, 'min-width:0 systématique flex/grid');
assert.ok(css.includes('@media(max-width:760px)'), 'breakpoint petit paysage');
assert.ok(css.includes('@media(max-height:430px)'), 'breakpoint hauteur téléphone paysage');

/* Navigation 5 pôles + sous-pages, aucune ancienne vue perdue */
for (const needle of [
  "['home','navHome'", "['club','tabClub'", "['team','navTeam'",
  "['tournaments','navTournaments'", "['transfers','navTransfers'",
  'function viewHome()', 'function viewClubFinances()', 'function viewStaff()',
  'function viewIdentity()', 'function viewSocial()', 'function viewWatchlist()',
  'function viewLoans()', 'function analysisHTML(', 'function shareResultCard(',
  'data-top-countdown', 'id="bottomnav"', 'id="topbar"',
]) assert.ok(app.includes(needle), 'JS contient : ' + needle);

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

console.log('TESTS RESPONSIVE CSS/DOM STATIQUES (PAYSAGE) : OK');
