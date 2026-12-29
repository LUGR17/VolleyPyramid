'use strict';
/* Modifs Lucas 29 déc. 2026 : continentales spectateur + nationalités,
   infrastructures du stade, news sans bienvenue/équipe remplacée,
   match vu du haut (passe -> attaquant, dump rare journalisé, viz
   vitesses/précisions selon stats, bloc 1/2/3). */
const assert = require('assert');
const game = require('../src/game');

function fresh(country) {
  return game.createGame({ name: 'Modifs Club', country: country || 'FR',
    color1: '#112233', color2: '#c9a227', jersey: 2 });
}

/* --- News : aucune bienvenue / équipe remplacée, nouvelles et anciennes --- */
{
  const s = fresh();
  assert.ok(!s.news.some(n => /bienvenue|remplac|repris|hérit/i.test(n)),
    'nouvelle partie sans bienvenue : ' + JSON.stringify(s.news));
  s.news.unshift(
    "Bienvenue ! Tu prends la place de l'IA la mieux placée en FR, D5.",
    'Tu hérites de la position et de l\'historique du club repris.',
    'Résultat : victoire 3-1 en championnat.');
  game.migrate(s);
  assert.ok(!s.news.some(n => /bienvenue|remplac|repris|hérit/i.test(n)),
    'migration nettoie les anciennes news : ' + JSON.stringify(s.news));
  assert.ok(s.news.some(n => /victoire 3-1/.test(n)), 'news légitimes conservées');
}

/* --- Infrastructures : 8 bâtiments, coûts, effets réels, migration, bots --- */
{
  const s = fresh();
  const pub = game.publicState(s);
  assert.strictEqual(pub.stadium.facilities.length, 8, '8 bâtiments exposés');
  assert.deepStrictEqual(pub.stadium.facilities.map(f => f.id),
    ['stands', 'shop', 'academy', 'gym', 'medical', 'scouting', 'fanzone', 'parking']);
  const before = game.facilityEffects(s);
  const budget0 = s.budget;
  const r = game.upgradeFacility(s, 'shop');
  assert.strictEqual(r.level, 2);
  assert.strictEqual(s.budget, budget0 - 9000, 'boutique niveau 2 = 9 000 €');
  const after = game.facilityEffects(s);
  assert.ok(after.shopPerSpectator > before.shopPerSpectator, 'boutique : €/spectateur en hausse');
  const gate = game.gateIncome(s, 1000);
  assert.ok(gate.shopIncome > 0 && gate.income >= gate.shopIncome,
    'revenus boutique inclus dans la billetterie');
  game.upgradeFacility(s, 'gym');
  assert.ok(game.facilityEffects(s).trainingMultiplier > 1, 'musculation : entraînement boosté');
  game.upgradeFacility(s, 'fanzone');
  game.upgradeFacility(s, 'parking');
  const fx = game.facilityEffects(s);
  assert.ok(fx.fillBonus > 0 && fx.sponsorMultiplier > 1, 'fan zone/parking : affluence et sponsors');
  game.upgradeFacility(s, 'medical');
  assert.ok(game.facilityEffects(s).formRecovery > 0, 'médical : forme quotidienne');
  game.upgradeFacility(s, 'scouting');
  assert.ok(game.facilityEffects(s).scoutBonus > 0, 'scouting : bonus recruteur');
  assert.throws(() => game.upgradeFacility(s, 'inconnu'), /inconnu/i);
  s.budget = 10;
  assert.throws(() => game.upgradeFacility(s, 'shop'), /insuffisant/i);
  /* Migration d'une vieille sauvegarde sans facilities */
  const old = fresh();
  delete old.stadium.facilities;
  old.teams.forEach(t => { delete t.facilities; });
  game.migrate(old);
  assert.strictEqual(game.facilitiesView(old).length, 8, 'migration recrée les bâtiments');
  assert.ok(old.teams.slice(1).every(t => t.facilities && t.facilities.gym >= 1),
    'bots dotés d\'infrastructures par division');
  assert.ok(old.teams.slice(1).every(t =>
    Object.values(t.facilities).every(v => v >= 1 && v <= 5)),
    'niveaux bots bornés 1-5');
}

/* --- Continentales spectateur : tous continents, nationalités, filtre --- */
{
  const s = fresh('FR');
  for (const continent of ['Europe', 'Afrique', 'Asie', 'Amérique du Nord',
                           'Amérique du Sud', 'Océanie']) {
    const d = game.continentalSpectator(s, continent, Date.now());
    assert.strictEqual(d.competitions.length, 2, continent + ' : 2 compétitions');
    for (const comp of d.competitions) {
      assert.ok(comp.clubsCount >= 20, continent + '/' + comp.id + ' champ rempli');
      for (const g of comp.groups) {
        assert.ok(g.clubs.length >= 3 && g.clubs.length <= 4, 'poules de 3-4');
        for (const c of g.clubs)
          assert.ok(c.country && c.countryFr && c.countryEn,
            'nationalité complète sur chaque club');
      }
      assert.ok(comp.knockout.quart.length >= 3 && comp.knockout.finale.length === 1,
        'phase finale présente');
    }
    assert.ok(d.coefficients.table.length >= 10, continent + ' : classement des pays');
  }
  const eu = game.continentalSpectator(s, 'Europe', Date.now());
  assert.strictEqual(eu.userCountry, 'FR');
  assert.strictEqual(eu.qualified, false, 'saison 1 non qualifié : état clair');
  assert.strictEqual(eu.seasonOne, true);
  for (const comp of eu.competitions) {
    assert.strictEqual(comp.myCountryClubs.length, 2,
      '2 clubs français à supporter en ' + comp.id);
    assert.ok(comp.myCountryClubs.every(c => c.country === 'FR' && c.myCountry));
  }
  /* Déterminisme : même graine, même champ */
  const eu2 = game.continentalSpectator(s, 'Europe', Date.now());
  assert.strictEqual(JSON.stringify(eu.competitions[0].groups[0].clubs.map(c => c.name)),
    JSON.stringify(eu2.competitions[0].groups[0].clubs.map(c => c.name)));
  /* Joueur qualifié injecté dans la poule A avec ses vrais adversaires */
  const q = fresh('FR');
  q.continental = { comp: 'continental1', alive: true, stageIndex: 0, pointsEarned: 0,
    group: [
      { name: q.club.name, country: 'FR', me: true, pts: 3, w: 1, l: 0, setsW: 3, setsL: 1 },
      { name: 'Rival A', country: 'IT', pts: 0, w: 0, l: 1, setsW: 1, setsL: 3 },
      { name: 'Rival B', country: 'PL', pts: 0, w: 0, l: 0, setsW: 0, setsL: 0 },
      { name: 'Rival C', country: 'DE', pts: 0, w: 0, l: 0, setsW: 0, setsL: 0 },
    ],
    history: [{ opponent: 'Rival A', country: 'IT', home: true, sets: [[25, 20], [25, 22], [23, 25], [25, 19]], won: true }],
  };
  const dq = game.continentalSpectator(q, 'Europe', Date.now());
  assert.strictEqual(dq.qualified, true);
  const groupA = dq.competitions[0].groups[0];
  assert.ok(groupA.clubs.some(c => c.me && c.name === q.club.name), 'mon club en poule A');
  assert.ok(groupA.clubs.some(c => c.name === 'Rival A' && c.country === 'IT'),
    'vrais adversaires conservés');
  assert.strictEqual(dq.competitions[0].clubsCount, eu.competitions[0].clubsCount,
    'champ constant avec injection');
}

/* --- Match : passe -> attaquant, dump rare, viz stats, bloc 1/2/3 --- */
{
  let sets = 0, setFollowed = 0, dumps = 0, prev = null;
  const blockCounts = { 1: 0, 2: 0, 3: 0 };
  const serveSpeeds = [], attackSpeeds = [], recPrecision = { 0: [], 3: [] };
  let vizMissing = 0, actions = 0, durTotal = 0;
  const N = 60;
  for (let i = 0; i < N; i++) {
    const s = fresh();
    const r = game.simulateInstant(s.teams[0], s.teams[1], { actions: true });
    durTotal += r.durationMs;
    prev = null;
    for (const a of r.actions) {
      actions++;
      if (!a.viz) vizMissing++;
      if (prev && prev.t === 'set' && ['attack', 'block', 'defense'].includes(a.t)) setFollowed++;
      if (a.t === 'set') {
        sets++;
        assert.ok(a.viz && (a.viz.attackerId != null || a.viz.dump),
          'chaque passe vise un attaquant (ou dump explicite)');
      }
      if (/feinte du passeur|deuxième touche|setter dump/i.test(a.text)) dumps++;
      if (a.viz && a.viz.blockCount) blockCounts[a.viz.blockCount]++;
      if (a.t === 'serve' && a.viz && a.viz.speedKmh) serveSpeeds.push(a.viz.speedKmh);
      if ((a.t === 'attack' || a.t === 'block') && a.viz && a.viz.speedKmh)
        attackSpeeds.push(a.viz.speedKmh);
      if (a.t === 'reception' && a.viz && a.viz.precision != null
          && recPrecision[a.viz.quality]) recPrecision[a.viz.quality].push(a.viz.precision);
      prev = a;
    }
  }
  assert.strictEqual(vizMissing, 0, 'viz sur toutes les actions');
  assert.ok(setFollowed >= sets - N, 'passe quasiment toujours suivie d\'attaque/bloc/défense');
  assert.ok(dumps / sets < 0.02, 'dump rare : ' + dumps + '/' + sets + ' passes');
  assert.ok(blockCounts[1] > 0 && blockCounts[2] > 0 && blockCounts[3] > 0,
    'blocs simple/double/triple : ' + JSON.stringify(blockCounts));
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  assert.ok(avg(serveSpeeds) > 70 && avg(serveSpeeds) < 125, 'vitesse service plausible');
  assert.ok(avg(attackSpeeds) > 70 && avg(attackSpeeds) < 135, 'vitesse attaque plausible');
  assert.ok(avg(recPrecision[3]) < avg(recPrecision[0]),
    'réception parfaite plus précise que réception manquée');
  const avgDurMin = durTotal / N / 60000;
  assert.ok(avgDurMin > 8 && avgDurMin < 20, 'durée match plausible : ' + avgDurMin.toFixed(1) + ' min');
  console.log('modifs 29 déc. moteur : passes=' + sets + ' dumps=' + dumps
    + ' (' + (100 * dumps / sets).toFixed(2) + ' %) blocs=' + JSON.stringify(blockCounts)
    + ' service=' + avg(serveSpeeds).toFixed(0) + ' km/h attaque=' + avg(attackSpeeds).toFixed(0)
    + ' km/h durée=' + avgDurMin.toFixed(1) + ' min');
}

/* --- Vitesses selon stats : un gros serveur/attaquant frappe plus fort --- */
{
  const mk = (servePow, attPow) => {
    const s = fresh();
    s.teams[0].squad.forEach(p => { p.attrs.servePow = servePow; p.attrs.attPow = attPow; });
    s.teams[1].squad.forEach(p => { p.attrs.servePow = servePow; p.attrs.attPow = attPow; });
    const serve = [], attack = [];
    for (let i = 0; i < 12; i++) {
      const r = game.simulateInstant(s.teams[0], s.teams[1], { actions: true });
      for (const a of r.actions) {
        if (a.t === 'serve' && a.viz.speedKmh) serve.push(a.viz.speedKmh);
        if ((a.t === 'attack' || a.t === 'block') && a.viz.speedKmh) attack.push(a.viz.speedKmh);
      }
    }
    const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
    return { serve: avg(serve), attack: avg(attack) };
  };
  const weak = mk(5, 5), strong = mk(95, 95);
  assert.ok(strong.serve > weak.serve + 15,
    'service selon puissance : ' + weak.serve.toFixed(0) + ' -> ' + strong.serve.toFixed(0) + ' km/h');
  assert.ok(strong.attack > weak.attack + 15,
    'attaque selon puissance : ' + weak.attack.toFixed(0) + ' -> ' + strong.attack.toFixed(0) + ' km/h');
}

console.log('TESTS MODIFS 29 DÉC. : TOUS PASSENT');
