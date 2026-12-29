'use strict';
/* Parcours complet du bundle www/ dans un DOM simulé (jsdom), interface
   paysage sans bannières (accueil -> menu du pôle -> page, retour) :
   création de club -> tutoriel (équipe, tactique + assistant, amical
   guidé terrain horizontal) -> bilan + analyse + carte de résultat ->
   accueil 4 pôles -> tournois (matchs, coupes) -> club (finances,
   staff, identité, social, réglages) -> équipe (académie, fiche joueur
   traits/potentiel/courbe, boutique, renouvellement) -> transferts
   (enchères compactes, fiche, surveillance, comparaison) -> réouverture (absence,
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
  const goHome = async () => {
    for (let i = 0; i < 6 && !$('#homeTiles'); i++) {
      const b = $('#navBack');
      assert.ok(b, 'bouton retour visible hors accueil');
      b.click(); await wait(80);
    }
    assert.ok($('#homeTiles'), 'retour jusqu à l accueil');
  };
  const goPole = async pole => {
    await goHome();
    const tile = $$('[data-go]').find(b => b.dataset.go === pole);
    assert.ok(tile, 'tuile du pôle ' + pole);
    tile.click();
    await until(() => $('#poleMenu') && $('#poleMenu').dataset.pole === pole, 'menu du pôle ' + pole);
  };
  const goSub = async sub => {
    if (!$('#poleMenu')) {
      $('#navBack').click();
      await until(() => $('#poleMenu'), 'retour au menu du pôle');
    }
    const b = $$('#poleMenu [data-sub]').find(x => x.dataset.sub === sub);
    assert.ok(b, 'entrée de menu ' + sub);
    b.click();
  };
  const noBarsOk = label => {
    assert.ok(!$('#topbar'), 'aucune bannière haute: ' + label);
    assert.ok(!$('#bottomnav'), 'aucune bannière basse: ' + label);
    assert.ok($('.menu-bg svg'), 'fond de menu présent: ' + label);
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
  noBarsOk('accueil tutoriel');
  assert.ok($('#homeClubInfo .crest'), 'blason sur l accueil');
  assert.ok($('#homeClubInfo').textContent.includes('Budget'), 'budget sur l accueil');
  assert.ok(!$('#navBack'), 'pas de bouton retour sur l accueil');
  assert.ok($('#homeTiles'), 'accueil 4 pôles pendant le tutoriel');
  assert.ok($('#tutNext').disabled, 'tutoriel : Suivant bloqué avant action');
  assert.ok($('.tut-highlight'), 'tutoriel : cible surlignée');
  $('[data-go="club"]').click(); // action vérifiée étape 1
  await until(() => !$('#tutNext').disabled, 'tutoriel étape 1 validée');
  $('#tutNext').click(); // -> équipe / effectif
  await until(() => $$('#view .player').length >= 14, 'tutoriel effectif');
  assert.ok($('#tutNext').disabled, 'tutoriel : Suivant bloqué avant fiche joueur');
  $('#view .player').click();
  await until(() => !$('#tutNext').disabled, 'tutoriel étape 2 validée');
  $('#tutNext').click(); // -> équipe / tactique
  await until(() => $('#court') && $('#tutAction'), 'tutoriel tactique + assistant proposé');
  $('#tutAction').click();
  await until(() => $('#tutNext') && !$('#tutNext').disabled, 'assistant appliqué');
  $('#tutNext').click(); // -> tournois / matchs, amical guidé
  await until(() => $('#playFriendly') && $('#tutAction'), 'tutoriel amical guidé');
  $('#tutAction').click();

  /* --- Amical guidé : terrain horizontal + journal à côté --- */
  await until(() => $('#skipBtn'), 'match en direct');
  noBarsOk('match en direct');
  assert.ok($('#navBack'), 'retour visible pendant le direct');
  assert.ok($('#mtBtn') && $('#fastBtn') && $('#liveCourt'), 'contrôles + terrain présents');
  assert.strictEqual($$('.court-player').length, 12, 'exactement 6 par équipe sur le terrain');
  assert.strictEqual($$('.court-sub').length, 2, 'un joueur en zone de remplacement par équipe');
  assert.ok($('#courtBall'), 'ballon présent');
  assert.ok(document.body.textContent.includes('Amical guidé'), 'aide de l amical guidé');
  const vb = $('#liveCourt').getAttribute('viewBox').split(' ').map(Number);
  /* Retour quitte le direct sans l'interrompre, Direct y ramène. */
  $('#navBack').click();
  await until(() => $('#tournamentsLiveBtn'), 'Tournois + bouton Direct après sortie du direct');
  noBarsOk('tournois après sortie du direct');
  $('#tournamentsLiveBtn').click();
  await until(() => $('#skipBtn') && $('#liveCourt'), 'reprise du direct via le bouton Direct');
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
  noBarsOk('accueil');
  assert.strictEqual($$('.menu-bg')[0].dataset.bg, 'home', 'fond accueil');
  /* Menu d'un pôle : fond propre, retour vers l'accueil. */
  await goPole('club');
  assert.strictEqual($('.menu-bg').dataset.bg, 'club', 'fond du menu Club');
  assert.ok($('#navBack'), 'retour visible dans le menu Club');
  await goHome();

  /* --- Tournois : matchs, coupes, ligue, stats, palmarès --- */
  await goPole('tournaments');
  assert.strictEqual($('.menu-bg').dataset.bg, 'tournaments', 'fond du menu Tournois');
  await goSub('matches');
  await until(() => $('#upcomingCard'), 'tournois/matchs');
  assert.ok($('#objectivesCard'), 'objectifs affichés');
  assert.ok($('#upcomingCard').textContent.includes('UTC'), 'rendez-vous avec horaires UTC');
  assert.ok($('#playFriendly'), 'amical libre toujours disponible');
  assert.ok($('#lastAnalysisCard'), 'dernière analyse accessible');
  await goSub('cups');
  await until(() => $('#cupCard'), 'tournois/coupes');
  await until(() => $('#contSpectator .cont-my'), 'continentales spectateur chargées');
  assert.ok($('#contSpectator') && $('#playoffCard'), 'continentales spectateur + barrages');
  assert.ok($$('#contSpectator .country-chip').length >= 4, 'nationalités visibles (drapeau/code/pays)');
  assert.ok($('#contFilterMy') && $('#contFilterMy').classList.contains('primary'),
    'filtre clubs de mon pays actif');
  assert.strictEqual($$('#contSpectator [data-cont-comp]').length, 2, 'deux compétitions continentales');
  assert.ok($('#cupCard').textContent.includes('13h00 UTC'), 'coupe à 13h UTC affichée');
  await goSub('league');
  await until(() => $('#lgTable'), 'tournois/ligue');
  await goSub('stats');
  await until(() => $('#statsPlayersCard'), 'tournois/statistiques');
  await goSub('palmares');
  await until(() => $('#trophiesCard'), 'tournois/palmarès');
  noBarsOk('tournois');

  /* --- Club : finances, stade, staff (5), identité (7), social (8), réglages --- */
  await goPole('club');
  await goSub('finances');
  await until(() => $('#financeCard'), 'club/finances');
  assert.ok($('#sponsorCard'), 'sponsors dans Club > Finances');
  await goSub('stadium');
  await until(() => $('#stadiumCard .stadiumviz'), 'club/stade visualisé');
  assert.strictEqual($$('#facilitiesGrid .facbox').length, 8, '8 bâtiments du stade améliorables');
  await goSub('staff');
  await until(() => $('#staffCard'), 'club/staff');
  assert.ok($('#staffMarketCard'), 'marché du staff');
  assert.ok($('[data-hire]'), 'recrutement staff proposé');
  const sectorSel = $('#preparerSector');
  assert.ok(sectorSel, 'secteur du préparateur modifiable');
  sectorSel.value = 'block';
  sectorSel.dispatchEvent(new dom.window.Event('change'));
  await until(() => dom.window.VPApp.getState().staffEffects.preparer.sector === 'block', 'secteur préparateur appliqué');
  await goSub('identity');
  await until(() => $('#identityCard'), 'club/identité');
  assert.ok($('#crestPreview .crest'), 'aperçu blason');
  $('#crestShape').value = 'hexagon';
  $('#crestShape').dispatchEvent(new dom.window.Event('change'));
  $('#saveIdentity').click();
  await until(() => dom.window.VPApp.getState().identity.crest.shape === 'hexagon', 'identité enregistrée');
  assert.ok($('#crestPreview .crest'), 'blason édité dans l aperçu identité');
  await goSub('social');
  await until(() => $('#socialCard'), 'club/social');
  assert.ok($('#managerRankingCard'), 'classement des managers du pays');
  const addBtn = $('[data-friend-add]');
  assert.ok(addBtn, 'ajout d ami proposé depuis le classement');
  await goSub('journal');
  await until(() => $('#journalCard'), 'club/journal');
  await goSub('settings');
  await until(() => $('#settingsCard'), 'club/réglages');
  assert.ok($('#notifEnable').disabled, 'notifications gardées hors app mobile');
  assert.ok($('#replayTutorial'), 'tutoriel relançable depuis les réglages');
  noBarsOk('club');

  /* --- Équipe : académie (promotion), entraînement, fiche joueur (4) --- */
  await goPole('team');
  assert.strictEqual($('.menu-bg').dataset.bg, 'team', 'fond du menu Équipe');
  await goSub('academy');
  await until(() => $('#academyCard'), 'équipe/académie');
  const squadBefore = dom.window.VPApp.getState().squad.length;
  $('[data-promote]').click();
  await until(() => dom.window.VPApp.getState().squad.length === squadBefore + 1, 'jeune promu via UI');
  await goSub('training');
  await until(() => $('#trainingCard'), 'équipe/entraînement');
  await goSub('squad');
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

  /* --- Transferts : enchères compactes, fiche, surveillance, comparaison --- */
  await goPole('transfers');
  assert.strictEqual($('.menu-bg').dataset.bg, 'transfers', 'fond du menu Transferts');
  assert.deepStrictEqual($$('#poleMenu [data-sub]').map(b => b.dataset.sub),
    ['auctions', 'watch'], 'menu Transferts = Enchères + Surveillance, sans prêts');
  assert.ok(!/Prêts|Loans/.test(document.body.textContent), 'aucune trace visible des prêts (menu)');
  await goSub('auctions');
  await until(() => $('#marketFilters'), 'transferts/enchères + filtres');
  await until(() => $$('.auction-row').length >= 2, 'liste compacte d enchères');
  assert.strictEqual($$('.auction').length, 0, 'plus de cartes enchères');
  for (const row of $$('.auction-row')) {
    assert.ok(!/undefined|NaN/.test(row.textContent),
      'aucune ligne enchère avec undefined/NaN : ' + row.textContent.slice(0, 120));
    assert.ok(row.querySelector('.portrait .face'), 'portrait dans la ligne');
    assert.ok(row.querySelector('.pos'), 'poste dans la ligne');
    assert.ok(row.querySelector('.ar-watch'), 'indicateur surveillé dans la ligne');
    assert.ok(!row.querySelector('.trait'), 'ligne compacte sans traits');
    assert.ok(!/Point fort/.test(row.textContent), 'ligne compacte sans point fort');
  }
  const posSel = $('#mf-pos');
  const somePos = [...posSel.options].map(o => o.value).find(v => v);
  assert.ok(somePos, 'facettes postes présentes');
  posSel.value = somePos;
  posSel.dispatchEvent(new dom.window.Event('change'));
  await until(() => $$('.auction-row').length >= 1 &&
    $$('.auction-row .pos').every(e => e.textContent === somePos), 'filtre poste appliqué');
  $('#mf-pos').value = '';
  $('#mf-pos').dispatchEvent(new dom.window.Event('change'));
  await until(() => $$('.auction-row').length >= 2, 'enchères revenues après reset filtre');
  /* Clic ligne -> fiche précise complète */
  const firstAuctionId = $$('.auction-row')[0].dataset.auction;
  $$('.auction-row')[0].click();
  await until(() => $('#auctionOverlay'), 'fiche enchère ouverte au clic');
  const sheet = $('#auctionOverlay');
  assert.ok(/Point fort : .+ \d+/.test(sheet.textContent), 'point fort dans la fiche');
  assert.ok(sheet.textContent.includes('Historique des enchères'), 'historique dans la fiche');
  assert.ok(sheet.textContent.includes('Valeur') && sheet.textContent.includes('Salaire')
    && sheet.textContent.includes('Contrat'), 'valeur/salaire/contrat dans la fiche');
  assert.strictEqual(sheet.querySelectorAll('.auction-attrs .attr').length, 12, '12 attributs dans la fiche');
  assert.ok(sheet.querySelector('[data-bid]') && sheet.querySelector('input[type=number]'),
    'enchère avec montant dans la fiche');
  assert.ok(sheet.querySelector('[data-watch]') && sheet.querySelector('[data-compare]'),
    'surveiller/comparer dans la fiche');
  /* Surveillance depuis la fiche */
  sheet.querySelector('[data-watch]').click();
  await until(() => (dom.window.VPApp.getState().watchlist || []).length === 1, 'enchère surveillée depuis la fiche');
  await until(() => $('#auctionOverlay') && /Surveillé/.test($('#auctionOverlay').textContent),
    'fiche rouverte avec état surveillé');
  const plan = dom.window.VPApp.notificationPlan(dom.window.VPApp.getState());
  assert.ok(plan.some(n => n.type === 'watchlist'), 'alerte de fin d enchère programmée (non exacte)');
  /* Comparaison : sélection dans 2 fiches, ouverture depuis la fiche */
  $('#auctionOverlay [data-compare]').click();
  await until(() => $('#auctionOverlay [data-compare].on'), 'comparaison 1/2 depuis la fiche');
  $('#auctionBack').click();
  await until(() => !$('#auctionOverlay') && $$('.auction-row').length >= 2, 'retour liste depuis la fiche');
  assert.ok($('.auction-row .ar-watch.on'), 'étoile surveillé visible dans la liste');
  /* La liste peut se réordonner après le rechargement marché : choisir
     explicitement une autre enchère que la première sélectionnée. */
  const secondRow = $$('.auction-row').find(r => r.dataset.auction !== firstAuctionId);
  assert.ok(secondRow, 'seconde enchère distincte présente');
  secondRow.click();
  await until(() => $('#auctionOverlay [data-compare]') &&
    $('#auctionOverlay [data-compare]').dataset.compare !== firstAuctionId,
    'seconde fiche ouverte');
  $('#auctionOverlay [data-compare]').click();
  await until(() => $('#compareNowSheet'), 'comparaison prête depuis la fiche');
  $('#compareNowSheet').click();
  await until(() => $('#closeCompare'), 'comparaison ouverte');
  $('#closeCompare').click();
  /* Enchère depuis la fiche sur la ligne la moins chère */
  await until(() => $$('.auction-row').length >= 1, 'liste après comparaison');
  const priceOf = row => Number((row.querySelector('.ar-price').textContent || '').replace(/[^\d]/g, ''));
  const cheapest = $$('.auction-row').sort((a, b) => priceOf(a) - priceOf(b))[0];
  const cheapestPrice = priceOf(cheapest);
  assert.ok(dom.window.VPApp.getState().budget > cheapestPrice + 1000,
    'budget suffisant pour tester une enchère (' + dom.window.VPApp.getState().budget + ' > ' + cheapestPrice + ')');
  cheapest.click();
  await until(() => $('#auctionOverlay [data-bid]'), 'fiche pour enchérir');
  $('#auctionOverlay input[type=number]').value = String(cheapestPrice + 1000);
  $('#auctionOverlay [data-bid]').click();
  await until(() => !$('#auctionOverlay') &&
    $$('.auction-row').some(r => r.textContent.includes('E2E Club')), 'meneur = mon club après enchère via fiche');
  await goSub('watch');
  await until(() => $('#watchlistCard'), 'transferts/surveillance');
  assert.ok(document.body.textContent.includes('Liste de surveillance'), 'surveillance listée');
  assert.ok(!/Prêts|Loans/.test(document.body.textContent), 'aucune trace visible des prêts (surveillance)');
  noBarsOk('transferts');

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
  console.log('E2E BUNDLE WWW : OK (paysage sans bannières, menus de pôles + retour, tutoriel, terrain horizontal, analyse, staff, identité, social, marché compact filtrable + fiche, surveillance, absence)');
})().catch(e => { console.error(e); process.exit(1); });
