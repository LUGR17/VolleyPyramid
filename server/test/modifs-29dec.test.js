'use strict';
/* Modifs Lucas 29 déc. 2026 côté serveur : news d'arrivée neutre (pas de
   bienvenue ni d'équipe remplacée), continentales spectateur en ligne
   (coefficients 6 continents + clubs réels injectés, jamais persistés),
   infrastructures migrées depuis une partie locale. */
const assert = require('assert');
const worldMod = require('../world');
const game = require('../engine/game');

const now = Date.parse('2027-01-04T10:00:00Z');
const world = worldMod.createWorld(now, '2027-01-04');
const manager = worldMod.joinWorld(world, { id: 'user-1', username: 'mgr1' },
  { name: 'Serveur Club', country: 'FR', color1: '#112233', color2: '#c9a227', jersey: 1 },
  now);
const state = worldMod.assemble(world, manager, now);
const pub = game.publicState(state);
assert.ok(!pub.news.some(n => /bienvenue|remplac|repris|hérit/i.test(n)),
  'arrivée en ligne sans bienvenue/équipe remplacée : ' + JSON.stringify(pub.news));
assert.strictEqual(pub.stadium.facilities.length, 8, '8 bâtiments en ligne');

/* Spectateur continentales : coefficients de tous les continents injectés */
assert.ok(state.allCoefficients && Object.keys(state.allCoefficients).length === 6,
  'coefficients des 6 continents');
const eu = game.continentalSpectator(state, 'Europe', now);
assert.strictEqual(eu.competitions.length, 2);
assert.ok(eu.competitions[0].myCountryClubs.length >= 1, 'clubs français à supporter');
const oceanie = game.continentalSpectator(state, 'Océanie', now);
assert.ok(oceanie.competitions[0].knockout.quart.length === 4,
  'phase finale aussi sur petit continent');
/* Les champs injectés ne doivent jamais être persistés dans priv */
worldMod.stripDerived(world);
assert.ok(!manager.priv.allCoefficients && !manager.priv.continentalRealClubs
  && !manager.priv.allContinentalChampions, 'injections spectateur non persistées');

/* Amélioration d'infrastructure en ligne (moteur partagé) */
const state2 = worldMod.assemble(world, manager, now);
const budget0 = state2.budget;
const r = game.upgradeFacility(state2, 'parking');
assert.strictEqual(r.level, 2);
assert.strictEqual(state2.budget, budget0 - 7000, 'parking niveau 2 = 7 000 €');
worldMod.stripDerived(world);
assert.strictEqual(manager.priv.stadium.facilities.parking, 2,
  'niveau parking persisté dans priv');

/* Migration locale : niveaux d'infrastructures préservés et bornés */
const local = game.createGame({ name: 'Local Club', country: 'FR',
  color1: '#112233', color2: '#c9a227', jersey: 1 });
local.stadium.facilities = { shop: 4, gym: 9, medical: 0, scouting: 3, fanzone: 2, parking: 5 };
const world2 = worldMod.createWorld(now, '2027-01-04');
const migrated = worldMod.migrateLocal(world2, { id: 'user-2', username: 'mgr2' }, local, now).manager;
worldMod.stripDerived(world2);
assert.deepStrictEqual(migrated.priv.stadium.facilities,
  { shop: 4, gym: 5, medical: 1, scouting: 3, fanzone: 2, parking: 5 },
  'infrastructures migrées bornées 1-5');

console.log('TESTS SERVEUR MODIFS 29 DÉC. : TOUS PASSENT');
