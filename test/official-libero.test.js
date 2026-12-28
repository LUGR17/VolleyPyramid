'use strict';
/* Points 2 (officiels locaux temps réel), 3 (libéro) et 5 (alarmes) :
   - officiel ligue 19h / coupe 13h / continental 16h : démarrage auto,
     simultané, horloge réelle, aucun skip/avance rapide, reprise après
     fermeture, résultat + replay si absence pendant tout le match ;
   - libéro : jamais 7, remplace le central arrière selon rotation,
     central en zone de remplacement, journal cohérent ;
   - alarmes exactes retirées (manifeste + JS), rappels approximatifs. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const game = require('../src/game');
const I = game._internals;

function fresh(name) {
  return game.createGame({ name: name || 'Official Club', country: 'FR', color1: '#112233', color2: '#c9a227', jersey: 2 });
}
const H = 3600 * 1000;

/* ============ 3. Libéro : rotations complètes, deux équipes ============ */
{
  const s = fresh();
  for (const team of [s.teams[0], s.teams[1]]) {
    const side = { team, lineup: team.tactics.lineup.slice(), libero: team.tactics.libero, rotation: 0 };
    const libero = team.squad.find(p => p.id === side.libero);
    assert.strictEqual(libero.pos, 'L');
    for (let rot = 0; rot < 6; rot++) {
      side.rotation = rot;
      const front = I.frontRowIndices(side).map(i => team.squad.find(p => p.id === side.lineup[i]));
      const back = I.backRowIndices(side).map(i => team.squad.find(p => p.id === side.lineup[i]));
      for (const phase of ['serve', 'rally']) {
        for (const serving of [true, false]) {
          const eff = I.effectiveCourt(side, phase, serving);
          assert.strictEqual(eff.players.length, 6, 'exactement 6 sur le terrain');
          assert.strictEqual(new Set(eff.players.map(p => p.id)).size, 6, '6 joueurs distincts');
          assert.ok(eff.offCourt && !eff.players.includes(eff.offCourt), 'remplaçant hors terrain');
          const backMB = back.find(p => p.pos === 'MB');
          const frontMB = front.find(p => p.pos === 'MB');
          assert.ok(frontMB && eff.players.includes(frontMB), 'central avant toujours sur le terrain');
          if (phase === 'serve' && serving && backMB === back[0]) {
            /* Central en P1 au service : il sert, libéro en zone remplacement */
            assert.ok(eff.players.includes(backMB), 'central P1 sert');
            assert.strictEqual(eff.offCourt, libero, 'libéro attend pendant le service du central');
          } else {
            assert.ok(eff.players.includes(libero), `libéro sur le terrain rot=${rot} phase=${phase}`);
            assert.strictEqual(eff.offCourt, backMB, 'central arrière sorti en zone de remplacement');
            assert.ok(!eff.players.includes(backMB), 'central arrière jamais sur le terrain');
          }
        }
      }
    }
  }
  console.log('libéro rotations complètes (2 équipes × 6 rotations × phases) OK');
}

/* ============ 3. Libéro : cohérence journal sur matchs simulés ============ */
{
  const s = fresh();
  let actions = 0, liberoRec = 0, liberoDig = 0, subTouches = 0, actorOffCourt = 0;
  const rotationsSeen = { home: new Set(), away: new Set() };
  for (let i = 0; i < 30; i++) {
    const a = s.teams[i % 10], b = s.teams[(i + 3) % 10];
    const sim = game.simulateInstant(a, b, { actions: true });
    for (const act of sim.actions) {
      actions++;
      for (const side of ['home', 'away']) {
        const team = side === 'home' ? a : b;
        assert.strictEqual(act.court[side].length, 6, '6 marqueurs ' + side);
        assert.strictEqual(new Set(act.court[side]).size, 6, 'marqueurs distincts');
        assert.ok(!act.court[side].includes(act.court[side + 'Sub']), 'remplaçant hors des 6');
        rotationsSeen[side].add(act.court.rotations[side === 'home' ? 0 : 1]);
        const sub = team.squad[act.court[side + 'Sub']];
        assert.ok(sub && (sub.pos === 'MB' || sub.pos === 'L'),
          'zone de remplacement = central arrière ou libéro, pas ' + (sub && sub.pos));
        if (act.court.phase === 'rally') {
          const onCourt = act.court[side].map(idx => team.squad[idx]);
          assert.ok(onCourt.some(p => p.pos === 'L'), 'libéro sur le terrain pendant l\'échange');
          assert.ok(!onCourt.some(p => p.pos === 'MB' && I.backRowIndices({ rotation: act.court.rotations[side === 'home' ? 0 : 1] })
            .includes(act.court[side].indexOf(team.squad.indexOf(p)))),
            'aucun central arrière sur le terrain pendant l\'échange');
        }
      }
      if (act.actorId) {
        const team = act.team === 'home' ? a : b;
        const pidx = team.squad.findIndex(p => p.id === act.actorId);
        if (!act.court[act.team].includes(pidx)) actorOffCourt++;
        if (pidx === act.court[act.team + 'Sub']) subTouches++;
        const actor = team.squad[pidx];
        if (actor.pos === 'L' && act.t === 'reception') liberoRec++;
        if (actor.pos === 'L' && act.t === 'defense') liberoDig++;
      }
    }
  }
  assert.strictEqual(actorOffCourt, 0, 'tout acteur du journal est sur le terrain');
  assert.strictEqual(subTouches, 0, 'le central arrière sorti ne touche jamais le ballon');
  assert.ok(liberoRec > 100, 'libéro reçoit (' + liberoRec + ')');
  assert.ok(liberoDig > 50, 'libéro défend (' + liberoDig + ')');
  assert.strictEqual(rotationsSeen.home.size, 6, 'rotations complètes domicile');
  assert.strictEqual(rotationsSeen.away.size, 6, 'rotations complètes extérieur');
  console.log(`libéro journal OK : ${actions} actions, réceptions libéro ${liberoRec}, défenses ${liberoDig}, touches du remplaçant ${subTouches}`);
}

/* ============ 2. Officiel ligue : auto, simultané, horloge, anti-skip ============ */
{
  const s = fresh();
  s.nextKickoff = new Date(Date.now() - 90 * 1000).toISOString();
  const { liveMatch: m } = game.syncOfficialMatches(s, Date.now());
  assert.ok(m && m.type === 'league' && m.official, 'démarrage automatique au coup d\'envoi');
  assert.ok(m.score[0] + m.score[1] > 5, 'état réel après 90 s : ' + m.score.join('-'));
  const view = game.matchView(s, m);
  assert.strictEqual(view.otherScores.length, 4, 'autres matchs de poule simultanés');
  assert.ok(view.otherScores.every(o => o.score[0] + o.score[1] > 0), 'scores poule synchronisés sur l\'horloge');
  assert.strictEqual(view.court.home.length, 6);
  assert.strictEqual(view.court.away.length, 6);
  /* Aucune accélération : advance répété et mode point ne révèlent rien
     au-delà de l'horloge, skip rejeté. */
  const scoreBefore = m.score.slice(), setsBefore = JSON.stringify(m.sets);
  for (let i = 0; i < 20; i++) {
    const r = game.advanceMatch(s, m, i % 2 ? 'point' : 'action');
    assert.ok(r.actions.every(a => a.at <= Date.now() + 50), 'aucune action future révélée');
  }
  assert.deepStrictEqual(m.score, scoreBefore, 'score inchangé sans temps réel écoulé');
  assert.strictEqual(JSON.stringify(m.sets), setsBefore);
  assert.throws(() => game.skipMatch(s, m), /impossible de passer/, 'skip officiel rejeté');
  /* Tactique en direct toujours possible */
  game.matchTactics(s, m, { settings: { k1: { serveRisk: 5 } } });
  assert.strictEqual(m.settings.k1.serveRisk, 5, 'tactique en direct appliquée');
  /* Fermeture/réouverture : sérialisation, même horloge = même état ;
     2 minutes plus tard = état avancé d'autant, jamais plus. */
  const reopened = JSON.parse(JSON.stringify(s));
  game.syncOfficialMatches(reopened, Date.now());
  assert.deepStrictEqual(reopened.liveMatch.score, scoreBefore, 'reprise exacte après réouverture');
  const later = Date.now() + 120 * 1000;
  const r2 = game.syncMatchToClock(reopened, reopened.liveMatch, later);
  assert.ok(r2.actions.length > 10, 'reprise 2 min plus tard : actions dues révélées');
  assert.ok(r2.actions.every(a => a.at <= later), 'jamais au-delà de l\'horloge');
  const otherLater = game.matchView(reopened, reopened.liveMatch, later).otherScores;
  const totalPoints = list => list.reduce((x, o) => x + o.score[0] + o.score[1]
    + o.sets.reduce((y, set) => y + set[0] + set[1], 0), 0);
  assert.ok(totalPoints(otherLater) > totalPoints(view.otherScores),
    'autres scores avancés avec la même horloge');
  console.log('officiel ligue temps réel OK, score à 90 s :', scoreBefore.join('-'),
    ', poule :', view.otherScores.map(o => o.score.join('-')).join(' '));
}

/* ============ 2. Coupe 13h + continental 16h + ligue 19h, absence totale ============ */
{
  const s = fresh('Absence Club');
  I.setupContinental(s, 'continental2');
  const budgetBefore = s.budget;
  s.cup.nextKickoff = new Date(Date.now() - 8 * H).toISOString();        /* 13h */
  s.continental.nextKickoff = new Date(Date.now() - 5 * H).toISOString(); /* 16h */
  s.nextKickoff = new Date(Date.now() - 2 * H).toISOString();             /* 19h */
  game.syncOfficialMatches(s, Date.now());
  assert.strictEqual(s.liveMatch, null, 'tous les officiels terminés pendant l\'absence');
  assert.strictEqual(s.cup.history.length, 1, 'coupe calculée');
  assert.strictEqual(s.continental.history.length, 1, 'continental calculé');
  assert.strictEqual(s.matchday, 2, 'ligue calculée, journée suivante');
  assert.strictEqual(s.replays.length, 3, '3 replays consultables');
  assert.deepStrictEqual(s.replays.map(r => r.type), ['cup', 'continental2', 'league'],
    'ordre chronologique 13h → 16h → 19h');
  for (const replay of s.replays) {
    assert.ok(replay.actions.length > 300, 'replay complet ' + replay.type);
    assert.ok(replay.actions.every(a => a.court.home.length === 6 && a.court.away.length === 6),
      'replay : 6 par équipe à chaque action');
    assert.ok(replay.report && replay.report.players.length >= 10, 'bilan replay');
  }
  const pub = game.publicState(s);
  assert.strictEqual(pub.replays.length, 3, 'replays exposés à l\'UI');
  assert.ok(!('actions' in pub.replays[0]), 'résumé léger, détail via /api/replay');
  /* Replay non modifiable */
  const doneMatch = { type: 'league', done: true, homeIdx: 0, sides: [{}, {}], settings: {} };
  assert.throws(() => game.matchTactics(s, doneMatch, { settings: { k1: { serveRisk: 1 } } }), /terminé/);
  console.log('absence coupe+continental+ligue OK, replays', s.replays.map(r => r.type + ' ' + r.sets.map(x => x.join('-')).join(' ')).join(' | '),
    ', budget', budgetBefore, '→', s.budget);
}

/* ============ 2. Amical libre + interruption par officiel ============ */
{
  const s = fresh();
  const friendly = game.startMatch(s, 'friendly');
  assert.ok(!friendly.official);
  const r = game.advanceMatch(s, friendly, 'point');
  assert.ok(r.actions.length >= 1, 'amical : avance point libre');
  const skipped = game.skipMatch(s, friendly);
  assert.ok(skipped.done && skipped.report, 'amical : passage libre');
  s.liveMatch = null;
  /* Amical en cours au coup d'envoi officiel : l'officiel prend la main */
  game.startMatch(s, 'friendly');
  s.nextKickoff = new Date(Date.now() - 30 * 1000).toISOString();
  const { liveMatch } = game.syncOfficialMatches(s, Date.now());
  assert.ok(liveMatch && liveMatch.type === 'league' && liveMatch.official,
    'officiel simultané prioritaire sur l\'amical');
  console.log('amical libre + interruption par officiel OK');
}

/* ============ 2. Migration officiel en cours (ancienne sauvegarde) ============ */
{
  const s = fresh('Migration Club');
  s.nextKickoff = new Date(Date.now() - 60 * 1000).toISOString();
  const m = game.startMatch(s, 'league');
  assert.ok(!m.done, 'officiel en cours avant migration simulée');
  s.budget = 43210;
  const score = m.score.slice(), name = s.club.name;
  /* Simuler l'ancien format : pas de chronologie */
  delete m.nextActionAt; delete m.kickoffAt; delete m.actionsLog; delete m.official;
  for (const om of m.otherMatches) delete om.pointTimes;
  const revived = JSON.parse(JSON.stringify(s));
  game.migrate(revived);
  assert.strictEqual(revived.club.name, name, 'club conservé');
  assert.strictEqual(revived.budget, 43210, 'budget conservé');
  assert.deepStrictEqual(revived.liveMatch.score, score, 'score conservé sans perte');
  assert.ok(revived.liveMatch.nextActionAt >= Date.now() - 1000, 'reprise maintenant, aucun saut');
  assert.throws(() => game.skipMatch(revived, revived.liveMatch), /impossible de passer/,
    'officiel migré toujours non passable');
  console.log('migration officiel en cours sans perte OK, score', score.join('-'));
}

/* ============ 5. Alarmes exactes retirées, rappels approximatifs ============ */
{
  const manifest = fs.readFileSync(path.join(__dirname, '..', 'android/app/src/main/AndroidManifest.xml'), 'utf8');
  assert.ok(manifest.includes('xmlns:tools='), 'namespace tools présent');
  for (const perm of ['SCHEDULE_EXACT_ALARM', 'USE_EXACT_ALARM']) {
    const re = new RegExp('android\\.permission\\.' + perm + '"\\s*\\n?\\s*tools:node="remove"');
    assert.ok(re.test(manifest), perm + ' retirée via manifest merger');
  }
  assert.ok(manifest.includes('android.permission.INTERNET'), 'INTERNET conservée (monde en ligne)');
  const app = fs.readFileSync(path.join(__dirname, '..', 'www/js/app.js'), 'utf8');
  assert.ok(app.includes('isExactNotification: false'), 'JS : notification non exacte');
  assert.ok(app.includes('isExactMandatory: false'), 'JS : exact non obligatoire');
  assert.ok(app.includes('allowWhileIdle: false'), 'JS : allowWhileIdle false');
  assert.ok(!app.includes('isExactNotification: true') && !app.includes('allowWhileIdle: true'),
    'aucune alarme exacte demandée');
  console.log('alarmes exactes retirées (manifeste merger + JS), rappels approximatifs conservés');
}

/* ============ 2. Couche locale : auto-démarrage, advance, replay ============ */
(async () => {
  const vm = require('vm');
  const store = new Map();
  const sandbox = { console, Math, Date, JSON, URLSearchParams, Promise, Error, Number,
    String, Array, Object,
    localStorage: { getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) } };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  for (const f of ['countries.js', 'game.js', 'local-api.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'www', 'js', f), 'utf8'), sandbox, { filename: f });
  }
  const api = sandbox.window.VPLocalAPI.handle;
  await api('/api/club', { name: 'Local Official', country: 'FR', color1: '#112233', color2: '#c9a227', jersey: 1 });
  /* Coup d'envoi ligue il y a 60 s dans la sauvegarde, puis réouverture */
  const save = JSON.parse(store.get('vp-save-v1'));
  save.nextKickoff = new Date(Date.now() - 60 * 1000).toISOString();
  store.set('vp-save-v1', JSON.stringify(save));
  sandbox.window.VPLocalAPI._resetCacheForTests();
  const me = await api('/api/me');
  assert.ok(me.state.liveMatch && me.state.liveMatch.official, 'API locale : officiel auto-démarré');
  assert.ok(me.state.liveMatch.score[0] + me.state.liveMatch.score[1] > 0, 'API locale : état horloge');
  const mid = me.state.liveMatch.id;
  const adv = await api('/api/match/advance', { matchId: mid, mode: 'point' });
  assert.ok(adv.actions.every(a => a.at <= Date.now() + 50), 'API locale : mode point sans avance');
  await assert.rejects(() => api('/api/match/skip', { matchId: mid }), /impossible de passer/,
    'API locale : skip officiel rejeté');
  const tac = await api('/api/match/tactics', { matchId: mid, settings: { k1: { serveRisk: 2 } } });
  assert.strictEqual(tac.match.settings.k1.serveRisk, 2, 'API locale : tactique en direct');
  /* Absence pendant tout le match : résultat + replay via API */
  const save2 = JSON.parse(store.get('vp-save-v1'));
  save2.liveMatch = null;
  save2.nextKickoff = new Date(Date.now() - 2 * H).toISOString();
  store.set('vp-save-v1', JSON.stringify(save2));
  sandbox.window.VPLocalAPI._resetCacheForTests();
  const me2 = await api('/api/me');
  assert.strictEqual(me2.state.liveMatch, null, 'API locale : match terminé pendant absence');
  assert.ok(me2.state.replays.length >= 1, 'API locale : replay listé');
  const detail = await api('/api/replay?id=' + encodeURIComponent(me2.state.replays[0].id));
  assert.ok(detail.replay.actions.length > 300, 'API locale : replay détaillé consultable');
  console.log('couche locale officiels/replay OK');
  console.log('TESTS OFFICIELS + LIBÉRO + ALARMES : TOUS PASSENT');
})().catch(e => { console.error(e); process.exit(1); });
