'use strict';
/* Génère www/js/countries.js et www/js/game.js depuis src/ (CommonJS -> navigateur).
   src/ reste la source testée sous Node ; www/ est ce que Capacitor embarque. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

function transform(file, replacements, banner) {
  let code = fs.readFileSync(path.join(root, 'src', file), 'utf8');
  for (const [from, to] of replacements) {
    if (!code.includes(from)) throw new Error(`${file} : motif introuvable : ${from}`);
    code = code.replace(from, to);
  }
  const out = path.join(root, 'www', 'js', file);
  // IIFE : évite les collisions de const entre scripts (COUNTRIES, etc.)
  fs.writeFileSync(out, banner + '(function () {\n' + code + '\n})();\n');
  console.log('généré', path.relative(root, out));
}

transform('countries.js',
  [['module.exports = { COUNTRIES, NAME_POOLS, CLUB_WORDS };',
    'window.VPCountries = { COUNTRIES, NAME_POOLS, CLUB_WORDS };']],
  '/* Généré par scripts/build-www.js depuis src/countries.js — ne pas éditer. */\n');

transform('game.js',
  [["const { COUNTRIES, NAME_POOLS, CLUB_WORDS } = require('./countries');",
    'const { COUNTRIES, NAME_POOLS, CLUB_WORDS } = window.VPCountries;'],
   ['module.exports = {', 'window.VPGame = {']],
  '/* Généré par scripts/build-www.js depuis src/game.js — ne pas éditer. */\n');
