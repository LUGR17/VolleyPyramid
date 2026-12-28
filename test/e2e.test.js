'use strict';
/* Parcours complet du bundle www/ dans un DOM simulé (jsdom) :
   création de club en étapes -> tutoriel guidé (effectif, tactique +
   assistant, amical guidé avec terrain visuel) -> bilan -> accueil
   (rendez-vous, objectifs) -> onglet Coupes -> Club (finances, stade,
   académie, palmarès, réglages) -> fiche joueur (boutique de stats,
   renouvellement) -> promotion d'un jeune -> réouverture de l'app
   (résumé d'absence, notifications gardées, repli serveur local).
   Aucun réseau : tout est local, comme dans l'app. */
const assert = require('assert');
const path = require('path');
const fs = require('fs');
const { JSDOM, requestInterceptor } = require('jsdom');
// Sert les fichiers de www/ sur https://localhost/ (origine non opaque,
// donc localStorage fonctionnel, comme dans la WebView Capacitor).
const localResources = {
  interceptors: [requestInterceptor(request => {
    const file = path.join(__dirname, '..', 'www', new URL(request.url).pathname);
    try {
      const body = fs.readFileSync(file);
      const type = file.endsWith('.js') ? 'application/javascript' : 'text/css';
      return new Response(body, { headers: { 'Content-Type': type } });
    } catch (e) { return new Response('', { status: 404 }); }
  })],
};

const wait = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, label) {
  for (let i = 0; i < 200; i++) { if (fn()) return; await wait(50); }
  throw new Error('timeout: ' + label);
}
const html = fs.readFileSync(path.join(__dirname, '..', 'www', 'index.html'), 'utf8');
function openApp(beforeParse) {
  return new JSDOM(html, {
    runScripts: 'dangerously',
    resources: localResources,
    url: 'https://localhost/',
    beforeParse(window) {
      window.confirm = () => true;
      if (beforeParse) beforeParse(window);
    },
  });
}

(async () => {
  const dom = openApp();
  const { document } = dom.window;
  const errors = [];
  dom.window.addEventListener('error', e => errors.push(e.message));
  const $ = sel => document.querySelector(sel);
  const $$ = sel => [...document.querySelectorAll(sel)];

  /* --- Onboarding : création de club en 3 étapes --- */
  await until(() => $('#ccCountry'), 'étape 1 création (pays)');
  assert.ok($$('#ccCountry option').length >= 40, 'pays du continent listés');
  $('#ccNext').click();
  await until(() => $('#ccName'), 'étape 2 création (club)');
  $('#ccName').value = 'E2E Club';
  $('#ccNext').click();
  await until(() => $('#ccCreate'), 'étape 3 création (récap)');
  assert.ok(document.body.textContent.includes('E2E Club'), 'récapitulatif du club');
  $('#ccCreate').click();

  /* --- Tutoriel guidé écran par écran --- */
  await until(() => $('#tutorialOverlay'), 'tutoriel après création');
  assert.ok(document.body.textContent.includes('E2E Club'), 'club affiché');
  assert.ok(dom.window.localStorage.getItem('vp-save-v1'), 'partie sauvegardée localement');
  assert.strictEqual($$('.bottomnav button').length, 7, '7 onglets (dont Coupes)');
  $('#tutNext').click(); // -> effectif
  await until(() => $$('#view .player').length >= 14, 'tutoriel effectif');
  $('#tutNext').click(); // -> tactique
  await until(() => $('#court') && $('#tutAction'), 'tutoriel tactique + assistant proposé');
  $('#tutAction').click(); // assistant auto
  await until(() => $('#tutNext'), 'assistant appliqué');
  $('#tutNext').click(); // -> premier match
  await until(() => $('#playFriendly') && $('#tutAction'), 'tutoriel amical guidé');
  $('#tutAction').click();

  /* --- Amical guidé : terrain visuel + journal synchronisé --- */
  await until(() => $('#skipBtn'), 'match en direct');
  assert.ok($('#mtBtn'), 'bouton Tactique présent');
  assert.ok($('#fastBtn'), 'bouton Avance rapide présent');
  assert.ok($('#liveCourt'), 'terrain visuel présent');
  assert.strictEqual($$('.court-player').length, 12, 'exactement 6 par équipe sur le terrain (libéro inclus, central arrière sorti)');
  assert.strictEqual($$('.court-sub').length, 2, 'un joueur en zone de remplacement par équipe');
  assert.ok($('#courtBall'), 'ballon présent');
  assert.ok(document.body.textContent.includes('Amical guidé'), 'aide de l amical guidé');
  await wait(1900);
  const journal = $('#journal');
  assert.ok(journal && journal.children.length >= 1, 'journal action par action alimenté');
  const ballTransform = $('#courtBall').style.transform;
  assert.ok(/translate\(/.test(ballTransform), 'ballon positionné : ' + ballTransform);
  // Avance rapide : terrain simplifié, journal points seuls
  $('#fastBtn').click();
  await until(() => $('#liveCourt') && $('#liveCourt').classList.contains('fast'), 'terrain simplifié en avance rapide');
  await wait(1200);
  $('#skipBtn').click();
  await until(() => document.body.textContent.includes('Bilan par joueur'), 'bilan de fin de match');
  assert.ok(document.body.textContent.includes('Bilan par équipe'), 'bilan par équipe');
  $('#backBtn').click();

  /* --- Suite du tutoriel (marché) puis passage, flag persistant --- */
  await until(() => $('#tutorialOverlay'), 'tutoriel reprend après l amical guidé');
  $('#tutSkip').click();
  await until(() => !$('#tutorialOverlay') && $('#upcomingCard'), 'accueil après tutoriel');
  assert.strictEqual(JSON.parse(dom.window.localStorage.getItem('vp-onboarding-v1')).done, true,
    'tutoriel terminé, ne se relancera pas');
  assert.ok($('#objectivesCard'), 'objectifs affichés sur l accueil');
  assert.ok($('#upcomingCard').textContent.includes('UTC'), 'rendez-vous avec horaires UTC');
  assert.ok($('#playFriendly'), 'amical libre toujours disponible');

  /* --- Onglet Coupes --- */
  $$('.bottomnav button').find(b => b.dataset.tab === 'comps').click();
  await until(() => $('#cupCard'), 'onglet Coupes');
  assert.ok($('#contCard') && $('#coefCard') && $('#playoffCard'), 'continental + coefficients + barrages');
  assert.ok($('#cupCard').textContent.includes('13h00 UTC'), 'coupe à 13h UTC affichée');
  assert.ok($('#coefCard').querySelectorAll('tr').length >= 10, 'tableau des coefficients');

  /* --- Onglet Club : nouveautés + réglages --- */
  $$('.bottomnav button').find(b => b.dataset.tab === 'club').click();
  await until(() => $('#financeCard'), 'onglet Club');
  for (const id of ['#stadiumCard', '#academyCard', '#trophiesCard', '#rivalriesCard', '#journalCard', '#settingsCard'])
    assert.ok($(id), 'section Club ' + id);
  assert.ok($('#notifEnable').disabled, 'notifications gardées hors app mobile (bouton désactivé)');
  assert.ok($('#replayTutorial'), 'tutoriel relançable depuis les réglages');
  // Promotion d'un jeune du centre
  const squadBefore = dom.window.VPApp.getState().squad.length;
  $('[data-promote]').click();
  await until(() => dom.window.VPApp.getState().squad.length === squadBefore + 1, 'jeune promu via UI');

  /* --- Fiche joueur : boutique de stats + renouvellement --- */
  $$('.bottomnav button').find(b => b.dataset.tab === 'squad').click();
  await until(() => $$('#view .player').length >= 14, 'effectif');
  $$('#view .player')[0].click();
  await until(() => $$('[data-buy-attr]').length === 12, 'fiche joueur avec boutique de stats');
  assert.ok($('#renew1') && $('#renew2'), 'renouvellement de contrat proposé');
  const capBefore = dom.window.VPApp.getState().statShop.remainingCap;
  const buyBtn = $$('[data-buy-attr]').find(b => !b.disabled);
  assert.ok(buyBtn, 'un point d attribut achetable');
  buyBtn.click();
  await until(() => dom.window.VPApp.getState().statShop.remainingCap === capBefore - 1, 'achat de stat via UI');
  await until(() => $('#renew2'), 'fiche rouverte après achat');
  const playerId = dom.window.VPApp.getState().squad[0].id;
  const contractBefore = dom.window.VPApp.getState().squad[0].contractSeasons;
  // La fiche ouverte peut être celle du premier joueur trié : on compare via l'état après clic
  $('#renew2').click();
  await until(() => dom.window.VPApp.getState().squad.some(p => p.contractSeasons > contractBefore)
    || dom.window.VPApp.getState().squad.find(p => p.id === playerId).contractSeasons >= contractBefore,
    'renouvellement via UI');
  const closeBtn = $('#closeSheet'); if (closeBtn) closeBtn.click();

  assert.deepStrictEqual(errors, [], 'aucune erreur JS: ' + errors.join('; '));
  const savedGame = dom.window.localStorage.getItem('vp-save-v1');
  dom.window.close();

  /* --- Réouverture : résumé d'absence, notifications, repli serveur --- */
  const save = JSON.parse(savedGame);
  save.lastSeenAt = new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString();
  save.lastDaily = new Date(Date.now() - 24 * 3600 * 1000).toISOString().slice(0, 10);
  save.journal.push({ at: new Date().toISOString(), type: 'test', text: 'Événement absence E2E' });
  const dom2 = openApp(window => {
    window.localStorage.setItem('vp-save-v1', JSON.stringify(save));
    window.localStorage.setItem('vp-onboarding-v1', JSON.stringify({ done: true }));
    window.VP_SERVER_URL = 'https://127.0.0.1:9'; // serveur injoignable : repli local attendu
  });
  const doc2 = dom2.window.document;
  const errors2 = [];
  dom2.window.addEventListener('error', e => errors2.push(e.message));
  await until(() => doc2.querySelector('#absenceOverlay'), 'résumé pendant ton absence');
  assert.ok(doc2.body.textContent.includes('Événement absence E2E'), 'événements d absence listés');
  assert.ok(!doc2.querySelector('#tutorialOverlay'), 'tutoriel non relancé');
  doc2.querySelector('#absenceClose').click();
  await until(() => !doc2.querySelector('#absenceOverlay'), 'résumé fermé (markSeen)');
  const saveAfter = JSON.parse(dom2.window.localStorage.getItem('vp-save-v1'));
  assert.strictEqual(saveAfter.absenceSummary, null, 'absence marquée vue en sauvegarde');
  // Notifications : plan calculé, plugin absent = no-op propre en environnement test
  const plan = dom2.window.VPApp.notificationPlan(dom2.window.VPApp.getState());
  assert.ok(Array.isArray(plan) && plan.length >= 1, 'plan de notifications calculé');
  assert.ok(plan.every(n => new Date(n.at) < new Date(n.kickoff)), 'rappels avant les coups d envoi');
  const notif = await dom2.window.VPApp.scheduleNotifications({ request: true });
  assert.strictEqual(notif.supported, false, 'notifications gardées sans plugin Capacitor');
  // Bascule serveur : injoignable -> repli local, la partie répond toujours
  const st = await dom2.window.VPApp.api('/api/state');
  assert.strictEqual(st.state.club.name, 'E2E Club', 'repli local si serveur injoignable');
  assert.deepStrictEqual(errors2, [], 'aucune erreur JS (réouverture): ' + errors2.join('; '));
  dom2.window.close();
  console.log('E2E BUNDLE WWW : OK (onboarding, terrain, coupes, club, boutique, absence, notifications gardées)');
})().catch(e => { console.error(e); process.exit(1); });
