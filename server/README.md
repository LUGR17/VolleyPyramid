# Volley Pyramid — serveur du monde en ligne permanent

Monde partagé autoritaire pour l'app mobile (et le client web `public/`) :
tous les managers vivent dans la même pyramide, même saison de 21 jours,
mêmes heures de coup d'envoi UTC — **coupe 13h00, continentales 16h00,
ligue 19h00, barrages jour 20 à 13h00** — simulés côté serveur à l'heure
dite, résultat garanti même manager absent (replay action par action dans
l'app). Adversaires humains quand la poule / le tour en contient, bots
sinon. Marché aux enchères partagé entre managers.

> **État hébergement (28 décembre 2026) : prêt à déployer, non déployé.**
> Le déploiement Fly.io est bloqué par la limite d'essai (3 machines :
> pileoupluie, quandonpart, quandonpart-api-lucasgrand). Aucune carte
> ajoutée, aucune app existante touchée. Procédure exacte ci-dessous dès
> déblocage.

## Stack et structure

Node.js ≥ 22.5, **zéro dépendance** (http natif + `node:sqlite` intégré).

- `server.js` — HTTP, comptes/sessions, validation stricte, en-têtes
  sécurité/CSP, CORS app, fichiers statiques, scheduler + rattrapage.
- `world.js` — monde partagé : pyramides, calendrier commun, simulation
  officielle, coupe/continentales/coefficients, marché, bascule de saison.
- `engine/game.js`, `engine/countries.js` — moteur v2 **synchronisé**
  depuis `../volley-pyramid-app/src/` (source unique). Ne jamais éditer
  `engine/` à la main : après un changement moteur dans l'app,
  `node scripts/sync-engine.js`, puis `npm run check-engine` (aussi lancé
  par `npm test`) échoue en cas de divergence silencieuse.
- `public/` — client web (même API que l'app, session cookie).
- `test/` — monde partagé (unité), bout-en-bout HTTP multi-comptes,
  app réelle contre serveur réel (jsdom, si le dépôt app est voisin).

## Lancer en local

```bash
node server.js        # http://localhost:8080 (client web + API)
npm test              # synchro moteur + monde + HTTP + app en ligne
```

Variables d'environnement :

| Variable | Défaut | Rôle |
|---|---|---|
| `PORT` | `8080` | port HTTP |
| `DB_PATH` | `data/volley.db` | fichier SQLite (volume en prod) |
| `NODE_ENV` | — | `production` : cookie `Secure`, horloge de test interdite |
| `VP_SEASON_START` | aujourd'hui/demain selon l'heure | jour 1 forcé (`AAAA-MM-JJ`), création du monde uniquement |
| `VP_TEST_CLOCK` | — | `1` : endpoint `POST /api/_test/clock {now}` pour les tests, jamais en prod |

Aucun secret dans le code ni requis en variable : les sessions sont des
jetons aléatoires stockés hachés, les mots de passe en scrypt salé.

## Comptes et sécurité

- Pseudo (3–24 caractères, unique insensible à la casse) + mot de passe
  (8–128, scrypt N=16384, comparaison en temps constant, hash factice pour
  les pseudos inconnus). Aucun e-mail, aucune récupération de mot de passe.
- Sessions 90 jours : cookie `httpOnly` `SameSite=Lax` (web, `Secure` en
  prod) **et** jeton Bearer (app mobile), stockés hachés sha256 en base.
- Rate limiting : connexion 8 échecs → verrouillage 5 min (par IP+pseudo),
  inscription 10/heure par IP.
- Validation stricte de toutes les entrées (types, bornes, listes
  blanches) ; le client n'envoie que des intentions. Tout calcul sensible
  est serveur : matchs, économie, crédits, stats achetées (plafond saison
  du moteur), enchères (budget vérifié à l'enchère et à la résolution),
  quota de 3 étrangers, tactiques K1/K2 assainies par le moteur.
- CSP stricte, `X-Frame-Options: DENY`, `nosniff`, corps JSON borné
  (256 Ko, 1 Mo pour la migration locale), journal d'audit minimal en base
  (comptes, club, migration, enchères, achats de stats, ticks, suppression ;
  borné à 20 000 entrées).
- Suppression de compte (`POST /api/account/delete`, mot de passe requis) :
  compte, sessions et données manager effacés, club repassé bot anonymisé,
  enchères du compte annulées/recalculées.

## Monde partagé : règles

- **Pyramide** : 195 pays, 3 à 5 divisions, poules de 10 (1/3/9/27/81
  poules). À la création, le manager reprend un club bot en bas de la
  pyramide de son pays (effectif et classement hérités, nom/couleurs/
  maillot personnalisés), de préférence dans une poule déjà habitée par
  des humains. Une partie par compte.
- **Calendrier commun** : saison 21 jours (18 journées de ligue, coupe
  7 tours jours 2/5/8/11/14/17/19, continentales poule jours 3/6/9 puis
  quart/demi/finale jours 12/15/20, barrages jour 20, bascule de saison
  minuit UTC le lendemain du jour 21). Tick scheduler toutes les 20 s
  quand la machine tourne + rattrapage complet à chaque requête API :
  si le serveur était éteint, tous les événements dus sont simulés dans
  l'ordre chronologique à la reconnexion.
- **Matchs officiels** : simulés par le moteur v2 action par action avec
  les compositions/tactiques en place (assistant automatique si rien n'est
  réglé ou si la composition est devenue invalide). Le manager revoit le
  match en replay ; la tactique se règle avant le coup d'envoi. Amicaux
  interactifs libres, hors classement.
- **Économie** : billetterie, sponsor, salaires, primes, déficit gradué,
  contrats, académie, stade, boutique de stats plafonnée — règles du
  moteur v2, appliquées par le serveur à chaque manager.
- **Marché partagé** : enchères visibles par tous, bots vendeurs (8 en
  permanence) et enchérisseurs bots rationnels (plafond près de la valeur,
  une surenchère/15 min), anti-snipe +5 min, résolution à échéance côté
  serveur, transfert annulé sans débit si budget/effectif ne suit plus.
- **Migration locale** (`POST /api/migrate-local`) : identité, effectif,
  académie, stade et palmarès repris ; budget borné à 150 000 €, crédits
  à 100, attributs à 120, départ en bas de pyramide — la sauvegarde locale
  n'étant pas vérifiable, chaque ajustement est retourné et affiché.
- **Bascule de saison** : prime, trophées, vieillissement/contrats/
  retraites, sponsor renégocié (moteur `endSeason` par manager),
  coefficients clos, qualifications continentales plafonnées aux places du
  pays, clubs humains replacés par pays/division (regroupés pour maximiser
  les confrontations humaines), poules complétées par des bots persistants.

## Réel vs agrégé (précisément)

Réel, simulé en détail et partagé :

- Toutes les poules contenant au moins un humain : 10 clubs avec effectifs,
  tactiques, résultats, classements et statistiques réels ; les bots de ces
  poules progressent/recrutent en saison et vieillissent entre saisons.
- Coupe : appariement humain contre humain par pays et par tour dès que
  possible (arrivée, vainqueurs du tour précédent, début de saison).
- Continentales : poules de 4 regroupant les humains qualifiés du même
  continent et de la même compétition (tableau partagé), phases finales
  appariées humain contre humain quand possible.
- Coefficients : les points continentaux réels des clubs humains engagés de
  chaque pays comptent tels quels dans la moyenne du pays et donc dans
  l'attribution des places de la saison suivante.
- Marché entre managers, économie et crédits de chaque manager.

Agrégé, documenté comme tel dans l'API (`aggregate: true`) :

- Les 103 380 clubs théoriques ne sont pas matérialisés : seules les poules
  habitées existent en détail. Les autres poules sont consultables en
  classement agrégé déterministe (graine pays/division/poule/saison,
  moteur `browseLeague`) et se matérialisent quand un humain y arrive.
  La montée/descente individuelle des clubs bots hors poules habitées
  n'est pas suivie.
- Adversaires bots de coupe/continentale/barrage quand aucun humain n'est
  disponible : clubs générés au niveau de la division/compétition visée,
  pas des clubs matérialisés de la pyramide. Les autres matchs du tour de
  coupe sont un échantillon agrégé.
- Places continentales non occupées par des humains : points simulés en
  agrégat probabiliste par le moteur (`simulateCountrySeason`), champions
  continentaux et de coupe agrégés quand aucun humain ne gagne (tirage
  pondéré par coefficient/places), marqués `real: false` en interne.

## Endpoints

Lecture (GET ou POST) : `/health`, `/api/countries`, `/api/privacy`,
`/privacy.html`, `/api/me`, `/api/state`, `/api/league?country&division&group`
(réel si poule matérialisée, agrégé sinon), `/api/coefficients`.

Compte : `POST /api/register`, `/api/login` (répondent `{user, state, token}`
+ cookie), `/api/logout`, `/api/account/delete {password}`,
`/api/club {name,country,color1,color2,jersey}`,
`/api/migrate-local {local}` (répond aussi `adjustments[]`).
`/api/reset` est refusé en ligne (déconnexion ou suppression à la place).

Jeu (intentions validées, réponse = état public complet sauf mention) :
`/api/tactics`, `/api/assistant`, `/api/train {axis}`, `/api/sponsor {id}`,
`/api/contract/renew`, `/api/academy/promote`, `/api/academy/upgrade`,
`/api/stadium/upgrade`, `/api/stat/buy {playerId,attr,points}`,
`/api/market/bid {auctionId,amount}`, `/api/market/list {playerId,price}`,
`/api/mark-seen`, `/api/match/start {type}` (amical interactif ou replay
officiel), `/api/match/advance`, `/api/match/skip`, `/api/match/tactics`
(amical uniquement). L'état public est celui du moteur v2 plus un bloc
`online` (mode, monde, humains de la poule, replays en attente) : le même
contrat que la couche locale de l'app.

## Données, migrations, sauvegarde

SQLite (WAL) sur volume : tables `users`, `sessions`, `world` (document
JSON du monde, une ligne), `audit`, `schema_migrations` (migrations
versionnées appliquées au démarrage). Sauvegarde : copier le fichier
`DB_PATH` machine arrêtée, ou à chaud via l'API SQLite
`VACUUM INTO 'sauvegarde.db'` ; sur Fly.io, snapshots du volume en plus.
Restauration : remettre le fichier en place puis redémarrer. Tester une
restauration avant l'ouverture publique (non fait à ce stade, pas de prod).

## Déployer sur Fly.io (dès déblocage de la limite d'essai)

```bash
cd volley-pyramid-web
flyctl apps create volley-pyramid --org personal
flyctl volumes create volley_data --app volley-pyramid --region fra --size 1
flyctl deploy --app volley-pyramid
curl https://volley-pyramid.fly.dev/health
```

`fly.toml` : Francfort, `shared-cpu-1x` 512 Mo, auto-stop/auto-start,
volume 1 Go sur `/data`, health check `/health`, HTTPS forcé. Aucune
variable secrète à poser. Ensuite, dans l'app : Club > Compte > URL du
serveur `https://volley-pyramid.fly.dev`, ou embarquer
`window.VP_SERVER_URL` dans la coquille native avant publication store.
Attention auto-stop : machine endormie = simulation en rattrapage au
premier réveil (résultat garanti, replay ensuite). Pour simuler strictement
à 13h/16h/19h sans visiteur, `min_machines_running = 1` dans `fly.toml`
(coût d'une machine allumée en permanence à vérifier avant de l'activer).

## Tests

`npm test` : contrôle de synchro moteur, saison complète du monde partagé
en horloge injectée (continental humain contre humain, coefficients avec
points humains réels, bascule), bout-en-bout HTTP (3+ managers même poule,
ligue 19h, coupe 13h, enchère entre managers résolue, achat de stat et
refus crédits insuffisants, triches rejetées — montant négatif, tactique
invalide, quota étrangers — migration bornée, suppression de compte,
reprise après reconnexion et redémarrage, audit), app mobile réelle contre
serveur réel (compte, club en ligne, hors ligne sans divergence, migration
via UI). Aucun test ne déploie ni ne touche Fly.io.

## Limites connues

- Pas de mot de passe oublié (choix produit), pas d'e-mail.
- Un seul processus Node : le monde tient en mémoire et est persisté en
  JSON à chaque requête/tick. Adapté à un lancement (centaines de
  managers, poules habitées limitées) ; au-delà, il faudra découper le
  document monde et/ou passer les ticks en file.
- Replay officiel plutôt que direct interactif : le résultat est figé au
  coup d'envoi, la tactique en cours de match ne s'applique qu'aux amicaux.
- Barrage contre bot agrégé, pas contre le club réel de la division visée.
- Journal de match en français même en interface EN (moteur).
