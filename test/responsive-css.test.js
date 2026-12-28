'use strict';
/* Filet statique responsive (toujours exécuté, même sans Chromium) :
   l'audit de layout réel est test/responsive.audit.js. Ici on verrouille
   les causes racines : aucun scroll horizontal de masquage ou interne,
   unités fluides, min-width:0, colonnes prioritaires, contrôles officiels
   sans avance rapide/passer dans le markup. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'www/style.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const app = fs.readFileSync(path.join(root, 'www/js/app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'www/index.html'), 'utf8');

assert.ok(html.includes('width=device-width'), 'viewport device-width');
assert.ok(!/overflow-x\s*:\s*(auto|scroll|hidden)/.test(css),
  'CSS : aucun overflow-x auto/scroll/hidden (pas de masquage, pas de swipe interne)');
assert.ok(!app.includes('overflow-x'), 'JS : aucun wrapper overflow-x');
assert.ok(!/min-width:\s*(110|140)px/.test(app), 'JS : aucune largeur fixe inline bloquante');
for (const needle of [
  '.bottomnav button{min-width:0',          /* 7 onglets tiennent à 320px */
  '.topbar{flex-wrap:wrap',                 /* topbar se replie */
  '.clubname{min-width:0',                  /* nom de club ellipsis */
  'th,td{overflow-wrap:anywhere}',          /* tableaux qui se replient */
  '.col-opt{display:none}',                 /* colonnes secondaires < 560px */
  'grid-template-columns:repeat(3,minmax(0,1fr))', /* boutons match fluides */
  '.tut-card', 'width:min(640px,100%)',     /* modales bornées au viewport */
  '.court-bench{display:none}',             /* banc masqué, 6 + remplaçant */
]) assert.ok(css.includes(needle), 'CSS contient : ' + needle);
assert.ok((css.match(/min-width:0/g) || []).length >= 15, 'min-width:0 systématique flex/grid');
assert.ok(css.includes('@media(max-width:639px)'), 'breakpoint mobile');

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

console.log('TESTS RESPONSIVE CSS/DOM STATIQUES : OK');
