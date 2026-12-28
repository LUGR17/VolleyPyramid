# Volley Pyramid — Points 3 à 8 : API données pour l'étape interface

Étape 1/3 (moteur/données) terminée. Aucune interface modifiée
(`www/js/app.js`, `www/style.css`, `www/index.html`, `android/`, `ios/` intacts).
Source moteur : `src/game.js` → `www/js/game.js` régénéré par
`scripts/build-www.js`, `server/engine/game.js` synchronisé par
`server/scripts/sync-engine.js`. Schéma de sauvegarde : **v3**
(migration v1/v2 → v3 sans perte, déterministe, idempotente).

Conventions : les mêmes routes existent en local (`www/js/local-api.js`)
et en ligne (`server/server.js`), sauf mention contraire. Toute mutation
renvoie `{ state, ... }` avec l'état public complet à jour. Les erreurs
sont des messages FR explicites (`{ error }` en HTTP, exception en local).

## État public (`GET /api/state`, `state` de `/api/me`)

Nouveaux champs en plus de l'existant :

| Champ | Contenu |
|---|---|
| `identity` | Identité du club (point 7) |
| `staff` / `staffMarket` / `staffEffects` | Staff en poste, candidats, effets chiffrés (point 5) |
| `market` | `{ auctions, total, filtered, facets, filters }` (point 6) |
| `auctions[]` | Enchères enrichies (voir marché) — format historique conservé |
| `watchlist` | Surveillance avec échéances et alertes |
| `loans` / `loanOffers` | Prêts (tous / en attente) |
| `loanClubs` | **En ligne uniquement** : clubs prêteurs/emprunteurs + leurs jeunes |
| `social` | `{ profile, friends, requests, managerRanking, country }` (point 8) |
| `lastAnalysis` / `lastResultCard` | Analyse et carte du dernier match |
| `wages` / `wagesBreakdown` | Salaires/journée de ligue = joueurs + staff + ajustement prêts |
| `stadium.attendancePreview` | Affluence estimée + répartition par tribune |
| `replays[]` | Résumés + `analysis` + `resultCard` par replay |
| `standings[]` | Lignes + `identity` + `crest` |
| `squad[]`, `academy.youths[]` | Joueurs enrichis (traits, potentiel estimé, forme) |

## 3. Analyse d'après-match

Disponible pour ligue, coupe, continentales, barrage, amical et replay :

- `report.analysis` dans tout bilan de fin de match
  (`/api/match/advance`, `/api/match/skip` quand `done`).
- `state.lastAnalysis`, `state.replays[].analysis`.
- `GET /api/analysis?id=<replayId>` (sans id : dernier match) →
  `{ analysis, resultCard }`. Alias `/api/match/analysis`.
- Détail replay (`GET /api/replay?id=`) : `replay.analysis` + `replay.resultCard`.

Structure `analysis` :

```js
{
  version: 1, type, compLabel, sets, setsWon, totalPoints,
  estimated,          // true si ancien replay sans meta (reconstruit)
  analystLevel, detailLevel, locked: [/* sections débloquées */],
  teams: [{           // [domicile, extérieur]
    name,
    rotations: [{     // 6 lignes, rotation 1..6
      rotation, played, won, lost, diff, efficiency,   // efficiency en %
      sideOut: { played, won, pct },                    // réception (K1)
      break:   { played, won, pct },                    // service (K2)
    }],
    k1: { played, won, pct }, k2: { played, won, pct },
    zones: { '1'..'6', pipe: { zone, att, kill, error, blocked, dig,
                               pct, efficiency, byPhase? } },
    bestRotation, worstRotation,
    perSetRotations?, // analyste >= 2 : { '1': [6 lignes], ... }
  }],
  momentum: {
    longestRun: { team, name, length, fromPoint, toPoint, set,
                  scoreBefore, scoreAfter },
    leadChanges, maxLead: [dom, ext], setLongestRuns: { '1': run, ... },
    turningPoint?,    // analyste >= 2
    runs?,            // analyste >= 3 : séries >= 3 points
  },
  coherence: { pointsCounted, rotationPoints, attacksCounted,
               reportAttacks, reportSetsWon },
  insights?,          // analyste >= 4 : [{ code, team, ... }]
  recommendations?,   // analyste >= 5 : insights + action
  opponentTendencies? // analyste >= 5 : part des attaques par zone
}
```

Codes `insights` : `weak-rotation`, `strong-rotation`, `best-zone`,
`weak-zone`, `sideout-fragile`, `break-strong`. L'UI traduit les codes.
`zones[z].byPhase` (K1/K2) dès analyste niveau 3.
Cohérence garantie : somme des rotations = points du match,
attaques par zone = `report.teams[].att`.

## 4. Identité des joueurs

Chaque joueur (effectif, académie, marché, jeunes des `loanClubs`) :

```js
{
  traits: ['leader', ...],              // 1 à 2 ids
  traitsDetail: [{ id, fr, en, descFr, descEn, effect }],
  potentialEstimate: { low, high, center, halfWidth, scoutLevel,
                       confidence: 'low'|'medium'|'high', label: '58–76' },
  formHistory: [{ season, matchday, type, form, morale, rating, pts, played, won }],
}
```

- Au **marché**, `player.potential` vaut le centre estimé (vrai potentiel
  masqué) : afficher `potentialEstimate.label`, jamais un chiffre sec.
  Dans l'effectif, `potential` reste le vrai potentiel (compat UI) mais
  l'affichage recommandé est aussi la fourchette.
- Largeur selon recruteur : N1 ±9, N2 ±7, N3 ±5, N4 ±3, N5 ±1.
  La fourchette contient toujours le vrai potentiel.
- `formHistory` : 60 derniers matchs, prêt pour courbe (forme/moral/note).

Traits (effets réels dans le moteur, modérés et transparents) :

| id | Effet |
|---|---|
| `leader` | +2 sang-froid, +1 sang-froid aux coéquipiers sur le terrain |
| `fragilePressure` | −3 sang-froid/précision attaque/service en fin de set serrée |
| `clutch` | +3 attaque/service/bloc en fin de set (20+, 12+ au 5e) |
| `prospect` | entraînement ×1,35, progression fin de saison +1 |
| `mentor` | +0,8 sang-froid aux ≤23 ans sur le terrain, jeunes ×1,15 à l'entraînement |
| `blockWall` | +2,5 lecture/timing de bloc |
| `serveBomber` | +2,5 puissance service, −1 précision service |
| `inconsistent` | effets forme/moral ×1,8 |

Attribution déterministe en migration (même joueur → mêmes traits).

## 5. Staff

Rôles : `assistant` (adjoint), `scout` (recruteur), `preparer`
(préparateur), `analyst` (analyste). Niveaux 1–5.
Membre : `{ id, role, name, nat, age, level, wage, faceSeed, sector? }`
(`sector` pour le préparateur uniquement).
Salaires/journée de ligue par niveau : 220 / 420 / 700 / 1080 / 1600 €,
inclus dans `state.wages`. Prime de signature = 3 × salaire.

`state.staffEffects` (chiffré, à afficher tel quel) :

```js
{
  assistant: { level, trainingMultiplier },              // 1 + 0,06×niv
  scout:     { level, potentialHalfWidth },              // 9/7/5/3/1
  preparer:  { level, sector, sectorAttrBonus,           // +0,25×niv en match
               trainingMultiplierOnSector },            // 1 + 0,05×niv
  analyst:   { level, detailLevel, unlocks: [...] },
  totalWage,
}
```

Secteurs préparateur : `serve, reception, setting, attack, block,
defense, physical, mental` (mêmes axes que l'entraînement ; `set` =
`setting`). Le bonus match s'applique aux attributs du secteur pour
toute l'équipe ; le bonus entraînement si l'axe entraîné = secteur.

Routes :

- `GET /api/staff` → `{ staff, staffMarket, effects }`
- `POST /api/staff/hire { candidateId }` → `{ state, result: { role, member, previous, signingFee, effects } }`
  (remplace le titulaire du rôle ; marché réalimenté à 8 candidats,
  `staffMarket[].signingFee` et `.effect` précalculés, `expiresAt` fourni)
- `POST /api/staff/sector { sector }` → `{ state, result: { sector, effects } }`

Bots : staff généré selon division (D1 : niv 3–5, D2 : 2–4, D3 : 2–3,
D4/D5 : 1–2) ; leur adjoint booste leur progression, leur préparateur
booste leur secteur en match.

## 6. Marché, surveillance, prêts

### Filtres

`GET /api/market?pos=OH&nat=FR&minAge=&maxAge=&minPrice=&maxPrice=&keyAttr=attPow&minKeyAttr=60&search=&watchingOnly=1&sort=endsAt`
→ `{ market: { auctions, total, filtered, facets, filters } }`.
`facets = { positions, nationalities, ageRange, priceRange, attrs }`.
Tris : `endsAt` (défaut), `priceAsc`, `priceDesc`, `rating`, `age`, `keyAttr`.
Enchère enrichie : `currentPrice`, `timeLeftMs`, `watching`, `topAttr`,
`player` enrichi (traits, fourchette potentiel).

### Liste de surveillance

- `POST /api/market/watch { auctionId }` (bascule) → `{ state, watching, watchlist }`
- `GET /api/watchlist` → `{ watchlist }`
- Entrée : `{ auctionId, playerId, playerName, addedAt, endsAt, status,
  timeLeftMs, currentPrice, leader, mine, alerts }`.
  Alertes : `{ type: 'endingSoon', timeLeftMs }` (≤ 1 h),
  `{ type: 'outbid', leader }`, `{ type: 'ended', leader }`.
  À l'UI de notifier ; les données sont persistantes (solo + en ligne).

### Prêts de jeunes (≤ 24 ans, 1–2 saisons)

Objet prêt :

```js
{ id, playerId, playerName, pos, age, nat, rating,
  direction: 'in'|'out', proposer: 'you'|'bot',
  fromClub, toClub, seasons, seasonsLeft, wageShare, wage,
  status: 'pending'|'active'|'rejected'|'refused'|'returned'|'recalled',
  reason, createdSeason, returnSeason,
  /* en ligne */ fromClubId, toClubId, canRespond, canRecall, mine }
```

`wageShare` = % du salaire payé par l'emprunteur ; le reste reste à la
charge du prêteur (visible dans `wagesBreakdown.loanAdjustment`).
Garde-fous : effectif prêteur ≥ 12 après départ, emprunteur ≤ 18,
minimums par poste (S2 OH3 MB3 OPP2 L2), quota 3 étrangers/7
vérifiable chez l'emprunteur et ≥ 4 nationaux des deux côtés,
pas de prêt d'un joueur aux enchères ou déjà prêté, vente interdite
pendant un prêt. Retour automatique en fin de saison (reporté d'une
saison si effectifs incompatibles), rappel possible par le prêteur.

Solo :

- `GET /api/loans` → `{ loans, loanOffers }` (offres bots en attente
  dès la création : un jeune proposé en entrant, une demande sur ton jeune)
- `POST /api/loans/propose { playerId, toTeamIndex, seasons, wageShare }`
  (sortant ; le bot décide tout de suite : `active` ou `rejected` + `reason`)
- `POST /api/loans/propose { direction:'in', playerId, fromTeamIndex, seasons, wageShare }`
  (demande entrante ; décision bot immédiate)
- `POST /api/loans/respond { loanId, accept }` (offres bots en attente)
- `POST /api/loans/recall { loanId }`
- `toTeamIndex`/`fromTeamIndex` : index dans la poule (1–9), aligné sur
  `standings[].idx`.

En ligne (entre managers et clubs bots matérialisés) :

- `GET /api/loans` → `{ loans, loanOffers, loanClubs }`
  (`loanClubs[] = { clubId, club, division, group, human, manager,
  squadSize, crest, identity, youngPlayers[] }`)
- `POST /api/loans/propose { playerId, toClubId, seasons, wageShare }`
  ou `{ direction:'in', playerId, fromClubId, ... }` :
  cible humaine → `pending` + notification ; cible bot → décision immédiate.
- `POST /api/loans/respond { loanId, accept }` (seul le destinataire :
  emprunteur pour un sortant, prêteur pour un entrant)
- `POST /api/loans/recall { loanId }` (prêteur uniquement)

`reason` : `need-and-value`, `not-needed-or-too-expensive`,
`playing-time`, `lender-refused`, `refused-by-you`/`refused-by-manager`,
`return-postponed-squad-size`.

## 7. Identité du club

```js
identity = {
  crest: { shape, symbol, primary, secondary, accent, initials },
  kits: { home: { style, primary, secondary },
          away: { style, primary, secondary } },
  stands: { north, south, east, west },   // noms de tribunes
  arenaName,
}
```

- Formes : `shield, round, diamond, hexagon, banner`.
  Symboles : `ball, star, wave, flame, mountain, crown, bolt, anchor`.
  Styles de maillot : 0–5 (existant). Couleurs `#rrggbb`.
- Valeurs par défaut générées aux couleurs du club (migration comprise,
  déterministe par nom/couleurs). `color1/color2/jersey` historiques
  restent synchronisés sur le maillot domicile.
- Création de club : `POST /api/club` accepte `identity` partielle.
- `POST /api/club/identity { identity }` (ou champs directs) →
  `{ state, identity }`. Validation stricte, erreurs explicites.
- Affluence : `state.stadium.attendancePreview =
  { attendance, capacity, fill, fillPct, ticketPrice, expectedIncome,
    arenaName, stands: [{ key, name, capacity, attendance, fill }] }`
  (répartition 35/35/15/15, total exact). `gateIncome` renvoie la même
  répartition réelle le jour du match.
- Blasons exposés partout où une équipe apparaît : `standings[]`,
  `replays[].home/away`, `match.home/away`, `match.sides[]`,
  profils sociaux, `loanClubs[]`, carte de résultat.

## 8. Social

`state.social` / `GET /api/social` :

```js
{
  profile: { id, username, bot, me, club, country, division, group,
             seasons, titles, cupWins, promotions, wins, losses,
             trophies?, leaguePts, leaguePos?, score, rank, crest, identity },
  friends: [profile...],
  requests: [{ id, direction: 'incoming'|'outgoing', status, at, profile }],
  managerRanking: [profile + { rank, me, aggregate? }],  // pays du club
  country,
}
```

- Classement des managers du pays : managers humains du pays + bots des
  poules matérialisées + 24 managers bots agrégés des autres divisions
  (points vivants selon journées jouées), en solo comme en ligne.
  Score = division, points de ligue, titres, coupes, montées, victoires.
- Solo : profils bots cohérents dès la création ;
  `POST /api/social/friend { managerId }` → décision bot immédiate
  (`accepted`/`rejected`, déterministe par saison) ;
  `POST /api/social/friend/remove { managerId }`.
- En ligne : `POST /api/social/friend { username }` (ou `managerId`/`userId`)
  → demande `pending` + notification au destinataire ;
  `POST /api/social/friend/respond { requestId, accept }` (destinataire
  uniquement) ; `POST /api/social/friend/remove { managerId }` (des deux côtés).
- Carte de résultat partageable : `state.lastResultCard`,
  `replays[].resultCard`, `GET /api/result-card?id=` :

```js
{ id, type, competition, date,
  home: { name, color1, color2, jersey, identity, crest, sets },
  away: { ... }, sets, setsWon, scoreLabel: '3-1 (25-20 ...)',
  topScorers: [{ name, team, pos, pts, aces, blocks, attKill }],
  keyStats: [{ name, aces, blocks, attPct, recPct, pts }],
  manager, shareTextFr, shareTextEn }
```

## Migration et compatibilité

- Sauvegardes v1/v2 : traits, staff (joueur niveau 1, bots selon
  division), identité aux couleurs du club, surveillance/prêts vides
  (+ offres bots en solo), social initialisé — budget, effectif,
  classement, enchères inchangés. Idempotente.
- Monde en ligne existant : clubs/joueurs/enchères enrichis au premier
  tick (`ensureWorldFeatures`), amis/prêts vides au départ.
- Import local → en ligne : traits, historique de forme, identité et
  niveaux de staff repris (bornés) ; prêts et surveillance locaux non
  importés (signalé dans `adjustments`).
- Champs historiques conservés : `player.potential` (effectif),
  `club.color1/color2/jersey`, `auctions[]`, `wages`.

## Limites connues (étape 1)

- Analyse des anciens replays sans `meta` : reconstruite et marquée
  `estimated: true` (rotations/service déduits, zones partielles).
- Prêts en ligne : uniquement entre clubs matérialisés (poules avec
  humains) ; les clubs agrégés ne prêtent pas.
- Classement managers : les 24 bots agrégés ne sont pas des clubs
  jouables (pas d'ami/prêt vers eux en ligne ; en solo, ami possible).
- Salaires staff et parts de prêt débités à la journée de ligue
  (comme les salaires joueurs existants), pas aux matchs de coupe/continental.
- `formHistory.pts` peut valoir `null` en ligne (stats du direct non
  rattachées au bookkeep) ; forme/moral/note toujours présents.

## Tests

- `test/features-3-8.test.js` (moteur + API locale + migration) —
  inclus dans `npm test` app.
- `server/test/features-3-8.test.js` (monde + routes HTTP) —
  inclus dans `npm test` serveur.
