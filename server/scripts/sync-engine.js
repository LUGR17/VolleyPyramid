'use strict';
/* Synchronise le moteur de jeu depuis l'app (source unique de vérité) :
     ../volley-pyramid-app/src/game.js      -> engine/game.js
     ../volley-pyramid-app/src/countries.js -> engine/countries.js
   Usage :
     node scripts/sync-engine.js           copie + écrit engine/SYNC.json (sha256)
     node scripts/sync-engine.js --check   vérifie qu'aucune divergence silencieuse
                                           n'existe (code de sortie 1 si écart)
   Le serveur charge engine/game.js ; ne jamais éditer engine/ à la main.
   Après toute modification du moteur dans l'app, relancer la synchro et
   committer les deux côtés ensemble. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const siblingSrc = path.join(root, '..', 'volley-pyramid-app', 'src');
const repoSrc = path.join(root, '..', 'src'); // disposition dépôt : server/ à côté de src/
const srcDir = process.env.VP_ENGINE_SRC || (fs.existsSync(siblingSrc) ? siblingSrc : repoSrc);
const dstDir = path.join(root, 'engine');
const FILES = ['game.js', 'countries.js'];
const sha = buf => crypto.createHash('sha256').update(buf).digest('hex');

function banner(file) {
  return `/* COPIE SYNCHRONISÉE de volley-pyramid-app/src/${file} — ne pas éditer ici.\n` +
    `   Source unique : l'app. Resynchroniser : node scripts/sync-engine.js */\n`;
}

if (process.argv.includes('--check')) {
  let ok = true;
  const manifestPath = path.join(dstDir, 'SYNC.json');
  let manifest = null;
  try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); } catch (e) { /* absent */ }
  for (const file of FILES) {
    const dst = path.join(dstDir, file);
    if (!fs.existsSync(dst)) { console.error(`MANQUANT : engine/${file}`); ok = false; continue; }
    const dstContent = fs.readFileSync(dst, 'utf8');
    const body = dstContent.startsWith('/* COPIE SYNCHRONISÉE')
      ? dstContent.slice(dstContent.indexOf('*/\n') + 3) : dstContent;
    if (manifest && manifest.files && manifest.files[file] !== sha(body)) {
      console.error(`DIVERGENCE : engine/${file} ne correspond pas à SYNC.json (édition manuelle ?)`);
      ok = false;
    }
    const src = path.join(srcDir, file);
    if (fs.existsSync(src)) {
      if (sha(fs.readFileSync(src, 'utf8')) !== sha(body)) {
        console.error(`DIVERGENCE : engine/${file} != volley-pyramid-app/src/${file} — lancer node scripts/sync-engine.js`);
        ok = false;
      }
    } else {
      console.log(`(source app absente pour ${file} : contrôle limité au manifeste)`);
    }
  }
  if (!ok) process.exit(1);
  console.log('Moteur synchronisé : aucune divergence app <-> serveur.');
} else {
  fs.mkdirSync(dstDir, { recursive: true });
  const manifest = { syncedAt: new Date().toISOString(), source: 'volley-pyramid-app/src', files: {} };
  for (const file of FILES) {
    const src = path.join(srcDir, file);
    const body = fs.readFileSync(src, 'utf8');
    fs.writeFileSync(path.join(dstDir, file), banner(file) + body);
    manifest.files[file] = sha(body);
    console.log(`synchronisé engine/${file} sha256=${manifest.files[file].slice(0, 12)}…`);
  }
  fs.writeFileSync(path.join(dstDir, 'SYNC.json'), JSON.stringify(manifest, null, 2) + '\n');
}
