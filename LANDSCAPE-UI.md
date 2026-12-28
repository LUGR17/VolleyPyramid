# Volley Pyramid — Étape 2/3 : interface paysage + UI points 3-8

## Cartographie anciens écrans → nouveaux pôles (aucune fonctionnalité perdue)

| Ancien écran | Nouveau emplacement |
|---|---|
| Match (rendez-vous, objectifs, replays, prochain match, amical, classement, actualités, calendrier, carte en ligne, intersaison) | Tournois > Matchs & résultats (+ accueil : prochain match + amical en accès direct) |
| Effectif + fiche joueur | Équipe > Effectif |
| Tactique (feuille de match) | Équipe > Feuille de match |
| Ligue (explorer poules monde) | Tournois > Ligue |
| Statistiques joueurs/équipes (dans Ligue) | Tournois > Statistiques (aussi en bas de Ligue) |
| Coupes (coupe, continentales, coefficients, barrages) | Tournois > Coupe & continentales |
| Marché (enchères, vente) | Transferts > Enchères |
| Club : finances, masse salariale, sponsors | Club > Finances & sponsors |
| Club : stade | Club > Stade (visualisé, remplissage par tribune) |
| Club : centre de formation | Équipe > Centre de formation |
| Club : entraînement | Équipe > Entraînement |
| Club : trophées, records, carrière | Tournois > Palmarès |
| Club : rivalités, journal, actualités | Club > Journal |
| Club : réglages, notifications, serveur, compte, confidentialité, tutoriel | Club > Réglages & compte (+ réinitialisation locale) |
| Nouveau : staff | Club > Staff |
| Nouveau : blason/maillots/tribunes | Club > Identité |
| Nouveau : profil/amis/classement managers | Club > Social |
| Nouveau : surveillance, prêts | Transferts > Surveillance / Prêts |
| Nouveau : analyse, carte de résultat | Bilan de match, Tournois > Matchs (dernière analyse + replays) |

## Interface paysage
- Android : `screenOrientation="landscape"` (AndroidManifest). iOS : orientations
  paysage uniquement, iPhone + iPad (Info.plist). `cap sync` fait (assets android/ios à jour).
- Accueil : 4 gros boutons Club/Équipe/Tournois/Transferts au centre, prochain match
  + amical en dessous, rien d'autre.
- Barres persistantes en flux flex (jamais recouvertes) : haut = blason + club,
  division/poule/position, budget, crédits, heure (+ date dès 1024 px), prochain
  match + compte à rebours, langue ; bas = Accueil/Club/Équipe/Tournois/Transferts
  + bouton Direct quand un match est en cours. Contenu central défilant entre les
  deux, safe areas latérales `env(safe-area-inset-*)`.
- Terrain animé horizontal 720×440 (équipe du joueur à droite, filet vertical),
  journal + panneau tactique à côté, maillots domicile/extérieur selon le lieu,
  blasons au scoreboard. Feuille de match drag & drop horizontale + panneau latéral.
- Tutoriel refait pour les 5 pôles et le paysage. FR/EN partout, graphite/or, Fibonacci.

## UI points 3-8
3. Analyse depuis le bilan, les replays et la dernière analyse : rotations R1-R6
   (efficacité, K1/K2 par rotation), side-out/break, carte des zones 1-6 + pipe,
   plus longue série, changements de leader, point de bascule et enseignements
   selon le niveau d'analyste (sections verrouillées signalées).
4. Fiches joueurs : traits avec effets, potentiel en fourchette estimée, courbe
   forme/moral SVG ; traits + fourchette visibles effectif, académie et marché.
5. Club > Staff : 4 rôles, effets chiffrés, secteur du préparateur modifiable,
   marché du staff avec prime de signature et recrutement.
6. Transferts : filtres poste/nationalité/âge/prix/attribut clé/recherche/tri/
   surveillés, surveillance avec alertes (fin proche, surenchère, terminée) +
   notifications locales non exactes 15 min avant la fin (aucune alarme exacte),
   comparaison en un geste (2 sélections), prêts : offres à accepter/refuser,
   prêts actifs + rappel, proposition sortante, demande entrante en ligne
   (en solo : offres des bots, pas de catalogue de jeunes bots exposé par l'API).
7. Club > Identité : éditeur de blason (5 formes, 8 symboles, 3 couleurs,
   initiales, aperçu direct), maillots domicile/extérieur (6 styles, aperçu,
   utilisés sur le terrain animé), noms de tribunes + aréna ; stade visualisé
   avec remplissage par tribune (Club > Stade). Blason : barre haute,
   classements, scoreboard, VS, social, carte de résultat.
8. Club > Social : profil manager, amis, demandes (répondre en ligne), ajout
   depuis le classement des managers du pays ou par pseudo en ligne ; carte de
   résultat générée en canvas 1200×630, partage Capacitor Share si le plugin
   est présent, sinon Web Share, sinon téléchargement PNG.

## Audit et tests (28 décembre 2026)
- `npm test` app : vert complet (moteur, libéro/officiel, couche locale,
  points 3-8, E2E nouvelle navigation, CSS statique paysage, audit responsive).
- Audit paysage Chromium : **241 mesures**, 640×360 (46/46), 740×360 (39/39),
  844×390 (39/39), 915×412 (39/39), 1024×768 (39/39), 1180×820 (39/39) —
  zéro défilement horizontal (page et interne), barres haute/basse présentes,
  fixes et non recouvertes vérifiées géométriquement sur chaque écran de jeu,
  tutoriel (7 étapes), création, absence, fiche joueur, analyse, amical,
  officiel, replay, EN à 640×360 inclus.
- `npm --prefix server test` : vert complet (dont test UI en ligne adapté à la
  nouvelle navigation). Migration v1/v2→v3 sans perte et partie existante
  intacte vérifiées par les suites existantes + E2E réouverture.
- Contrôle visuel par captures 844×390 (accueil, identité, match) : OK.

## Limites
- Plugin Capacitor Share non installé dans la coquille : partage natif seulement
  s'il est présent, sinon Web Share / téléchargement PNG (conforme à la demande).
- Prêts entrants en solo : pas de demande à l'initiative du joueur (l'API solo
  n'expose pas les jeunes des bots) ; offres bots acceptables/refusables.
- Date complète dans la barre haute dès 1024 px de large ; en dessous, heure
  seule (place) — le prochain match et son compte à rebours restent toujours.
- Aucun push GitHub (étape 3).
