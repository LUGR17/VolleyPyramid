'use strict';
/* Audit responsive automatisé — vrai moteur de layout (Chromium headless via
   CDP, aucun jsdom : jsdom ne fait pas de layout). Sert www/ en local, sème
   une partie réaliste "pire cas" (noms longs, stats remplies, historique),
   puis mesure chaque écran à chaque largeur :
     - documentElement.scrollWidth vs clientWidth (scroll horizontal page)
     - tout élément visible dépassant le viewport à gauche/droite
     - tout conteneur à scroll horizontal interne (overflow-x auto/scroll
       avec scrollWidth > clientWidth) : interdit aussi, les tableaux
       doivent tenir par colonnes prioritaires, pas par swipe interne.
   Paysage verrouillé : 640x360 / 740x360 / 844x390 / 915x412 /
   1024x768 / 1180x820. Aucune bannière permanente : absence des
   barres vérifiée sur chaque écran, fond de menu + voile sombre
   (alpha) + bouton retour discret vérifiés aussi, navigation
   accueil -> menu du pôle -> page et sortie/reprise du direct
   exercées par le bouton retour.
   Usage : node test/responsive.audit.js [--sizes=640x360,844x390] [--json]
   Chromium cherché dans $CHROME_BIN puis chemins usuels ; absent = SKIP
   explicite (exit 0) pour ne pas casser une CI sans navigateur, les tests
   CSS/DOM statiques de test/responsive-css.test.js restent le filet. */
const assert = require('assert');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const game = require('../src/game');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const sizesArg = (args.find(a => a.startsWith('--sizes=')) || '').slice(8);
const SIZES = sizesArg
  ? sizesArg.split(',').map(x => x.split('x').map(Number))
  : [[640,360],[740,360],[844,390],[915,412],[1024,768],[1180,820]];
const JSON_OUT = args.includes('--json');

function findChrome() {
  const candidates = [process.env.CHROME_BIN, '/opt/meta-chromium/chrome',
    '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable'];
  for (const c of candidates) if (c && fs.existsSync(c)) return c;
  for (const name of ['chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable']) {
    try { return execFileSync('which', [name], { encoding: 'utf8' }).trim(); } catch (e) { /* suivant */ }
  }
  return null;
}

/* Partie "pire cas" : noms de clubs longs, stats et historiques remplis pour
   que tableaux/cartes soient dans leur état le plus large. */
function seedSave(mutator) {
  const s = game.createGame({ name: 'Les Aigles Volants de Lyon', country: 'FR', color1: '#c9a227', color2: '#0d1220', jersey: 2 });
  const longNames = ['Les Panthères Noires de Montpellier', 'Volley Club Olympique de Tourcoing',
    'Les Renards Argentés de Strasbourg', 'Union Sportive des Albatros de Nantes',
    'Les Tigres Bondissants de Bordeaux', 'Club Athlétique des Faucons de Lille',
    'Les Loups Gris de Clermont-Ferrand', 'Association des Dauphins de Marseille',
    'Les Ours Polaires de Grenoble Alpes'];
  s.teams.forEach((t, i) => { if (i > 0) t.name = longNames[i - 1]; });
  s.teams.forEach((t, ti) => {
    t.teamStats = { aces: 42, blocks: 87, att: 612, attKill: 301, rec: 540, recPos: 388, ptsFor: 1210, ptsAgainst: 1180 };
    t.squad.forEach((p, pi) => {
      p.stats = { pts: 180 - pi * 7, aces: 21, blocks: 34, att: 310, attKill: 152, attErr: 41,
        rec: 290, recPos: 201, recPerf: 96, recErr: 18, digs: 143, sets: 402, assists: 288, serveErr: 27 };
      if (ti === 0 && pi === 0) p.name = 'Jean-Baptiste Alexandre Maximilien';
    });
  });
  s.finance.history = Array.from({ length: 8 }, (_, i) => ({
    at: new Date(Date.now() - i * 86400000).toISOString(),
    label: 'Billetterie championnat journée ' + (18 - i) + ' contre Les Panthères Noires de Montpellier',
    amount: i % 2 ? -12450 : 18750, balance: 54321 - i * 1000,
  }));
  s.journal = Array.from({ length: 6 }, (_, i) => ({
    at: new Date(Date.now() - i * 3600000).toISOString(), type: 'result',
    text: 'Championnat — journée ' + (12 - i) + ' : Les Aigles Volants de Lyon 3-2 Les Panthères Noires de Montpellier (25-23 22-25 25-19 21-25 15-12).',
  }));
  s.news = ['Les Aigles Volants de Lyon remportent un match en cinq sets contre Les Panthères Noires de Montpellier devant un public record.'];
  s.lastDaily = new Date().toISOString().slice(0, 10);
  s.lastSeenAt = new Date().toISOString();
  if (mutator) mutator(s);
  return JSON.stringify(s);
}

function serveWww() {
  const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css' };
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = path.join(ROOT, 'www', urlPath === '/' ? 'index.html' : urlPath);
    fs.readFile(file, (err, body) => {
      if (err) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
      res.end(body);
    });
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

/* --- mini client CDP --- */
class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.listeners = new Map();
    ws.addEventListener('message', ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
      } else if (msg.method && this.listeners.has(msg.method)) {
        this.listeners.get(msg.method).forEach(fn => fn(msg.params));
      }
    });
  }
  send(method, params) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params: params || {} }));
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
    return r.result.value;
  }
  async waitFor(expression, label, timeoutMs) {
    const deadline = Date.now() + (timeoutMs || 8000);
    while (Date.now() < deadline) {
      try { if (await this.eval(expression)) return; } catch (e) { /* page en transition */ }
      await new Promise(r => setTimeout(r, 60));
    }
    throw new Error('timeout audit: ' + label);
  }
}

const MEASURE = `(() => {
  const de = document.documentElement;
  /* clientWidth = largeur visible réelle ; innerWidth s'élargit quand le
     contenu déborde (c'est le bug rapporté : swipe gauche-droite). */
  const iw = de.clientWidth;
  const offenders = [], innerScroll = [];
  const desc = el => {
    let s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    if (el.className && typeof el.className === 'string' && el.className.trim())
      s += '.' + el.className.trim().split(/\\s+/).slice(0, 3).join('.');
    const txt = (el.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 40);
    return s + (txt ? ' "' + txt + '"' : '');
  };
  document.querySelectorAll('body *').forEach(el => {
    if (el.closest('.menu-bg')) return; /* décor clippé par le fond plein écran */
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return;
    if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 1)
      innerScroll.push(desc(el) + ' scrollW=' + el.scrollWidth + ' clientW=' + el.clientWidth);
    if (r.left < -0.6 || r.right > iw + 0.6)
      offenders.push(desc(el) + ' [' + Math.round(r.left) + '..' + Math.round(r.right) + '] vs ' + iw);
  });
  const bgEl = document.querySelector('.menu-bg');
  let veilAlpha = null;
  if (bgEl) {
    const bi = getComputedStyle(bgEl, '::after').backgroundImage || '';
    const m = /rgba\\(13, 18, 32, ([\\d.]+)\\)/.exec(bi);
    veilAlpha = m ? Number(m[1]) : null;
  }
  const tileEl = document.querySelector('.hometile, .polebtn');
  let tileAlpha = null;
  if (tileEl) {
    const m = /rgba\\(\\d+, \\d+, \\d+, ([\\d.]+)\\)/.exec(getComputedStyle(tileEl).backgroundImage || '');
    tileAlpha = m ? Number(m[1]) : null;
  }
  const viewEl = document.querySelector('#view');
  return {
    viewScrollHeight: viewEl ? viewEl.scrollHeight : 0,
    viewClientHeight: viewEl ? viewEl.clientHeight : 0,
    viewOverflowY: viewEl ? getComputedStyle(viewEl).overflowY : '',
    innerWidth: iw, clientWidth: de.clientWidth, scrollWidth: de.scrollWidth,
    bodyScrollWidth: document.body ? document.body.scrollWidth : 0,
    offenders: offenders.slice(0, 8), innerScroll: innerScroll.slice(0, 8),
    barsPresent: !!document.querySelector('#topbar, #bottomnav, .subnav'),
    bg: bgEl ? { kind: bgEl.dataset.bg, dim: bgEl.classList.contains('bg-dim'),
                 veilAlpha, svg: !!bgEl.querySelector('svg') } : null,
    back: !!document.querySelector('#navBack'),
    tileAlpha,
  };
})()`;

async function main() {
  const chrome = findChrome();
  if (!chrome) {
    console.log('AUDIT RESPONSIVE : SKIP (aucun Chromium trouvé, $CHROME_BIN non défini)');
    return;
  }
  const server = await serveWww();
  const base = 'file://' + path.join(ROOT, 'www', 'index.html'); /* file:// : le Chromium VM bloque 127.0.0.1 (local-network checks) */
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'vp-audit-'));
  const chromeArgs = ['--headless=new', '--disable-gpu', '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessSendPreflights', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--window-size=430,900', 'about:blank'];
  /* Le Chromium de la VM (/opt/meta-chromium) exige une policy WebGL signée
     pour démarrer ; l'audit ne charge que du 127.0.0.1 sans WebGL, une
     policy minimale suffit. Les Chromium standard ignorent ces switches
     inconnus, on ne les passe donc qu'à celui-ci. */
  if (chrome.includes('meta-chromium')) {
    const crypto = require('crypto');
    const policy = 'hatch-webgl-allowed-domains-v1\nexample.com\n';
    const policyFile = path.join(profile, 'webgl-policy.txt');
    fs.writeFileSync(policyFile, policy);
    const sha = crypto.createHash('sha256').update(policy).digest('hex');
    chromeArgs.splice(4, 0, `--hatch-webgl-allowed-domains-file=${policyFile}`,
      `--hatch-webgl-allowed-domains-sha256=${sha}`);
  }
  const proc = spawn(chrome, chromeArgs, { stdio: ['ignore', 'pipe', 'pipe'] });
  const results = [];
  try {
    /* Port DevTools écrit dans le profil */
    let port = null;
    for (let i = 0; i < 100 && !port; i++) {
      const f = path.join(profile, 'DevToolsActivePort');
      if (fs.existsSync(f)) port = Number(fs.readFileSync(f, 'utf8').split('\n')[0]);
      else await new Promise(r => setTimeout(r, 100));
    }
    assert.ok(port, 'port DevTools introuvable');
    const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    const page = targets.find(t => t.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.addEventListener('open', resolve); ws.addEventListener('error', reject); });
    const cdp = new CDP(ws);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    cdp.on('Page.javascriptDialogOpening', () => cdp.send('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}));

    const expectedBg = screen => {
      const pole = ['club', 'team', 'tournaments', 'transfers']
        .find(x => screen === x + '-menu' || screen.startsWith(x + '-') || screen.startsWith('en-' + x + '-'));
      if (screen.endsWith('-menu')) return { kind: pole, dim: false };
      if (pole) return { kind: pole, dim: true };
      if (screen.startsWith('tutorial-')) {
        const kinds = ['home', 'team', 'team', 'tournaments', 'transfers', 'tournaments', 'club'];
        const kind = kinds[Number(screen.split('-')[1]) - 1];
        return { kind, dim: kind !== 'home' };
      }
      if (/^(friendly|official|replay)-/.test(screen) || screen === 'analysis-modal')
        return { kind: 'tournaments', dim: true };
      if (screen === 'player-modal') return { kind: 'team', dim: true };
      return { kind: 'home', dim: false };
    };
    const NO_BACK = new Set(['home', 'en-home', 'absence-modal', 'tutorial-1',
      'create-1', 'create-2', 'create-3']);
    const measure = async (width, screen) => {
      await new Promise(r => setTimeout(r, 120));
      const m = await cdp.eval(MEASURE);
      const exp = expectedBg(screen);
      const bgOk = !!m.bg && m.bg.svg && m.bg.kind === exp.kind && m.bg.dim === exp.dim
        && m.bg.veilAlpha != null && m.bg.veilAlpha >= 0.5;
      const backOk = m.back === !NO_BACK.has(screen);
      const tileOk = m.tileAlpha == null || m.tileAlpha >= 0.8;
      /* Accueil + menus de pôle (dont Club) : zéro défilement vertical. */
      const noVertical = screen === 'home' || screen === 'en-home' || screen.endsWith('-menu');
      const verticalBad = noVertical && m.viewScrollHeight > m.viewClientHeight + 1;
      const bad = m.scrollWidth > m.clientWidth + 1 || m.bodyScrollWidth > m.clientWidth + 1
        || m.offenders.length > 0 || m.innerScroll.length > 0
        || m.barsPresent || !bgOk || !backOk || !tileOk || verticalBad;
      results.push({ width, screen, ...m, expectedBg: exp, bgOk, backOk, tileOk, verticalBad, ok: !bad });
      return m;
    };
    const setSize = async (width, height) => {
      await cdp.send('Emulation.setDeviceMetricsOverride',
        { width, height, deviceScaleFactor: 1, mobile: width < 1024 });
    };
    const goto = async (seedScript) => {
      /* URL unique : attendre le commit de CETTE navigation, pas l'ancienne
         page (dont la boucle de match pourrait réécrire la sauvegarde). */
      const url = base + '?audit=' + Date.now() + Math.random();
      await cdp.send('Page.navigate', { url });
      await cdp.waitFor(`location.href === ${JSON.stringify(url)} && document.readyState === 'complete'`, 'chargement');
      if (seedScript) {
        /* Après le seed, geler les écritures de l'ancienne page jusqu'au
           reload : sa boucle officielle/watcher ne doit pas écraser le seed. */
        await cdp.eval(seedScript + '; Storage.prototype.setItem = function () {};');
        await cdp.send('Page.reload', { ignoreCache: true });
        await cdp.waitFor(`document.readyState === 'complete'`, 'rechargement');
      }
    };
    const click = sel => cdp.eval(`(() => { const el = document.querySelector(${JSON.stringify(sel)});
      if (!el) return false; el.click(); return true; })()`);
    const clickBack = async () => {
      assert.ok(await click('#navBack'), 'bouton retour visible');
      await new Promise(r => setTimeout(r, 140));
    };
    const goHome = async () => {
      for (let i = 0; i < 6; i++) {
        if (await cdp.eval(`!!document.querySelector('#homeTiles')`)) return;
        await clickBack();
      }
      await cdp.waitFor(`!!document.querySelector('#homeTiles')`, 'retour accueil');
    };
    const clickPole = async pole => {
      await goHome();
      const ok = await cdp.eval(`(() => { const b = document.querySelector('[data-go="${pole}"]');
        if (!b) return false; b.click(); return true; })()`);
      assert.ok(ok, 'tuile pôle ' + pole);
      await cdp.waitFor(`!!document.querySelector('#poleMenu[data-pole="${pole}"]')`, 'menu ' + pole);
      return true;
    };
    const clickSub = async sub => {
      if (!await cdp.eval(`!!document.querySelector('#poleMenu')`)) {
        await clickBack();
        await cdp.waitFor(`!!document.querySelector('#poleMenu')`, 'retour menu du pôle');
      }
      const ok = await cdp.eval(`(() => { const b = document.querySelector('#poleMenu [data-sub="${sub}"]');
        if (!b) return false; b.click(); return true; })()`);
      assert.ok(ok, 'entrée menu ' + sub);
      return true;
    };

    const saveNormal = seedSave(s => {
      const m = game.startMatch(s, 'friendly');
      game.skipMatch(s, m);
    });
    const saveAbsence = seedSave(s => {
      s.lastSeenAt = new Date(Date.now() - 2 * 86400000).toISOString();
      s.lastDaily = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    });
    const saveOfficialLive = seedSave(s => {
      s.nextKickoff = new Date(Date.now() - 90 * 1000).toISOString();
    });
    const saveReplay = seedSave(s => {
      s.nextKickoff = new Date(Date.now() - 2 * 3600 * 1000).toISOString();
      game.syncOfficialMatches(s, Date.now()); /* terminé pendant l'absence */
    });

    for (const [width, height] of SIZES) {
      await setSize(width, height);
      /* 1. Création de club, 3 étapes */
      await goto(`localStorage.clear(); localStorage.setItem('vp-lang','fr');`);
      await cdp.waitFor(`!!document.querySelector('#ccCountry')`, 'création étape 1');
      await measure(width, 'create-1');
      await click('#ccNext');
      await cdp.waitFor(`!!document.querySelector('#ccName')`, 'création étape 2');
      await cdp.eval(`document.querySelector('#ccName').value = 'Les Aigles Volants de Lyon'`);
      await measure(width, 'create-2');
      await click('#ccNext');
      await cdp.waitFor(`!!document.querySelector('#ccCreate')`, 'création étape 3');
      await measure(width, 'create-3');

      /* 2. Partie + modale absence + accueil + toutes les sous-pages des 4 pôles */
      await goto(`localStorage.clear(); localStorage.setItem('vp-lang','fr');
        localStorage.setItem('vp-save-v1', ${JSON.stringify(saveAbsence)});
        localStorage.setItem('vp-onboarding-v1', JSON.stringify({done:true}));`);
      await cdp.waitFor(`!!document.querySelector('#absenceOverlay') || !!document.querySelector('#homeTiles')`, 'accueil/absence');
      if (await cdp.eval(`!!document.querySelector('#absenceOverlay')`)) {
        await measure(width, 'absence-modal');
        await click('#absenceClose');
        await cdp.waitFor(`!document.querySelector('#absenceOverlay')`, 'absence fermée');
      }
      await cdp.waitFor(`!!document.querySelector('#homeTiles')`, 'accueil 4 pôles');
      await measure(width, 'home');
      const POLE_SCREENS = {
        club: ['finances','stadium','staff','identity','social','journal','settings'],
        team: ['squad','tactics','training','academy'],
        tournaments: ['matches','league','cups','stats','palmares'],
        transfers: ['auctions','watch'],
      };
      const homeInfo = await cdp.eval(`(() => { const el = document.querySelector('#homeClubInfo');
        return el ? { crest: !!el.querySelector('.crest'), text: el.textContent } : null; })()`);
      assert.ok(homeInfo && homeInfo.crest && /Budget/.test(homeInfo.text)
        && /Crédits/.test(homeInfo.text), 'infos club (blason/budget/crédits) sur l accueil');
      for (const [pole, subs] of Object.entries(POLE_SCREENS)) {
        assert.ok(await clickPole(pole), 'pôle ' + pole);
        await measure(width, pole + '-menu');
        for (const sub of subs) {
          assert.ok(await clickSub(sub), 'sous-page ' + pole + '/' + sub);
          await cdp.waitFor(`!!document.querySelector('#subview .card')`, 'vue ' + pole + '/' + sub);
          if (pole === 'tournaments' && sub === 'cups') {
            await cdp.waitFor(`!!document.querySelector('#contSpectator .cont-my')`,
              'continentales spectateur chargées');
            const contInfo = await cdp.eval(`({
              chips: document.querySelectorAll('#contSpectator .country-chip').length,
              myClubs: document.querySelectorAll('#contSpectator .cont-myclub').length,
              filterOn: !!document.querySelector('#contFilterMy.primary'),
              tabs: document.querySelectorAll('#contSpectator [data-cont-comp]').length,
              continents: document.querySelectorAll('#contContinent option').length,
            })`);
            assert.ok(contInfo.chips >= 4, 'drapeaux/codes pays visibles : ' + JSON.stringify(contInfo));
            assert.ok(contInfo.myClubs >= 1, 'clubs de mon pays mis en avant');
            assert.ok(contInfo.filterOn, 'filtre clubs de mon pays actif par défaut');
            assert.strictEqual(contInfo.tabs, 2, 'deux compétitions continentales');
            assert.strictEqual(contInfo.continents, 6, 'six continents consultables');
          }
          if (pole === 'club' && sub === 'stadium') {
            const facInfo = await cdp.eval(`({
              boxes: document.querySelectorAll('#facilitiesGrid .facbox').length,
              upgrades: document.querySelectorAll('[data-fac-upgrade]').length,
            })`);
            assert.strictEqual(facInfo.boxes, 8, '8 bâtiments du stade affichés');
            assert.ok(facInfo.upgrades >= 6, 'boutons améliorer présents');
          }
          await measure(width, pole + '-' + sub);
          if (pole === 'transfers' && sub === 'auctions') {
            const rowsInfo = await cdp.eval(`(() => {
              const rows = [...document.querySelectorAll('.auction-row')];
              const view = document.querySelector('#view').getBoundingClientRect();
              const visible = rows.filter(r => { const b = r.getBoundingClientRect();
                return b.top >= view.top && b.bottom <= view.bottom; }).length;
              return { n: rows.length, visible,
                loans: !!document.querySelector('[data-sub="loans"]'),
                loansText: /Prêts|Loans/.test(document.body.textContent) }; })()`);
            assert.ok(rowsInfo.n >= 1, 'liste compacte enchères présente');
            assert.ok(!rowsInfo.loans && !rowsInfo.loansText, 'aucune entrée prêts visible');
            if (width === 844) assert.ok(rowsInfo.visible >= 6,
              'au moins 6 lignes enchères visibles en 844x390 (vu ' + rowsInfo.visible + '/' + rowsInfo.n + ')');
            await cdp.eval(`document.querySelector('.auction-row').click()`);
            await cdp.waitFor(`!!document.querySelector('#auctionOverlay .auction-sheet')`, 'fiche enchère');
            await measure(width, 'transfers-auction-sheet');
            await click('#auctionBack');
            await cdp.waitFor(`!document.querySelector('#auctionOverlay')`, 'retour liste enchères');
          }
          if (pole === 'team' && sub === 'squad') {
            await cdp.eval(`document.querySelector('#view .player').click()`);
            await cdp.waitFor(`!!document.querySelector('.overlay .sheet')`, 'fiche joueur');
            await measure(width, 'player-modal');
            await click('#closeSheet');
          }
          if (pole === 'tournaments' && sub === 'matches' &&
              await cdp.eval(`!!document.querySelector('#openLastAnalysis')`)) {
            await click('#openLastAnalysis');
            await cdp.waitFor(`!!document.querySelector('#analysisBlock')`, 'analyse');
            await measure(width, 'analysis-modal');
            await click('#closeAnalysis');
          }
        }
      }

      /* 3. Tutoriel, chaque étape */
      await goto(`localStorage.clear(); localStorage.setItem('vp-lang','fr');
        localStorage.setItem('vp-save-v1', ${JSON.stringify(saveNormal)});
        localStorage.setItem('vp-onboarding-v1', JSON.stringify({done:false, step:0}));`);
      await cdp.waitFor(`!!document.querySelector('#tutorialOverlay .tut-card')`, 'tutoriel');
      const tutState = () => cdp.eval(`(() => {
        const card = document.querySelector('#tutorialOverlay .tut-card');
        const next = document.querySelector('#tutNext');
        const r = card ? card.getBoundingClientRect() : { width: 0, height: 0 };
        return { nextDisabled: !!(next && next.disabled),
          cardArea: r.width * r.height,
          viewportArea: innerWidth * innerHeight,
          target: !!document.querySelector('.tut-highlight'),
          status: (document.querySelector('.tut-status') || {}).textContent || '' };
      })()`);
      const tutActions = [
        async () => { await click('[data-go="club"]'); },
        async () => { await cdp.eval(`document.querySelector('#view .player').click()`); },
        async () => { await click('#tutAction');
          await cdp.waitFor(`!!document.querySelector('#assistantBtn')`, 'tactique assistant'); },
        async () => {
          await click('#tutAction');
          await cdp.waitFor(`!!document.querySelector('#liveCourt')`, 'amical tutoriel');
          await cdp.eval(`window.confirm = () => true`);
          if (await cdp.eval(`!!document.querySelector('#fastBtn')`)) await click('#fastBtn');
          await click('#skipBtn');
          await cdp.waitFor(`!!document.querySelector('#backBtn')`, 'bilan amical tutoriel');
          await click('#backBtn');
          await cdp.waitFor(`!!document.querySelector('.auction-row')`, 'marché tutoriel');
        },
        async () => { await cdp.eval(`document.querySelector('.auction-row').click()`);
          await cdp.waitFor(`!!document.querySelector('#auctionOverlay .auction-sheet')`, 'fiche enchère tutoriel'); },
        async () => { await cdp.eval(`(() => { const el = document.querySelector('#lgDivision');
          el.value = el.options[1].value; el.dispatchEvent(new Event('change', { bubbles: true })); })()`);
          await new Promise(r => setTimeout(r, 200)); },
        null, /* étape informative : Suivant libre, badge Info */
      ];
      for (let step = 0; step < 7; step++) {
        await new Promise(r => setTimeout(r, step === 4 ? 900 : 250));
        await measure(width, 'tutorial-' + (step + 1));
        const before = await tutState();
        assert.ok(before.cardArea < before.viewportArea * 0.45,
          'encart tutoriel compact étape ' + (step + 1) + ' : ' + Math.round(before.cardArea / before.viewportArea * 100) + ' %');
        if (tutActions[step]) {
          assert.ok(before.nextDisabled, 'Suivant bloqué avant action étape ' + (step + 1));
          assert.ok(before.target, 'cible surlignée étape ' + (step + 1));
          await tutActions[step]();
          await new Promise(r => setTimeout(r, 250));
          const after = await tutState();
          if (step === 3) {
            /* L'amical guidé fait avancer directement à l'étape marché,
               dont le Suivant reste verrouillé jusqu'à l'action suivante. */
            assert.ok(after.nextDisabled, 'étape marché verrouillée après amical guidé');
          } else {
            assert.ok(!after.nextDisabled, 'Suivant débloqué après action étape ' + (step + 1));
            await click('#tutNext');
          }
        } else {
          assert.ok(!before.nextDisabled, 'étape informative : Suivant libre');
        }
      }
      await click('#tutSkip');
      await cdp.waitFor(`!document.querySelector('#tutorialOverlay')`, 'tutoriel fermé');

      /* 4. Amical en direct + panneau tactique + bilan + analyse */
      await clickPole('tournaments');
      await clickSub('matches');
      await cdp.waitFor(`!!document.querySelector('#playFriendly')`, 'bouton amical');
      await click('#playFriendly');
      await cdp.waitFor(`!!document.querySelector('#liveCourt')`, 'terrain amical');
      await new Promise(r => setTimeout(r, 900));
      await measure(width, 'friendly-live');
      await clickBack();
      await cdp.waitFor(`!!document.querySelector('#tournamentsLiveBtn')`, 'Direct Tournois après sortie');
      await measure(width, 'tournaments-matches');
      await click('#tournamentsLiveBtn');
      await cdp.waitFor(`!!document.querySelector('#liveCourt')`, 'reprise du direct');
      await click('#mtBtn');
      await cdp.waitFor(`!!document.querySelector('#matchTacticsPanel')`, 'panneau tactique');
      await measure(width, 'friendly-tactics');
      await cdp.eval(`window.confirm = () => true`);
      await click('#skipBtn');
      await cdp.waitFor(`!!document.querySelector('#backBtn')`, 'bilan amical');
      await measure(width, 'friendly-report');
      if (await cdp.eval(`!!document.querySelector('#reportAnalysisBtn')`)) {
        await click('#reportAnalysisBtn');
        await cdp.waitFor(`!!document.querySelector('#analysisBlock')`, 'analyse du bilan');
        await measure(width, 'friendly-analysis');
        await click('#closeAnalysis');
      }
      await click('#backBtn');
      await cdp.waitFor(`!!document.querySelector('#homeTiles')`, 'retour accueil');

      /* 5. Officiel en direct (coup d'envoi passé de 90 s) : démarrage auto
            attendu ; à défaut bouton Jouer. Aucun avance rapide / passer. */
      await goto(`localStorage.clear(); localStorage.setItem('vp-lang','fr');
        localStorage.setItem('vp-save-v1', ${JSON.stringify(saveOfficialLive)});
        localStorage.setItem('vp-onboarding-v1', JSON.stringify({done:true}));`);
      await cdp.waitFor(`!!document.querySelector('#liveCourt') || !!document.querySelector('#playLeague')
        || !!document.querySelector('[data-play-type="league"]')`, 'officiel prêt');
      if (!await cdp.eval(`!!document.querySelector('#liveCourt')`)) {
        await clickPole('tournaments'); await clickSub('matches');
        await cdp.waitFor(`!!document.querySelector('#playLeague') || !!document.querySelector('[data-play-type="league"]')`, 'bouton officiel');
        await cdp.eval(`(document.querySelector('#playLeague') ||
          document.querySelector('[data-play-type="league"]')).click()`);
        await cdp.waitFor(`!!document.querySelector('#liveCourt')`, 'terrain officiel');
      }
      await new Promise(r => setTimeout(r, 600));
      const officialControls = await cdp.eval(`({ fast: !!document.querySelector('#fastBtn'),
        skip: !!document.querySelector('#skipBtn'), tactics: !!document.querySelector('#mtBtn'),
        courtPlayers: document.querySelectorAll('.court-player').length,
        courtSubs: document.querySelectorAll('.court-sub').length })`);
      const m = await measure(width, 'official-live');
      m.officialControls = officialControls;
      results[results.length - 1].officialControls = officialControls;
      assert.strictEqual(officialControls.fast, false, 'officiel : pas d\'avance rapide');
      assert.strictEqual(officialControls.skip, false, 'officiel : pas de passage');
      assert.strictEqual(officialControls.courtPlayers, 12, 'officiel : 6+6 sur le terrain');
      assert.strictEqual(officialControls.courtSubs, 2, 'officiel : 1 remplaçant par équipe');
      await clickBack();
      await cdp.waitFor(`!!document.querySelector('#homeLiveBtn, #tournamentsLiveBtn, #joinOfficial')`,
        'bouton Direct après sortie du direct officiel');
      const leftScreen = await cdp.eval(`document.querySelector('#homeTiles') ? 'home' : 'tournaments-matches'`);
      await measure(width, leftScreen);
      await cdp.eval(`document.querySelector('#homeLiveBtn, #tournamentsLiveBtn, #joinOfficial').click()`);
      await cdp.waitFor(`!!document.querySelector('#liveCourt')`, 'reprise du direct officiel');

      /* 6. Replay officiel terminé : consultable, bilan, aucune tactique */
      await goto(`localStorage.clear(); localStorage.setItem('vp-lang','fr');
        localStorage.setItem('vp-save-v1', ${JSON.stringify(saveReplay)});
        localStorage.setItem('vp-onboarding-v1', JSON.stringify({done:true}));`);
      await cdp.waitFor(`!!document.querySelector('#homeTiles') || !!document.querySelector('[data-local-replay]')`, 'accueil replay');
      if (!await cdp.eval(`!!document.querySelector('[data-local-replay]')`)) {
        await clickPole('tournaments'); await clickSub('matches');
      }
      await cdp.waitFor(`!!document.querySelector('[data-local-replay]')`, 'carte replays');
      await cdp.eval(`document.querySelector('[data-local-replay]').click()`);
      await cdp.waitFor(`!!document.querySelector('#liveCourt') && !!document.querySelector('#replayEndBtn')`, 'replay en lecture');
      await new Promise(r => setTimeout(r, 500));
      const replayControls = await cdp.eval(`({ tactics: !!document.querySelector('#mtBtn'),
        courtPlayers: document.querySelectorAll('.court-player').length })`);
      assert.strictEqual(replayControls.tactics, false, 'replay : aucune tactique modifiable');
      assert.strictEqual(replayControls.courtPlayers, 12, 'replay : 6+6 sur le terrain');
      await measure(width, 'replay-live');
      await click('#replayEndBtn');
      await cdp.waitFor(`!!document.querySelector('#backBtn')`, 'bilan replay');
      await measure(width, 'replay-report');
    }

    /* 7. EN au plus petit paysage (640x360) : libellés parfois plus longs */
    await setSize(640, 360);
    await goto(`localStorage.clear(); localStorage.setItem('vp-lang','en');
      localStorage.setItem('vp-save-v1', ${JSON.stringify(saveNormal)});
      localStorage.setItem('vp-onboarding-v1', JSON.stringify({done:true}));`);
    await cdp.waitFor(`!!document.querySelector('#homeTiles')`, 'accueil EN');
    await measure(640, 'en-home');
    /* Audit 2 point 4 : aucun titre de tuile EN coupé en plein mot
       (« TOURNAMEN TS ») : hauteur <= 2 lignes, pas de débordement. */
    const tileTitles = await cdp.eval(`[...document.querySelectorAll('.ht-title')].map(el => ({
      text: el.textContent, h: el.getBoundingClientRect().height,
      lh: parseFloat(getComputedStyle(el).lineHeight) || 0,
      overflow: el.scrollWidth > el.clientWidth + 1 }))`);
    for (const tt of tileTitles) {
      assert.ok(!tt.overflow, 'titre tuile EN sans débordement : ' + tt.text);
      assert.ok(tt.h <= tt.lh * 2.2, 'titre tuile EN <= 2 lignes : ' + tt.text + ' h=' + tt.h + ' lh=' + tt.lh);
    }
    for (const [pole, sub] of [['club','identity'],['club','staff'],['club','settings'],['team','tactics'],
                               ['transfers','auctions'],['transfers','watch'],['tournaments','cups']]) {
      assert.ok(await clickPole(pole), 'pôle EN ' + pole);
      assert.ok(await clickSub(sub), 'sous-page EN ' + sub);
      await cdp.waitFor(`!!document.querySelector('#subview .card')`, 'vue EN ' + pole + '/' + sub);
      await measure(640, 'en-' + pole + '-' + sub);
    }
    ws.close();
  } finally {
    proc.kill('SIGKILL');
    server.close();
    fs.rmSync(profile, { recursive: true, force: true });
  }

  const failures = results.filter(r => !r.ok);
  if (JSON_OUT) console.log(JSON.stringify(results, null, 1));
  const byWidth = {};
  for (const r of results) {
    byWidth[r.width] = byWidth[r.width] || { n: 0, ok: 0, maxScroll: 0 };
    byWidth[r.width].n++; if (r.ok) byWidth[r.width].ok++;
    byWidth[r.width].maxScroll = Math.max(byWidth[r.width].maxScroll, r.scrollWidth - r.clientWidth);
  }
  for (const w of Object.keys(byWidth).sort((a, b) => a - b))
    console.log(`paysage ${w}px : ${byWidth[w].ok}/${byWidth[w].n} écrans sans scroll horizontal ni bannières, fonds/retour OK (dépassement page max ${byWidth[w].maxScroll}px)`);
  for (const f of failures) {
    console.log(`  ÉCHEC ${f.width}px ${f.screen} : scrollW=${f.scrollWidth} clientW=${f.clientWidth} bodyScrollW=${f.bodyScrollWidth}`);
    f.offenders.forEach(o => console.log('    dépasse: ' + o));
    f.innerScroll.forEach(o => console.log('    scroll interne: ' + o));
    if (f.barsPresent) console.log('    bannière présente !');
    if (!f.bgOk) console.log('    fond: ' + JSON.stringify(f.bg) + ' attendu ' + JSON.stringify(f.expectedBg));
    if (!f.backOk) console.log('    retour visible=' + f.back);
    if (!f.tileOk) console.log('    tuile alpha=' + f.tileAlpha);
    if (f.verticalBad) console.log('    scroll vertical: scrollH=' + f.viewScrollHeight + ' clientH=' + f.viewClientHeight);
  }
  const official = results.filter(r => r.screen === 'official-live');
  for (const o of official)
    console.log(`officiel ${o.width}px : contrôles ${JSON.stringify(o.officialControls)}`);
  assert.strictEqual(failures.length, 0, failures.length + ' écran(s) avec scroll horizontal');
  console.log(`AUDIT RESPONSIVE PAYSAGE : OK (${results.length} mesures, tailles ${SIZES.map(x => x.join('x')).join(' / ')})`);
}

main().catch(e => { console.error(e); process.exit(1); });
