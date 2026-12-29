# Net Ascent — application mobile

Jeu de management de volley, **deux modes clairement séparés** (badge de mode
sur l'accueil, source de vérité indiquée dans Club > Compte) :

- **Local** : solo contre bots, 100 % hors ligne, aucun compte, partie
  sauvegardée sur l'appareil (localStorage de la WebView).
- **En ligne** : compte pseudo + mot de passe, monde permanent partagé avec
  les autres managers sur le serveur `../volley-pyramid-web/` (mêmes
  endpoints `/api/*`, jeton Bearer), matchs officiels simulés par le serveur
  à heure fixe UTC (coupe 13h, continental 16h, ligue 19h) et revus en
  replay, partie retrouvée sur tous les appareils. Migration de la partie
  locale vers le compte proposée explicitement (bornée côté serveur, copie
  locale conservée). Serveur injoignable avec un compte existant : écran
  hors ligne dédié, jamais de bascule silencieuse sur la partie locale.
  Le serveur est prêt mais **non déployé** (blocage limite d'essai Fly.io,
  voir le README du serveur) : l'URL se règle dans Club > Compte, ou via
  `window.VP_SERVER_URL` dans la coquille native avant publication.

Capacitor 9, Android (min API 26, cible 37) et iOS (min 16).
App ID **provisoire** : `fr.volleypyramid.app` — à valider avant toute publication store.

## Nom et identifiants

Nom du jeu : **Net Ascent**, sous-titre stores « Volleyball Manager »
(choisi par Lucas le 28 décembre 2026 ; remplace « Volley Pyramid »,
nom porté le même jour). Emblème : filet en marches ascendantes
(bandeau blanc, mailles or sur graphite), ballon doré au sommet.
Dans l'interface, l'emblème est un SVG inline (`netAscentSVG` dans
`www/js/app.js` et `public/app.js` du serveur, repris sur la carte de
résultat partageable) ; le favicon web/app est le même emblème en SVG
inline data URI dans les `index.html` (aucun fichier binaire ajouté).

Identifiants techniques **conservés tels quels** pour préserver
l'installation et la sauvegarde existantes (invisibles pour le joueur) :

- App ID / package actuel : `fr.volleypyramid.app` (Capacitor, Android,
  iOS). App ID définitif envisagé : `fr.netascent.app`, à décider avant
  les stores — le changement casserait l'installation/sauvegarde
  existantes, il faudra une migration.
- Clés localStorage `vp-*` (`vp-save-v1`, `vp-lang`, `vp-token`…),
  cookie `vp_session`, variables `VP_*` : inchangées.
- Dépôt GitHub : encore **VolleyPyramid**. Renommage par Lucas
  uniquement : Settings > General > Repository name.
- Artefact CI : `net-ascent-android-debug`, workflow
  « Net Ascent mobile » (`.github/workflows/mobile.yml`,
  modifiable seulement par Lucas) ; l'APK debug est aussi publié en
  release publique `apk-latest`.
- Serveur du monde en ligne **déployé le 29 décembre 2026** : app
  Fly.io `net-ascent` (`https://net-ascent.fly.dev`, Francfort,
  512 Mo, auto-stop, volume 1 Go). L'app mobile l'utilise par défaut
  (URL modifiable dans Club > Réglages & compte, partie locale
  existante préservée, migration proposée après inscription).
- Dossiers de travail : `volley-pyramid-app/` et `volley-pyramid-web/`
  (chemins référencés par les scripts de synchro et les tests).

## Contenu du jeu

195 pays (continent → pays, 3 à 5 divisions, poules de 10 : 1/3/9/27/81),
départ en bas de la pyramide, saison de 21 jours aller-retour 18 journées,
points 3/2/1, montée/descente et barrages, coupe nationale 13h UTC,
compétitions continentales 16h UTC et coefficients pays, création de club
(2 couleurs RGB libres + 6 styles de maillot affichés partout), noms de
clubs bots diversifiés, effectif de 14 joueurs, 12 attributs **sans
maximum** (points achetables en crédits, plafond par saison), fiches
joueurs avec visage et nationalité, comparaison de deux joueurs, feuille de
match drag & drop, systèmes 5-1/6-2, plans K1/K2, assistant automatique,
quota de 3 étrangers maximum parmi les 7 sur le terrain (libéro inclus,
bloqué aussi en changements), pas de fatigue.
Matchs simulés action par action selon les statistiques de chaque joueur
(réceptions réparties entre les deux R4 et le libéro, passes de secours),
bouton Tactique en direct (amicaux et partie locale), avance rapide, passer
le match, bilans par équipe et par joueur, match de ligue quotidien à 19h
UTC avec rattrapage, amical à toute heure, enchères de transferts (bots en
local, marché partagé entre managers en ligne), entraînement quotidien,
finances/stade/académie/contrats, objectifs et récompenses de connexion,
résumé d'absence, rappels de match par notifications locales, FR/EN.
Identité premium graphite/or, espacements Fibonacci, interface paysage
sans bannières permanentes : accueil (infos du club, 4 pôles, prochain
match, Direct) -> menu du pôle -> page, retour partout (bouton en coin,
historique navigateur, bouton retour Android via `@capacitor/app`),
fonds de menus SVG procéduraux graphite/or différents par pôle sous
voile sombre (voir `LANDSCAPE-UI.md`).

## Structure

- `src/` — moteur de jeu et données pays (CommonJS, testés sous Node).
  **Source unique du moteur** : le serveur le synchronise depuis ici
  (`../volley-pyramid-web/scripts/sync-engine.js`, contrôle anti-divergence).
- `www/` — bundle embarqué par Capacitor. `www/js/countries.js` et
  `www/js/game.js` sont **générés** depuis `src/` par `scripts/build-www.js`
  (ne pas les éditer). `www/js/local-api.js` sert les endpoints `/api/*`
  localement en mode local ; `www/js/app.js` contient la couche `api()`
  (local / en ligne Bearer / hors ligne sans divergence), l'écran compte,
  la migration, la confidentialité et l'interface. `www/style.css` : styles.
- `android/`, `ios/` — projets natifs Capacitor, synchronisés
  (`npm run sync`) avec les plugins `@capacitor/local-notifications`
  et `@capacitor/app` (bouton retour Android)
  (Android : module Gradle + `capacitor.plugins.json` ; iOS : Package.swift
  SPM + `packageClassList`). Permission Android `INTERNET` déclarée pour le
  mode en ligne ; permissions notifications déclarées par le plugin.
- `resources/` — icône et splash sources (emblème Net Ascent : marches de
  filet blanc/or et ballon doré sur graphite),
  régénérés dans les projets natifs par `scripts/make-icons.py` (Pillow).
- `test/` — tests moteur, couche locale et parcours complet du bundle
  (jsdom). Le test app contre vrai serveur vit dans
  `../volley-pyramid-web/test/app-online.test.js` (pour garder la CI de
  l'app autonome).

## Commandes

```bash
npm install
npm test              # moteur + couche locale + parcours complet
npm run sync          # régénère www/js puis cap sync (android + ios)
npm run android:debug # APK debug (requiert JDK 21 + Android SDK, ANDROID_HOME)
```

APK debug produit dans `android/app/build/outputs/apk/debug/app-debug.apk`,
installable directement sur un téléphone Android (autoriser les sources
inconnues).

## CI GitHub (préparée, non poussée)

`.github/workflows/mobile.yml` build l'APK debug Android et vérifie le projet
iOS (build simulateur sans signature) à chaque push : `npm ci`, `npm test`,
icônes, `npx cap sync android|ios`, puis Gradle/Xcode. Les plugins
sont dans `package.json`/`package-lock.json` et les
projets natifs synchronisés (local-notifications et app) : **aucune
modification du workflow n'est requise** pour cette phase. Si le projet est poussé sur GitHub, ce fichier
doit être créé par le propriétaire du compte si l'app GitHub utilisée n'a
pas la permission `workflows`.

## Limites actuelles

- Serveur en ligne prêt mais non déployé (blocage Fly.io) : le mode en ligne
  ne fonctionne qu'avec un serveur joignable réglé dans Club > Compte. Son
  code est préservé dans `server/` (voir `server/README.md`) ; la CI mobile
  build à la racine et n'est pas affectée par ce dossier.
- Pas de mot de passe oublié (choix produit), pas d'e-mail.
- Pas de notifications push distantes (rappels locaux uniquement), pas
  d'achats intégrés (crédits gratuits seulement).
- Matchs officiels en ligne en direct temps réel simultané (tactique en
  direct au prochain point, ni avance ni passage), replay figé ensuite.
- Journal de match en français même en interface EN.
- iOS : projet prêt, mais build/publication exigent un Mac ou la CI et un
  compte Apple Developer (99 USD/an). Google Play : 25 USD une fois,
  test fermé 12 testeurs / 14 jours si compte personnel récent.

## Prochaines étapes stores

1. Déployer le serveur dès déblocage Fly.io, embarquer son URL
   (`window.VP_SERVER_URL`), tester le mode en ligne sur téléphone réel.
2. Valider l'App ID définitif (`fr.netascent.app` envisagé, voir
   « Nom et identifiants ») et vérifier marque/domaine « Net Ascent ».
3. Comptes Google Play / Apple, fiche store FR/EN, captures, politique de
   confidentialité hébergée (`/privacy.html` du serveur, texte aussi dans
   l'app Club > Compte ; contact à compléter avant publication).
4. Build release signé (AAB Android, archive iOS), test fermé, publication.
