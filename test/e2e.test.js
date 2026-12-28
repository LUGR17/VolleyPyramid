'use strict';
/* Parcours complet du bundle www/ dans un DOM simulé (jsdom), interface
   paysage à 5 pôles (Accueil/Club/Équipe/Tournois/Transferts) :
   création de club -> tutoriel (équipe, tactique + assistant, amical
   guidé terrain horizontal) -> bilan + analyse + carte de résultat ->
   accueil 4 pôles -> tournois (matchs, coupes) -> club (finances,
   staff, identité, social, réglages) -> équipe (académie, fiche joueur
   traits/potentiel/courbe, boutique, renouvellement) -> transferts
   (filtres, surveillance, comparaison, prêts) -> réouverture (absence,
   notifications gardées, repli serveur local). Aucun réseau. */
const assert = require('assert');
const path = require('path');
const fs = require('fs');
const { JSDOM, requestInterceptor } = require('jsdom');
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
  for (let i = 0; i < 240; i++) { if (fn()) return; await wait(50); }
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
  const goPole = pole => $$('.bottomnav button').find(b => b.dataset.tab === pole).click();
  const goSub = sub => $$('.subnav button').find(b => b.dataset.sub === sub).click();
  const barsOk = label => {
    assert.ok($('#topbar'), 'barre haute persistante: ' + label);
    assert.ok($('#bottomnav'), 'barre basse persistante: ' + label);
    assert.strictEqual($$('.bottomnav [data-tab]').length, 5, '5 pôles: ' + label);
  };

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

  /* --- Tutoriel guidé, nouvelle navigation --- */
  await until(() => $('#tutorialOverlay'), 'tutoriel après création');
  assert.ok(document.body.textContent.includes('E2E Club'), 'club affiché');
  assert.ok(dom.window.localStorage.getItem('vp-save-v1'), 'partie sauvegardée localement');
  barsOk('accueil tutoriel');
  assert.ok($('#topbar .crest'), 'blason dans la barre haute');
  assert.ok($('#homeTiles'), 'accueil 4 pôles pendant le tutoriel');
  $('#tutNext').click(); // -> équipe / effectif
  await until(() => $$('#view .player').length >= 14, 'tutoriel effectif');
  $('#tutNext').click(); // -> équipe / tactique
  await until(() => $('#court') && $('#tutAction'), 'tutoriel tactique + assistant proposé');
  $('#tutAction').click();
  await until(() => $('#tutNext'), 'assistant appliqué');
  $('#tutNext').click(); // -> tournois / matchs, amical guidé
  await until(() => $('#playFriendly') && $('#tutAction'), 'tutoriel amical guidé');
  $('#tutAction').click();

  /* --- Amical guidé : terrain horizontal + journal à côté --- */
  await until(() => $('#skipBtn'), 'match en direct');
  barsOk('match en direct');
  assert.ok($('#mtBtn') && $('#fastBtn') && $('#liveCourt'), 'contrôles + terrain présents');
  assert.strictEqual($$('.court-player').length, 12, 'exactement 6 par équipe sur le terrain');
  assert.strictEqual($$('.court-sub').length, 2, 'un joueur en zone de remplacement par équipe');
  assert.ok($('#courtBall'), 'ballon présent');
  assert.ok(document.body.textContent.includes('Amical guidé'), 'aide de l amical guidé');
  const vb = $('#liveCourt').getAttribute('viewBox').split(' ').map(Number);
  assert.ok(vb[2] > vb[3], 'terrain horizontal (viewBox paysage)');
  await wait(1900);
  const journal = $('#journal');
  assert.ok(journal && journal.children.length >= 1, 'journal action par action alimenté');
  assert.ok(/translate\(/.test($('#courtBall').style.transform), 'ballon positionné');
  $('#fastBtn').click();
  await until(() => $('#liveCourt') && $('#liveCourt').classList.contains('fast'), 'terrain simplifié en avance rapide');
  await wait(1200);
  $('#skipBtn').click();
  await until(() => document.body.textContent.includes('Bilan par joueur'), 'bilan de fin de match');
  assert.ok(document.body.textContent.includes('Bilan par équipe'), 'bilan par équipe');
  /* Point 3 : analyse d'après-match depuis le bilan */
  assert.ok($('#reportAnalysisBtn'), 'bouton analyse dans le bilan');
  assert.ok($('#reportShareBtn'), 'bouton carte de résultat dans le bilan');
  $('#reportAnalysisBtn').click();
  await until(() => $('#analysisBlock'), 'analyse ouverte');
  assert.ok(document.body.textContent.includes('Efficacité par rotation'), 'rotations dans l analyse');
  assert.ok(document.body.textContent.includes('Carte des zones'), 'zones d attaque dans l analyse');
  assert.ok($$('.zonecell').length >= 7, 'carte des zones (6 + pipe)');
  $('#closeAnalysis').click();
  $('#backBtn').click();

  /* --- Suite du tutoriel (transferts) puis passage, flag persistant --- */
  await until(() => $('#tutorialOverlay'), 'tutoriel reprend après l amical guidé');
  $('#tutSkip').click();
  await until(() => !$('#tutorialOverlay') && $('#homeTiles'), 'accueil après tutoriel');
  assert.strictEqual(JSON.parse(dom.window.localStorage.getItem('vp-onboarding-v1')).done, true,
    'tutoriel terminé, ne se relancera pas');
  assert.strictEqual($$('.hometile').length, 4, '4 gros boutons Club/Équipe/Tournois/Transferts');
  barsOk('accueil');

  /* --- Tournois : matchs, coupes, ligue, stats, palmarès --- */
  goPole('tournaments');
  await until(() => $('#upcomingCard'), 'tournois/matchs');
  assert.ok($('#objectivesCard'), 'objectifs affichés');
  assert.ok($('#upcomingCard').textContent.includes('UTC'), 'rendez-vous avec horaires UTC');
  assert.ok($('#playFriendly'), 'amical libre toujours disponible');
  assert.ok($('#lastAnalysisCard'), 'dernière analyse accessible');
  goSub('cups');
  await until(() => $('#cupCard'), 'tournois/coupes');
  assert.ok($('#contCard') && $('#coefCard') && $('#playoffCard'), 'continental + coefficients + barrages');
  assert.ok($('#cupCard').textContent.includes('13h00 UTC'), 'coupe à 13h UTC affichée');
  goSub('league');
  await until(() => $('#lgTable'), 'tournois/ligue');
  goSub('stats');
  await until(() => $('#statsPlayersCard'), 'tournois/statistiques');
  goSub('palmares');
  await until(() => $('#trophiesCard'), 'tournois/palmarès');
  barsOk('tournois');

  /* --- Club : finances, stade, staff (5), identité (7), social (8), réglages --- */
  goPole('club');
  await until(() => $('#financeCard'), 'club/finances');
  assert.ok($('#sponsorCard'), 'sponsors dans Club > Finances');
  goSub('stadium');
  await until(() => $('#stadiumCard .stadiumviz'), 'club/stade visualisé');
  goSub('staff');
  await until(() => $('#staffCard'), 'club/staff');
  assert.ok($('#staffMarketCard'), 'marché du staff');
  assert.ok($('[data-hire]'), 'recrutement staff proposé');
  const sectorSel = $('#preparerSector');
  assert.ok(sectorSel, 'secteur du préparateur modifiable');
  sectorSel.value = 'block';
  sectorSel.dispatchEvent(new dom.window.Event('change'));
  await until(() => dom.window.VPApp.getState().staffEffects.preparer.sector === 'block', 'secteur préparateur appliqué');
  goSub('identity');
  await until(() => $('#identityCard'), 'club/identité');
  assert.ok($('#crestPreview .crest'), 'aperçu blason');
  $('#crestShape').value = 'hexagon';
  $('#crestShape').dispatchEvent(new dom.window.Event('change'));
  $('#saveIdentity').click();
  await until(() => dom.window.VPApp.getState().identity.crest.shape === 'hexagon', 'identité enregistrée');
  assert.ok($('#topbar .crest'), 'blason toujours dans la barre haute après édition');
  goSub('social');
  await until(() => $('#socialCard'), 'club/social');
  assert.ok($('#managerRankingCard'), 'classement des managers du pays');
  const addBtn = $('[data-friend-add]');
  assert.ok(addBtn, 'ajout d ami proposé depuis le classement');
  goSub('journal');
  await until(() => $('#journalCard'), 'club/journal');
  goSub('settings');
  await until(() => $('#settingsCard'), 'club/réglages');
  assert.ok($('#notifEnable').disabled, 'notifications gardées hors app mobile');
  assert.ok($('#replayTutorial'), 'tutoriel relançable depuis les réglages');
  barsOk('club');

  /* --- Équipe : académie (promotion), entraînement, fiche joueur (4) --- */
  goPole('team');
  goSub('academy');
  await until(() => $('#academyCard'), 'équipe/académie');
  const squadBefore = dom.window.VPApp.getState().squad.length;
  $('[data-promote]').click();
  await until(() => dom.window.VPApp.getState().squad.length === squadBefore + 1, 'jeune promu via UI');
  goSub('training');
  await until(() => $('#trainingCard'), 'équipe/entraînement');
  goSub('squad');
  await until(() => $$('#view .player').length >= 14, 'équipe/effectif');
  assert.ok($$('#view .trait').length >= 14, 'traits visibles dans l effectif');
  $$('#view .player')[0].click();
  await until(() => $$('[data-buy-attr]').length === 12, 'fiche joueur avec boutique de stats');
  assert.ok(document.body.textContent.includes('Potentiel estimé'), 'potentiel en fourchette');
  assert.ok(document.body.textContent.includes('Traits'), 'traits avec effets dans la fiche');
  assert.ok($('#renew1') && $('#renew2'), 'renouvellement de contrat proposé');
  const capBefore = dom.window.VPApp.getState().statShop.remainingCap;
  const buyBtn = $$('[data-buy-attr]').find(b => !b.disabled);
  assert.ok(buyBtn, 'un point d attribut achetable');
  buyBtn.click();
  await until(() => dom.window.VPApp.getState().statShop.remainingCap === capBefore - 1, 'achat de stat via UI');
  await until(() => $('#renew2'), 'fiche rouverte après achat');
  const contractSum = () => dom.window.VPApp.getState().squad.reduce((a, p) => a + (p.contractSeasons || 0), 0);
  const contractBefore = contractSum();
  $('#renew2').click();
  await until(() => contractSum() > contractBefore, 'renouvellement via UI');
  const closeBtn = $('#closeSheet'); if (closeBtn) closeBtn.click();

  /* --- Transferts : filtres, surveillance, comparaison, prêts (6) --- */
  goPole('transfers');
  await until(() => $('#marketFilters'), 'transferts/enchères + filtres');
  assert.ok($$('.auction').length >= 1, 'enchères listées');
  assert.ok($$('.auction .trait').length >= 1, 'traits visibles au marché');
  const posSel = $('#mf-pos');
  const somePos = [...posSel.options].map(o => o.value).find(v => v);
  assert.ok(somePos, 'facettes postes présentes');
  posSel.value = somePos;
  posSel.dispatchEvent(new dom.window.Event('change'));
  await until(() => $$('.auction').length >= 1 &&
    $$('.auction .pos').every(e => e.textContent === somePos), 'filtre poste appliqué');
  $('#mf-pos').value = '';
  $('#mf-pos').dispatchEvent(new dom.window.Event('change'));
  await until(() => $$('[data-watch]').length >= 2, 'enchères revenues après reset filtre');
  $$('[data-watch]')[0].click();
  await until(() => (dom.window.VPApp.getState().watchlist || []).length === 1, 'enchère surveillée');
  const plan = dom.window.VPApp.notificationPlan(dom.window.VPApp.getState());
  assert.ok(plan.some(n => n.type === 'watchlist'), 'alerte de fin d enchère programmée (non exacte)');
  $$('[data-compare]')[0].click();
  await until(() => $$('[data-compare]').length >= 2, 'comparaison 1/2');
  $$('[data-compare]')[1].click();
  await until(() => $('#compareNow'), 'comparaison prête en un geste');
  $('#compareNow').click();
  await until(() => $('#closeCompare'), 'comparaison ouverte');
  $('#closeCompare').click();
  goSub('watch');
  await until(() => $('#watchlistCard'), 'transferts/surveillance');
  assert.ok(document.body.textContent.includes('Liste de surveillance'), 'surveillance listée');
  goSub('loans');
  await until(() => $('#loanOffersCard'), 'transferts/prêts');
  assert.ok($('#loanProposeCard'), 'proposition de prêt sortant');
  const offerBtn = $('[data-loan-refuse]');
  if (offerBtn) {
    const offersBefore = dom.window.VPApp.getState().loanOffers.length;
    offerBtn.click();
    await until(() => dom.window.VPApp.getState().loanOffers.length < offersBefore, 'offre de prêt refusée via UI');
  }
  barsOk('transferts');

  assert.deepStrictEqual(errors, [], 'aucune erreur JS: ' + errors.join('; '));
  const savedGame = dom.window.localStorage.getItem('vp-save-v1');
  dom.window.close();

  /* --- Réouverture : migration/partie intacte, absence, notifications, repli --- */
  const save = JSON.parse(savedGame);
  save.lastSeenAt = new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString();
  save.lastDaily = new Date(Date.now() - 24 * 3600 * 1000).toISOString().slice(0, 10);
  save.journal.push({ at: new Date().toISOString(), type: 'test', text: 'Événement absence E2E' });
  const dom2 = openApp(window => {
    window.localStorage.setItem('vp-save-v1', JSON.stringify(save));
    window.localStorage.setItem('vp-onboarding-v1', JSON.stringify({ done: true }));
    window.VP_SERVER_URL = 'https://127.0.0.1:9';
  });
  const doc2 = dom2.window.document;
  const errors2 = [];
  dom2.window.addEventListener('error', e => errors2.push(e.message));
  await until(() => doc2.querySelector('#absenceOverlay'), 'résumé pendant ton absence');
  assert.ok(doc2.body.textContent.includes('Événement absence E2E'), 'événements d absence listés');
  assert.ok(!doc2.querySelector('#tutorialOverlay'), 'tutoriel non relancé');
  doc2.querySelector('#absenceClose').click();
  await until(() => !doc2.querySelector('#absenceOverlay'), 'résumé fermé (markSeen)');
  assert.ok(doc2.querySelector('#homeTiles'), 'accueil après réouverture');
  assert.strictEqual(dom2.window.VPApp.getState().club.name, 'E2E Club', 'partie existante intacte');
  assert.strictEqual(dom2.window.VPApp.getState().identity.crest.shape, 'hexagon', 'identité conservée');
  const plan2 = dom2.window.VPApp.notificationPlan(dom2.window.VPApp.getState());
  assert.ok(Array.isArray(plan2) && plan2.length >= 1, 'plan de notifications calculé');
  assert.ok(plan2.every(n => new Date(n.at) < new Date(n.kickoff)), 'rappels avant les coups d envoi / fins d enchère');
  const notif = await dom2.window.VPApp.scheduleNotifications({ request: true });
  assert.strictEqual(notif.supported, false, 'notifications gardées sans plugin Capacitor');
  const st = await dom2.window.VPApp.api('/api/state');
  assert.strictEqual(st.state.club.name, 'E2E Club', 'repli local si serveur injoignable');
  assert.deepStrictEqual(errors2, [], 'aucune erreur JS (réouverture): ' + errors2.join('; '));
  dom2.window.close();
  console.log('E2E BUNDLE WWW : OK (paysage 5 pôles, tutoriel, terrain horizontal, analyse, staff, identité, social, marché filtrable, surveillance, prêts, absence)');
})().catch(e => { console.error(e); process.exit(1); });
