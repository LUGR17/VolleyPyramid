# Net Ascent — interface paysage, fonds de menus, navigation par retour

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
- Accueil épuré : infos du club intégrées en tête (blason, nom,
  division/poule/position, budget, crédits, heure, mode, langue), 4 gros
  boutons Club/Équipe/Tournois/Transferts au centre, prochain match +
  compte à rebours, bouton Direct si un match est en cours et amical en
  dessous.
- **Aucune bannière permanente** (demande de Lucas, 28 déc. 2026) :
  hiérarchie accueil -> menu du pôle -> page précise, on revient par
  Retour. Bouton retour discret en coin (web + écrans profonds), retour
  navigateur/geste via historique `pushState`/`popstate`, bouton retour
  Android via le plugin `@capacitor/app` (ajouté, `cap sync` fait ;
  à l'accueil, retour = sortie de l'app). iOS : bouton visible (pas de
  retour matériel). Le retour quitte le direct sans l'interrompre ;
  bouton Direct sur l'accueil, le menu Tournois et Tournois > Matchs
  pour y revenir, sans replonger dedans automatiquement.
- **Fonds de menus** (même demande) : scènes SVG procédurales embarquées
  dans le code (`menuArtSVG`, aucun binaire, aucune URL externe, aucun
  texte dans l'image, aucune animation, `prefers-reduced-motion`
  respecté), graphite/or, différentes par pôle — accueil : salle, terrain,
  filet, tribunes, marches ascendantes ; Club : tribunes, banderoles,
  blason, façade ; Équipe : vestiaire, casiers, maillots ; Tournois :
  filet en gros plan, trophée, ballon ; Transferts : bureau, baie vitrée
  sur la salle, contrats, flèches d'échange. Voile sombre
  (`rgba(13,18,32,.52→.85)`) et tuiles quasi opaques pour la lisibilité ;
  écrans de données : même scène très atténuée (opacité .34, voile
  .84→.95), cartes quasi opaques.
- Contenu défilant plein écran, safe areas `env(safe-area-inset-*)`
  (encoches latérales paysage comprises), bouton retour jamais recouvert.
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
   avec remplissage par tribune (Club > Stade). Blason : accueil,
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
  officiel, replay, EN à 640×360 inclus. (Historique, avant suppression
  des bannières.)
- `npm --prefix server test` : vert complet (dont test UI en ligne adapté à la
  nouvelle navigation). Migration v1/v2→v3 sans perte et partie existante
  intacte vérifiées par les suites existantes + E2E réouverture.
- Contrôle visuel par captures 844×390 (accueil, identité, match) : OK.

## Audit fonds + retour (28 décembre 2026)
- Audit paysage Chromium relancé après suppression des bannières :
  **277 mesures**, 640×360 (52/52, EN inclus), 740×360, 844×390,
  915×412, 1024×768, 1180×820 (45/45 chacun) — zéro défilement
  horizontal, aucune bannière sur aucun écran, fond du bon pôle +
  voile (alpha mesuré) + bouton retour vérifiés écran par écran,
  navigation accueil -> menu -> page et sortie/reprise du direct
  (amical et officiel) exercées par le bouton retour à chaque taille.
- E2E jsdom adapté (menus de pôles, retour, Direct) et filet statique
  `responsive-css` (absence de barres, fonds par pôle, plugin App) verts.
- Contrôle visuel par captures 844×390 (accueil, 4 menus, effectif,
  direct) et 640×360 (accueil + Direct) : lisible, fonds distincts.
- Suite complète et push : parent (non lancés ici).

## Limites
- Plugin Capacitor Share non installé dans la coquille : partage natif seulement
  s'il est présent, sinon Web Share / téléchargement PNG (conforme à la demande).
- Prêts entrants en solo : pas de demande à l'initiative du joueur (l'API solo
  n'expose pas les jeunes des bots) ; offres bots acceptables/refusables.
- Date complète sur l'accueil dès 1024 px de large ; en dessous, heure
  seule, puis ni l'une ni l'autre sous 760 px (place) — budget, crédits,
  prochain match et compte à rebours restent toujours sur l'accueil.
- Fonds procéduraux SVG (contrainte dépôt texte/hors ligne) : ambiance
  géométrique premium, pas de photo. Remplaçables par de vraies images
  si le dépôt accepte un jour des binaires.
- Retour iOS : bouton visible uniquement (pas de geste natif branché
  dans la coquille Capacitor).
- Aucun push GitHub (étape 3).
