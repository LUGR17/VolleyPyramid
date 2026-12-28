# Net Ascent — serveur du monde en ligne permanent

Monde partagé autoritaire pour l'app mobile (et le client web `public/`) :
tous les managers vivent dans la même pyramide, même saison de 21 jours,
mêmes heures de coup d'envoi UTC — **coupe 13h00, continentales 16h00,
ligue 19h00, barrages jour 20 à 13h00** — en **direct temps réel
simultané** côté serveur : tous les matchs concernés démarrent à l'heure
dite, se révèlent action par action à l'horloge serveur, **ni accélérer
ni passer** pendant le direct, **tactique en direct** (bouton Tactique :
réglages, changements, temps morts, assistant) appliquée au prochain
point par re-simulation du reste du match, reprise à l'état réel après
reconnexion, résultat garanti même manager absent (replay ensuite).
Adversaires humains quand la poule / le tour en contient, bots sinon.
Marché aux enchères partagé entre managers.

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

- **Pyramide et attribution (règle Lucas)** : 195 pays, 3 à 5 divisions au
  départ, poules de 10 (1/3/9/27/81 poules, puis ×3 par division
  supplémentaire : 243, 729…). À la création du compte / au choix du pays
  (migration locale comprise), le manager **prend la place de l'IA la
  mieux placée de la dernière division du pays, toutes poules
  confondues**. Départages, dans l'ordre : points, différence de sets,
  points marqués, puis poule puis slot croissants (identifiant stable de
  la place). Poules matérialisées : classement réel. Poules agrégées :
  leader de l'agrégat déterministe ; si elle gagne, la poule est
  matérialisée avec l'identité et le classement hérité de l'agrégat
  (`baseStandings`/`baseThroughMd` : position et calendrier à venir
  conservés, scores passés individuels non inventés). Le club repris
  conserve position, slot (donc calendrier) et effectif ; nom/couleurs/
  maillot sont personnalisés ; les finances partent des règles
  anti-triche existantes (budget 60 000 €, 25 crédits, sponsor à
  l'échelle de la division), jamais de celles du bot. La réponse de
  `POST /api/club` contient `assignment` (division, poule, slot, place,
  points, source `materialized`/`aggregate`). Une partie par compte.
- **Expansion de la pyramide (règle Lucas)** : `last_login_at` est suivi
  par compte (inscription, chaque connexion, session authentifiée
  significative rafraîchie au plus 1 fois/heure ; miroir
  `manager.lastLoginAt` dans le monde). Quand **≥ 80 % des équipes de la
  dernière division** d'un pays (poules × 10, agrégées comprises) sont
  détenues par de vrais joueurs **actifs (dernière connexion ≤ 60
  jours)**, une division supplémentaire est **programmée pour la saison
  suivante uniquement** — jamais en cours de saison, jamais en double si
  déjà programmée, non annulée ensuite (stabilité du calendrier),
  réévaluée chaque saison pour la division d'après (arrivée, connexion,
  contrôle quotidien, bascule). La nouvelle division compte ×3 poules vs
  celle du dessus : les 3 relégués de chaque poule du dessus font
  1 club par poule du dessous, le champion de chaque poule du dessous
  fait 3 promus par poule du dessus ; montées/descentes et barrage de
  maintien du 7e sont ajustés dès la saison de programmation, bots en
  complément dans les poules matérialisées. **Au-delà de 5 divisions, la
  règle Lucas prime** : D6 = 243 poules (niveau extrapolé côté serveur,
  `divBase` D6 = 42, billetterie 6 €, sponsor ×0,7 par division au-delà
  de la division de départ), D7 = 729, etc. Le moteur synchronisé ne
  connaît que D1..D5 : tout dépassement est géré dans `world.js`, sans
  éditer `engine/`. Exemples de seuil : pays à 3 divisions = 72 actifs
  sur 90 ; France D5 = 648 actifs sur 810.
- **Calendrier commun** : saison 21 jours (18 journées de ligue, coupe
  7 tours jours 2/5/8/11/14/17/19, continentales poule jours 3/6/9 puis
  quart/demi/finale jours 12/15/20, barrages jour 20, bascule de saison
  minuit UTC le lendemain du jour 21). Tick scheduler toutes les 20 s
  quand la machine tourne + rattrapage complet à chaque requête API :
  si le serveur était éteint, tous les événements dus sont simulés dans
  l'ordre chronologique à la reconnexion.
- **Matchs officiels en direct temps réel** : coupe 13h, continentales
  16h, ligue 19h, barrages jour 20 à 13h UTC. À l'heure dite, **tous les
  matchs concernés démarrent simultanément** : la simulation complète
  (moteur v2, compositions/tactiques en place, assistant si invalide) est
  calculée au coup d'envoi avec une **graine déterministe par match**
  (saison + événement + clubs), puis révélée action par action selon
  l'horloge serveur, au rythme des durées d'action du moteur (environ
  9 à 13 minutes par match selon le nombre de points, même rythme que le
  local). Pendant le direct : `match/advance` ne révèle que les actions
  dues à l'horloge (curseur `since`, aucun mode n'accélère), `match/skip`
  est **rejeté** (400, « ni accélérer ni passer »), et la **tactique en
  direct est réelle** : `match/tactics` (réglages K1/K2/système,
  remplacement, temps mort), `tactics` (feuille complète) et `assistant`
  (composition de l'assistant, entrants comptés en changements du set)
  s'appliquent au **prochain point** — le rallye en cours et tout le passé
  déjà révélé restent strictement inchangés, seul le reste est re-simulé
  depuis le checkpoint du point frontière (graine déterministe, autres
  matchs simultanés inchangés, fin du direct ajustée si la durée change) ;
  les résolutions d'enchères sont différées à
  la fin du direct (aucun transfert en plein match) ; résultats,
  classements et finances ne sont appliqués qu'à la fin (aucun spoiler).
  Reprise : `state.online.liveOfficial` (avec `match` = vue à l'état
  réel : `court` 6+6, `sides`, `otherScores`, `cursor`, `nextActionAt`,
  `serverNow` epoch ms, aussi exposée en `state.liveMatch` comme en local)
  et `POST /api/match/start` du type concerné renvoient l'état réel à
  l'instant serveur, sur n'importe quel appareil. Les scores des autres
  matchs (`match.otherScores`) sont révélés à la même horloge. Après la
  fin, replay figé non modifiable : résumés dans `state.replays`, détail
  `GET /api/replay?id=…` (actions, bilan, terrain 6+6), plus la relecture
  libre avance/passage via `match/start` + `match/advance`/`skip`.
  Amicaux interactifs libres et inchangés, hors classement.
- **Rattrapage déterministe** : serveur endormi, au réveil les événements
  dus sont rejoués dans l'ordre chronologique à leur heure de coup
  d'envoi (marché dû avant le coup d'envoi d'abord, application à la fin
  du direct). À effectifs/tactiques égaux au coup d'envoi, les résultats
  — et les finances du match — sont **identiques** à ceux d'un serveur
  éveillé (testé par clonage du monde). Ce qui peut différer selon
  l'heure de réveil : les actions des managers entre-temps et la
  génération des nouvelles enchères bots du marché, pas les résultats
  officiels à état égal.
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

- Les clubs théoriques ne sont pas tous matérialisés : seules les poules
  habitées existent en détail. Les autres poules sont consultables en
  classement agrégé déterministe (graine pays/division/poule/saison ;
  moteur `browseLeague` pour les divisions de départ, même formule côté
  serveur pour les divisions étendues ; points marqués/encaissés estimés
  de façon déterministe) et se matérialisent quand un humain y arrive,
  classement hérité inclus. La montée/descente individuelle des clubs
  bots hors poules habitées n'est pas suivie.
- Adversaires bots de coupe/continentale/barrage quand aucun humain n'est
  disponible : clubs générés au niveau de la division/compétition visée,
  pas des clubs matérialisés de la pyramide. Les autres matchs du tour de
  coupe sont un échantillon agrégé.
- Places continentales non occupées par des humains : points simulés en
  agrégat probabiliste par le moteur (`simulateCountrySeason`), champions
  continentaux et de coupe agrégés quand aucun humain ne gagne (tirage
  pondéré par coefficient/places), marqués `real: false` en interne.

## Endpoints

Lecture (GET ou POST) : `/health` (directs en cours et expansions
programmées inclus), `/api/countries` (`divisionsCurrent` et
`pendingExpansion` par pays), `/api/privacy`, `/privacy.html`, `/api/me`,
`/api/state` (`online.pyramid`, `online.liveOfficial`, `online.serverNow`),
`/api/league?country&division&group` (réel si poule matérialisée, agrégé
sinon ; divisions étendues comprises), `/api/coefficients`.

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
`/api/mark-seen`, `/api/match/start {type}` (amical interactif, direct
officiel en cours à l'état réel, ou replay après le direct),
`/api/match/advance {matchId, since}` (direct : actions dues à l'horloge
uniquement ; replay/amical : avance libre), `/api/match/skip`
(replay/amical uniquement ; rejeté pendant un direct),
`/api/match/tactics` (amical, ou direct officiel au prochain point),
`GET /api/replay?id=…` (détail figé). Pendant un direct officiel,
`/api/tactics` et `/api/assistant` s'appliquent aussi au prochain point.
L'état public est celui du moteur v2 plus un bloc
`online` (mode, monde, humains de la poule, pyramide, direct en cours,
replays en attente) : le même contrat que la couche locale de l'app.

## Données, migrations, sauvegarde

SQLite (WAL) sur volume : tables `users` (dont `last_login_at`,
migration v2), `sessions`, `world` (document JSON du monde, une ligne ;
pyramide dynamique et directs en cours y sont persistés), `audit`,
`schema_migrations` (migrations versionnées appliquées au démarrage). Sauvegarde : copier le fichier
`DB_PATH` machine arrêtée, ou à chaud via l'API SQLite
`VACUUM INTO 'sauvegarde.db'` ; sur Fly.io, snapshots du volume en plus.
Restauration : remettre le fichier en place puis redémarrer. Tester une
restauration avant l'ouverture publique (non fait à ce stade, pas de prod).

## Déployer sur Fly.io (dès déblocage de la limite d'essai)

Le nom d'app Fly.io reste `volley-pyramid` (historique, conservé lors du
renommage en Net Ascent le 28 décembre 2026 ; voir « Nom et identifiants »
dans le README de l'app). Seuls les titres/commentaires portent le
nouveau nom.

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
Attention auto-stop : machine endormie = direct préparé en rattrapage
déterministe au premier réveil (résultat identique, mais le direct
temps réel n'est vécu en direct que si la machine tourne à l'heure dite).
Pour vivre les directs de 13h/16h/19h sans visiteur,
`min_machines_running = 1` dans `fly.toml` (coût d'une machine allumée
en permanence à vérifier avant de l'activer).

## Tests

`npm test` : contrôle de synchro moteur, saison complète du monde partagé
en horloge injectée (continental humain contre humain en direct puis
appliqué, coefficients avec points humains réels, bascule), pyramide et
direct (`test/pyramid-live.test.js` : attribution meilleur IA et
départages, arrivée mi-saison en poule agrégée, seuil 80 % actifs vs
inactifs > 60 jours, `last_login`, expansion D6/243 poules la saison
suivante seulement, direct simultané multi-poules, rejets
accélérer/passer, reprise à l'état réel, autres scores
synchronisés, rattrapage déterministe par clonage), bout-en-bout HTTP
(3+ managers même poule, direct ligue 19h horloge + tactique en direct puis appliqué,
direct coupe 13h, enchère entre managers résolue, achat de stat et refus
crédits insuffisants, triches rejetées — montant négatif, tactique
invalide, quota étrangers — migration bornée, suppression de compte,
reprise après reconnexion et redémarrage, `last_login_at`, audit), app
mobile réelle contre serveur réel (compte, club en ligne, hors ligne sans
divergence, migration via UI), tactique en direct et contrat live/replay
(`test/live-tactics.test.js` : passé révélé inchangé, remplaçant réellement
en jeu dans le reste re-simulé, assistant compté en changements, autres
matchs inchangés, reprise au même curseur, replay 6+6 non modifiable,
durées ~11,5 min). Aucun test ne déploie ni ne touche Fly.io.

## Limites connues

- Pas de mot de passe oublié (choix produit), pas d'e-mail.
- Un seul processus Node : le monde tient en mémoire et est persisté en
  JSON à chaque requête/tick. Adapté à un lancement (centaines de
  managers, poules habitées limitées) ; au-delà, il faudra découper le
  document monde et/ou passer les ticks en file.
- Direct officiel non interactif : le résultat est figé au coup d'envoi
  (graine déterministe) et révélé en temps réel ; la tactique en cours de
  match ne s'applique qu'aux amicaux. Le client web `public/` n'affiche
  pas encore le direct (l'API l'expose : `online.liveOfficial`) ; le
  client mobile le consomme de son côté.
- Pendant un direct, le document monde JSON contient les actions des
  matchs concernés (~110 Ko par match humain) jusqu'à l'application des
  résultats ; adapté à l'échelle de lancement, à découper au-delà.
- Barrage contre bot agrégé, pas contre le club réel de la division visée.
- Journal de match en français même en interface EN (moteur).
