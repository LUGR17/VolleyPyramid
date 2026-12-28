# Volley Pyramid — application mobile

Jeu de management de volley **solo contre bots, 100 % hors ligne** : aucun compte,
aucun serveur, la partie est sauvegardée sur l'appareil (localStorage de la WebView).
Capacitor 9, Android (min API 26, cible 37) et iOS (min 16).
App ID **provisoire** : `fr.volleypyramid.app` — à valider avant toute publication store.

## Contenu du jeu

195 pays (continent → pays, 3 à 5 divisions, poules de 10 : 1/3/9/27/81),
départ en bas de la pyramide, saison aller-retour de 18 journées, points 3/2/1,
montée/descente, création de club (2 couleurs RGB libres + 6 styles de maillot
affichés partout), noms de clubs bots diversifiés, effectif de 14 joueurs,
12 attributs **sans maximum**, fiches joueurs avec visage et nationalité,
comparaison de deux joueurs, feuille de match drag & drop, systèmes 5-1/6-2,
plans K1/K2, assistant automatique, quota de 3 étrangers maximum parmi les 7
sur le terrain (libéro inclus, bloqué aussi en changements), pas de fatigue.
Matchs simulés action par action selon les statistiques de chaque joueur
(réceptions réparties entre les deux R4 et le libéro, passes de secours),
bouton Tactique en direct, avance rapide, passer le match, bilans par équipe
et par joueur, match de ligue quotidien à 19h UTC avec rattrapage,
amical à toute heure, enchères de transferts avec bots rationnels (pas de
joueurs libres), entraînement quotidien, finances, crédits gratuits, FR/EN.
Identité premium graphite/or, espacements Fibonacci, onglets en bas.

## Structure

- `src/` — moteur de jeu et données pays (CommonJS, testés sous Node).
  Source de vérité, repris du site abandonné `../volley-pyramid-web/`.
- `www/` — bundle embarqué par Capacitor. `www/js/countries.js` et
  `www/js/game.js` sont **générés** depuis `src/` par `scripts/build-www.js`
  (ne pas les éditer). `www/js/local-api.js` remplace le serveur : les anciens
  appels `/api/*` sont servis localement, partie en localStorage.
  `www/js/app.js` + `www/style.css` : interface.
- `android/`, `ios/` — projets natifs Capacitor.
- `resources/` — icône et splash sources (pyramide dorée sur graphite),
  régénérés dans les projets natifs par `scripts/make-icons.py` (Pillow).
- `test/` — tests moteur, couche locale et parcours complet du bundle (jsdom).

## Commandes

```bash
npm install
npm test              # moteur + couche locale + parcours complet
npm run sync          # régénère www/js puis cap sync (android + ios)
npm run android:debug # APK debug (requiert JDK 21 + Android SDK, ANDROID_HOME)
```

APK debug produit dans `android/app/build/outputs/apk/debug/app-debug.apk`,
installable directement sur un téléphone Android (autoriser les sources
inconnues). Aucune permission demandée, pas même Internet.

## CI GitHub (préparée, non poussée)

`.github/workflows/mobile.yml` build l'APK debug Android et vérifie le projet
iOS (build simulateur sans signature) à chaque push. Si le projet est poussé
sur GitHub, ce fichier doit être créé par le propriétaire du compte si l'app
GitHub utilisée n'a pas la permission `workflows`.

## Limites actuelles

- Solo local contre bots : pas de monde en ligne multijoueur, pas de compte,
  la partie vit sur l'appareil (désinstaller = perdre la partie).
- Pas de notifications push, pas d'achats intégrés (crédits gratuits seulement).
- Journal de match en français même en interface EN.
- iOS : projet prêt, mais build/publication exigent un Mac ou la CI et un
  compte Apple Developer (99 USD/an). Google Play : 25 USD une fois,
  test fermé 12 testeurs / 14 jours si compte personnel récent.

## Prochaines étapes stores

1. Valider l'App ID définitif et vérifier marque/domaine « Volley Pyramid ».
2. Tester l'APK debug sur téléphone réel, corriger les retours.
3. Comptes Google Play / Apple, fiche store FR/EN, captures, politique de
   confidentialité (simple : aucune donnée ne quitte l'appareil).
4. Build release signé (AAB Android, archive iOS), test fermé, publication.
