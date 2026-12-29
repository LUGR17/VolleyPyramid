'use strict';
/* Net Ascent — client app mobile (vanilla JS, aucun framework, hors ligne) */

/* ================= i18n ================= */
const I18N = {
fr:{
  tagline:"Le manager de volley. Crée ton club, grimpe la pyramide des divisions et deviens le meilleur manager du monde.",
  fCountries:"pays au choix", fCountriesD:"Choisis ton pays, ta division de départ et construis ta dynastie.",
  fDiv:"équipes par division", fDivD:"Promotions et relégations chaque saison de 3 semaines, en aller-retour.",
  fMatch:"UTC, chaque jour", fMatchD:"Un match de ligue par jour, en direct, point par point, action par action.",
  fAuction:"Enchères", fAuctionD:"Recrute et vends tes joueurs aux enchères contre les clubs bots.",
  login:"Connexion", register:"Inscription", username:"Pseudo", password:"Mot de passe",
  playNow:"Commencer immédiatement", haveAccount:"J'ai déjà un compte", noAccount:"Pas encore de compte ?",
  logout:"Réinitialiser", resetConfirm:"Supprimer ta partie sauvegardée sur cet appareil et repartir de zéro ?", loading:"Chargement…",
  createClub:"Crée ton club", createClubSub:"Choisis ton pays, tes couleurs et ton maillot. Tu démarres au bas de la pyramide : à toi de grimper.",
  continent:"Continent", country:"Pays", clubName:"Nom du club", clubNamePh:"Ex. Les Aigles de Lyon",
  color1:"Couleur principale", color2:"Couleur secondaire", jerseyStyle:"Style de maillot",
  j0:"Uni", j1:"Rayures verticales", j2:"Rayures horizontales", j3:"Diagonale", j4:"Moitié-moitié", j5:"Chevron V",
  createBtn:"Créer mon club",
  tabMatch:"Match", tabSquad:"Effectif", tabTactics:"Tactique", tabLeague:"Ligue", tabMarket:"Marché", tabClub:"Club",
  season:"Saison", matchday:"Journée", division:"Division", group:"Poule",
  nextMatch:"Prochain match de ligue", kickoffIn:"Coup d'envoi dans", kickoffAt:"Coup d'envoi à 19h UTC (20h en France)",
  leagueReady:"Match de ligue en direct, en simultané avec toute la poule !", playLeague:"Rejoindre le direct",
  friendly:"Match amical", friendlyD:"Un amical instantané contre un club bot, à tout moment, sans enjeu de classement.",
  playFriendly:"Jouer un amical", standings:"Classement", news:"Actualités", noNews:"Aucune actualité pour le moment.",
  calendar:"Calendrier", pos:"Pos", team:"Équipe", pts:"Pts", w:"V", l:"D", sets:"Sets",
  age:"ans", rating:"Note", potential:"Potentiel", value:"Valeur", wage:"Salaire/sem.",
  form:"Forme", morale:"Moral", height:"Taille", compare:"Comparer", compareWith:"Comparer avec…",
  close:"Fermer", attrs:"Attributs",
  a_servePow:"Puissance service", a_serveAcc:"Précision service", a_reception:"Réception", a_defense:"Défense",
  a_setAcc:"Précision passe", a_setTempo:"Tempo passe", a_attPow:"Puissance attaque", a_attAcc:"Précision attaque",
  a_blockRead:"Lecture bloc", a_blockTime:"Timing bloc", a_endurance:"Endurance", a_composure:"Sang-froid",
  st_pts:"Points", st_aces:"Aces", st_blocks:"Blocs", st_attPct:"% attaque", st_recPct:"% réception",
  st_assists:"Passes déc.", st_digs:"Défenses", st_kills:"Attaques gagnantes",
  tacticsTitle:"Feuille de match", tacticsHelp:"Glisse-dépose les joueurs sur le terrain, ou touche un joueur puis une position. Le libéro se place à part : en match, il remplace le central arrière selon la rotation.",
  libero:"Libéro", bench:"Banc", system:"Système", assistant:"Assistant auto", saveTactics:"Enregistrer la tactique",
  saved:"Tactique enregistrée", foreigners:"Étrangers sur le terrain", foreignersMax:"maximum 3 (libéro inclus)",
  foreignersOver:"Trop d'étrangers : 3 maximum sur le terrain, libéro inclus.",
  k1:"Réception (K1)", k2:"Service / contre-attaque (K2)",
  serveRisk:"Risque au service", serveTarget:"Cible du service", t_weak:"Le plus faible", t_libero:"Le libéro", t_oh:"L'ailier",
  recFormation:"Réceptionneurs", distribution:"Distribution des passes (%)", tempo:"Tempo",
  d_oh:"Ailier", d_mb:"Central", d_opp:"Pointu", d_pipe:"Pipe (arrière)",
  blockMode:"Bloc", b_commit:"Engagé", b_read:"Lecture",
  leagueTitle:"Explorer les ligues", leagueHelp:"Toutes les divisions et poules de tous les pays du monde.",
  statsPlayers:"Statistiques joueurs", statsTeams:"Statistiques équipes", player:"Joueur", club:"Club",
  marketTitle:"Marché des transferts", auctions:"Enchères en cours", noAuction:"Aucune enchère en cours.",
  seller:"Vendeur", currentBid:"Enchère actuelle", leader:"Meneur", endsIn:"Se termine dans", ended:"Terminée",
  bid:"Enchérir", yourBid:"Ton enchère (€)", bidHistory:"Historique des enchères", noBid:"Aucune enchère pour l'instant.",
  sellPlayer:"Mettre un joueur en vente", sellPrice:"Prix de départ (€)", sell:"Mettre en vente",
  budget:"Budget", credits:"Crédits", wages:"Masse salariale / sem.", sponsor:"Sponsor",
  sponsorOffers:"Offres de sponsor", perMatch:"par match", choose:"Choisir", currentSponsor:"Sponsor actuel",
  noSponsor:"Aucun sponsor. Choisis une offre ci-dessous.",
  training:"Entraînement du jour", trainingD:"Un entraînement par jour : choisis l'axe à travailler pour tout l'effectif.",
  trainDone:"Entraînement du jour déjà fait. Reviens demain !",
  ax_serve:"Service", ax_reception:"Réception", ax_set:"Passe", ax_attack:"Attaque",
  ax_block:"Bloc", ax_defense:"Défense", ax_physical:"Physique", ax_mental:"Mental",
  live:"En direct", set:"Set", serving:"Au service", otherScores:"Autres scores de la poule",
  btnTactics:"Tactique", btnFast:"Avance rapide", btnSkip:"Passer le match",
  skipConfirm:"Passer tout le match et voir directement le résultat ?",
  resume:"Reprendre le match", matchOver:"Match terminé", backToClub:"Retour au club",
  reportTeams:"Bilan par équipe", reportPlayers:"Bilan par joueur",
  subs:"Changements", subOut:"Sortant", subIn:"Entrant", makeSub:"Effectuer le changement",
  timeout:"Temps mort", timeoutUsed:"Temps mort utilisé", subsUsed:"Changements utilisés",
  applySettings:"Appliquer les réglages", settings:"Réglages en direct",
  errGeneric:"Une erreur est survenue. Réessaie.", errNet:"Erreur locale.",
  you:"(toi)", free:"Libre", vs:"contre", home:"Domicile", away:"Extérieur",
  tabComps:"Coupes", upcoming:"Prochains rendez-vous", playNow2:"Rejoindre le direct", dueNow:"C'est l'heure !",
  evLeague:"Championnat", evCup:"Coupe nationale", evCont1:"Ligue continentale (élite)", evCont2:"Coupe continentale", evPlayoff:"Barrage", evFriendly:"Amical",
  objectives:"Objectifs", objDaily:"Quotidiens", objWeekly:"Hebdomadaires", loginStreak:"Série de connexion", days:"jour(s)",
  dailyReward:"Récompense quotidienne", creditsWord:"crédits", objDone:"Réussi",
  o_d_train:"Faire un entraînement", o_d_play:"Jouer un match", o_d_win:"Gagner un match",
  o_w_win3:"Gagner 3 matchs cette semaine", o_w_train3:"S'entraîner 3 fois cette semaine", o_w_sets9:"Remporter 9 sets cette semaine",
  absenceTitle:"Pendant ton absence", absenceSince:"Depuis le", absenceClose:"Compris",
  cupTitle:"Coupe nationale", cupRound:"Tour actuel", cupAlive:"Toujours en lice", cupOut:"Éliminé en", cupChampion:"Vainqueur",
  opponent:"Adversaire", level:"Niveau", kickoff:"Coup d'envoi", schedule:"Calendrier des tours", myResults:"Ton parcours",
  otherResults:"Autres résultats du tour", playCup:"Rejoindre le direct", notQualified:"Non qualifié cette saison",
  contTitle:"Compétitions continentales", contGroup:"Poule", contStage:"Étape", pointsEarned:"Points coefficient gagnés",
  playCont:"Rejoindre le direct", contQualifyHow:"Qualification : places de ton pays au coefficient continental (D1, vainqueur/finaliste de coupe…). Matchs à 16h UTC.",
  coefTitle:"Coefficient des pays", coefContinent:"Continent", rank:"Rang", coefficient:"Coefficient",
  placesElite:"Places élite", placesCup2:"Places coupe 2", coefHistory:"Historique de ton pays", contChampions:"Champions continentaux",
  seasonWord:"Saison", playoffTitle:"Barrages", playoffPromotion:"Barrage de montée", playoffMaintien:"Barrage de maintien",
  playPlayoff:"Rejoindre le direct", noPlayoff:"Aucun barrage cette saison (2e = montée, 7e = maintien, selon la division).",
  intersaison:"Intersaison", seasonOutcome:"Bilan de la saison de ligue", finishedPos:"Place finale",
  trophies:"Trophées", noTrophy:"Aucun trophée pour l'instant. À toi de remplir l'armoire !",
  records:"Records", managerCareer:"Carrière du manager", bestPos:"Meilleure place en ligue", mostWins:"Victoires max / saison",
  longestStreak:"Plus longue série de victoires", totalWins:"Victoires (officiel)", totalLosses:"Défaites (officiel)",
  biggestWin:"Plus large victoire", seasonsPlayed:"Saisons", matchesPlayed:"Matchs officiels", titles:"Titres de champion",
  promotions:"Montées", relegations:"Relégations", cupWins:"Coupes nationales", contTitles:"Titres continentaux", playoffsWon:"Barrages gagnés",
  rivalries:"Rivalités", noRivalry:"Pas encore de rivalité : elle naît des confrontations répétées et serrées.",
  played:"joués", won:"gagnés", lost:"perdus", lastMeetings:"Dernières confrontations",
  contract:"Contrat", contractLeft:"saison(s) restante(s)", renew:"Renouveler", renew1:"+1 saison", renew2:"+2 saisons",
  renewConfirm:"Renouveler le contrat de {name} pour {seasons} saison(s) ? Prime : {cost}.",
  contractWarn:"Fin de contrat proche : il partira libre en fin de saison si tu ne renouvelles pas.",
  statShop:"Boutique de stats", statShopD:"Achète des points d'attribut en crédits. Plafond : {cap} points par saison pour tout l'effectif, coût croissant selon le niveau. Aucun plafond de valeur.",
  statCapLeft:"Points achetables restants cette saison", buyPoint:"+1", buyConfirm:"Acheter +1 en {attr} pour {name} ? Coût : {cost} crédits.",
  academy:"Centre de formation", academyLevel:"Niveau", youths:"Jeunes du centre", promote:"Promouvoir",
  promoteConfirm:"Promouvoir {name} dans l'effectif pro ?", upgrade:"Améliorer", upgradeAcademy:"Améliorer le centre",
  noYouth:"Aucun jeune au centre pour le moment.", squadFull:"Effectif plein",
  stadium:"Stade", capacity:"Capacité", places:"places", ticketPrice:"Prix du billet", upgradeStadium:"Agrandir le stade",
  nextCapacity:"Capacité après travaux", stadiumMax:"Stade au niveau maximum",
  upgradeConfirm:"{what} pour {cost} ?",
  finances:"Finances", financeHistory:"Historique financier", balance:"Solde", debtLevel:"Niveau de dette",
  debt0:"Sain", debt1:"Avertissement : budget négatif", debt2:"Vente forcée du mieux payé (≤ -20 000 €)",
  debt3:"Pénalité de -3 points (≤ -50 000 €)", debt4:"Faillite : reprise en bas de pyramide (≤ -100 000 €)",
  pointsPenalty:"Pénalité de points cette saison", bankruptcy:"Faillite en cours : reprise en bas de la pyramide en fin de saison.",
  journalTitle:"Journal du club", lockerRoom:"Vestiaire & événements",
  settingsTitle:"Réglages & aide", helpTutorial:"Revoir le tutoriel", notifTitle:"Rappels de match",
  notifD:"Notification 30 minutes avant chaque coup d'envoi (coupe 13h, continental 16h, ligue 19h UTC).",
  notifEnable:"Activer les rappels", notifOn:"Rappels activés", notifOff:"Rappels non activés",
  notifUnsupported:"Notifications non disponibles sur cet appareil (app mobile requise).",
  notifDenied:"Permission refusée : active les notifications dans les réglages de l'appareil.",
  serverTitle:"Monde en ligne & compte", serverD:"Sans serveur : partie locale sur cet appareil. Avec un serveur et un compte : monde partagé avec les autres managers, matchs simulés par le serveur à heure fixe UTC (coupe 13h, continental 16h, ligue 19h), partie retrouvée sur tous tes appareils.",
  serverUrl:"URL du serveur", serverSave:"Enregistrer", serverSaved:"Réglage enregistré", serverFallback:"Serveur injoignable : mode local",
  modeLocal:"Local", modeOnline:"En ligne", modeOffline:"Hors ligne",
  sourceLocal:"Source de vérité : cet appareil (partie solo contre bots).",
  sourceOnline:"Source de vérité : le serveur (monde partagé, résultats officiels simulés à l'heure dite).",
  sourceOffline:"Serveur injoignable : ta partie en ligne est en sécurité sur le serveur, rien n'est joué en local à sa place.",
  accountTitle:"Compte", accountConnected:"Connecté comme {username}",
  accountLogout:"Déconnexion", accountDelete:"Supprimer mon compte",
  accountDeleteD:"Suppression définitive du compte et des données du manager sur le serveur (le club repasse bot anonymisé). Ta partie locale éventuelle n'est pas touchée.",
  accountDeleteConfirm:"Supprimer définitivement ton compte en ligne ?",
  passwordHint:"8 caractères minimum. Aucun e-mail demandé, aucune récupération de mot de passe : note-le bien.",
  privacyBtn:"Politique de confidentialité", privacyTitle:"Confidentialité — Net Ascent",
  privacyLocal:"Mode local : aucune donnée ne quitte ton appareil.",
  privacyOnline:"Mode en ligne : le serveur stocke ton pseudo, un mot de passe haché, ton club et les données de jeu du monde partagé. Aucun e-mail, aucun traceur, aucune publicité.",
  privacyVisibility:"Ton pseudo et le nom de ton club sont visibles par les autres managers (classements, enchères, résultats).",
  privacyDelete:"Suppression du compte possible à tout moment dans l'app (Club > Compte).",
  privacyContact:"Contact : via la fiche de l'application sur le store.",
  migrateTitle:"Partie locale détectée",
  migrateD:"Tu as une partie locale ({club}). Tu peux l'importer sur ton compte en ligne : identité, effectif, centre de formation, stade et palmarès sont repris. Pour protéger le monde partagé, le budget est borné à 150 000 €, les crédits à 100, les attributs à 120, et le club repart en bas de la pyramide. La copie locale reste sur l'appareil.",
  migrateBtn:"Importer ma partie locale", migrateDone:"Partie locale importée sur ton compte",
  createOnlineClub:"Créer un nouveau club en ligne", stayLocal:"Continuer en local (partie séparée)",
  offlineTitle:"Serveur injoignable", offlineD:"Ton compte en ligne existe, mais le serveur ne répond pas. Pour éviter toute divergence, le jeu ne bascule pas tout seul sur la partie locale.",
  retry:"Réessayer", serverOffline:"Serveur injoignable : partie en ligne en pause",
  replayTitle:"Résultats officiels", replayBtn:"Revoir le match", replayLocalTitle:"Replays officiels", replayLocalNote:"Matchs officiels terminés : résultat figé, replay consultable, aucune modification possible.", officialLiveNote:"Temps réel : toutes les équipes jouent en simultané, aucune avance rapide ni passage possible. Bouton Tactique : réglages et changements appliqués au prochain point. Ferme et rouvre l'app, tu reprends à l'heure réelle.", officialJoin:"Rejoindre le direct officiel", replayPause:"Pause", replayPlay:"Lecture", replayEnd:"Aller au bilan", subZone:"Rempl.", liberoNote:"Le libéro remplace le central en ligne arrière selon la rotation (jamais 7 sur le terrain) : le central sort en zone de remplacement et revient quand il repasse devant.",
  replayNote:"Résultat officiel figé : le replay ne change pas le résultat.",
  humansInGroup:"Managers humains dans ta poule", accountNoClub:"Ton compte n'a pas encore de club en ligne.",
  loginFirst:"Connecte-toi ou crée un compte pour rejoindre le monde partagé, ou continue en local.",
  step:"Étape", next:"Suivant", back:"Retour", skipTutorial:"Passer le tutoriel", finishTutorial:"Terminer",
  ccStep1:"Ton pays", ccStep2:"Ton club", ccStep3:"Récapitulatif", ccRecapD:"Tu démarres au bas de la pyramide, effectif et tactique choisis par l'assistant. Coupe à 13h UTC, ligue à 19h UTC chaque jour.",
  tutWelcomeT:"Bienvenue sur Net Ascent, manager !", tutWelcomeD:"Interface paysage : 4 grands pôles au centre (Club, Équipe, Tournois, Transferts). Ton club, ton budget, tes crédits et ton prochain match sont sur cet accueil. Pour revenir en arrière, appuie sur Retour : bouton en haut à gauche ou retour de ton appareil. Coupe 13h, continental 16h, ligue 19h UTC.",
  tutSquadT:"Ton effectif", tutSquadD:"14 joueurs, 12 attributs chacun, moral, forme et contrats. Touche un joueur pour sa fiche : renouvellement et boutique de stats y vivent.",
  tutTacticsT:"Ta tactique", tutTacticsD:"Feuille de match en glisser-déposer, systèmes 5-1 et 6-2, plans K1/K2, quota de 3 étrangers parmi les 7. L'assistant peut tout choisir pour toi.",
  tutAssistant:"Laisser l'assistant choisir",
  tutMatchT:"Ton premier match", tutMatchD:"Lance un amical guidé : terrain en direct, action par action, bouton Tactique pour ajuster en cours de match. Aucun enjeu, juste pour apprendre.",
  tutFriendly:"Jouer l'amical guidé",
  tutMarketT:"Les transferts", tutMarketD:"Enchères filtrables, surveillance avec alertes de fin d'enchère, comparaison en un geste, puis enchéris depuis sa fiche. Ton budget et tes crédits sont sur l'accueil et dans le menu Transferts. Retour te ramène au menu, puis à l'accueil.",
  tutLeagueT:"Les tournois", tutLeagueD:"Ligue et toutes les poules du monde, coupe nationale, continentales, classement des pays, statistiques et palmarès : tout est dans Tournois.",
  tutClubT:"Ton club", tutClubD:"Finances, stade, sponsors, staff, blason et maillots, amis et réglages : tout se gère dans Club. Bonne saison, manager !",
  tutHint:"Amical guidé : suis le ballon sur le terrain, le journal raconte chaque action. Bouton Tactique = changements et réglages en direct.",
  courtYou:"Ton équipe en bas du terrain",
  navHome:"Accueil", navTeam:"Équipe", navTournaments:"Tournois", navTransfers:"Transferts",
  poleClubD:"Finances, stade, sponsors, staff, identité, social et réglages.",
  poleTeamD:"Effectif, feuille de match, entraînement et centre de formation.",
  poleTournamentsD:"Ligue, coupe, continentales, pays, statistiques et palmarès.",
  poleTransfersD:"Enchères et surveillance.",
  subFinances:"Finances & sponsors", subStadium:"Stade", subStaff:"Staff", subIdentity:"Identité",
  subSocial:"Social", subJournal:"Journal", subSettings:"Réglages & compte",
  subSquad:"Effectif", subTactics:"Feuille de match", subTraining:"Entraînement", subAcademy:"Centre de formation",
  subMatches:"Matchs & résultats", subLeague:"Ligue", subCups:"Coupe & continentales", subStats:"Statistiques",
  subPalmares:"Palmarès", subAuctions:"Enchères", subWatch:"Surveillance",
  liveNow:"Direct", resumeLive:"Reprendre le direct", topNext:"Prochain", language:"Langue",
  traits:"Traits", potentialEst:"Potentiel estimé", formCurve:"Courbe de forme", formCurveEmpty:"Pas encore de match joué : la courbe apparaîtra après les premiers matchs.",
  analysis:"Analyse", analysisTitle:"Analyse d'après-match", rotations:"Efficacité par rotation", rotation:"Rotation",
  efficiency:"Efficacité", sideOut:"Side-out (K1)", breakPct:"Break (K2)", zonesTitle:"Carte des zones d'attaque",
  pipe:"Pipe", momentum:"Moment de bascule", turningPoint:"Point de bascule", longestRun:"Plus longue série",
  leadChanges:"Changements de leader", bestRotation:"Meilleure rotation", worstRotation:"Rotation fragile",
  insights:"Enseignements", recommendations:"Recommandations", analystLevel:"Analyste niveau",
  lockedByAnalyst:"Détail débloqué en recrutant un analyste de niveau supérieur (Club > Staff).",
  estimatedAnalysis:"Analyse reconstruite depuis un ancien replay (estimée).",
  shareCard:"Carte de résultat", share:"Partager", downloadCard:"Télécharger l'image",
  staffTitle:"Staff", staffMarket:"Marché du staff", hire:"Recruter", signingFee:"Prime de signature",
  sector:"Secteur du préparateur", effect:"Effet", staffWage:"Salaires staff / journée",
  role_assistant:"Entraîneur adjoint", role_scout:"Recruteur", role_preparer:"Préparateur", role_analyst:"Analyste",
  sector_serve:"Service", sector_reception:"Réception", sector_setting:"Passe", sector_attack:"Attaque",
  sector_block:"Bloc", sector_defense:"Défense", sector_physical:"Physique", sector_mental:"Mental",
  effTraining:"Entraînement ×{v}", effScout:"Potentiel estimé à ±{v}", effPreparer:"+{v} aux attributs du secteur en match, entraînement du secteur ×{w}",
  effAnalyst:"Analyse niveau {v} : {w}", hireConfirm:"Recruter {name} ({role}, niveau {level}) ? Prime : {fee}. Il remplacera le titulaire actuel.",
  alertsWord:"alertes", filters:"Filtres", filterPos:"Poste", filterNat:"Nationalité", all:"Tous", minAge:"Âge min", maxAge:"Âge max",
  minPrice:"Prix min (€)", maxPrice:"Prix max (€)", keyAttr:"Attribut clé", minKeyAttr:"Valeur min",
  sortBy:"Trier par", sort_endsAt:"Fin d'enchère", sort_priceAsc:"Prix croissant", sort_priceDesc:"Prix décroissant",
  sort_rating:"Note", sort_age:"Âge", sort_keyAttr:"Attribut clé", search:"Recherche", watchingOnly:"Surveillés seulement",
  watch:"Surveiller", watching:"Surveillé", watchlistTitle:"Liste de surveillance", noWatch:"Aucune enchère surveillée. Touche « Surveiller » sur une enchère pour recevoir une alerte avant sa fin.",
  alertEnding:"Se termine bientôt", alertOutbid:"Tu n'es plus meneur", alertEnded:"Enchère terminée",
  compareSelect:"Comparer", compareNow:"Comparer les 2 sélectionnés", topAttr:"Point fort",
  accept:"Accepter", refuse:"Refuser", backToAuctions:"Retour aux enchères", price:"Prix", endsShort:"Fin",
  identityTitle:"Identité du club", crestShape:"Forme du blason", crestSymbol:"Symbole", crestPrimary:"Couleur principale",
  crestSecondary:"Couleur secondaire", crestAccent:"Couleur d'accent", initials:"Initiales (2-3 lettres)",
  kitHome:"Maillot domicile", kitAway:"Maillot extérieur", arenaName:"Nom de l'aréna", stands:"Tribunes",
  stand_north:"Tribune nord", stand_south:"Tribune sud", stand_east:"Tribune est", stand_west:"Tribune ouest",
  saveIdentity:"Enregistrer l'identité", identitySaved:"Identité enregistrée",
  attendance:"Affluence estimée", expectedIncome:"Recette estimée", fill:"Remplissage",
  shape_shield:"Écu", shape_round:"Rond", shape_diamond:"Losange", shape_hexagon:"Hexagone", shape_banner:"Bannière",
  symbol_ball:"Ballon", symbol_star:"Étoile", symbol_wave:"Vague", symbol_flame:"Flamme",
  symbol_mountain:"Montagne", symbol_crown:"Couronne", symbol_bolt:"Éclair", symbol_anchor:"Ancre",
  socialTitle:"Profil manager & amis", managerProfile:"Ton profil", friends:"Amis", friendRequests:"Demandes d'ami",
  addFriend:"Ajouter un ami", managerRanking:"Classement des managers du pays", removeFriend:"Retirer",
  noFriends:"Pas encore d'ami. Ajoute un manager depuis le classement ci-dessous.", score:"Score",
  friendByUsername:"Pseudo du manager (en ligne)", sendRequest:"Envoyer la demande",
  insight_weak_rotation:"Rotation {rotation} fragile ({efficiency} % d'efficacité).",
  insight_strong_rotation:"Rotation {rotation} très efficace ({efficiency} %).",
  insight_best_zone:"Zone {zone} rentable en attaque ({pct} %).",
  insight_weak_zone:"Zone {zone} peu rentable en attaque ({pct} %).",
  insight_sideout_fragile:"Side-out fragile : {pct} % en réception.",
  insight_break_strong:"Break solide : {pct} % au service.",
  courtSides:"Ton équipe à droite du terrain",
  promoZone:"Montée", relegZone:"Descente", thisWeek:"cette semaine",
  emptySeeAuctions:"Voir les enchères", emptySeeLeague:"Voir la ligue",
  emptySeeManagers:"Voir les managers", emptySeeMatches:"Voir les matchs",
  accountStateLocal:"Partie locale sur cet appareil", accountStateOnline:"Compte en ligne connecté",
  dangerZone:"Zone dangereuse", notifDisabledWhy:"Indisponible ici : les rappels se règlent dans l'application mobile.",
  modeLocalShort:"Local", modeOnlineShort:"En ligne",
  contSpectator:"Suivre les continentales", contMyCountry:"Clubs de mon pays", contAllGroups:"Toutes les poules",
  contFilterMy:"Mon pays seulement", contGroups:"Poules", contKnockout:"Phase finale", contQuart:"Quarts de finale",
  contDemi:"Demi-finales", contFinale:"Finale", contChampion:"Champion", contProvisional:"Provisoire (poules en cours)",
  contQualified:"Tu es qualifié : ton club est dans la compétition.", contNotQualifiedBanner:"Tu n'es pas qualifié cette saison : soutiens les clubs de ton pays ci-dessous.",
  contSeasonOne:"Première saison : les places sont attribuées au coefficient des pays, la qualification se jouera en championnat et en coupe.",
  contSupport:"À supporter", contMatches:"Matchs", contLive:"EN DIRECT", contUpcoming:"À venir", contDone:"Terminé",
  contReplay:"Résumé", contNext:"Prochain rendez-vous continental", contClubsEngaged:"clubs engagés",
  contGroupWord:"Poule", contPos:"Pos", contQualifiedTag:"Qualifié phase finale",
  facTitle:"Infrastructures du stade", facStands:"Tribunes", facShop:"Boutique du club", facAcademy:"Centre de formation",
  facGym:"Salle de musculation & préparation", facMedical:"Centre médical & récupération", facScouting:"Bureaux recrutement & vidéo",
  facFanzone:"Fan zone & écran géant", facParking:"Parking & accès supporters",
  facEffStands:"Capacité {v} places", facEffShop:"Boutique : {v} € par spectateur et par match à domicile",
  facEffAcademy:"Jeunes : +{v} de niveau de base et de potentiel", facEffGym:"Entraînement ×{v}",
  facEffMedical:"Forme +{v}/jour, moral protégé après les défaites", facEffScouting:"Potentiel estimé plus précis (+{v} de niveau recruteur)",
  facEffFanzone:"Affluence +{v} %, sponsors +{w} %", facEffParking:"Affluence +{v} %",
  facNext:"Après travaux", facMax:"Niveau maximum", facUpgrade:"Améliorer",
  tutInfo:"Info", tutTodo:"À faire", tutDone:"Fait", tutNextLocked:"Termine l'action surlignée pour continuer.",
  tutDoClub:"Touche la tuile Club surlignée.", tutDoSquad:"Touche un joueur pour ouvrir sa fiche.",
  tutDoAssistant:"Laisse l'assistant choisir ta feuille de match.", tutDoFriendly:"Lance l'amical guidé.",
  tutDoMarket:"Ouvre la fiche d'une enchère.", tutDoLeague:"Change la division ou la poule explorée.",
  tutDoInfo:"Étape d'information : tu peux continuer.",
  continentNames:{Europe:"Europe",Africa:"Afrique",Asia:"Asie","North America":"Amérique du Nord","South America":"Amérique du Sud",Oceania:"Océanie",Americas:"Amériques",EU:"Europe",AF:"Afrique",AS:"Asie",NA:"Amérique du Nord",SA:"Amérique du Sud",OC:"Océanie"}
},
en:{
  tagline:"The volleyball manager. Create your club, climb the pyramid of divisions and become the best manager in the world.",
  fCountries:"countries to choose from", fCountriesD:"Pick your country and starting division, then build your dynasty.",
  fDiv:"teams per division", fDivD:"Promotions and relegations every 3-week season, home and away.",
  fMatch:"UTC, every day", fMatchD:"One league match a day, live, point by point, action by action.",
  fAuction:"Auctions", fAuctionD:"Sign and sell players at auction against bot clubs.",
  login:"Log in", register:"Sign up", username:"Username", password:"Password",
  playNow:"Start playing now", haveAccount:"I already have an account", noAccount:"No account yet?",
  logout:"Reset", resetConfirm:"Delete your saved game on this device and start over?", loading:"Loading…",
  createClub:"Create your club", createClubSub:"Pick your country, your colours and your jersey. You start at the bottom of the pyramid: climb your way up.",
  continent:"Continent", country:"Country", clubName:"Club name", clubNamePh:"E.g. Lyon Eagles",
  color1:"Main colour", color2:"Secondary colour", jerseyStyle:"Jersey style",
  j0:"Plain", j1:"Vertical stripes", j2:"Horizontal stripes", j3:"Diagonal", j4:"Half and half", j5:"V chevron",
  createBtn:"Create my club",
  tabMatch:"Match", tabSquad:"Squad", tabTactics:"Tactics", tabLeague:"League", tabMarket:"Market", tabClub:"Club",
  season:"Season", matchday:"Matchday", division:"Division", group:"Group",
  nextMatch:"Next league match", kickoffIn:"Kick-off in", kickoffAt:"Kick-off at 19:00 UTC",
  leagueReady:"League match live, simultaneous with the whole group!", playLeague:"Join live",
  friendly:"Friendly match", friendlyD:"An instant friendly against a bot club, any time, with nothing at stake.",
  playFriendly:"Play a friendly", standings:"Standings", news:"News", noNews:"No news yet.",
  calendar:"Fixtures", pos:"Pos", team:"Team", pts:"Pts", w:"W", l:"L", sets:"Sets",
  age:"y/o", rating:"Rating", potential:"Potential", value:"Value", wage:"Wage/week",
  form:"Form", morale:"Morale", height:"Height", compare:"Compare", compareWith:"Compare with…",
  close:"Close", attrs:"Attributes",
  a_servePow:"Serve power", a_serveAcc:"Serve accuracy", a_reception:"Reception", a_defense:"Defense",
  a_setAcc:"Set accuracy", a_setTempo:"Set tempo", a_attPow:"Attack power", a_attAcc:"Attack accuracy",
  a_blockRead:"Block reading", a_blockTime:"Block timing", a_endurance:"Endurance", a_composure:"Composure",
  st_pts:"Points", st_aces:"Aces", st_blocks:"Blocks", st_attPct:"Attack %", st_recPct:"Reception %",
  st_assists:"Assists", st_digs:"Digs", st_kills:"Kills",
  tacticsTitle:"Team sheet", tacticsHelp:"Drag and drop players onto the court, or tap a player then a position. The libero sits apart: in matches he replaces the back-row middle by rotation.",
  libero:"Libero", bench:"Bench", system:"System", assistant:"Auto assistant", saveTactics:"Save tactics",
  saved:"Tactics saved", foreigners:"Foreigners on court", foreignersMax:"maximum 3 (libero included)",
  foreignersOver:"Too many foreigners: maximum 3 on court, libero included.",
  k1:"Reception (K1)", k2:"Serve / counter-attack (K2)",
  serveRisk:"Serve risk", serveTarget:"Serve target", t_weak:"Weakest receiver", t_libero:"The libero", t_oh:"The outside hitter",
  recFormation:"Receivers", distribution:"Set distribution (%)", tempo:"Tempo",
  d_oh:"Outside", d_mb:"Middle", d_opp:"Opposite", d_pipe:"Pipe (back row)",
  blockMode:"Block", b_commit:"Commit", b_read:"Read",
  leagueTitle:"Browse leagues", leagueHelp:"Every division and group in every country in the world.",
  statsPlayers:"Player statistics", statsTeams:"Team statistics", player:"Player", club:"Club",
  marketTitle:"Transfer market", auctions:"Live auctions", noAuction:"No live auctions.",
  seller:"Seller", currentBid:"Current bid", leader:"Leader", endsIn:"Ends in", ended:"Ended",
  bid:"Bid", yourBid:"Your bid (€)", bidHistory:"Bid history", noBid:"No bids yet.",
  sellPlayer:"List a player for sale", sellPrice:"Starting price (€)", sell:"List for sale",
  budget:"Budget", credits:"Credits", wages:"Weekly wage bill", sponsor:"Sponsor",
  sponsorOffers:"Sponsor offers", perMatch:"per match", choose:"Choose", currentSponsor:"Current sponsor",
  noSponsor:"No sponsor yet. Pick an offer below.",
  training:"Today's training", trainingD:"One training session a day: pick the focus for the whole squad.",
  trainDone:"Today's training is done. Come back tomorrow!",
  ax_serve:"Serve", ax_reception:"Reception", ax_set:"Setting", ax_attack:"Attack",
  ax_block:"Block", ax_defense:"Defense", ax_physical:"Physical", ax_mental:"Mental",
  live:"Live", set:"Set", serving:"Serving", otherScores:"Other scores in the group",
  btnTactics:"Tactics", btnFast:"Fast forward", btnSkip:"Skip match",
  skipConfirm:"Skip the whole match and see the result right away?",
  resume:"Resume match", matchOver:"Match over", backToClub:"Back to club",
  reportTeams:"Team report", reportPlayers:"Player report",
  subs:"Substitutions", subOut:"Coming off", subIn:"Coming on", makeSub:"Make substitution",
  timeout:"Time-out", timeoutUsed:"Time-out used", subsUsed:"Substitutions used",
  applySettings:"Apply settings", settings:"Live settings",
  errGeneric:"Something went wrong. Try again.", errNet:"Local error.",
  you:"(you)", free:"Free agent", vs:"vs", home:"Home", away:"Away",
  tabComps:"Cups", upcoming:"Upcoming fixtures", playNow2:"Join live", dueNow:"It's time!",
  evLeague:"League", evCup:"National cup", evCont1:"Continental League (elite)", evCont2:"Continental Cup", evPlayoff:"Play-off", evFriendly:"Friendly",
  objectives:"Objectives", objDaily:"Daily", objWeekly:"Weekly", loginStreak:"Login streak", days:"day(s)",
  dailyReward:"Daily reward", creditsWord:"credits", objDone:"Done",
  o_d_train:"Complete a training session", o_d_play:"Play a match", o_d_win:"Win a match",
  o_w_win3:"Win 3 matches this week", o_w_train3:"Train 3 times this week", o_w_sets9:"Win 9 sets this week",
  absenceTitle:"While you were away", absenceSince:"Since", absenceClose:"Got it",
  cupTitle:"National cup", cupRound:"Current round", cupAlive:"Still in the cup", cupOut:"Knocked out in", cupChampion:"Winners",
  opponent:"Opponent", level:"Level", kickoff:"Kick-off", schedule:"Round schedule", myResults:"Your run",
  otherResults:"Other results this round", playCup:"Join live", notQualified:"Not qualified this season",
  contTitle:"Continental competitions", contGroup:"Group", contStage:"Stage", pointsEarned:"Coefficient points earned",
  playCont:"Join live", contQualifyHow:"Qualification: your country's continental coefficient places (D1, cup winners/finalists…). Matches at 16:00 UTC.",
  coefTitle:"Country coefficients", coefContinent:"Continent", rank:"Rank", coefficient:"Coefficient",
  placesElite:"Elite places", placesCup2:"Cup 2 places", coefHistory:"Your country's history", contChampions:"Continental champions",
  seasonWord:"Season", playoffTitle:"Play-offs", playoffPromotion:"Promotion play-off", playoffMaintien:"Relegation play-off",
  playPlayoff:"Join live", noPlayoff:"No play-off this season (2nd = promotion, 7th = relegation play-off, division permitting).",
  intersaison:"Off-season", seasonOutcome:"League season summary", finishedPos:"Final position",
  trophies:"Trophies", noTrophy:"No trophies yet. Time to fill the cabinet!",
  records:"Records", managerCareer:"Manager career", bestPos:"Best league finish", mostWins:"Most wins in a season",
  longestStreak:"Longest winning streak", totalWins:"Wins (official)", totalLosses:"Losses (official)",
  biggestWin:"Biggest win", seasonsPlayed:"Seasons", matchesPlayed:"Official matches", titles:"League titles",
  promotions:"Promotions", relegations:"Relegations", cupWins:"National cups", contTitles:"Continental titles", playoffsWon:"Play-offs won",
  rivalries:"Rivalries", noRivalry:"No rivalry yet: they grow from repeated, close meetings.",
  played:"played", won:"won", lost:"lost", lastMeetings:"Recent meetings",
  contract:"Contract", contractLeft:"season(s) left", renew:"Renew", renew1:"+1 season", renew2:"+2 seasons",
  renewConfirm:"Renew {name}'s contract for {seasons} season(s)? Signing fee: {cost}.",
  contractWarn:"Contract expiring: he will leave for free at season's end unless you renew.",
  statShop:"Stat shop", statShopD:"Buy attribute points with credits. Cap: {cap} points per season for the whole squad, cost rises with level. No value ceiling.",
  statCapLeft:"Buyable points left this season", buyPoint:"+1", buyConfirm:"Buy +1 {attr} for {name}? Cost: {cost} credits.",
  academy:"Academy", academyLevel:"Level", youths:"Academy youths", promote:"Promote",
  promoteConfirm:"Promote {name} to the pro squad?", upgrade:"Upgrade", upgradeAcademy:"Upgrade academy",
  noYouth:"No youths at the academy right now.", squadFull:"Squad full",
  stadium:"Stadium", capacity:"Capacity", places:"seats", ticketPrice:"Ticket price", upgradeStadium:"Expand stadium",
  nextCapacity:"Capacity after works", stadiumMax:"Stadium at maximum level",
  upgradeConfirm:"{what} for {cost}?",
  finances:"Finances", financeHistory:"Financial history", balance:"Balance", debtLevel:"Debt level",
  debt0:"Healthy", debt1:"Warning: negative budget", debt2:"Forced sale of top earner (≤ -€20,000)",
  debt3:"-3 point penalty (≤ -€50,000)", debt4:"Bankruptcy: restart at the bottom (≤ -€100,000)",
  pointsPenalty:"Points penalty this season", bankruptcy:"Bankruptcy in progress: restart at the bottom of the pyramid at season's end.",
  journalTitle:"Club journal", lockerRoom:"Dressing room & events",
  settingsTitle:"Settings & help", helpTutorial:"Replay the tutorial", notifTitle:"Match reminders",
  notifD:"A notification 30 minutes before each kick-off (cup 13:00, continental 16:00, league 19:00 UTC).",
  notifEnable:"Enable reminders", notifOn:"Reminders on", notifOff:"Reminders off",
  notifUnsupported:"Notifications unavailable on this device (mobile app required).",
  notifDenied:"Permission denied: enable notifications in your device settings.",
  serverTitle:"Online world & account", serverD:"No server: local game on this device. With a server and an account: shared world with other managers, matches simulated by the server at fixed UTC times (cup 13:00, continental 16:00, league 19:00), your game on every device.",
  serverUrl:"Server URL", serverSave:"Save", serverSaved:"Setting saved", serverFallback:"Server unreachable: local mode",
  modeLocal:"Local", modeOnline:"Online", modeOffline:"Offline",
  sourceLocal:"Source of truth: this device (solo game against bots).",
  sourceOnline:"Source of truth: the server (shared world, official results simulated at kick-off time).",
  sourceOffline:"Server unreachable: your online game is safe on the server, nothing is played locally in its place.",
  accountTitle:"Account", accountConnected:"Signed in as {username}",
  accountLogout:"Log out", accountDelete:"Delete my account",
  accountDeleteD:"Permanently deletes the account and manager data on the server (the club becomes an anonymised bot). Any local game is untouched.",
  accountDeleteConfirm:"Permanently delete your online account?",
  passwordHint:"8 characters minimum. No e-mail required, no password recovery: write it down.",
  privacyBtn:"Privacy policy", privacyTitle:"Privacy — Net Ascent",
  privacyLocal:"Local mode: no data leaves your device.",
  privacyOnline:"Online mode: the server stores your username, a hashed password, your club and the shared-world game data. No e-mail, no trackers, no ads.",
  privacyVisibility:"Your username and club name are visible to other managers (standings, auctions, results).",
  privacyDelete:"You can delete your account at any time in the app (Club > Account).",
  privacyContact:"Contact: via the app store listing.",
  migrateTitle:"Local game found",
  migrateD:"You have a local game ({club}). You can import it to your online account: identity, squad, academy, stadium and trophies are kept. To protect the shared world, budget is capped at €150,000, credits at 100, attributes at 120, and the club starts at the bottom of the pyramid. The local copy stays on this device.",
  migrateBtn:"Import my local game", migrateDone:"Local game imported to your account",
  createOnlineClub:"Create a new online club", stayLocal:"Continue locally (separate game)",
  offlineTitle:"Server unreachable", offlineD:"Your online account exists, but the server is not responding. To avoid any divergence, the game does not silently switch to the local game.",
  retry:"Retry", serverOffline:"Server unreachable: online game paused",
  replayTitle:"Official results", replayBtn:"Watch the match", replayLocalTitle:"Official replays", replayLocalNote:"Finished official matches: result locked, replay viewable, no changes possible.", officialLiveNote:"Real time: every team plays simultaneously, no fast-forward or skipping. Tactics button: settings and subs apply from the next point. Close and reopen the app and you resume at the real clock.", officialJoin:"Join the official live match", replayPause:"Pause", replayPlay:"Play", replayEnd:"Go to report", subZone:"Sub", liberoNote:"The libero replaces the back-row middle blocker by rotation (never 7 on court): the middle waits in the substitution zone and returns when he rotates to the front.",
  replayNote:"Official result locked: the replay does not change the result.",
  humansInGroup:"Human managers in your group", accountNoClub:"Your account has no online club yet.",
  loginFirst:"Log in or create an account to join the shared world, or continue locally.",
  step:"Step", next:"Next", back:"Back", skipTutorial:"Skip tutorial", finishTutorial:"Finish",
  ccStep1:"Your country", ccStep2:"Your club", ccStep3:"Summary", ccRecapD:"You start at the bottom of the pyramid, squad and tactics picked by the assistant. Cup at 13:00 UTC, league at 19:00 UTC every day.",
  tutWelcomeT:"Welcome to Net Ascent, manager!", tutWelcomeD:"Landscape interface: 4 big hubs in the middle (Club, Team, Tournaments, Transfers). Your club, budget, credits and next match are on this home screen. To go back, press Back: the button at the top left or your device's back action. Cup 13:00, continental 16:00, league 19:00 UTC.",
  tutSquadT:"Your squad", tutSquadD:"14 players, 12 attributes each, morale, form and contracts. Tap a player for his profile: renewals and the stat shop live there.",
  tutTacticsT:"Your tactics", tutTacticsD:"Drag-and-drop team sheet, 5-1 and 6-2 systems, K1/K2 plans, max 3 foreigners among the 7. The assistant can pick everything for you.",
  tutAssistant:"Let the assistant pick",
  tutMatchT:"Your first match", tutMatchD:"Play a guided friendly: live court, action by action, Tactics button to adjust mid-match. Nothing at stake, just learn the ropes.",
  tutFriendly:"Play the guided friendly",
  tutMarketT:"Transfers", tutMarketD:"Filterable auctions, watchlist alerts before auctions end, one-tap comparison, then bid from his profile. Your budget and credits are on the home screen and in the Transfers menu. Back returns to the menu, then home.",
  tutLeagueT:"Tournaments", tutLeagueD:"League and every group in the world, national cup, continental competitions, country ranking, statistics and honours: all under Tournaments.",
  tutClubT:"Your club", tutClubD:"Finances, stadium, sponsors, staff, crest and kits, friends and settings: manage it all under Club. Have a great season, manager!",
  tutHint:"Guided friendly: follow the ball on the court, the journal narrates every action. Tactics button = subs and live settings.",
  courtYou:"Your team at the bottom of the court",
  navHome:"Home", navTeam:"Team", navTournaments:"Tournaments", navTransfers:"Transfers",
  poleClubD:"Finances, stadium, sponsors, staff, identity, social and settings.",
  poleTeamD:"Squad, team sheet, training and academy.",
  poleTournamentsD:"League, cup, continental, countries, statistics and honours.",
  poleTransfersD:"Auctions and watchlist.",
  subFinances:"Finances & sponsors", subStadium:"Stadium", subStaff:"Staff", subIdentity:"Identity",
  subSocial:"Social", subJournal:"Journal", subSettings:"Settings & account",
  subSquad:"Squad", subTactics:"Team sheet", subTraining:"Training", subAcademy:"Academy",
  subMatches:"Matches & results", subLeague:"League", subCups:"Cup & continental", subStats:"Statistics",
  subPalmares:"Honours", subAuctions:"Auctions", subWatch:"Watchlist",
  liveNow:"Live", resumeLive:"Resume live", topNext:"Next", language:"Language",
  traits:"Traits", potentialEst:"Estimated potential", formCurve:"Form curve", formCurveEmpty:"No matches yet: the curve will appear after the first matches.",
  analysis:"Analysis", analysisTitle:"Post-match analysis", rotations:"Efficiency by rotation", rotation:"Rotation",
  efficiency:"Efficiency", sideOut:"Side-out (K1)", breakPct:"Break (K2)", zonesTitle:"Attack zone map",
  pipe:"Pipe", momentum:"Momentum", turningPoint:"Turning point", longestRun:"Longest run",
  leadChanges:"Lead changes", bestRotation:"Best rotation", worstRotation:"Weak rotation",
  insights:"Insights", recommendations:"Recommendations", analystLevel:"Analyst level",
  lockedByAnalyst:"More detail unlocks with a higher-level analyst (Club > Staff).",
  estimatedAnalysis:"Analysis rebuilt from an old replay (estimated).",
  shareCard:"Result card", share:"Share", downloadCard:"Download image",
  staffTitle:"Staff", staffMarket:"Staff market", hire:"Hire", signingFee:"Signing fee",
  sector:"Preparer sector", effect:"Effect", staffWage:"Staff wages / matchday",
  role_assistant:"Assistant coach", role_scout:"Scout", role_preparer:"Preparer", role_analyst:"Analyst",
  sector_serve:"Serve", sector_reception:"Reception", sector_setting:"Setting", sector_attack:"Attack",
  sector_block:"Block", sector_defense:"Defense", sector_physical:"Physical", sector_mental:"Mental",
  effTraining:"Training ×{v}", effScout:"Potential estimated within ±{v}", effPreparer:"+{v} to sector attributes in matches, sector training ×{w}",
  effAnalyst:"Analysis level {v}: {w}", hireConfirm:"Hire {name} ({role}, level {level})? Fee: {fee}. He will replace the current holder.",
  alertsWord:"alerts", filters:"Filters", filterPos:"Position", filterNat:"Nationality", all:"All", minAge:"Min age", maxAge:"Max age",
  minPrice:"Min price (€)", maxPrice:"Max price (€)", keyAttr:"Key attribute", minKeyAttr:"Min value",
  sortBy:"Sort by", sort_endsAt:"Auction end", sort_priceAsc:"Price ascending", sort_priceDesc:"Price descending",
  sort_rating:"Rating", sort_age:"Age", sort_keyAttr:"Key attribute", search:"Search", watchingOnly:"Watched only",
  watch:"Watch", watching:"Watching", watchlistTitle:"Watchlist", noWatch:"No watched auctions. Tap “Watch” on an auction to get an alert before it ends.",
  alertEnding:"Ending soon", alertOutbid:"You have been outbid", alertEnded:"Auction ended",
  compareSelect:"Compare", compareNow:"Compare the 2 selected", topAttr:"Top strength",
  accept:"Accept", refuse:"Refuse", backToAuctions:"Back to auctions", price:"Price", endsShort:"Ends",
  identityTitle:"Club identity", crestShape:"Crest shape", crestSymbol:"Symbol", crestPrimary:"Primary colour",
  crestSecondary:"Secondary colour", crestAccent:"Accent colour", initials:"Initials (2-3 letters)",
  kitHome:"Home kit", kitAway:"Away kit", arenaName:"Arena name", stands:"Stands",
  stand_north:"North stand", stand_south:"South stand", stand_east:"East stand", stand_west:"West stand",
  saveIdentity:"Save identity", identitySaved:"Identity saved",
  attendance:"Expected attendance", expectedIncome:"Expected gate income", fill:"Fill",
  shape_shield:"Shield", shape_round:"Round", shape_diamond:"Diamond", shape_hexagon:"Hexagon", shape_banner:"Banner",
  symbol_ball:"Ball", symbol_star:"Star", symbol_wave:"Wave", symbol_flame:"Flame",
  symbol_mountain:"Mountain", symbol_crown:"Crown", symbol_bolt:"Bolt", symbol_anchor:"Anchor",
  socialTitle:"Manager profile & friends", managerProfile:"Your profile", friends:"Friends", friendRequests:"Friend requests",
  addFriend:"Add a friend", managerRanking:"Country manager ranking", removeFriend:"Remove",
  noFriends:"No friends yet. Add a manager from the ranking below.", score:"Score",
  friendByUsername:"Manager username (online)", sendRequest:"Send request",
  insight_weak_rotation:"Rotation {rotation} is weak ({efficiency}% efficiency).",
  insight_strong_rotation:"Rotation {rotation} is very efficient ({efficiency}%).",
  insight_best_zone:"Zone {zone} pays off in attack ({pct}%).",
  insight_weak_zone:"Zone {zone} rarely pays off in attack ({pct}%).",
  insight_sideout_fragile:"Fragile side-out: {pct}% on reception.",
  insight_break_strong:"Strong break: {pct}% on serve.",
  courtSides:"Your team on the right side of the court",
  promoZone:"Promotion", relegZone:"Relegation", thisWeek:"this week",
  emptySeeAuctions:"See auctions", emptySeeLeague:"See the league",
  emptySeeManagers:"See managers", emptySeeMatches:"See matches",
  accountStateLocal:"Local game on this device", accountStateOnline:"Online account connected",
  dangerZone:"Danger zone", notifDisabledWhy:"Unavailable here: reminders are set in the mobile app.",
  modeLocalShort:"Local", modeOnlineShort:"Online",
  contSpectator:"Follow the continental cups", contMyCountry:"Clubs from my country", contAllGroups:"All groups",
  contFilterMy:"My country only", contGroups:"Groups", contKnockout:"Knockout stage", contQuart:"Quarter-finals",
  contDemi:"Semi-finals", contFinale:"Final", contChampion:"Champion", contProvisional:"Provisional (groups in progress)",
  contQualified:"You qualified: your club is in the competition.", contNotQualifiedBanner:"You did not qualify this season: support your country's clubs below.",
  contSeasonOne:"First season: places come from country coefficients; qualification is earned in league and cup.",
  contSupport:"To support", contMatches:"Matches", contLive:"LIVE", contUpcoming:"Upcoming", contDone:"Finished",
  contReplay:"Summary", contNext:"Next continental fixture", contClubsEngaged:"clubs entered",
  contGroupWord:"Group", contPos:"Pos", contQualifiedTag:"Through to knockouts",
  facTitle:"Stadium facilities", facStands:"Stands", facShop:"Club shop", facAcademy:"Academy",
  facGym:"Weights & performance gym", facMedical:"Medical & recovery centre", facScouting:"Recruitment & video offices",
  facFanzone:"Fan zone & big screen", facParking:"Parking & fan access",
  facEffStands:"Capacity {v} seats", facEffShop:"Shop: €{v} per spectator per home match",
  facEffAcademy:"Youth: +{v} base level and potential", facEffGym:"Training ×{v}",
  facEffMedical:"Form +{v}/day, morale protected after defeats", facEffScouting:"Sharper potential estimates (+{v} scout level)",
  facEffFanzone:"Attendance +{v}%, sponsors +{w}%", facEffParking:"Attendance +{v}%",
  facNext:"After works", facMax:"Maximum level", facUpgrade:"Upgrade",
  tutInfo:"Info", tutTodo:"To do", tutDone:"Done", tutNextLocked:"Complete the highlighted action to continue.",
  tutDoClub:"Tap the highlighted Club tile.", tutDoSquad:"Tap a player to open his profile.",
  tutDoAssistant:"Let the assistant pick your match sheet.", tutDoFriendly:"Start the guided friendly.",
  tutDoMarket:"Open an auction profile.", tutDoLeague:"Change the division or group you are browsing.",
  tutDoInfo:"Information step: you can continue.",
  continentNames:{Europe:"Europe",Africa:"Africa",Asia:"Asia","North America":"North America","South America":"South America",Oceania:"Oceania",Americas:"Americas",EU:"Europe",AF:"Africa",AS:"Asia",NA:"North America",SA:"South America",OC:"Oceania"}
}};
let lang = localStorage.getItem('vp-lang') || 'fr';
if (!I18N[lang]) lang = 'fr';
const t = k => (I18N[lang][k] !== undefined ? I18N[lang][k] : (I18N.fr[k] !== undefined ? I18N.fr[k] : k));
const continentName = c => (I18N[lang].continentNames[c] || c);

/* ================= helpers ================= */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtMoney = n => (n == null ? '—' : Math.round(n).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB') + ' €');
const fmtNum = n => (n == null ? '—' : Number(n).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
function fmtCountdown(ms){
  if (ms <= 0) return '00:00:00';
  const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
  const p = n => String(n).padStart(2, '0');
  return (h > 0 ? p(h) + ':' : '') + p(m) + ':' + p(sec);
}
let toastTimer = null;
function toast(msg, ok){
  const el = $('#toast');
  el.textContent = msg;
  el.className = 'show' + (ok ? ' ok' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = ''; }, 3800);
}
/* Dates : affichées dans le fuseau de l'appareil, l'heure UTC du moteur
   reste rappelée dans les libellés (coupe 13h, continental 16h, ligue 19h). */
function fmtDateTime(iso){
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d)) return '—';
  return d.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB',
    {weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'});
}
const tpl = (str, vars) => String(str).replace(/\{(\w+)\}/g, (m, k) => vars[k] != null ? vars[k] : m);
const reducedMotion = () => {
  try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  catch(e){ return false; }
};

/* ================= couche API : local, en ligne, hors ligne =================
   Sans serveur : les appels /api/* sont servis par js/local-api.js (partie
   sur l'appareil, aucun compte, source de vérité = appareil).
   Avec un serveur (window.VP_SERVER_URL de la coquille native ou réglage
   « vp-server-url », onglet Club > Compte) et un compte connecté (jeton
   Bearer stocké) : mêmes endpoints /api/* sur le serveur autoritaire,
   source de vérité = serveur. Erreur métier 4xx : remontée telle quelle.
   Serveur injoignable : si un compte existe, pause propre sans repli
   (éviter les divergences) ; sans compte, repli local signalé. Choix
   explicite « continuer en local » mémorisé (vp-prefer-local). */
let serverFallbackWarned = false;
/* Mode courant, affiché sur l'accueil et dans les réglages pour éviter toute
   divergence : 'local' (source de vérité = appareil), 'online' (serveur),
   'offline' (compte en ligne mais serveur injoignable : on ne joue pas
   en local à la place de la partie en ligne). */
let appMode = 'local';
let accountUser = null; /* {username, hasClub} quand connecté au serveur */
let bootScreen = null;  /* null | 'account' | 'offline' | 'migrate' */
/* Serveur du monde en ligne, prérempli par défaut dans l'app native
   (déployé sur Fly.io le 29 décembre 2026). Réglage modifiable dans
   Club > Réglages & compte ; champ vidé = « none » mémorisé, retour au
   tout-local. En web/test sans coquille native, pas de défaut : la
   partie locale reste la norme tant qu'aucune URL n'est saisie. */
const DEFAULT_SERVER_URL = 'https://net-ascent.fly.dev';
function isNativeShell(){
  try {
    const cap = typeof window !== 'undefined' && window.Capacitor;
    return !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
  } catch(e){ return false; }
}
function serverUrl(){
  const fromShell = (typeof window !== 'undefined' && window.VP_SERVER_URL) || '';
  let stored = '';
  try { stored = localStorage.getItem('vp-server-url') || ''; } catch(e){}
  if (!fromShell && stored === 'none') return '';
  const fallback = isNativeShell() ? DEFAULT_SERVER_URL : '';
  return String(fromShell || stored || fallback).trim().replace(/\/+$/, '');
}
function storedToken(){
  try { return localStorage.getItem('vp-token') || ''; } catch(e){ return ''; }
}
function setToken(token, username){
  try {
    if (token) localStorage.setItem('vp-token', token); else localStorage.removeItem('vp-token');
    if (username) localStorage.setItem('vp-username', username);
    localStorage.removeItem('vp-prefer-local');
  } catch(e){}
}
function clearToken(){
  try { localStorage.removeItem('vp-token'); localStorage.removeItem('vp-username'); } catch(e){}
  accountUser = null;
}
function preferLocal(){
  try { return localStorage.getItem('vp-prefer-local') === '1'; } catch(e){ return false; }
}
function setPreferLocal(v){
  try {
    if (v) localStorage.setItem('vp-prefer-local', '1');
    else localStorage.removeItem('vp-prefer-local');
  } catch(e){}
}
function localSave(){
  try {
    const raw = localStorage.getItem('vp-save-v1');
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && parsed.club && Array.isArray(parsed.teams) ? parsed : null;
  } catch(e){ return null; }
}
const AUTH_PATHS = ['/api/register', '/api/login', '/api/logout', '/api/account/delete', '/api/migrate-local'];
async function apiRemote(base, path, body){
  if (typeof window.fetch !== 'function') throw new Error('fetch indisponible');
  const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 6000) : null;
  try {
    const headers = {'Content-Type': 'application/json'};
    const token = storedToken();
    if (token) headers.Authorization = 'Bearer ' + token;
    const res = await window.fetch(base + path, {
      method: 'POST', headers,
      body: JSON.stringify(body || {}),
      signal: ctrl ? ctrl.signal : undefined,
    });
    let data = null;
    try { data = await res.json(); } catch(e){}
    if (res.ok) return data || {};
    const msg = (data && (data.error || data.message)) || ('HTTP ' + res.status);
    const err = new Error(msg);
    err.status = res.status;
    err.business = res.status >= 400 && res.status < 500; // 4xx = erreur métier, pas de repli
    throw err;
  } finally { if (timer) clearTimeout(timer); }
}
async function api(path, body){
  const base = serverUrl();
  const isAuth = AUTH_PATHS.includes(path);
  if (base && (isAuth || !preferLocal())){
    try {
      const data = await apiRemote(base, path, body || {});
      appMode = 'online';
      if (data && data.user) accountUser = data.user;
      if (data && data.token) setToken(data.token, data.user && data.user.username);
      return data;
    } catch(e){
      if (e && e.business){
        /* Erreur métier du serveur (dont 401 session expirée) : remontée
           telle quelle, jamais de repli local silencieux. */
        if (e.status === 401 && storedToken() && path !== '/api/login' && path !== '/api/account/delete'){
          clearToken();
          bootScreen = 'account';
        }
        /* 401 au démarrage sans compte : pas une erreur à afficher,
           l'écran compte (ou la partie locale) prend le relais. */
        if (!(e.status === 401 && path === '/api/me' && !storedToken())){
          toast(e.message || t('errGeneric'));
        }
        throw e;
      }
      /* Serveur injoignable / timeout / 5xx. */
      if (isAuth || storedToken()){
        /* Compte en ligne existant : pause propre, pas de divergence. */
        appMode = 'offline';
        e.offline = true;
        toast(t('serverOffline'));
        throw e;
      }
      if (!serverFallbackWarned){ serverFallbackWarned = true; toast(t('serverFallback')); }
      /* Pas de compte : repli local explicite ci-dessous. */
    }
  }
  appMode = 'local';
  try {
    return await window.VPLocalAPI.handle(path, body || {});
  } catch(e){
    toast(e.message || t('errGeneric'));
    throw e;
  }
}
const post = (path, body) => api(path, body || {});

/* ================= SVG : maillot (6 styles) ================= */
let svgUid = 0;
function jerseySVG(color1, color2, style, size){
  const c1 = esc(color1 || '#c9a227'), c2 = esc(color2 || '#0d1220');
  const id = 'j' + (++svgUid);
  const body = 'M22 8 L36 3 Q50 13 64 3 L78 8 L92 26 L76 34 L76 92 Q50 98 24 92 L24 34 L8 26 Z';
  let inner = '';
  const s = Number(style) || 0;
  if (s === 0) inner = `<rect x="0" y="0" width="100" height="100" fill="${c1}"/><path d="M36 3 Q50 13 64 3 L60 0 Q50 8 40 0 Z" fill="${c2}"/><rect x="24" y="86" width="52" height="7" fill="${c2}"/>`;
  else if (s === 1) inner = `<rect x="0" y="0" width="100" height="100" fill="${c1}"/>` + [30,44,58].map(x => `<rect x="${x}" y="0" width="8" height="100" fill="${c2}"/>`).join('');
  else if (s === 2) inner = `<rect x="0" y="0" width="100" height="100" fill="${c1}"/>` + [30,48,66].map(y => `<rect x="0" y="${y}" width="100" height="9" fill="${c2}"/>`).join('');
  else if (s === 3) inner = `<rect x="0" y="0" width="100" height="100" fill="${c1}"/><polygon points="0,100 100,18 100,48 26,100" fill="${c2}"/>`;
  else if (s === 4) inner = `<rect x="0" y="0" width="50" height="100" fill="${c1}"/><rect x="50" y="0" width="50" height="100" fill="${c2}"/>`;
  else inner = `<rect x="0" y="0" width="100" height="100" fill="${c1}"/><polygon points="24,26 50,58 76,26 76,44 50,76 24,44" fill="${c2}"/>`;
  const w = size || 40;
  return `<svg width="${w}" height="${w}" viewBox="0 0 100 100" role="img" aria-hidden="true"><defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g><path d="${body}" fill="none" stroke="rgba(13,18,32,.28)" stroke-width="1.5"/></svg>`;
}


/* ================= SVG : blason du club (point 7) ================= */
const CREST_SHAPES = ['shield','round','diamond','hexagon','banner'];
const CREST_SYMBOLS = ['ball','star','wave','flame','mountain','crown','bolt','anchor'];
function crestPath(shape){
  switch(shape){
    case 'round': return 'M50 4 A46 46 0 1 1 49.9 4 Z';
    case 'diamond': return 'M50 3 L93 50 L50 97 L7 50 Z';
    case 'hexagon': return 'M50 3 L90 26 L90 74 L50 97 L10 74 L10 26 Z';
    case 'banner': return 'M14 6 H86 V66 L50 94 L14 66 Z';
    default: return 'M50 3 L88 13 V48 Q88 80 50 97 Q12 80 12 48 V13 Z'; /* shield */
  }
}
function crestSymbolSVG(symbol, color){
  const c = esc(color || '#f5d76e');
  switch(symbol){
    case 'star': return `<path d="M50 24 L56.5 41 L74 41.5 L60 52.5 L65 70 L50 60 L35 70 L40 52.5 L26 41.5 L43.5 41 Z" fill="${c}"/>`;
    case 'wave': return `<path d="M24 42 Q37 30 50 42 Q63 54 76 42 M24 58 Q37 46 50 58 Q63 70 76 58" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`;
    case 'flame': return `<path d="M50 20 Q66 38 64 54 Q62 70 50 72 Q38 70 36 54 Q35 42 44 32 Q44 42 50 46 Q48 32 50 20Z" fill="${c}"/>`;
    case 'mountain': return `<path d="M22 70 L42 34 L54 54 L62 42 L80 70 Z" fill="${c}"/>`;
    case 'crown': return `<path d="M28 66 L24 36 L40 50 L50 30 L60 50 L76 36 L72 66 Z" fill="${c}"/><rect x="28" y="70" width="44" height="6" fill="${c}"/>`;
    case 'bolt': return `<path d="M56 18 L34 54 H48 L42 82 L68 44 H53 Z" fill="${c}"/>`;
    case 'anchor': return `<circle cx="50" cy="26" r="7" fill="none" stroke="${c}" stroke-width="5"/><path d="M50 33 V74 M34 48 H66 M28 62 Q30 78 50 78 Q70 78 72 62 M28 62 L24 52 M28 62 L38 58 M72 62 L76 52 M72 62 L62 58" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
    default: return `<circle cx="50" cy="48" r="24" fill="none" stroke="${c}" stroke-width="5"/><path d="M26 48 Q50 34 74 48 M34 30 Q48 48 34 66 M66 30 Q52 48 66 66" fill="none" stroke="${c}" stroke-width="4"/>`;
  }
}
function crestSVG(crest, size, fallbackName){
  const c = crest || {};
  const primary = esc(c.primary || '#c9a227'), secondary = esc(c.secondary || '#0d1220'),
        accent = esc(c.accent || '#f5d76e');
  const initials = esc(c.initials || String(fallbackName || 'VP').split(/\s+/).map(w => w[0]).join('').slice(0,3).toUpperCase());
  const w = size || 40, id = 'cr' + (++svgUid);
  return `<svg class="crest" width="${w}" height="${w}" viewBox="0 0 100 100" role="img" aria-hidden="true">
    <defs><clipPath id="${id}"><path d="${crestPath(c.shape)}"/></clipPath></defs>
    <path d="${crestPath(c.shape)}" fill="${primary}"/>
    <g clip-path="url(#${id})"><rect x="0" y="62" width="100" height="38" fill="${secondary}" opacity=".85"/>
    <g transform="translate(9 -7) scale(.82)">${crestSymbolSVG(c.symbol, accent)}</g>
    <rect x="20" y="75" width="60" height="19" rx="4" fill="${secondary}" stroke="${accent}" stroke-width="1.6"/>
    <text x="50" y="89" text-anchor="middle" font-size="14" font-weight="800" letter-spacing="1" fill="${accent}">${initials}</text></g>
    <path d="${crestPath(c.shape)}" fill="none" stroke="${accent}" stroke-width="3.5"/>
  </svg>`;
}
const identityOf = (obj) => (obj && (obj.identity || (obj.crest ? {crest: obj.crest} : null))) || null;
function crestOf(obj, size){
  const idn = identityOf(obj);
  return crestSVG(idn && idn.crest, size, obj && obj.name);
}
function kitOf(team, venue){
  const idn = identityOf(team);
  const kit = idn && idn.kits && idn.kits[venue];
  if (kit) return {color1: kit.primary, color2: kit.secondary, style: kit.style};
  return {color1: team && team.color1, color2: team && team.color2, style: team && team.jersey};
}
function traitsHTML(player, detailed){
  const list = (player && player.traitsDetail) || [];
  if (!list.length) return '';
  return `<span class="traits">${list.map(tr =>
    `<span class="trait" title="${esc(lang === 'fr' ? (tr.descFr || '') : (tr.descEn || ''))}">${esc(lang === 'fr' ? tr.fr : tr.en)}</span>`).join('')}</span>` +
    (detailed ? `<ul class="traitlist">${list.map(tr =>
      `<li><strong>${esc(lang === 'fr' ? tr.fr : tr.en)}</strong> — ${esc(lang === 'fr' ? (tr.descFr || '') : (tr.descEn || ''))}</li>`).join('')}</ul>` : '');
}
const potentialLabel = player =>
  (player && player.potentialEstimate && player.potentialEstimate.label) ||
  (player && player.potential != null ? String(player.potential) : '—');
function formCurveSVG(player){
  const hist = ((player && player.formHistory) || []).filter(h => h.form != null);
  if (hist.length < 2) return `<svg class="formcurve ghost" viewBox="0 0 520 130" role="img" aria-label="${esc(t('formCurveEmpty'))}">
    ${[25,50,75].map(v => `<line x1="26" y1="${112 - v * .94}" x2="494" y2="${112 - v * .94}" class="fc-grid"/>`).join('')}
    <polyline points="26,82 120,64 214,74 308,48 402,58 494,40" fill="none" stroke="rgba(230,198,90,.45)" stroke-width="3" stroke-dasharray="7 7" stroke-linecap="round"/>
    <polyline points="26,94 140,86 260,90 380,72 494,78" fill="none" stroke="rgba(74,127,201,.45)" stroke-width="2" stroke-dasharray="5 6" stroke-linecap="round"/>
  </svg><p class="muted small">${t('formCurveEmpty')}</p>`;
  const W = 520, H = 130, pad = 26;
  const xs = i => pad + i * (W - 2 * pad) / (hist.length - 1);
  const ys = v => H - 18 - (Math.max(0, Math.min(100, v)) / 100) * (H - 36);
  const line = key => hist.map((h, i) => `${xs(i).toFixed(1)},${ys(h[key] != null ? h[key] : h.form).toFixed(1)}`).join(' ');
  return `<svg class="formcurve" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('formCurve'))}">
    ${[25,50,75].map(v => `<line x1="${pad}" y1="${ys(v)}" x2="${W - pad}" y2="${ys(v)}" class="fc-grid"/><text x="2" y="${ys(v) + 4}" class="fc-lab">${v}</text>`).join('')}
    <polyline points="${line('morale')}" class="fc-morale" fill="none"/>
    <polyline points="${line('form')}" class="fc-form" fill="none"/>
    ${hist.map((h, i) => `<circle cx="${xs(i)}" cy="${ys(h.form)}" r="3.5" class="fc-dot"><title>${t('form')} ${Math.round(h.form)} · ${t('morale')} ${h.morale != null ? Math.round(h.morale) : '—'}${h.rating != null ? ' · ' + t('rating') + ' ' + h.rating : ''}</title></circle>`).join('')}
  </svg>
  <p class="muted small"><span class="gold">—</span> ${t('form')} · <span class="fc-morale-lab">—</span> ${t('morale')} · ${hist.length} ${t('matchesPlayed').toLowerCase()}</p>`;
}

/* ================= SVG : visage déterministe ================= */
function faceSVG(seed, size, colors){
  let h = 2166136261;
  const str = String(seed == null ? '0' : seed);
  for (let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  const rnd = () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) % 1000) / 1000; };
  const skins = ['#f2c9a4','#e8b48c','#d69a6d','#b97a4e','#8d5a33','#6b4023'];
  const hairs = ['#191512','#2e2118','#4a3220','#6e4f2a','#8a6a3b','#b5a642','#3a3a3a','#7a2d1d'];
  const skin = skins[Math.floor(rnd() * skins.length)];
  const hair = hairs[Math.floor(rnd() * hairs.length)];
  const hairStyle = Math.floor(rnd() * 4);       // 0 court, 1 rasé, 2 mi-long, 3 crête
  const beard = rnd() < 0.45;
  const browY = 40 + rnd() * 3, eyeGap = 13 + rnd() * 3, jaw = 26 + rnd() * 5;
  const w = size || 44;
  let hairPath = '';
  if (hairStyle === 0) hairPath = `<path d="M24 42 Q22 16 50 15 Q78 16 76 42 Q72 27 50 26 Q28 27 24 42Z" fill="${hair}"/>`;
  else if (hairStyle === 1) hairPath = `<path d="M25 38 Q24 17 50 16 Q76 17 75 38 Q70 24 50 23 Q30 24 25 38Z" fill="${hair}" opacity=".55"/>`;
  else if (hairStyle === 2) hairPath = `<path d="M22 58 Q18 14 50 13 Q82 14 78 58 L70 58 Q74 28 50 26 Q26 28 30 58Z" fill="${hair}"/>`;
  else hairPath = `<path d="M38 30 Q40 8 52 7 Q62 9 62 30 Q50 22 38 30Z" fill="${hair}"/>`;
  const beardPath = beard ? `<path d="M30 62 Q32 ${84 + jaw * 0.2} 50 86 Q68 ${84 + jaw * 0.2} 70 62 Q66 78 50 79 Q34 78 30 62Z" fill="${hair}" opacity=".9"/>` : '';
  const bg1 = esc((colors && colors[0]) || '#232f4f'), bg2 = esc((colors && colors[1]) || '#141d33');
  const fid = 'fc' + (++svgUid);
  return `<svg class="face" width="${w}" height="${w}" viewBox="0 0 100 100" role="img" aria-hidden="true">
    <defs><radialGradient id="${fid}" cx=".5" cy=".34" r=".85">
      <stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></radialGradient>
    <radialGradient id="${fid}s" cx=".42" cy=".36" r=".8">
      <stop offset="0" stop-color="${skin}"/><stop offset="1" stop-color="${skin}" stop-opacity=".82"/></radialGradient></defs>
    <rect width="100" height="100" fill="url(#${fid})"/>
    <ellipse cx="50" cy="96" rx="34" ry="7" fill="rgba(0,0,0,.38)"/>
    <path d="M12 100 Q18 80 50 79 Q82 80 88 100Z" fill="${bg1}"/>
    <path d="M12 100 Q18 80 50 79 Q82 80 88 100" fill="none" stroke="${bg2}" stroke-width="3"/>
    <path d="M38 82 Q50 90 62 82 L62 100 L38 100Z" fill="${bg2}" opacity=".8"/>
    <rect x="43" y="70" width="14" height="15" rx="4" fill="${skin}"/>
    <ellipse cx="50" cy="50" rx="26" ry="32" fill="url(#${fid}s)"/>
    <ellipse cx="24" cy="52" rx="4" ry="7" fill="${skin}"/><ellipse cx="76" cy="52" rx="4" ry="7" fill="${skin}"/>
    ${beardPath}
    <path d="M${50 - eyeGap - 6} ${browY} h11 M${50 + eyeGap - 5} ${browY} h11" stroke="${hair}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="${50 - eyeGap}" cy="50" r="2.6" fill="#1c1712"/><circle cx="${50 + eyeGap}" cy="50" r="2.6" fill="#1c1712"/>
    <path d="M50 52 L47 63 Q50 65 53 63" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2" stroke-linecap="round"/>
    <path d="M42 72 Q50 76 58 72" fill="none" stroke="rgba(0,0,0,.5)" stroke-width="2.5" stroke-linecap="round"/>
    ${hairPath}
  </svg>`;
}

/* Portrait encadré : fond club, code pays en coin, badge de fonction staff. */
function portraitHTML(seed, size, colors, nat, roleBadge){
  const w = size || 46;
  return `<span class="portrait" style="width:${w}px;height:${w}px">${faceSVG(seed, w, colors)}
    ${nat ? `<span class="portrait-nat">${esc(String(nat).slice(0, 3).toUpperCase())}</span>` : ''}
    ${roleBadge ? `<span class="portrait-role">${esc(roleBadge)}</span>` : ''}</span>`;
}
const clubColors = () => state && state.club ? [state.club.color1, state.club.color2] : null;
/* Désaturation vers le gris (couleurs adverses du direct, point 1 audit 2). */
function desaturate(hex, keep){
  const m = /^#([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
  const mix = v => Math.round(gray + (v - gray) * (keep == null ? 0.7 : keep));
  return '#' + [mix(r), mix(g), mix(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}
/* État vide illustré (point 14 audit 2) : ligne or, phrase, action. */
const EMPTY_ICONS = {
  trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  feather:'<path d="M20 4c-6 0-12 6-13 13l-2 3M20 4c1 7-4 13-11 13M7 17L17 7"/>',
  hands:'<path d="M8 12l3.5 3.5a2 2 0 0 0 3 0L18 12M3 9l4-3 5 5M21 9l-4-3-5 5M7 15l-2 6M17 15l2 6"/>',
  ball:'<circle cx="12" cy="12" r="9"/><path d="M3 12c4-3 14-3 18 0M7 4c3 5 3 11 0 16M17 4c-3 5-3 11 0 16"/>',
};
function emptyStateHTML(kind, text, actionLabel, actionAttr){
  return `<div class="empty-state">
    <svg class="empty-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${EMPTY_ICONS[kind] || EMPTY_ICONS.ball}</svg>
    <p>${esc(text)}</p>
    ${actionLabel ? `<button class="btn sm" ${actionAttr || ''}>${esc(actionLabel)}</button>` : ''}
  </div>`;
}
/* Emblème Net Ascent : filet en marches ascendantes (bandeau blanc, mailles
   or sur graphite), ballon doré au sommet de la dernière marche. */
function netAscentSVG(size){
  const w = size || 180;
  const steps = [[10,64],[32,50],[54,36],[76,22]]; /* [x, y du bandeau], marche de 22, base y=82 */
  let g = '';
  steps.forEach((s, i) => {
    const x = s[0], y = s[1];
    g += `<rect x="${x}" y="${y}" width="22" height="${82 - y}" fill="rgba(201,162,39,${(0.14 + i * 0.1).toFixed(2)})" stroke="rgba(230,198,90,.55)" stroke-width="1.5"/>`;
    g += `<rect x="${x}" y="${y}" width="22" height="4" fill="${i === steps.length - 1 ? '#e6c65a' : '#f5f7ff'}"/>`;
    for (let mx = x + 7; mx < x + 22; mx += 7)
      g += `<path d="M${mx} ${y + 4}V82" stroke="rgba(230,198,90,.45)" stroke-width="1"/>`;
    for (let my = y + 13; my < 82; my += 9)
      g += `<path d="M${x} ${my}H${x + 22}" stroke="rgba(230,198,90,.45)" stroke-width="1"/>`;
  });
  g += '<circle cx="87" cy="11" r="9" fill="#e6c65a" stroke="#fff7dd" stroke-width="1.5"/>'
     + '<path d="M79 6Q87 11 95 6M80 16Q87 11 94 16" fill="none" stroke="#0d1220" stroke-width="1.4"/>';
  return `<svg class="net-emblem" width="${w}" height="${w * 0.82}" viewBox="0 0 112 92" role="img" aria-hidden="true">${g}</svg>`;
}
const logoSVG = netAscentSVG(30);


/* ================= libellés d'événements (upcomingEvents) ================= */
function eventLabel(ev){
  const st = state || {};
  if (ev.type === 'league') return `${t('evLeague')} · ${t('matchday')} ${st.matchday}/18`;
  if (ev.type === 'cup') return `${t('evCup')} · ${(st.cup && st.cup.roundName) || ''}${st.cup && st.cup.opponent ? ' ' + t('vs') + ' ' + st.cup.opponent.name : ''}`;
  if (ev.type === 'continental1' || ev.type === 'continental2')
    return `${t(ev.type === 'continental1' ? 'evCont1' : 'evCont2')} · ${(st.continental && st.continental.stageLabel) || ''}${st.continental && st.continental.opponent ? ' ' + t('vs') + ' ' + st.continental.opponent.name : ''}`;
  if (ev.type === 'playoff') return `${st.playoff && st.playoff.kind === 'promotion' ? t('playoffPromotion') : t('playoffMaintien')}${st.playoff && st.playoff.opponent ? ' ' + t('vs') + ' ' + st.playoff.opponent.name : ''}`;
  return t('evFriendly');
}
const EVENT_UTC_HOUR = {league:'19h00 UTC', cup:'13h00 UTC', continental1:'16h00 UTC', continental2:'16h00 UTC', playoff:'13h00 UTC'};

/* ================= notifications locales (Capacitor, gardées) =================
   Plugin @capacitor/local-notifications (compatible Capacitor 9), accédé
   uniquement par feature-detection : sur le web / en test, tout est no-op
   propre et l'UI affiche « non disponibles ». Permission demandée au bon
   moment (fin de l'onboarding ou bouton dans les réglages), jamais au boot.
   Programmation : 30 min avant chaque coup d'envoi de upcomingEvents
   (coupe 13h, continental 16h, ligue 19h, barrage 13h UTC) ; les anciens
   rappels à nous sont annulés avant reprogrammation (plage d'ids réservée).
   Alarmes NON exactes (isExactNotification:false, allowWhileIdle:false) :
   aucune permission d'alarme exacte demandée, rappel approximatif assumé. */
const NOTIF_ID_BASE = 770000000, NOTIF_ID_RANGE = 1000000;
let notifState = {supported: false, permission: 'unknown', scheduled: 0};
let notifLastSchedule = 0;
function notifPlugin(){
  try {
    const cap = window.Capacitor;
    if (!cap) return null;
    if (cap.Plugins && cap.Plugins.LocalNotifications) return cap.Plugins.LocalNotifications;
    if (typeof cap.registerPlugin === 'function') return cap.registerPlugin('LocalNotifications');
  } catch(e){}
  return null;
}
function notificationPlan(st){
  const now = Date.now();
  return ((st && st.upcomingEvents) || [])
    .filter(ev => ev.date && new Date(ev.date).getTime() > now + 2 * 60 * 1000)
    .map(ev => {
      const kickoff = new Date(ev.date).getTime();
      let at = kickoff - 30 * 60 * 1000;
      if (at <= now + 60 * 1000) at = now + 60 * 1000; // coup d'envoi proche : rappel dans 1 min
      let h = 0; const key = ev.type + '|' + ev.date;
      for (let i = 0; i < key.length; i++) h = (Math.imul(h, 31) + key.charCodeAt(i)) >>> 0;
      return {
        id: NOTIF_ID_BASE + (h % NOTIF_ID_RANGE),
        title: 'Net Ascent — ' + eventLabel(ev),
        body: `${t('kickoff')} : ${fmtDateTime(ev.date)} (${EVENT_UTC_HOUR[ev.type] || ''})`,
        at: new Date(at).toISOString(), kickoff: ev.date, type: ev.type,
      };
    })
    .concat(((st && st.watchlist) || [])
      .filter(w => w.endsAt && new Date(w.endsAt).getTime() > now + 2 * 60 * 1000)
      .map(w => {
        const ends = new Date(w.endsAt).getTime();
        let at = ends - 15 * 60 * 1000;
        if (at <= now + 60 * 1000) at = now + 60 * 1000;
        let h = 0; const key = 'watch|' + w.auctionId + '|' + w.endsAt;
        for (let i = 0; i < key.length; i++) h = (Math.imul(h, 31) + key.charCodeAt(i)) >>> 0;
        return {
          id: NOTIF_ID_BASE + (h % NOTIF_ID_RANGE),
          title: 'Net Ascent — ' + t('watchlistTitle'),
          body: `${w.playerName || ''} · ${t('alertEnding')} · ${fmtDateTime(w.endsAt)}`,
          at: new Date(at).toISOString(), kickoff: w.endsAt, type: 'watchlist',
        };
      }));
}
async function scheduleNotifications(opts){
  opts = opts || {};
  const plugin = notifPlugin();
  notifState.supported = !!plugin;
  if (!plugin) return {supported: false, permission: 'unsupported', scheduled: 0};
  try {
    let perm = await plugin.checkPermissions();
    let display = perm && (perm.display || perm.receive);
    if (display !== 'granted' && opts.request){
      perm = await plugin.requestPermissions();
      display = perm && (perm.display || perm.receive);
    }
    notifState.permission = display || 'unknown';
    if (display !== 'granted') return {supported: true, permission: notifState.permission, scheduled: 0};
    /* Annulation propre de nos anciens rappels, puis reprogrammation. */
    try {
      const pending = await plugin.getPending();
      const ours = ((pending && pending.notifications) || [])
        .filter(n => n.id >= NOTIF_ID_BASE && n.id < NOTIF_ID_BASE + NOTIF_ID_RANGE);
      if (ours.length) await plugin.cancel({notifications: ours.map(n => ({id: n.id}))});
    } catch(e){}
    const plan = notificationPlan(state);
    if (plan.length){
      await plugin.schedule({notifications: plan.map(n => ({
        id: n.id, title: n.title, body: n.body,
        isExactNotification: false, isExactMandatory: false,
        schedule: {at: new Date(n.at), allowWhileIdle: false},
        extra: {type: n.type, kickoff: n.kickoff},
      }))});
    }
    notifState.scheduled = plan.length;
    notifLastSchedule = Date.now();
    return {supported: true, permission: 'granted', scheduled: plan.length};
  } catch(e){
    return {supported: true, permission: notifState.permission, scheduled: 0, error: e && e.message};
  }
}
/* Reprogrammation opportuniste (sans demande de permission), throttlée. */
function refreshNotifications(){
  if (!state || Date.now() - notifLastSchedule < 5 * 60 * 1000) return;
  notifLastSchedule = Date.now();
  scheduleNotifications({request: false}).catch(() => {});
}

/* ================= onboarding / tutoriel guidé =================
   Premier lancement : création de club en étapes, puis tutoriel contextuel
   écran par écran (accueil, effectif, tactique + assistant proposé, amical
   guidé, marché, ligue/coupes, club). Bouton « Passer » partout, flag
   persistant localStorage : ne se relance pas ensuite ; relançable depuis
   Club > Réglages & aide. Les joueurs existants (partie sans flag) ne le
   voient pas : le flag est posé silencieusement au premier boot. */
const TUT_KEY = 'vp-onboarding-v1';
let tut = {active: false, step: 0, guided: false, doneSteps: {}};
let tutDelegate = null;
function tutFlag(){
  try { return JSON.parse(localStorage.getItem(TUT_KEY) || 'null'); } catch(e){ return null; }
}
function tutSetFlag(v){ try { localStorage.setItem(TUT_KEY, JSON.stringify(v)); } catch(e){} }
function tutSteps(){
  /* Chaque étape est soit une ACTION vérifiée (Suivant verrouillé tant
     qu'elle n'est pas faite, raison affichée), soit une INFO distinguée
     (badge Info, Suivant libre). La cible surlignée reste cliquable :
     l'encart compact se place à l'opposé de la cible. */
  return [
    {tab:'home',        title:t('tutWelcomeT'), text:t('tutWelcomeD'), sel:'[data-go="club"]', verify:'click', doText:t('tutDoClub')},
    {tab:'team', sub:'squad',    title:t('tutSquadT'),   text:t('tutSquadD'),   sel:'#view .player', verify:'click', doText:t('tutDoSquad')},
    {tab:'team', sub:'tactics',  title:t('tutTacticsT'), text:t('tutTacticsD'), sel:'#assistantBtn', action:'assistant', actionLabel:t('tutAssistant'), verify:'assistant', doText:t('tutDoAssistant')},
    {tab:'tournaments', sub:'matches', title:t('tutMatchT'), text:t('tutMatchD'), sel:'#playFriendly', action:'friendly', actionLabel:t('tutFriendly'), verify:'friendly', doText:t('tutDoFriendly')},
    {tab:'transfers', sub:'auctions', title:t('tutMarketT'), text:t('tutMarketD'), sel:'.auction-row', verify:'click', doText:t('tutDoMarket')},
    {tab:'tournaments', sub:'league', title:t('tutLeagueT'), text:t('tutLeagueD'), sel:'#lgDivision', verify:'change', doText:t('tutDoLeague')},
    {tab:'club', sub:'finances', title:t('tutClubT'),    text:t('tutClubD'), info:true, doText:t('tutDoInfo')},
  ];
}
function startTutorial(step){
  tut = {active: true, step: step || 0, guided: false, doneSteps: {}};
  tutSetFlag({done: false, step: tut.step});
  showTutStep();
}
function endTutorial(){
  if (tutDelegate){ document.removeEventListener('click', tutDelegate, true);
    document.removeEventListener('change', tutDelegate, true); tutDelegate = null; }
  tut = {active: false, step: 0, guided: false, doneSteps: {}};
  tutSetFlag({done: true});
  const ov = $('#tutorialOverlay'); if (ov) ov.remove();
  $$('.tut-highlight').forEach(el => el.classList.remove('tut-highlight'));
  /* Bon moment pour demander la permission de rappels : onboarding terminé. */
  scheduleNotifications({request: true}).catch(() => {});
  if (state && !match) render(); // fait apparaître le résumé d'absence en attente
}
function tutStepDone(st){
  return !!(st.info || (tut.doneSteps && tut.doneSteps[tut.step]));
}
function tutMarkDone(){
  if (!tut.doneSteps) tut.doneSteps = {};
  if (tut.doneSteps[tut.step]) return;
  tut.doneSteps[tut.step] = true;
  const ov = $('#tutorialOverlay');
  if (!ov) return;
  const next = $('#tutNext', ov);
  if (next){ next.disabled = false; next.classList.add('tut-ready'); }
  const status = $('#tutStatus', ov);
  if (status){ status.textContent = '✓ ' + t('tutDone'); status.className = 'tut-status done'; }
  const reason = $('#tutReason', ov);
  if (reason) reason.remove();
}
function showTutStep(){
  const steps = tutSteps();
  const st = steps[tut.step];
  if (!st){ endTutorial(); return; }
  tutSetFlag({done: false, step: tut.step});
  tab = st.tab; if (st.sub) sub[st.tab] = st.sub;
  /* Fermer les fiches ouvertes à l'étape précédente (joueur, enchère). */
  $$('.overlay').forEach(o => o.remove());
  render();
  $$('.tut-highlight').forEach(el => el.classList.remove('tut-highlight'));
  let ov = $('#tutorialOverlay');
  if (!ov){ ov = document.createElement('div'); ov.id = 'tutorialOverlay'; document.body.appendChild(ov); }
  const done = tutStepDone(st);
  ov.innerHTML = `<div class="tut-card" role="dialog" aria-label="${esc(st.title)}">
    <div class="tut-head">
      <div class="tut-progress">${steps.map((_, i) => `<span class="${i <= tut.step ? 'on' : ''}">${i + 1}</span>`).join('')}</div>
      <span class="tut-status ${done ? 'done' : st.info ? 'info' : 'todo'}" id="tutStatus">${done && !st.info ? '✓ ' + t('tutDone') : st.info ? t('tutInfo') : t('tutTodo')}</span>
    </div>
    <h3>${esc(st.title)}</h3>
    <p>${esc(st.text)}</p>
    <p class="tut-do">${st.info ? '' : '▸ '}${esc(st.doText || '')}</p>
    ${st.action ? `<button class="btn primary block sm" id="tutAction">${esc(st.actionLabel)}</button>` : ''}
    ${!done ? `<p class="tut-reason" id="tutReason">${t('tutNextLocked')}</p>` : ''}
    <div class="tut-btns">
      <button class="btn sm" id="tutSkip">${t('skipTutorial')}</button>
      ${tut.step > 0 ? `<button class="btn sm" id="tutBack">${t('back')}</button>` : ''}
      <button class="btn sm primary" id="tutNext" ${done ? '' : 'disabled'}>${tut.step === steps.length - 1 ? t('finishTutorial') : t('next')}</button>
    </div>
  </div>`;
  const target = st.sel ? $(st.sel) : null;
  const card = $('.tut-card', ov);
  /* Vérification par délégation : les vues se re-rendent en async et
     remplacent la cible ; l'action réelle reste détectée à coup sûr. */
  if (tutDelegate){ document.removeEventListener('click', tutDelegate, true);
    document.removeEventListener('change', tutDelegate, true); tutDelegate = null; }
  if (st.sel && (st.verify === 'click' || st.verify === 'change')){
    const stepAtStart = tut.step;
    tutDelegate = e => {
      if (!tut.active || tut.step !== stepAtStart) return;
      if (e.type !== (st.verify === 'change' ? 'change' : 'click')) return;
      if (e.target && e.target.closest && e.target.closest(st.sel)) tutMarkDone();
    };
    document.addEventListener('click', tutDelegate, true);
    document.addEventListener('change', tutDelegate, true);
  }
  if (target){
    target.classList.add('tut-highlight');
    try { target.scrollIntoView({block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth'}); } catch(e){}
    /* Encart à l'opposé de la cible pour ne jamais la masquer. */
    (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : fn => fn())(() => {
      const r = target.getBoundingClientRect();
      const vw = window.innerWidth, vh = window.innerHeight;
      card.classList.toggle('tut-right', r.left + r.width / 2 < vw / 2);
      card.classList.toggle('tut-left', r.left + r.width / 2 >= vw / 2);
      card.classList.toggle('tut-top', r.top + r.height / 2 > vh / 2);
      card.classList.toggle('tut-bottom', r.top + r.height / 2 <= vh / 2);
    });
    if (st.verify === 'click' || st.verify === 'change'){
      const evt = st.verify === 'change' ? 'change' : 'click';
      target.addEventListener(evt, () => tutMarkDone(), {once: true});
    }
  } else {
    card.classList.add('tut-right', 'tut-bottom');
  }
  /* Certaines vues se rechargent en async (marché, ligue) : cible absente
     au départ ou remplacée. Re-cibler tant que l'étape est active. */
  if (st.sel && (st.verify === 'click' || st.verify === 'change')){
    const stepAtStart = tut.step;
    const iv = setInterval(() => {
      if (!tut.active || tut.step !== stepAtStart || tutStepDone(st)){ clearInterval(iv); return; }
      const el = $(st.sel);
      if (el && !el.classList.contains('tut-highlight')){
        $$('.tut-highlight').forEach(x => x.classList.remove('tut-highlight'));
        el.classList.add('tut-highlight');
        if (!el.dataset.tutBound){
          el.dataset.tutBound = '1';
          el.addEventListener(st.verify === 'change' ? 'change' : 'click',
            () => tutMarkDone(), {once: true});
        }
      }
    }, 150);
  }
  $('#tutSkip', ov).onclick = () => { endTutorial(); tab = 'home'; render(); };
  const back = $('#tutBack', ov);
  if (back) back.onclick = () => { tut.step--; showTutStep(); };
  $('#tutNext', ov).onclick = () => {
    if (!tutStepDone(st)) return;
    if (tut.step >= steps.length - 1){ endTutorial(); tab = 'home'; render(); }
    else { tut.step++; showTutStep(); }
  };
  const act = $('#tutAction', ov);
  if (act) act.onclick = async () => {
    if (st.action === 'assistant'){
      try {
        const d = await post('/api/assistant');
        state = d.state; tac = null;
        toast(t('saved'), true);
        tutMarkDone();
        const btn = $('#tutAction', ov);
        if (btn) btn.disabled = true;
      } catch(e){}
    } else if (st.action === 'friendly'){
      tut.guided = true;
      if (!tut.doneSteps) tut.doneSteps = {};
      tut.doneSteps[tut.step] = true;
      const o = $('#tutorialOverlay'); if (o) o.remove();
      $$('.tut-highlight').forEach(el => el.classList.remove('tut-highlight'));
      startMatch('friendly');
    }
  };
  /* Assistant aussi via le bouton de la page tactique. */
  if (st.verify === 'assistant' && target)
    target.addEventListener('click', () => setTimeout(tutMarkDone, 600), {once: true});
  if (st.verify === 'friendly' && target)
    target.addEventListener('click', () => {
      tut.guided = true;
      if (!tut.doneSteps) tut.doneSteps = {};
      tut.doneSteps[tut.step] = true;
      const o = $('#tutorialOverlay'); if (o) o.remove();
      $$('.tut-highlight').forEach(el => el.classList.remove('tut-highlight'));
    }, {once: true});
}

/* ================= état global ================= */
let user = null;          // {username} | null
let state = null;         // game state | null
let countries = null;     // cache des 195 pays
let tab = 'home';
let sub = {club:null, team:null, tournaments:null, transfers:null}; /* null = menu du pôle */
let matchView = false;
let authMode = 'register';
let timers = [];
function clearTimers(){ timers.forEach(clearInterval); timers = []; }
function every(ms, fn){ const id = setInterval(fn, ms); timers.push(id); return id; }

const playerById = id => (state && state.squad || []).find(p => String(p.id) === String(id));
const countryName = code => {
  const c = (countries || []).find(x => x.code === code);
  return c ? (lang === 'fr' ? c.fr : c.en) : (code || '');
};
/* Drapeau emoji depuis le code ISO2 (indicateurs régionaux) + code pays :
   la nationalité d'un club doit se voir d'un coup d'œil, surtout en
   continentale où l'on soutient les clubs de son pays. */
function flagEmoji(code){
  const c = String(code || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(c)) return '🏳️';
  return String.fromCodePoint(...[...c].map(ch => 0x1F1E6 + ch.charCodeAt(0) - 65));
}
function countryChip(code, nameFr, nameEn){
  const name = lang === 'fr' ? (nameFr || countryName(code)) : (nameEn || countryName(code));
  const mine = state && state.club && code === state.club.country;
  return `<span class="country-chip${mine ? ' mine' : ''}" title="${esc(name)}">${flagEmoji(code)} ${esc(code || '')} · ${esc(name)}</span>`;
}
function clubCountryLine(club){
  if (!club || !club.country) return '';
  return countryChip(club.country, club.countryFr, club.countryEn);
}
async function loadCountries(){
  if (!countries){
    const d = await api('/api/countries');
    countries = d.countries || [];
  }
  return countries;
}
async function refreshState(){
  const d = await api('/api/state');
  state = d.state;
  return state;
}

function modeBadgeHTML(){
  const label = appMode === 'online' ? t('modeOnline') : appMode === 'offline' ? t('modeOffline') : t('modeLocal');
  const cls = appMode === 'online' ? 'badge gold' : appMode === 'offline' ? 'badge red' : 'badge';
  return `<span class="${cls}" id="modeBadge" title="${esc(appMode === 'online' ? t('sourceOnline') : appMode === 'offline' ? t('sourceOffline') : t('sourceLocal'))}">${label}</span>`;
}
function clubPosition(){
  const row = state && (state.standings || []).find(r => r.me);
  return row ? (row.pos || (state.standings.indexOf(row) + 1)) : null;
}
function nextEvent(){
  const evs = (state && state.upcomingEvents) || [];
  return evs.length ? evs[0] : (state && state.nextKickoff ? {type:'league', date: state.nextKickoff} : null);
}
/* ================= fonds de menus (SVG procédural embarqué) =================
   Aucun binaire, aucune URL externe : chaque pôle a sa scène graphite/or
   dessinée en SVG (motifs crowd/filet/fenêtres en <pattern>, silhouettes
   géométriques, projecteurs). Voile sombre en CSS (.menu-bg::after) pour
   la lisibilité ; écrans de données : même scène très atténuée (.bg-dim).
   Aucun texte dans les images, aucune animation. */
function menuArtSVG(kind){
  const id = 'bg-' + kind;
  const defs = `<defs>
    <linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1a2444"/><stop offset=".55" stop-color="#11182b"/>
      <stop offset="1" stop-color="#0d1220"/></linearGradient>
    <radialGradient id="${id}-glow" cx=".5" cy=".18" r=".75">
      <stop offset="0" stop-color="#e6c65a" stop-opacity=".38"/>
      <stop offset=".55" stop-color="#4a7fc9" stop-opacity=".10"/>
      <stop offset="1" stop-color="#0d1220" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}-floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#233457"/><stop offset="1" stop-color="#141d33"/></linearGradient>
    <pattern id="${id}-crowd" width="34" height="17" patternUnits="userSpaceOnUse">
      <circle cx="6" cy="6" r="3.2" fill="#8fa3cc" fill-opacity=".16"/>
      <circle cx="20" cy="5" r="3" fill="#c9a227" fill-opacity=".14"/>
      <circle cx="30" cy="8" r="2.8" fill="#5d6f9c" fill-opacity=".18"/>
      <circle cx="13" cy="13" r="3" fill="#e8ecf7" fill-opacity=".12"/>
      <circle cx="26" cy="14" r="2.6" fill="#7c8db5" fill-opacity=".14"/></pattern>
    <pattern id="${id}-mesh" width="26" height="26" patternUnits="userSpaceOnUse">
      <path d="M0 0H26M0 0V26" stroke="#eef1f8" stroke-opacity=".5" stroke-width="1.6"/></pattern>
    <filter id="${id}-soft" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.15"/></filter>
    <radialGradient id="${id}-vig" cx=".5" cy=".46" r=".78">
      <stop offset=".55" stop-color="#0d1220" stop-opacity="0"/>
      <stop offset="1" stop-color="#05080f" stop-opacity=".62"/></radialGradient>
    <pattern id="${id}-win" width="46" height="34" patternUnits="userSpaceOnUse">
      <rect x="5" y="5" width="34" height="22" fill="#e6c65a" fill-opacity=".16"/>
      <rect x="5" y="5" width="34" height="22" fill="none" stroke="#2a3554" stroke-width="2"/></pattern>
  </defs>`;
  const ball = (cx, cy, r, op) => `<g opacity="${op || .95}">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#e6c65a" stroke="#fff7dd" stroke-width="${Math.max(2, r / 14)}"/>
    <path d="M${cx - r} ${cy - r * .35}Q${cx} ${cy + r * .25} ${cx + r} ${cy - r * .35}
             M${cx - r * .8} ${cy + r * .55}Q${cx} ${cy - r * .1} ${cx + r * .8} ${cy + r * .55}
             M${cx - r * .25} ${cy - r}Q${cx + r * .35} ${cy} ${cx - r * .25} ${cy + r}"
      fill="none" stroke="#0d1220" stroke-opacity=".55" stroke-width="${Math.max(2, r / 16)}"/></g>`;
  const lights = (xs, y) => xs.map(x =>
    `<polygon points="${x - 14},${y} ${x + 14},${y} ${x + 190},720 ${x - 190},720" fill="#f5e7b8" fill-opacity=".09"/>
     <g fill="#fff7dd"><circle cx="${x - 16}" cy="${y}" r="7"/><circle cx="${x}" cy="${y - 8}" r="8"/><circle cx="${x + 16}" cy="${y}" r="7"/></g>`).join('');
  const stands = (y, h, op) => `<rect x="0" y="${y}" width="1280" height="${h}" fill="url(#${id}-crowd)" opacity="${op}"/>
    <rect x="0" y="${y + h}" width="1280" height="8" fill="#c9a227" fill-opacity=".35"/>`;
  const court = (top) => `<polygon points="240,720 1040,720 880,${top} 400,${top}" fill="url(#${id}-floor)"/>
    <polygon points="240,720 1040,720 880,${top} 400,${top}" fill="none" stroke="#eef1f8" stroke-opacity=".4" stroke-width="4"/>
    <path d="M640 ${top}V720M330 640H950M385 ${top + 58}H895" stroke="#eef1f8" stroke-opacity=".3" stroke-width="3"/>`;
  const net = (x, y, w, h, skew) => `<g transform="translate(${x} ${y}) skewY(${skew || 0})">
    <rect width="${w}" height="${h}" fill="url(#${id}-mesh)"/>
    <rect width="${w}" height="13" fill="#f5f7ff" fill-opacity=".9"/>
    <rect x="-7" y="-26" width="9" height="${h + 90}" fill="#2a3554"/>
    <rect x="${w - 2}" y="-26" width="9" height="${h + 90}" fill="#2a3554"/></g>`;
  let scene = '';
  if (kind === 'club'){
    /* Tribunes en gradins, banderoles unies, pylônes, façade vitrée. */
    scene = stands(88, 120, .8) + stands(228, 104, .62) + stands(352, 84, .45)
      + [180, 520, 860, 1120].map((x, i) =>
          `<rect x="${x}" y="150" width="150" height="196" fill="${i % 2 ? '#c9a227' : '#1d2742'}" fill-opacity="${i % 2 ? .34 : .8}" stroke="#e6c65a" stroke-opacity=".4" stroke-width="3"/>`).join('')
      + `<path d="M640 470l120 44v86c0 74-52 112-120 138-68-26-120-64-120-138v-86z" fill="#11182b" fill-opacity=".16" stroke="#c9a227" stroke-opacity=".55" stroke-width="6"/>`
      + ball(640, 585, 46, .8)
      + `<rect x="0" y="612" width="1280" height="108" fill="url(#${id}-win)" opacity=".8"/>`
      + lights([110, 1170], 62);
  } else if (kind === 'team'){
    /* Vestiaire : casiers, banc, maillots suspendus, ballon au sol. */
    const lockers = Array.from({length: 9}, (_, i) => {
      const x = 70 + i * 128;
      return `<rect x="${x}" y="150" width="108" height="380" rx="8" fill="#171f36" stroke="#2a3554" stroke-width="4"/>
        <path d="M${x + 22} 196h64M${x + 22} 216h64M${x + 22} 236h64" stroke="#4a5b86" stroke-width="6"/>
        <rect x="${x + 84}" y="330" width="9" height="58" rx="4" fill="#c9a227" fill-opacity=".8"/>`;
    }).join('');
    const jersey = (x, c1, c2) => `<path d="M${x} 250l44-26 30 18 40 34-30 30v128h-96V306l-30-30 40-34z"
        fill="${c1}" fill-opacity=".88" stroke="${c2}" stroke-width="5"/>
        <path d="M${x + 28} 434V306M${x + 62} 434V292" stroke="${c2}" stroke-opacity=".65" stroke-width="9"/>`;
    scene = `<polygon points="0,0 520,0 240,720 0,720" fill="#f5e7b8" fill-opacity=".05"/>`
      + lockers
      + `<rect x="40" y="556" width="1200" height="26" rx="8" fill="#3a2c14"/>
         <path d="M120 582v84M1160 582v84" stroke="#241b0c" stroke-width="20"/>`
      + jersey(250, '#c9a227', '#0d1220') + jersey(900, '#1d2742', '#e6c65a')
      + ball(640, 640, 52) + lights([640], 54);
  } else if (kind === 'tournaments'){
    /* Filet en gros plan, trophée doré, tribunes en bokeh, lignes de terrain. */
    scene = stands(56, 150, .55) + court(500)
      + net(120, 300, 1040, 190, -3)
      + `<g fill="#c9a227" fill-opacity=".92">
           <path d="M1010 118h150v52c0 62-34 102-75 102s-75-40-75-102z"/>
           <path d="M1010 138h-52c0 58 30 92 66 100M1160 138h52c0 58-30 92-66 100" fill="none" stroke="#c9a227" stroke-width="17"/>
           <rect x="1066" y="272" width="38" height="58"/><rect x="1018" y="330" width="134" height="26" rx="6"/></g>`
      + ball(238, 210, 86, .5) + lights([180, 640, 1100], 58);
  } else if (kind === 'transfers'){
    /* Bureau du marché : baie vitrée sur la salle, bureau, contrats, flèches d'échange. */
    scene = `<rect x="90" y="70" width="1100" height="400" fill="#101a30" stroke="#2a3554" stroke-width="6"/>
      <rect x="90" y="70" width="1100" height="400" fill="url(#${id}-crowd)" opacity=".5"/>
      <path d="M90 270h1100M365 70v400M640 70v400M915 70v400" stroke="#2a3554" stroke-width="8"/>`
      + net(430, 300, 420, 96, 0)
      + `<polygon points="150,720 1130,720 1010,560 270,560" fill="#1a1408"/>
         <rect x="270" y="540" width="740" height="28" rx="8" fill="#3a2c14"/>`
      + [430, 610, 790].map((x, i) =>
          `<g transform="rotate(${[-7, 3, 8][i]} ${x} 610)"><rect x="${x - 74}" y="548" width="148" height="118" rx="6" fill="#e8ecf7" fill-opacity=".92"/>
           <path d="M${x - 48} 584h96M${x - 48} 606h96M${x - 48} 628h62" stroke="#5d6f9c" stroke-width="7"/>
           <path d="M${x - 48} 650q24-18 44 0t44-6" fill="none" stroke="#c9a227" stroke-width="6"/></g>`).join('')
      + `<path d="M300 470h300M548 438l58 32-58 32M980 520H680M732 488l-58 32 58 32" fill="none" stroke="#e6c65a" stroke-opacity=".8" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>`
      + ball(1085, 618, 44) + lights([640], 52);
  } else {
    /* Accueil : la salle entière, terrain central, filet, marches ascendantes. */
    scene = stands(70, 132, .75) + stands(216, 88, .5) + court(430)
      + net(300, 372, 680, 128, 0)
      + [0, 1, 2, 3].map(i =>
          `<rect x="${52 + i * 62}" y="${612 - i * 66}" width="56" height="${108 + i * 66}" fill="#c9a227" fill-opacity="${.1 + i * .09}" stroke="#e6c65a" stroke-opacity=".4" stroke-width="3"/>
           <rect x="${52 + i * 62}" y="${612 - i * 66}" width="56" height="9" fill="${i === 3 ? '#e6c65a' : '#f5f7ff'}" fill-opacity=".9"/>`).join('')
      + ball(1052, 300, 74, .32) + lights([150, 490, 790, 1130], 56);
  }
  return `<svg class="menu-art" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    ${defs}<rect width="1280" height="720" fill="url(#${id}-sky)"/>
    <g opacity=".86" filter="url(#${id}-soft)">${scene}</g>
    <rect width="1280" height="720" fill="url(#${id}-glow)"/>
    <rect width="1280" height="720" fill="url(#${id}-vig)"/></svg>`;
}
function backdropHTML(kind, dim){
  const k = ['home','club','team','tournaments','transfers'].includes(kind) ? kind : 'home';
  return `<div class="menu-bg bg-${k}${dim ? ' bg-dim' : ''}" data-bg="${k}" aria-hidden="true">${menuArtSVG(k)}</div>`;
}
function backBtnHTML(){
  return `<button class="backbtn" id="navBack" aria-label="${esc(t('back'))}">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
    <span>${t('back')}</span></button>`;
}
/* Coquille d'écran : fond de menu + bouton retour discret en coin (jamais
   de bannière permanente) + zone de contenu défilante. */
function setShell(kind, inner, opts){
  opts = opts || {};
  const app = $('#app');
  app.className = opts.back ? 'has-back' : '';
  app.innerHTML = backdropHTML(kind, opts.dim) + (opts.back ? backBtnHTML() : '')
    + `<main id="view" class="${opts.noAnim ? '' : 'view-enter'}${opts.noScroll ? ' no-scroll' : ''}">${inner}</main>`;
  const bb = $('#navBack');
  if (bb) bb.onclick = () => handleBack();
  $$('[data-empty-go]').forEach(b => b.onclick = () => {
    const dest = {auctions: ['transfers','auctions'], league: ['tournaments','league'],
      matches: ['tournaments','matches'], managers: null}[b.dataset.emptyGo];
    if (dest) go(dest[0], dest[1]);
    else { const el = $('#managerRankingCard'); if (el) el.scrollIntoView({behavior: 'smooth'}); }
  });
  syncHistory();
}
function bindLang(){
  const lb = $('#langBtn');
  if (lb) lb.onclick = () => {
    lang = lang === 'fr' ? 'en' : 'fr';
    localStorage.setItem('vp-lang', lang);
    document.documentElement.lang = lang;
    render();
  };
}
function brandHeadHTML(){
  return `<div class="screenhead">
    <div class="logo">${logoSVG}<span>Net <em>Ascent</em></span></div>
    ${modeBadgeHTML()}<div class="spacer"></div>
    <button class="iconbtn" id="langBtn" aria-label="${esc(t('language'))}">${lang === 'fr' ? 'EN' : 'FR'}</button>
  </div>`;
}

/* ================= navigation par retour =================
   Hiérarchie : accueil -> menu du pôle -> page précise ; le direct est
   une feuille qu'on quitte sans l'interrompre. Trois entrées, même
   logique goBack() : bouton retour visible, retour navigateur/geste
   (historique pushState/popstate), bouton retour Android via le plugin
   Capacitor App (@capacitor/app, feature-detection comme les
   notifications). iOS : pas de retour matériel, le bouton visible et le
   geste d'historique du navigateur couvrent le besoin. À l'accueil,
   retour = sortie de l'app (Android) / rien (web). */
let navDepth = 0, navRouteKey = null, applyingHistory = false;
let dismissedLiveId = null;      /* direct quitté volontairement : ne pas y replonger tout seul */
let matchReturn = {tab: 'home', sub: null};
function routeKey(){
  if (bootScreen) return 'boot:' + bootScreen;
  if (!state || !state.club) return 'create:' + ((clubDraft && clubDraft.step) || 0);
  if (matchView && match) return 'match:' + (match.id || match.type || 'live');
  return tab + (SUBS[tab] && sub[tab] ? '/' + sub[tab] : '');
}
function syncHistory(){
  try {
    const key = routeKey();
    if (key === navRouteKey) return;
    const first = navRouteKey === null;
    navRouteKey = key;
    if (first){ history.replaceState({vp: key, depth: 0}, ''); return; }
    if (applyingHistory) return;
    navDepth++;
    history.pushState({vp: key, depth: navDepth}, '');
  } catch(e){ /* historique indisponible : le bouton visible reste */ }
}
function applyRoute(key){
  if (!key) return;
  if (key.startsWith('match:')){
    if (match && !matchReport){ matchView = true; renderMatch(); }
    return;
  }
  const parts = key.split('/');
  if (!['home','club','team','tournaments','transfers'].includes(parts[0])) return;
  tab = parts[0];
  if (SUBS[tab]) sub[tab] = parts[1] && SUBS[tab].some(([id]) => id === parts[1]) ? parts[1] : null;
  matchView = false;
  render();
}
/* Quitter le direct sans l'interrompre : la boucle d'affichage s'arrête,
   le match (officiel temps réel ou amical) continue côté moteur et se
   reprend par le bouton Direct de l'accueil / de Tournois. */
function leaveMatch(){
  stopMatchLoop();
  if (match && match.replay){
    match = null; matchReport = null; replayState = null;
  } else if (match){
    dismissedLiveId = match.id || match.type;
  }
  matchView = false;
  tab = matchReturn.tab || 'home';
  if (SUBS[tab]) sub[tab] = matchReturn.sub || null;
  render();
}
function goBack(){
  const ovs = $$('.overlay');
  if (ovs.length){
    const top = ovs[ovs.length - 1];
    const close = $('#absenceClose', top) || $('#closeSheet', top)
      || $('#closeCompare', top) || $('#closeAnalysis', top);
    if (close) close.click(); else top.remove();
    return true;
  }
  if (matchView && match){
    if (matchReport){
      const bb = $('#backBtn');
      if (bb){ bb.click(); return true; }
    }
    leaveMatch();
    return true;
  }
  if (tut.active){
    if (tut.step > 0){ tut.step--; showTutStep(); return true; }
    return false;
  }
  if (bootScreen) return false;
  if (!state || !state.club){
    if (clubDraft && clubDraft.step > 0){
      clubDraft.step--; renderCreateClub(); return true;
    }
    return false;
  }
  if (tab !== 'home' && SUBS[tab] && sub[tab]){
    sub[tab] = null; render(); return true;
  }
  if (tab !== 'home'){ tab = 'home'; render(); return true; }
  return false;
}
function handleBack(){
  if (navDepth > 0){
    try { history.back(); return true; } catch(e){ /* repli direct */ }
  }
  return goBack();
}
function appPlugin(){
  try {
    const cap = window.Capacitor;
    if (!cap) return null;
    if (cap.Plugins && cap.Plugins.App) return cap.Plugins.App;
    if (typeof cap.registerPlugin === 'function') return cap.registerPlugin('App');
  } catch(e){}
  return null;
}
(function initBackNavigation(){
  window.addEventListener('popstate', e => {
    const st = e.state;
    if (!st || st.vp == null || typeof st.depth !== 'number') return;
    if (st.depth < navDepth){
      navDepth = st.depth;
      applyingHistory = true;
      const handled = goBack();
      applyingHistory = false;
      /* Fermeture de modale / pas de tutoriel : la route n'a pas changé,
         on restaure l'entrée d'historique consommée. */
      if (handled && routeKey() === navRouteKey){
        navDepth++;
        try { history.pushState({vp: navRouteKey, depth: navDepth}, ''); } catch(err){}
      }
    } else if (st.depth > navDepth){
      navDepth = st.depth;
      applyingHistory = true;
      applyRoute(st.vp);
      applyingHistory = false;
    }
  });
  const plugin = appPlugin();
  if (plugin && typeof plugin.addListener === 'function'){
    plugin.addListener('backButton', () => {
      if (!handleBack() && typeof plugin.exitApp === 'function') plugin.exitApp();
    });
  }
})();
/* Match en cours reprenable (bouton Direct), quel que soit l'écran. */
function liveInfo(){
  if (match && !matchReport && !match.replay) return match;
  const official = liveOfficialMatch();
  if (official) return official;
  const lm = state && state.liveMatch;
  return lm && !lm.done ? lm : null;
}
function enterLive(){
  const m = liveInfo();
  if (m) enterMatch(m, true);
}
function liveBtnHTML(id){
  return liveInfo()
    ? `<button class="btn primary livebtn" id="${id}"><span class="livedot"></span>${t('liveNow')}</button>`
    : '';
}
function bindLiveBtn(id){
  const b = document.getElementById(id);
  if (b) b.onclick = () => enterLive();
}

/* ================= compte en ligne : écrans dédiés ================= */
async function loadLocalGame(){
  setPreferLocal(true);
  appMode = 'local';
  bootScreen = null;
  try {
    const me = await window.VPLocalAPI.handle('/api/me', {});
    user = me.user; state = me.state;
  } catch(e){ user = {username: 'Manager'}; state = null; }
  if (state) loadCountries().catch(() => {});
}
function privacyHTML(){
  return `<div class="card" id="privacyCard"><h2>${t('privacyTitle')}</h2>
    <p class="small">${t('privacyLocal')}</p>
    <p class="small" style="margin-top:var(--s8)">${t('privacyOnline')}</p>
    <p class="small" style="margin-top:var(--s8)">${t('privacyVisibility')}</p>
    <p class="small" style="margin-top:var(--s8)">${t('privacyDelete')}</p>
    <p class="muted small" style="margin-top:var(--s8)">${t('privacyContact')}</p>
  </div>`;
}
function accountFormHTML(prefix){
  return `<label class="f"><span>${t('username')}</span>
      <input type="text" id="${prefix}Username" maxlength="24" autocomplete="username"></label>
    <label class="f"><span>${t('password')}</span>
      <input type="password" id="${prefix}Password" maxlength="128" autocomplete="current-password"></label>
    <p class="muted small" style="margin-bottom:var(--s13)">${t('passwordHint')}</p>
    <div class="row">
      <button class="btn primary" id="${prefix}Login" style="flex:1">${t('login')}</button>
      <button class="btn" id="${prefix}Register" style="flex:1">${t('register')}</button>
    </div>`;
}
async function afterAuth(data){
  accountUser = data.user;
  appMode = 'online';
  bootScreen = null;
  if (data.state){
    user = data.user; state = data.state; tab = 'home';
    loadCountries().catch(() => {});
    render();
    scheduleNotifications({request: false}).catch(() => {});
    return;
  }
  user = data.user; state = null;
  if (localSave()){ bootScreen = 'migrate'; render(); return; }
  render(); /* création de club en ligne */
}
function bindAccountForm(prefix){
  const submit = async path => {
    if (!serverUrl()){ toast(t('serverD')); const input = $('#serverUrlInput'); if (input) input.focus(); return; }
    setPreferLocal(false);
    const username = $('#' + prefix + 'Username').value.trim();
    const password = $('#' + prefix + 'Password').value;
    try {
      const data = await post(path, {username, password});
      await afterAuth(data);
    } catch(e){ /* message déjà affiché par la couche api */ }
  };
  const login = $('#' + prefix + 'Login');
  const register = $('#' + prefix + 'Register');
  if (login) login.onclick = () => submit('/api/login');
  if (register) register.onclick = () => submit('/api/register');
}
function renderAccount(){
  setShell('home', `${brandHeadHTML()}
  <div class="card" id="accountCard"><h2>${t('accountTitle')} · ${t('modeOnline')}</h2>
    <p class="muted small" style="margin-bottom:var(--s13)">${t('serverD')}</p>
    <p class="small" style="margin-bottom:var(--s13)">${t('loginFirst')}</p>
    ${accountFormHTML('acc')}
    <button class="btn block" id="stayLocalBtn" style="margin-top:var(--s13)">${t('stayLocal')}</button>
  </div>
  ${privacyHTML()}`);
  bindLang();
  bindAccountForm('acc');
  $('#stayLocalBtn').onclick = async () => { await loadLocalGame(); render(); };
}
function renderOffline(){
  setShell('home', `${brandHeadHTML()}
  <div class="card" id="offlineCard"><h2>${t('offlineTitle')}</h2>
    <p class="small" style="margin-bottom:var(--s13)">${t('offlineD')}</p>
    <p class="muted small" style="margin-bottom:var(--s13)">${t('sourceOffline')}</p>
    <button class="btn primary block" id="retryBtn">${t('retry')}</button>
    <button class="btn block" id="stayLocalBtn" style="margin-top:var(--s8)">${t('stayLocal')}</button>
  </div>`);
  bindLang();
  $('#retryBtn').onclick = () => boot();
  $('#stayLocalBtn').onclick = async () => { await loadLocalGame(); render(); };
}
function renderMigrate(){
  const local = localSave();
  const clubName = local && local.club ? local.club.name : '';
  setShell('home', `${brandHeadHTML()}
  <div class="card" id="migrateCard"><h2>${t('migrateTitle')}</h2>
    <p class="small" style="margin-bottom:var(--s13)">${tpl(t('migrateD'), {club: esc(clubName)})}</p>
    <p class="muted small" style="margin-bottom:var(--s13)">${t('accountNoClub')}</p>
    <button class="btn primary block" id="migrateBtn">${t('migrateBtn')}</button>
    <button class="btn block" id="createOnlineBtn" style="margin-top:var(--s8)">${t('createOnlineClub')}</button>
    <button class="btn block" id="stayLocalBtn" style="margin-top:var(--s8)">${t('stayLocal')}</button>
    <div id="migrateAdjustments"></div>
  </div>
  ${privacyHTML()}`);
  bindLang();
  $('#migrateBtn').onclick = async () => {
    try {
      const data = await post('/api/migrate-local', {local: localSave()});
      state = data.state; bootScreen = null; tab = 'home';
      toast(t('migrateDone'), true);
      if (data.adjustments && data.adjustments.length){
        $('#migrateAdjustments').innerHTML =
          `<ul class="news" style="margin-top:var(--s13)">${data.adjustments.map(a => `<li>${esc(a)}</li>`).join('')}</ul>
           <button class="btn primary block" id="migrateContinue" style="margin-top:var(--s13)">${t('next')}</button>`;
        $('#migrateContinue').onclick = () => render();
        return;
      }
      render();
    } catch(e){ /* message déjà affiché ; partie locale intacte */ }
  };
  $('#createOnlineBtn').onclick = () => { bootScreen = null; state = null; render(); };
  $('#stayLocalBtn').onclick = async () => { await loadLocalGame(); render(); };
}

/* ================= écran 2 : création de club (onboarding en étapes) ================= */
let clubDraft = null;
async function renderCreateClub(){
  if (!countries){
    setShell('home', `${brandHeadHTML()}<div class="loading">${t('loading')}</div>`);
    bindLang();
    try { await loadCountries(); } catch(e){ return; }
  }
  if (!clubDraft) clubDraft = {name:'', country:'FR', color1:'#c9a227', color2:'#0d1220', jersey:0, step:0};
  const step = clubDraft.step || 0;
  const continents = [...new Set(countries.map(c => c.continent))];
  const cur = countries.find(c => c.code === clubDraft.country) || countries[0];
  if (cur) clubDraft.country = cur.code;
  const continent = cur ? cur.continent : continents[0];
  const inContinent = countries.filter(c => c.continent === continent)
    .sort((a, b) => (lang === 'fr' ? a.fr : a.en).localeCompare(lang === 'fr' ? b.fr : b.en));
  const stepsHead = `<div class="tut-progress cc-progress">${[0,1,2].map(i =>
    `<span class="${i <= step ? 'on' : ''}">${i + 1}</span>`).join('')}</div>
    <p class="muted small" style="text-align:center">${t('step')} ${step + 1}/3 · ${t('ccStep' + (step + 1))}</p>`;
  let body = '';
  if (step === 0){
    body = `<div class="grid2">
      <label class="f"><span>${t('continent')}</span>
        <select id="ccContinent">${continents.map(c => `<option value="${esc(c)}" ${c === continent ? 'selected' : ''}>${esc(continentName(c))}</option>`).join('')}</select></label>
      <label class="f"><span>${t('country')}</span>
        <select id="ccCountry">${inContinent.map(c => `<option value="${esc(c.code)}" ${c.code === clubDraft.country ? 'selected' : ''}>${esc(lang === 'fr' ? c.fr : c.en)} (${c.divisions} div.)</option>`).join('')}</select></label>
    </div>
    <p class="muted small">${t('fCountriesD')}</p>
    <button class="btn primary block" id="ccNext" style="margin-top:var(--s21)">${t('next')}</button>`;
  } else if (step === 1){
    body = `<label class="f"><span>${t('clubName')}</span>
      <input type="text" id="ccName" maxlength="32" placeholder="${t('clubNamePh')}" value="${esc(clubDraft.name)}"></label>
    <div class="grid2">
      <label class="f"><span>${t('color1')}</span>
        <span class="row"><input type="color" id="ccC1" value="${esc(clubDraft.color1)}">
        <input type="text" id="ccC1Hex" value="${esc(clubDraft.color1)}" maxlength="7" style="flex:1"></span></label>
      <label class="f"><span>${t('color2')}</span>
        <span class="row"><input type="color" id="ccC2" value="${esc(clubDraft.color2)}">
        <input type="text" id="ccC2Hex" value="${esc(clubDraft.color2)}" maxlength="7" style="flex:1"></span></label>
    </div>
    <label class="f"><span>${t('jerseyStyle')}</span></label>
    <div class="jerseys" id="ccJerseys">
      ${[0,1,2,3,4,5].map(j => `<button type="button" data-j="${j}" class="${clubDraft.jersey === j ? 'on' : ''}">${jerseySVG(clubDraft.color1, clubDraft.color2, j, 40)}${t('j' + j)}</button>`).join('')}
    </div>
    <div class="row" style="justify-content:center;margin:var(--s8) 0">
      <span id="ccPreview">${jerseySVG(clubDraft.color1, clubDraft.color2, clubDraft.jersey, 64)}</span>
    </div>
    <div class="row">
      <button class="btn" id="ccBack" style="flex:1">${t('back')}</button>
      <button class="btn primary" id="ccNext" style="flex:2">${t('next')}</button>
    </div>`;
  } else {
    body = `<div class="vs">
      <div>${jerseySVG(clubDraft.color1, clubDraft.color2, clubDraft.jersey, 64)}
        <div class="tn">${esc(clubDraft.name)}</div>
        <div class="muted small">${esc(countryName(clubDraft.country))} · ${t('j' + clubDraft.jersey)}</div></div>
    </div>
    <p class="muted small" style="margin-bottom:var(--s21)">${t('ccRecapD')}</p>
    <div class="row">
      <button class="btn" id="ccBack" style="flex:1">${t('back')}</button>
      <button class="btn primary" id="ccCreate" style="flex:2">${t('createBtn')}</button>
    </div>`;
  }
  setShell('home', `
  <div class="create-wrap">
    <div class="create-hero">${netAscentSVG(64)}<div class="create-brand">Net <em>Ascent</em></div>
      <button class="iconbtn" id="langBtn" aria-label="${esc(t('language'))}">${lang === 'fr' ? 'EN' : 'FR'}</button></div>
    <div class="card create-card">
      <div class="create-head"><h2>${t('createClub')}</h2>${stepsHead}</div>
      <div class="create-body">${body}</div>
    </div>
  </div>`);
  bindLang();
  const redrawJerseys = () => {
    $$('#ccJerseys button').forEach(b => {
      const j = Number(b.dataset.j);
      b.className = clubDraft.jersey === j ? 'on' : '';
      b.innerHTML = jerseySVG(clubDraft.color1, clubDraft.color2, j, 40) + t('j' + j);
    });
    const pv = $('#ccPreview');
    if (pv) pv.innerHTML = jerseySVG(clubDraft.color1, clubDraft.color2, clubDraft.jersey, 64);
  };
  const cont = $('#ccContinent');
  if (cont) cont.onchange = e => {
    const first = countries.find(c => c.continent === e.target.value);
    if (first) clubDraft.country = first.code;
    renderCreateClub();
  };
  const ctry = $('#ccCountry');
  if (ctry) ctry.onchange = e => { clubDraft.country = e.target.value; };
  const bindColor = (pick, hex, key) => {
    const pk = $(pick); if (!pk) return;
    pk.oninput = e => { clubDraft[key] = e.target.value; $(hex).value = e.target.value; redrawJerseys(); };
    $(hex).onchange = e => {
      const v = e.target.value.trim();
      if (/^#[0-9a-fA-F]{6}$/.test(v)){ clubDraft[key] = v; pk.value = v; redrawJerseys(); }
      else e.target.value = clubDraft[key];
    };
  };
  bindColor('#ccC1', '#ccC1Hex', 'color1');
  bindColor('#ccC2', '#ccC2Hex', 'color2');
  $$('#ccJerseys button').forEach(b => b.onclick = () => { clubDraft.jersey = Number(b.dataset.j); redrawJerseys(); });
  const back = $('#ccBack');
  if (back) back.onclick = () => { clubDraft.step = Math.max(0, step - 1); renderCreateClub(); };
  const next = $('#ccNext');
  if (next) next.onclick = () => {
    if (step === 0) clubDraft.country = $('#ccCountry').value;
    if (step === 1){
      clubDraft.name = $('#ccName').value.trim();
      if (clubDraft.name.length < 3 || clubDraft.name.length > 32){
        toast(lang === 'fr' ? 'Nom du club : 3 à 32 caractères' : 'Club name: 3 to 32 characters');
        $('#ccName').focus();
        return;
      }
    }
    clubDraft.step = Math.min(2, step + 1);
    renderCreateClub();
  };
  const create = $('#ccCreate');
  if (create) create.onclick = async () => {
    try {
      const d = await post('/api/club', {
        name: clubDraft.name, country: clubDraft.country,
        color1: clubDraft.color1, color2: clubDraft.color2, jersey: clubDraft.jersey,
      });
      state = d.state; clubDraft = null; tab = 'home'; tac = null;
      render();
      startTutorial(0); // onboarding guidé, une seule fois (flag persistant)
    } catch(e){}
  };
}

/* ================= écran 3 : jeu ================= */
const POLES = [
  ['club','tabClub','poleClubD','<path d="M12 3l8 4v5c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V7z"/>'],
  ['team','navTeam','poleTeamD','<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5M16 5.5a3.5 3.5 0 0 1 0 6M18.5 14.8c1.7.8 2.8 2.4 2.8 5.2"/>'],
  ['tournaments','navTournaments','poleTournamentsD','<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>'],
  ['transfers','navTransfers','poleTransfersD','<path d="M4 7h13M13 3l4 4-4 4M20 17H7M11 13l-4 4 4 4"/>']
];
const poleMeta = pole => POLES.find(([id]) => id === pole) || POLES[0];
const SUBS = {
  club: [['finances','subFinances'],['stadium','subStadium'],['staff','subStaff'],
         ['identity','subIdentity'],['social','subSocial'],['journal','subJournal'],['settings','subSettings']],
  team: [['squad','subSquad'],['tactics','subTactics'],['training','subTraining'],['academy','subAcademy']],
  tournaments: [['matches','subMatches'],['league','subLeague'],['cups','subCups'],
                ['stats','subStats'],['palmares','subPalmares']],
  transfers: [['auctions','subAuctions'],['watch','subWatch']],
};
const viewEl = () => $('#subview') || $('#view');
/* go(pole) ouvre le menu du pôle ; go(pole, page) ouvre directement la page. */
function go(pole, subpage){
  if (pole !== 'transfers') marketData = null;
  if (matchView) stopMatchLoop();
  tab = pole;
  if (SUBS[pole]) sub[pole] = subpage || null;
  matchView = false;
  render();
}
function subBadges(){
  return {
    watch: (state.watchlist || []).filter(w => (w.alerts || []).length).length,
    social: ((state.social || {}).requests || []).filter(r => r.direction === 'incoming' && r.status === 'pending').length,
  };
}
/* Menu d'un pôle : fond d'ambiance plein, grosses entrées vers ses pages.
   Retour ramène à l'accueil ; depuis une page, retour ramène ici. */
const SUB_ICONS = {
  finances:'<circle cx="12" cy="12" r="8"/><path d="M12 7v10M15 9.2c-.7-1-4.6-1.2-4.6 1.1 0 2.8 5.2 1.4 5.2 3.8 0 2.4-4.2 2.2-5.2.9"/>',
  stadium:'<path d="M4 18h16M6 18v-5h12v5M4 13l8-6 8 6M10 18v-4h4v4"/>',
  staff:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5M16 5.5a3.5 3.5 0 0 1 0 6"/>',
  identity:'<path d="M12 3l8 4v5c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V7z"/><circle cx="12" cy="11" r="3"/>',
  social:'<circle cx="8" cy="9" r="3"/><circle cx="17" cy="10" r="2.4"/><path d="M3 20c0-3 2.2-5 5-5s5 2 5 5M15.5 15.4c2.4.2 4.5 1.9 4.5 4.6"/>',
  journal:'<path d="M6 3h13v18H6zM9 8h7M9 12h7M9 16h5"/>',
  settings:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
  squad:'<circle cx="8" cy="8" r="3.2"/><circle cx="16.5" cy="9" r="2.6"/><path d="M2.5 20c0-3.4 2.5-5.4 5.5-5.4s5.5 2 5.5 5.4M15 15c2.8-.3 5.5 1.5 5.5 5"/>',
  tactics:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14M3 12h18"/><circle cx="8" cy="9" r="1.4"/><circle cx="16" cy="15" r="1.4"/>',
  training:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  academy:'<path d="M12 20v-7M12 13c0-4 3-7 8-7 0 5-3 8-8 7zM12 13c0-4-3-7-8-7 0 5 3 8 8 7z"/>',
  matches:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  league:'<path d="M5 20V9M12 20V4M19 20v-7M3 20h18"/>',
  cups:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  stats:'<path d="M4 20V12M9.5 20V6M15 20v-9M20.5 20V9"/>',
  palmares:'<circle cx="12" cy="9" r="5"/><path d="M9 13.5L7 21l5-2.6L17 21l-2-7.5"/>',
  auctions:'<path d="M14 4l6 6M12 6l6 6-3 3-6-6zM10 12L4 18l2 2 6-6"/>',
  watch:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
};
function subInfo(id){
  const n = a => (a || []).length;
  switch(id){
    case 'finances': return fmtMoney(state.budget);
    case 'stadium': return fmtNum((state.stadium || {}).capacity) + ' ' + t('places');
    case 'squad': return n(state.squad) + ' ' + t('player').toLowerCase() + 's';
    case 'academy': return n(((state.academy || {}).youths)) + ' / 3';
    case 'league': { const p = clubPosition(); return 'D' + state.club.division + (p ? ' · ' + p + (lang === 'fr' ? 'e' : '') : ''); }
    case 'watch': return String(n(state.watchlist));
    case 'social': { const n = subBadges().social; return n ? String(n) : t('friends'); }
    case 'auctions': return fmtMoney(state.budget);
    case 'staff': return t('level') + ' ' + Math.max(1, ...['assistant','scout','preparer','analyst']
      .map(r => ((state.staff || {})[r] || {}).level || 1)) + ' max';
    case 'identity': return esc(state.club.name);
    case 'journal': return String(n(state.journal));
    case 'settings': return appMode === 'online' ? t('modeOnlineShort') : t('modeLocalShort');
    case 'tactics': return ((state.tactics || {}).system || '5-1');
    case 'training': return state.trainDoneToday ? '✓' : '—';
    case 'matches': return t('matchday') + ' ' + state.matchday + '/18';
    case 'cups': return (state.cup && state.cup.alive) ? esc(state.cup.roundName || '') : '—';
    case 'stats': return String(n((state.stats || {}).players));
    case 'palmares': return String(n(state.trophies)) + ' 🏆'.replace(' 🏆','');
    default: return '—';
  }
}
function viewPole(pole){
  const [, titleKey, descKey, icon] = poleMeta(pole);
  const badges = subBadges();
  const club = state.club;
  const pos = clubPosition();
  const ev = nextEvent();
  const chip = (label, value) => `<span class="polechip"><small>${label}</small><strong>${value}</strong></span>`;
  const infos = {
    club: chip(t('budget'), fmtMoney(state.budget)) + chip(t('credits'), fmtNum(state.credits))
      + chip(t('division'), 'D' + club.division + ' · ' + t('group') + ' ' + club.group + (pos ? ' · ' + pos + (lang === 'fr' ? 'e' : '') : '')),
    team: chip(t('tabSquad'), String((state.squad || []).length))
      + chip(t('academy'), String(((state.academy || {}).youths || []).length)),
    tournaments: ev
      ? chip(t('topNext') + ' · ' + esc(eventLabel(ev)),
          ev.due ? t('dueNow') : `<span data-countdown="${esc(ev.date)}">--:--:--</span>`)
      : '',
    transfers: chip(t('budget'), fmtMoney(state.budget)) + chip(t('credits'), fmtNum(state.credits)),
  };
  viewEl().innerHTML = `
  <div class="polewrap" id="poleMenu" data-pole="${pole}">
    <div class="polehead">
      ${pole === 'club'
        ? crestOf(state.identity ? {identity: state.identity, name: club.name} : club, 44)
        : `<svg class="poleicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg>`}
      <div class="poletitle"><h1>${t(titleKey)}</h1><p>${t(descKey)}</p></div>
      <div class="poleinfos">${infos[pole] || ''}${liveBtnHTML('poleLiveBtn')}</div>
    </div>
    <nav class="polegrid polegrid-${SUBS[pole].length}" aria-label="${esc(t(titleKey))}">
      ${SUBS[pole].map(([id, key]) => `<button class="polebtn" data-sub="${id}">
        <span class="pb-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SUB_ICONS[id] || ''}</svg></span>
        <span class="pb-main"><span class="pb-title">${t(key)}</span>
        <span class="pb-info">${esc(subInfo(id))}</span></span>
        ${badges[id] ? `<span class="navbadge pb-badge">${badges[id]}</span>` : ''}
        <span class="pb-arrow" aria-hidden="true">›</span>
      </button>`).join('')}
    </nav>
  </div>`;
  $$('#poleMenu [data-sub]').forEach(b => b.onclick = () => go(pole, b.dataset.sub));
  bindLiveBtn('poleLiveBtn');
  bindCountdowns();
}
const OFFICIAL_TYPES_UI = ['league','cup','continental1','continental2','playoff'];
const isOfficialMatch = m => !!m && (m.official || OFFICIAL_TYPES_UI.includes(m.type));
function liveOfficialMatch(){
  if (!state) return null;
  const online = state.online && state.online.liveOfficial && state.online.liveOfficial.match;
  const m = online || (isOfficialMatch(state.liveMatch) ? state.liveMatch : null);
  return m && !m.done ? m : null;
}
function maybeEnterOfficial(){
  if (match || tut.active || !state) return false;
  const m = liveOfficialMatch();
  if (!m) return false;
  /* Direct quitté volontairement : on ne replonge pas dedans tout seul,
     le bouton Direct (accueil / Tournois) sert à y revenir. */
  if (dismissedLiveId && (m.id || m.type) === dismissedLiveId) return false;
  enterMatch(m, true);
  return true;
}
function renderGame(){
  if (maybeEnterOfficial()) return;
  const isHome = tab === 'home';
  const isPoleMenu = !isHome && SUBS[tab] && !sub[tab];
  setShell(isHome ? 'home' : tab, '<div id="subview"></div>',
    {back: !isHome, dim: !isHome && !isPoleMenu, noScroll: isHome || isPoleMenu});
  if (isHome) viewHome();
  else if (isPoleMenu) viewPole(tab);
  else ({
    club: viewClub,
    team: () => ({squad: viewSquad, tactics: viewTactics, training: viewTraining, academy: viewAcademy}[sub.team] || viewSquad)(),
    tournaments: () => ({matches: viewMatch, league: viewLeague, cups: viewComps, stats: viewStats, palmares: viewPalmares}[sub.tournaments] || viewMatch)(),
    transfers: () => ({auctions: viewMarket, watch: viewWatchlist}[sub.transfers] || viewMarket)(),
  }[tab] || viewHome)();
  maybeShowAbsence();
  refreshNotifications();
}
function standingsTable(rows, highlightMe){
  if (!rows || !rows.length) return emptyStateHTML('ball', t('noNews'));
  return `<div class="tablewrap"><table class="league-table">
    <colgroup><col class="c-pos"><col class="c-crest"><col class="c-team"><col class="c-num"><col class="c-num col-opt"><col class="c-num col-opt"><col class="c-num"></colgroup>
    <tr><th class="th-pos">${t('pos')}</th><th class="th-crest" aria-hidden="true"></th><th class="th-team">${t('team')}</th><th>${t('pts')}</th><th class="col-opt">${t('w')}</th><th class="col-opt">${t('l')}</th><th>${t('sets')}</th></tr>
    ${rows.map((r, i) => {
      const pos = r.pos || i + 1;
      const zone = pos <= 2 ? 'promo' : pos >= 9 ? 'releg' : '';
      const cls = [highlightMe && r.me ? 'me' : '', zone, i % 2 ? 'zebra' : ''].join(' ');
      const zoneTag = pos === 1 ? `<span class="zone-tag promo-tag">▲ ${t('promoZone')}</span>`
        : pos === 9 ? `<span class="zone-tag releg-tag">▼ ${t('relegZone')}</span>` : '';
      return `<tr class="${cls}"><td class="td-pos">${pos}${zoneTag}</td>
        <td class="td-crest">${crestOf(r, 26)}</td>
        <td class="td-team"><span class="teamcell"><span>${esc(r.name)}${r.me ? ' <span class="gold">' + t('you') + '</span>' : ''}</span></span></td>
        <td><strong>${r.pts}</strong></td><td class="col-opt">${r.w}</td><td class="col-opt">${r.l}</td><td>${r.setsW}–${r.setsL}</td></tr>`;
    }).join('')}
  </table></div>`;
}


/* ---------- accueil : rendez-vous, objectifs, absence ---------- */
function upcomingHTML(){
  const events = state.upcomingEvents || [];
  if (!events.length) return '';
  return `<div class="card" id="upcomingCard"><h2>${t('upcoming')}</h2>
    ${events.map(ev => `<div class="eventrow">
      <div style="flex:1;min-width:0">
        <strong>${esc(eventLabel(ev))}</strong>
        <div class="muted small">${fmtDateTime(ev.date)} · ${EVENT_UTC_HOUR[ev.type] || ''}</div>
      </div>
      ${ev.due
        ? `<button class="btn primary sm" data-play-type="${esc(ev.type)}">${t('playNow2')}</button>`
        : `<div class="eventcd" data-countdown="${esc(ev.date)}">--:--:--</div>`}
    </div>`).join('')}
  </div>`;
}
function objectivesHTML(){
  const obj = state.objectives || {};
  const list = (items, title) => (items && items.length) ? `<h3>${title}</h3>
    ${items.map(o => {
      const pct = o.target ? Math.min(100, Math.round(100 * (o.progress || 0) / o.target)) : 0;
      return `<div class="objrow ${o.done ? 'done' : ''}">
        <div class="objhead"><span>${esc(t('o_' + o.id) !== 'o_' + o.id ? t('o_' + o.id) : o.label)}</span>
        <span class="gold small">+${o.reward} ${t('creditsWord')}</span></div>
        <div class="objbar"><span style="width:${pct}%"></span></div>
        <div class="muted small">${o.progress || 0}/${o.target}${o.done ? ' · ' + t('objDone') : ''}</div>
      </div>`;
    }).join('')}` : '';
  if (!obj.daily && !obj.weekly) return '';
  return `<div class="card" id="objectivesCard"><h2>${t('objectives')}</h2>
    <div class="row" style="justify-content:space-between">
      <span class="badge gold">${t('loginStreak')} : ${state.loginStreak || 0} ${t('days')}</span>
      <span class="muted small">${t('dailyReward')} : +${state.dailyCredits || 5} ${t('creditsWord')}</span>
    </div>
    ${list(obj.daily, t('objDaily'))}
    ${list(obj.weekly, t('objWeekly'))}
  </div>`;
}
let absenceShownFor = null;
function maybeShowAbsence(){
  const sum = state && state.absenceSummary;
  if (!sum || match || tut.active) return;
  const events = sum.events || [];
  if (!events.length){
    /* Rien à raconter : on marque vu en silence pour ne pas boucler. */
    post('/api/mark-seen').then(d => { if (d.state) state = d.state; }).catch(() => {});
    return;
  }
  const key = sum.since + '|' + events.length;
  if (absenceShownFor === key || $('#absenceOverlay')) return;
  absenceShownFor = key;
  const ov = document.createElement('div');
  ov.className = 'overlay'; ov.id = 'absenceOverlay';
  ov.innerHTML = `<div class="sheet">
    <span class="sheet-grab" aria-hidden="true"></span>
    <h2 class="cond" style="color:var(--gold2)">${t('absenceTitle')}</h2>
    <p class="muted small" style="margin:var(--s8) 0 var(--s13)">${t('absenceSince')} ${fmtDateTime(sum.since)}</p>
    <ul class="news">${events.slice(-30).reverse().map(e =>
      `<li><span class="badge">${esc(e.type || '')}</span> ${esc(e.text)}
       <span class="muted small" style="display:block">${fmtDateTime(e.at)}</span></li>`).join('')}</ul>
    <button class="btn primary block" id="absenceClose" style="margin-top:var(--s21)">${t('absenceClose')}</button>
  </div>`;
  document.body.appendChild(ov);
  $('#absenceClose', ov).onclick = async () => {
    ov.remove();
    try {
      const d = await post('/api/mark-seen');
      if (d.state) state = d.state;
    } catch(e){}
    render();
  };
}
function bindCountdowns(){
  const els = $$('[data-countdown]');
  if (!els.length) return;
  const tick = () => {
    let expired = false;
    els.forEach(el => {
      const ms = new Date(el.dataset.countdown) - Date.now();
      el.textContent = ms > 0 ? fmtCountdown(ms) : t('dueNow');
      el.classList.toggle('urgent', ms > 0 && ms < 3600000);
      if (ms <= 0) expired = true;
    });
    if (expired){ clearTimers(); refreshState().then(render).catch(() => {}); }
  };
  tick(); every(1000, tick);
}
function bindPlayButtons(){
  $$('[data-play-type]').forEach(b => b.onclick = () => startMatch(b.dataset.playType));
}

/* ---------- onglet Match ---------- */
function viewMatch(){
  const club = state.club;
  const cal = (state.calendar || []).find(c => c.md === state.matchday) ||
              (state.calendar || []).find(c => !c.score);
  let oppHTML = '';
  if (cal){
    const meHome = cal.home === club.name;
    const oppName = meHome ? cal.away : cal.home;
    const oppRow = (state.standings || []).find(r => r.name === oppName) || {};
    oppHTML = `<div class="vs">
      <div>${crestOf(state.identity ? {identity: state.identity, name: club.name} : club, 64)}<div class="tn">${esc(club.name)}</div><div class="muted small">${meHome ? t('home') : t('away')}</div></div>
      <div class="x">VS</div>
      <div>${crestOf(oppRow, 64)}<div class="tn">${esc(oppName)}</div><div class="muted small">${meHome ? t('away') : t('home')}</div></div>
    </div>`;
  }
  const online = state.online || null;
  /* Replays unifiés local/en ligne : state.replays, détail /api/replay. */
  const localReplays = (state.replays && state.replays.length) ? state.replays
    : (online ? (online.replays || []).map(r => ({
        ...r, home: {name: r.home}, away: {name: r.away}, kickoffAt: r.kickoffAt || r.at,
      })) : []);
  const liveOfficial = liveOfficialMatch();
  viewEl().innerHTML = `
  ${online ? `<div class="card" id="onlineCard"><h2>${t('modeOnline')} · ${t('season')} ${online.world.season}</h2>
    <p class="muted small">${t('sourceOnline')}</p>
    <p class="small" style="margin-top:var(--s8)">${t('humansInGroup')} : ${online.groupHumans.map(h => esc(h.club) + ' (' + esc(h.manager || '') + ')').join(' · ') || '—'}</p>
  </div>` : ''}
  ${state.phase === 'intersaison' ? `<div class="card"><h2>${t('intersaison')}</h2>
    ${state.seasonOutcome ? `<p>${t('finishedPos')} : <strong class="gold">${state.seasonOutcome.pos}</strong> · ${t('division')} ${state.seasonOutcome.division}</p>` : ''}
    <p class="muted small">${t('cupTitle')} 13h00 UTC · ${t('contTitle')} 16h00 UTC · ${t('playoffTitle')} 13h00 UTC</p></div>` : ''}
  ${liveInfo() && !liveOfficial ? `<div class="card" id="liveResumeCard"><h2>${t('live')}</h2>
    <button class="btn primary block" id="tournamentsLiveBtn"><span class="livedot"></span>${t('resumeLive')}</button></div>` : ''}
  ${liveOfficial ? `<div class="card" id="officialLiveCard"><h2>${t('live')} · ${esc(liveOfficial.compLabel || '')}</h2>
    <p class="muted small" style="margin-bottom:var(--s13)">${t('officialLiveNote')}</p>
    <button class="btn primary block" id="joinOfficial">${t('officialJoin')}</button></div>` : ''}
  ${upcomingHTML()}
  ${localReplays.length ? `<div class="card" id="replaysCard"><h2>${t('replayLocalTitle')}</h2>
    <p class="muted small" style="margin-bottom:var(--s8)">${t('replayLocalNote')}</p>
    ${localReplays.map(r => `<div class="eventrow"><div style="flex:1;min-width:0">
      <strong>${esc(r.compLabel)}</strong>
      <div class="muted small">${esc(r.home.name)} – ${esc(r.away.name)} · ${esc((r.sets || []).map(x => x.join('-')).join(' '))} · ${fmtDateTime(r.kickoffAt)}</div></div>
      <span class="row"><button class="btn sm" data-replay-analysis="${esc(r.id)}">${t('analysis')}</button>
      <button class="btn sm" data-local-replay="${esc(r.id)}">${t('replayBtn')}</button></span></div>`).join('')}
  </div>` : ''}
  ${state.lastAnalysis ? `<div class="card" id="lastAnalysisCard"><h2>${t('analysisTitle')}</h2>
    <p class="muted small">${esc(state.lastAnalysis.compLabel || '')} · ${esc((state.lastAnalysis.sets || []).map(x => x.join('-')).join(' '))}</p>
    <div class="row" style="margin-top:var(--s8)">
      <button class="btn primary sm" id="openLastAnalysis">${t('analysis')}</button>
      ${state.lastResultCard ? `<button class="btn sm" id="shareLastCard">${t('shareCard')}</button>` : ''}
    </div></div>` : ''}
  ${objectivesHTML()}
  <div class="card">
    <h2>${t('nextMatch')} · ${t('season')} ${state.season} · ${t('matchday')} ${state.matchday}/18</h2>
    ${oppHTML}
    ${state.leagueDue
      ? `<p class="gold" style="text-align:center;font-weight:800;margin:var(--s13) 0">${t('leagueReady')}</p>
         <button class="btn primary block" id="playLeague">${t('playLeague')}</button>`
      : `<p class="muted small" style="text-align:center">${t('kickoffIn')}</p>
         <div class="countdown" id="cd">--:--:--</div>
         <p class="muted small" style="text-align:center">${t('kickoffAt')}</p>`}
    ${state.liveMatch ? `<button class="btn block" id="resumeBtn" style="margin-top:var(--s13)">${t('resume')}</button>` : ''}
  </div>
  <div class="card">
    <h2>${t('friendly')}</h2>
    <p class="muted small" style="margin-bottom:var(--s13)">${t('friendlyD')}</p>
    <button class="btn block" id="playFriendly">${t('playFriendly')}</button>
  </div>
  <div class="card"><h2>${t('standings')} · D${club.division} ${t('group')} ${club.group}</h2>${standingsTable(state.standings, true)}</div>
  <div class="card"><h2>${t('news')}</h2>
    ${(state.news && state.news.length) ? `<ul class="news">${state.news.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : `<div class="empty">${t('noNews')}</div>`}
  </div>
  <div class="card"><h2>${t('calendar')}</h2>
    <table><tr><th>${t('matchday')}</th><th>${t('team')}</th><th>${t('sets')}</th></tr>
    ${(state.calendar || []).map(c => `<tr class="${c.home === club.name || c.away === club.name ? 'me' : ''}">
      <td>${c.md}</td><td style="text-align:left">${esc(c.home)} – ${esc(c.away)}</td>
      <td>${c.score ? esc(Array.isArray(c.score) ? c.score.join('–') : c.score) : '·'}</td></tr>`).join('')}
    </table></div>`;
  const pl = $('#playLeague'); if (pl) pl.onclick = () => startMatch('league');
  $('#playFriendly').onclick = () => startMatch('friendly');
  bindPlayButtons();
  bindCountdowns();
  const rb = $('#resumeBtn'); if (rb) rb.onclick = () => enterMatch(state.liveMatch, true);
  const jo = $('#joinOfficial'); if (jo) jo.onclick = () => { const m = liveOfficialMatch(); if (m) enterMatch(m, true); };
  bindLiveBtn('tournamentsLiveBtn');
  const ola = $('#openLastAnalysis');
  if (ola) ola.onclick = () => openAnalysis(state.lastAnalysis, state.lastResultCard);
  const slc = $('#shareLastCard');
  if (slc) slc.onclick = () => shareResultCard(state.lastResultCard);
  $$('[data-replay-analysis]').forEach(b => b.onclick = async () => {
    const summary = localReplays.find(r => String(r.id) === String(b.dataset.replayAnalysis));
    if (summary && summary.analysis){ openAnalysis(summary.analysis, summary.resultCard); return; }
    try {
      const d = await api('/api/analysis?id=' + encodeURIComponent(b.dataset.replayAnalysis));
      openAnalysis(d.analysis, d.resultCard);
    } catch(e){}
  });
  $$('[data-local-replay]').forEach(b => b.onclick = async () => {
    try {
      const d = await api('/api/replay?id=' + encodeURIComponent(b.dataset.localReplay));
      if (d.replay) enterReplay(d.replay);
    } catch(e){}
  });
  const cd = $('#cd');
  if (cd && state.nextKickoff){
    const tick = () => {
      const ms = new Date(state.nextKickoff) - Date.now();
      cd.textContent = fmtCountdown(ms);
      if (ms <= 0){ clearTimers(); refreshState().then(render).catch(() => {}); }
    };
    tick(); every(1000, tick);
  }
}

/* ---------- onglet Effectif ---------- */
const ATTRS = ['servePow','serveAcc','reception','defense','setAcc','setTempo','attPow','attAcc','blockRead','blockTime','endurance','composure'];
function moraleBadge(p){
  const m = p.morale == null ? null : Math.round(p.morale);
  if (m == null) return '';
  const cls = m >= 70 ? 'green' : m >= 45 ? 'gold' : 'red';
  const arrow = m >= 70 ? '▲' : m >= 45 ? '●' : '▼';
  return `<span class="${cls}" title="${t('morale')}">${arrow} ${t('morale')} ${m}</span>`;
}
function miniGauge(label, value, cls){
  if (value == null) return '';
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return `<span class="mini-gauge" title="${esc(label)} ${v}"><span class="mg-lab">${esc(label)}</span>
    <span class="mg-bar ${cls || ''}"><span style="width:${v}%"></span></span><strong>${v}</strong></span>`;
}
function playerRow(p){
  const contract = p.contractSeasons != null
    ? ` · <span class="${p.contractSeasons <= 1 ? 'red' : ''}">${t('contract')} ${p.contractSeasons} ${t('seasonWord').toLowerCase()}</span>` : '';
  return `<button class="player" data-pid="${esc(p.id)}">
    <span class="player-face">${portraitHTML(p.faceSeed, 44, clubColors(), p.nat)}
      <span class="rating-medal">${p.rating}</span></span>
    <span class="player-main"><span class="nm">${esc(p.name)}</span> <span class="pos ${esc(p.pos)}">${esc(p.pos)}</span>
    <span class="meta" style="display:block">${esc(countryName(p.nat) || p.nat)} · ${p.age} ${t('age')} · ${p.height ? p.height + ' cm' : ''}${contract} · ${t('potentialEst')} ${esc(potentialLabel(p))}</span>
    <span class="player-gauges">${miniGauge(t('form'), p.form)}${miniGauge(t('morale'), p.morale, 'blue')}</span>
    <span style="display:block">${traitsHTML(p)}</span></span></button>`;
}
function viewSquad(){
  const order = {S:0, OH:1, MB:2, OPP:3, L:4};
  const squad = [...(state.squad || [])].sort((a, b) => (order[a.pos] - order[b.pos]) || (b.rating - a.rating));
  viewEl().innerHTML = `<div class="card"><h2>${t('tabSquad')} (${squad.length})</h2><div class="squadgrid">
    ${squad.map(playerRow).join('') || `<div class="empty">—</div>`}</div></div>`;
  $$('.player').forEach(el => el.onclick = () => openPlayer(playerById(el.dataset.pid)));
}
function attrBars(p, other, buyable){
  const shop = state.statShop || {};
  if (other && !buyable){
    const cA = esc(p.color1 || (state.club && state.club.color1) || '#c9a227');
    const cB = esc(other.color1 || '#4a7fc9');
    return ATTRS.map(k => {
      const v = (p.attrs || {})[k] || 0, w = (other.attrs || {})[k] || 0;
      const pa = Math.min(100, v / 1.5), pb = Math.min(100, w / 1.5);
      return `<div class="cmp-row">
        <span class="cmp-val ${v > w ? 'cmp-best' : ''}">${Math.round(v)}</span>
        <span class="cmp-bar left"><span style="width:${pa}%;background:${cA}"></span></span>
        <span class="cmp-lab">${t('a_' + k)}</span>
        <span class="cmp-bar right"><span style="width:${pb}%;background:${cB}"></span></span>
        <span class="cmp-val ${w > v ? 'cmp-best' : ''}">${Math.round(w)}</span>
      </div>`;
    }).join('');
  }
  return ATTRS.map(k => {
    const v = (p.attrs || {})[k] || 0;
    const pct = Math.min(100, v / 1.5); // échelle relative : 150 = barre pleine, >100 possible
    let diff = '';
    if (other){
      const d = v - ((other.attrs || {})[k] || 0);
      diff = `<span class="diff ${d > 0 ? 'green' : d < 0 ? 'red' : 'muted'}">${d > 0 ? '+' : ''}${d}</span>`;
    }
    const cost = p.nextCosts ? p.nextCosts[k] : null;
    const canBuy = buyable && cost != null && (shop.remainingCap == null || shop.remainingCap > 0)
      && (state.credits || 0) >= cost;
    const buy = buyable
      ? `<button class="btn sm buyattr" data-buy-attr="${k}" ${canBuy ? '' : 'disabled'}
           title="${t('statShop')}">${t('buyPoint')} · ${cost != null ? cost : '—'} cr</button>` : '';
    return `<div class="attr ${buyable ? 'withbuy' : ''}"><span class="muted">${t('a_' + k)}</span>
      <span class="bar"><span class="fill ${v > 100 ? 'over' : ''}" style="width:${pct}%"></span></span>
      <span class="val">${Math.round(v * 10) / 10} ${diff}</span>${buy}</div>`;
  }).join('');
}
function openPlayer(p, compareId, opts){
  opts = opts || {};
  if (!p) return;
  const other = compareId ? playerById(compareId) : null;
  const st = p.stats || {};
  const attPct = st.att ? Math.round(100 * (st.attKill || 0) / st.att) : 0;
  const recPct = st.rec ? Math.round(100 * (st.recPos || 0) / st.rec) : 0;
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.innerHTML = `<div class="sheet">
    <span class="sheet-grab" aria-hidden="true"></span>
    <div class="row player-head">
      ${faceSVG(p.faceSeed, 72)}
      <div class="player-head-main"><div style="font-size:22px;font-weight:800">${esc(p.name)} <span class="pos ${esc(p.pos)}">${esc(p.pos)}</span></div>
      <div class="muted small">${esc(countryName(p.nat) || p.nat)} · ${p.age} ${t('age')} · ${p.height ? p.height + ' cm' : ''}</div>
      <div class="small">${t('rating')} <strong class="gold">${p.rating}</strong> · ${t('potentialEst')} <strong>${esc(potentialLabel(p))}</strong></div>
      <div class="small" style="margin-top:var(--s5)">${traitsHTML(p)}</div></div>
      <div style="flex:1"></div>
      <button class="iconbtn" id="closeSheet">${t('close')}</button>
    </div>
    <div class="kpi" style="margin:var(--s21) 0">
      <div class="box"><div class="v">${fmtMoney(p.value)}</div><div class="l">${t('value')}</div></div>
      <div class="box"><div class="v">${fmtMoney(p.wage)}</div><div class="l">${t('wage')}</div></div>
      <div class="box"><div class="v">${p.form != null ? p.form : '—'}</div><div class="l">${t('form')}</div>
        <div class="gauge"><span style="width:${Math.max(0, Math.min(100, p.form || 0))}%"></span></div></div>
      <div class="box"><div class="v">${p.morale != null ? p.morale : '—'}</div><div class="l">${t('morale')}</div>
        <div class="gauge blue"><span style="width:${Math.max(0, Math.min(100, p.morale || 0))}%"></span></div></div>
    </div>
    <h3 class="cond">${t('attrs')}${other ? ' · ' + t('vs') + ' ' + esc(other.name) : ''}</h3>
    <p class="muted small">${tpl(t('statShopD'), {cap: (state.statShop || {}).capPerSeason || 40})}</p>
    <p class="small" style="margin:var(--s5) 0">${t('credits')} : <strong class="gold">${fmtNum(state.credits)}</strong>
      · ${t('statCapLeft')} : <strong>${(state.statShop || {}).remainingCap != null ? state.statShop.remainingCap : '—'}/${(state.statShop || {}).capPerSeason || 40}</strong>
      ${p.boughtPoints ? ' · +' + p.boughtPoints + ' (' + esc(p.name.split(' ').slice(-1)[0]) + ')' : ''}</p>
    ${attrBars(p, other, !other && !opts.readonly)}
    ${(p.traitsDetail && p.traitsDetail.length) ? `<h3 class="cond">${t('traits')}</h3>${traitsHTML(p, true)}` : ''}
    <h3 class="cond">${t('formCurve')}</h3>
    ${formCurveSVG(p)}
    ${opts.readonly ? '' : `<h3 class="cond">${t('contract')}</h3>
    <p class="small">${p.contractSeasons != null ? `<strong class="${p.contractSeasons <= 1 ? 'red' : 'gold'}">${p.contractSeasons}</strong> ${t('contractLeft')}` : '—'}
      ${p.contractSeasons != null && p.contractSeasons <= 1 ? `<span class="red" style="display:block">${t('contractWarn')}</span>` : ''}</p>
    <div class="row" style="margin:var(--s8) 0">
      <button class="btn sm" id="renew1">${t('renew1')} · ${fmtMoney(Math.round((p.renewalCost2Seasons || 0) / 2))}</button>
      <button class="btn sm" id="renew2">${t('renew2')} · ${fmtMoney(p.renewalCost2Seasons)}</button>
    </div>`}
    <h3 class="cond" style="margin-top:var(--s21)">${t('statsPlayers')}</h3>
    <div class="tablewrap"><table><tr><th>${t('st_pts')}</th><th>${t('st_aces')}</th><th>${t('st_blocks')}</th><th class="col-opt">${t('st_kills')}</th><th>${t('st_attPct')}</th><th>${t('st_recPct')}</th><th class="col-opt">${t('st_digs')}</th><th class="col-opt">${t('st_assists')}</th></tr>
    <tr><td>${st.pts || 0}</td><td>${st.aces || 0}</td><td>${st.blocks || 0}</td><td class="col-opt">${st.attKill || 0}</td><td>${attPct}%</td><td>${recPct}%</td><td class="col-opt">${st.digs || 0}</td><td class="col-opt">${st.assists || 0}</td></tr></table></div>
    ${opts.readonly ? '' : `<h3 class="cond" style="margin-top:var(--s21)">${t('compare')}</h3>
    <select id="cmpSel"><option value="">${t('compareWith')}</option>
      ${(state.squad || []).filter(x => String(x.id) !== String(p.id))
        .map(x => `<option value="${esc(x.id)}" ${other && String(other.id) === String(x.id) ? 'selected' : ''}>${esc(x.name)} (${esc(x.pos)} · ${x.rating})</option>`).join('')}
    </select>`}
  </div>`;
  document.body.appendChild(ov);
  const close = () => ov.remove();
  ov.onclick = e => { if (e.target === ov) close(); };
  $('#closeSheet', ov).onclick = close;
  const cmpSel = $('#cmpSel', ov); if (cmpSel) cmpSel.onchange = e => { close(); openPlayer(p, e.target.value || null); };
  const renew = seasons => async () => {
    const cost = seasons === 2 ? p.renewalCost2Seasons : Math.round((p.renewalCost2Seasons || 0) / 2);
    if (!confirm(tpl(t('renewConfirm'), {name: p.name, seasons, cost: fmtMoney(cost)}))) return;
    try {
      const d = await post('/api/contract/renew', {playerId: p.id, seasons});
      state = d.state;
      toast(t('saved'), true);
      close(); openPlayer(playerById(p.id));
      if (tab === 'team' && sub.team === 'squad') viewSquad();
    } catch(e){}
  };
  const r1 = $('#renew1', ov), r2 = $('#renew2', ov);
  if (r1) r1.onclick = renew(1);
  if (r2) r2.onclick = renew(2);
  $$('[data-buy-attr]', ov).forEach(b => b.onclick = async () => {
    const attr = b.dataset.buyAttr;
    const cost = p.nextCosts ? p.nextCosts[attr] : null;
    if (!confirm(tpl(t('buyConfirm'), {attr: t('a_' + attr), name: p.name, cost}))) return;
    try {
      const d = await post('/api/stat/buy', {playerId: p.id, attr, points: 1});
      state = d.state;
      toast(`+1 ${t('a_' + attr)} · ${d.result ? d.result.cost : cost} ${t('creditsWord')}`, true);
      close(); openPlayer(playerById(p.id));
    } catch(e){}
  });
}

/* ---------- onglet Tactique ---------- */
let tac = null;       // copie locale éditable
let tacSel = null;    // id joueur sélectionné (tap)
function defaultSettings(s){
  return Object.assign({serveRisk:3, serveTarget:'weak', recFormation:3,
    distribution:{oh:40, mb:25, opp:25, pipe:10}, tempo:2, block:'read'}, s || {});
}
function initTac(){
  const s = state.tactics || {};
  tac = {
    lineup: [...(s.lineup || [])].slice(0, 6),
    libero: s.libero || null,
    system: s.system || '5-1',
    k1: defaultSettings(s.k1), k2: defaultSettings(s.k2)
  };
  while (tac.lineup.length < 6) tac.lineup.push(null);
  tacSel = null;
}
const isForeign = p => p && state.club && p.nat !== state.club.country;
function foreignersCount(){
  const ids = [...tac.lineup, tac.libero].filter(Boolean);
  return ids.map(playerById).filter(isForeign).length;
}
// positions terrain (vue de dessus, filet en haut de notre moitié) : P4 P3 P2 / P5 P6 P1
const SLOT_XY = [[76,74],[46,74],[46,50],[46,26],[76,26],[76,50]];
const SLOT_LABEL = ['P1','P2','P3','P4','P5','P6'];
function chipHTML(p, sel){
  return `<div class="chip ${sel ? 'sel' : ''}" draggable="true" data-pid="${esc(p.id)}">
    ${isForeign(p) ? `<span class="nat-badge" title="${esc(countryName(p.nat) || p.nat)}">${esc(String(p.nat).slice(0, 3).toUpperCase())}</span>` : ''}
    ${faceSVG(p.faceSeed, 28, clubColors())}
    <div class="pn">${esc(p.name.split(' ').slice(-1)[0])}</div>
    <div class="pp">${esc(p.pos)} · ${p.rating}</div></div>`;
}
function settingsHTML(prefix, s){
  const dist = s.distribution || {};
  return `<div class="card"><h2>${t(prefix)}</h2>
    <label class="f"><span>${t('serveRisk')} : <strong class="gold" id="${prefix}-riskV">${s.serveRisk}</strong>/5</span>
      <input type="range" min="1" max="5" step="1" value="${s.serveRisk}" id="${prefix}-risk"></label>
    <div class="grid2">
      <label class="f"><span>${t('serveTarget')}</span>
        <select id="${prefix}-target">${['weak','libero','oh'].map(v => `<option value="${v}" ${s.serveTarget === v ? 'selected' : ''}>${t('t_' + v)}</option>`).join('')}</select></label>
      <label class="f"><span>${t('recFormation')}</span>
        <select id="${prefix}-rec">${[3,4].map(v => `<option value="${v}" ${Number(s.recFormation) === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="f"><span>${t('tempo')}</span>
        <select id="${prefix}-tempo">${[1,2,3].map(v => `<option value="${v}" ${Number(s.tempo) === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="f"><span>${t('blockMode')}</span>
        <select id="${prefix}-block">${['commit','read'].map(v => `<option value="${v}" ${s.block === v ? 'selected' : ''}>${t('b_' + v)}</option>`).join('')}</select></label>
    </div>
    <label class="f"><span>${t('distribution')}</span></label>
    <div class="dist">${['oh','mb','opp','pipe'].map(k =>
      `<label class="f"><span>${t('d_' + k)}</span><input type="number" min="0" max="100" id="${prefix}-dist-${k}" value="${dist[k] != null ? dist[k] : 0}"></label>`).join('')}
    </div></div>`;
}
function readSettings(prefix){
  return {
    serveRisk: Number($('#' + prefix + '-risk').value),
    serveTarget: $('#' + prefix + '-target').value,
    recFormation: Number($('#' + prefix + '-rec').value),
    tempo: Number($('#' + prefix + '-tempo').value),
    block: $('#' + prefix + '-block').value,
    distribution: Object.fromEntries(['oh','mb','opp','pipe'].map(k => [k, Number($('#' + prefix + '-dist-' + k).value) || 0]))
  };
}
function viewTactics(){
  if (!tac) initTac();
  const onCourt = new Set([...tac.lineup, tac.libero].filter(Boolean).map(String));
  const bench = (state.squad || []).filter(p => !onCourt.has(String(p.id)));
  const fc = foreignersCount();
  const lib = tac.libero ? playerById(tac.libero) : null;
  viewEl().innerHTML = `
  <div class="card">
    <h2>${t('tacticsTitle')}</h2>
    <p class="muted small" style="margin-bottom:var(--s13)">${t('tacticsHelp')}</p>
    <div class="court-legend-row">
      <span class="legend-pill"><span class="nat-badge static">GB</span>${lang === 'fr' ? 'Étranger' : 'Foreign'} (max 3)</span>
      <span class="legend-pill"><span class="legend-swatch sel"></span>${lang === 'fr' ? 'Sélectionné' : 'Selected'}</span>
    </div>
    <div class="tacticsgrid">
      <div class="court court-land" id="court">
        ${tac.lineup.map((id, i) => {
          const p = id ? playerById(id) : null;
          return `<div class="slot" data-slot="${i}" style="left:${SLOT_XY[i][0]}%;top:${SLOT_XY[i][1]}%">
            ${p ? chipHTML(p, String(tacSel) === String(p.id)) : `<div class="empty-slot">${SLOT_LABEL[i]}</div>`}
          </div>`;
        }).join('')}
      </div>
      <div class="tacticsside">
        <label class="f"><span>${t('system')}</span>
          <select id="tacSystem"><option value="5-1" ${tac.system === '5-1' ? 'selected' : ''}>5-1</option>
          <option value="6-2" ${tac.system === '6-2' ? 'selected' : ''}>6-2</option></select></label>
        <button class="btn sm block" id="assistantBtn">${t('assistant')}</button>
        <h3 class="cond">${t('libero')}</h3>
        <div class="slot libero-slot" data-slot="libero">
          ${lib ? chipHTML(lib, String(tacSel) === String(lib.id)) : `<div class="empty-slot">${t('libero')}</div>`}
        </div>
        <p class="muted small" style="margin-top:var(--s8)">${t('liberoNote')}</p>
        <div class="foreignbar ${fc > 3 ? 'over' : ''}">
          <span>${t('foreigners')} : ${fc}/3</span>
          <span class="muted small">${fc > 3 ? t('foreignersOver') : t('foreignersMax')}</span>
        </div>
        <h3 class="cond" style="margin-top:var(--s13)">${t('bench')}</h3>
        <div class="bench" id="bench">
          ${bench.map(p => `<button class="benchchip ${String(tacSel) === String(p.id) ? 'sel' : ''}" draggable="true" data-pid="${esc(p.id)}">
            ${faceSVG(p.faceSeed, 26, clubColors())}<span>${esc(p.name)} <span class="muted">${esc(p.pos)} · ${p.rating}</span>${isForeign(p) ? ` <span class="nat-badge static">${esc(String(p.nat).slice(0, 3).toUpperCase())}</span>` : ''}</span></button>`).join('') || '<span class="muted small">—</span>'}
        </div>
      </div>
    </div>
  </div>
  <div class="grid2">${settingsHTML('k1', tac.k1)}${settingsHTML('k2', tac.k2)}</div>
  <button class="btn primary block" id="saveTac" ${fc > 3 ? 'disabled' : ''}>${t('saveTactics')}</button>`;

  const place = (pid, slot) => {
    // retire le joueur de son emplacement actuel, échange avec l'occupant
    const curIdx = tac.lineup.findIndex(id => String(id) === String(pid));
    const wasLibero = String(tac.libero) === String(pid);
    if (slot === 'libero'){
      const occupant = tac.libero;
      tac.libero = pid;
      if (curIdx >= 0) tac.lineup[curIdx] = occupant || null;
    } else {
      const occupant = tac.lineup[slot];
      tac.lineup[slot] = pid;
      if (curIdx >= 0) tac.lineup[curIdx] = occupant || null;
      else if (wasLibero) tac.libero = occupant || null;
    }
    tacSel = null;
    viewTactics();
  };
  $$('#view [data-pid]').forEach(el => {
    el.addEventListener('dragstart', e => e.dataTransfer.setData('text/plain', el.dataset.pid));
    el.addEventListener('click', () => {
      const slotEl = el.closest('.slot');
      if (tacSel && String(tacSel) !== String(el.dataset.pid) && slotEl){
        place(tacSel, slotEl.dataset.slot === 'libero' ? 'libero' : Number(slotEl.dataset.slot));
        return;
      }
      tacSel = String(tacSel) === String(el.dataset.pid) ? null : el.dataset.pid;
      viewTactics();
    });
  });
  $$('#view .slot').forEach(el => {
    el.addEventListener('dragover', e => e.preventDefault());
    el.addEventListener('drop', e => {
      e.preventDefault();
      const pid = e.dataTransfer.getData('text/plain');
      if (pid) place(pid, el.dataset.slot === 'libero' ? 'libero' : Number(el.dataset.slot));
    });
    el.addEventListener('click', e => {
      if (tacSel && !e.target.closest('[data-pid]'))
        place(tacSel, el.dataset.slot === 'libero' ? 'libero' : Number(el.dataset.slot));
    });
  });
  const benchEl = $('#bench');
  benchEl.addEventListener('dragover', e => e.preventDefault());
  benchEl.addEventListener('drop', e => {
    e.preventDefault();
    const pid = e.dataTransfer.getData('text/plain');
    tac.lineup = tac.lineup.map(id => String(id) === String(pid) ? null : id);
    if (String(tac.libero) === String(pid)) tac.libero = null;
    viewTactics();
  });
  $('#tacSystem').onchange = e => { tac.system = e.target.value; };
  ['k1','k2'].forEach(p => {
    $('#' + p + '-risk').oninput = e => { $('#' + p + '-riskV').textContent = e.target.value; };
  });
  $('#assistantBtn').onclick = async () => {
    try {
      const d = await post('/api/assistant');
      state = d.state; tac = null;
      viewTactics();
      toast(t('saved'), true);
    } catch(e){}
  };
  $('#saveTac').onclick = async () => {
    if (foreignersCount() > 3){ toast(t('foreignersOver')); return; }
    try {
      const d = await post('/api/tactics', {
        lineup: tac.lineup.filter(Boolean), libero: tac.libero, system: tac.system,
        k1: readSettings('k1'), k2: readSettings('k2')
      });
      state = d.state; tac = null;
      viewTactics();
      toast(t('saved'), true);
    } catch(e){}
  };
}

/* ---------- onglet Ligue ---------- */
let leagueSel = null;   // {continent, country, division, group}
let leagueData = null;
async function viewLeague(){
  const club = state.club;
  if (!countries){ try { await loadCountries(); } catch(e){} }
  if (!leagueSel){
    const mine = (countries || []).find(c => c.code === club.country);
    leagueSel = {continent: mine ? mine.continent : '', country: club.country,
                 division: club.division, group: club.group};
  }
  const continents = [...new Set((countries || []).map(c => c.continent))];
  const inContinent = (countries || []).filter(c => c.continent === leagueSel.continent)
    .sort((a, b) => (lang === 'fr' ? a.fr : a.en).localeCompare(lang === 'fr' ? b.fr : b.en));
  const divisions = leagueData && leagueData.country === leagueSel.country ? leagueData.divisions
    : ((countries || []).find(c => c.code === leagueSel.country) || {}).divisions || 5;
  const groups = leagueData && leagueData.country === leagueSel.country && leagueData.division === leagueSel.division
    ? leagueData.groups : 1;
  const stats = state.stats || {};
  viewEl().innerHTML = `
  <div class="card">
    <h2>${t('leagueTitle')}</h2>
    <p class="muted small" style="margin-bottom:var(--s13)">${t('leagueHelp')}</p>
    <div class="leaguefilters">
      <label class="f"><span>${t('continent')}</span>
        <select id="lgContinent">${continents.map(c => `<option value="${esc(c)}" ${c === leagueSel.continent ? 'selected' : ''}>${esc(continentName(c))}</option>`).join('')}</select></label>
      <label class="f"><span>${t('country')}</span>
        <select id="lgCountry">${inContinent.map(c => `<option value="${esc(c.code)}" ${c.code === leagueSel.country ? 'selected' : ''}>${esc(lang === 'fr' ? c.fr : c.en)}</option>`).join('')}</select></label>
      <label class="f"><span>${t('division')}</span>
        <select id="lgDivision">${Array.from({length: divisions}, (_, i) => i + 1)
          .map(d => `<option value="${d}" ${d === leagueSel.division ? 'selected' : ''}>D${d}</option>`).join('')}</select></label>
      <label class="f"><span>${t('group')}</span>
        <select id="lgGroup">${Array.from({length: groups}, (_, i) => i + 1)
          .map(g => `<option value="${g}" ${g === leagueSel.group ? 'selected' : ''}>${g}</option>`).join('')}</select></label>
    </div>
    <div id="lgTable">${leagueData ? standingsTable(leagueData.standings, true) : `<div class="loading">${t('loading')}</div>`}</div>
  </div>
  ${statsHTML()}`;
  const reload = async () => {
    try {
      leagueData = await api(`/api/league?country=${encodeURIComponent(leagueSel.country)}&division=${leagueSel.division}&group=${leagueSel.group}`);
      if (leagueSel.group > (leagueData.groups || 1)) leagueSel.group = 1;
    } catch(e){ leagueData = null; }
    if (tab === 'tournaments' && sub.tournaments === 'league') viewLeague();
  };
  $('#lgContinent').onchange = e => {
    leagueSel.continent = e.target.value;
    const first = (countries || []).find(c => c.continent === leagueSel.continent);
    if (first){ leagueSel.country = first.code; leagueSel.division = 1; leagueSel.group = 1; }
    leagueData = null; viewLeague(); reload();
  };
  $('#lgCountry').onchange = e => { leagueSel.country = e.target.value; leagueSel.division = 1; leagueSel.group = 1; leagueData = null; viewLeague(); reload(); };
  $('#lgDivision').onchange = e => { leagueSel.division = Number(e.target.value); leagueSel.group = 1; reload(); };
  $('#lgGroup').onchange = e => { leagueSel.group = Number(e.target.value); reload(); };
  if (!leagueData) reload();
}


/* ---------- onglet Coupes : coupe, continentales, coefficients, barrages ---------- */
function setsStr(sets){
  if (!sets || !sets.length) return '';
  return sets.map(x => Array.isArray(x) ? x.join('-') : x).join(' ');
}
function oppLine(opp, home){
  if (!opp) return '';
  return `<p>${t('opponent')} : <strong>${esc(opp.name)}</strong> ${opp.country ? countryChip(opp.country) : ''}
    <span class="muted small">${opp.division ? 'D' + opp.division + ' · ' : ''}${t('level')} ${opp.level != null ? opp.level : '—'} · ${home ? t('home') : t('away')}</span></p>`;
}

/* ---------- Continentales en spectateur (même sans qualification) ----------
   Deux compétitions par continent, nationalités très visibles (drapeau +
   code + nom du pays sur chaque club), filtre « clubs de mon pays »,
   poules/classements/résultats/directs/phase finale, classement des
   pays conservé. Données : /api/continental (moteur, déterministe). */
let contSel = null;   // {continent, comp, filterMy}
let contData = null;
function contClubCell(c){
  return `<span class="cont-clubcell"><span class="cont-clubname">${esc(c.name)}${c.me ? ' <span class="gold">' + t('you') + '</span>' : ''}</span>
    ${countryChip(c.country, c.countryFr, c.countryEn)}</span>`;
}
function contMatchHTML(m){
  const status = m.status === 'live' ? `<span class="cont-live">● ${t('contLive')}</span>`
    : m.status === 'done' ? `<span class="muted small">${t('contDone')}</span>`
    : `<span class="muted small">${fmtDateTime(m.kickoff)} · 16h00 UTC</span>`;
  const score = m.status === 'upcoming' ? '–' : (m.setsWon || [0,0]).join('-');
  const sets = m.sets && m.sets.length ? `<span class="muted small">${esc(setsStr(m.sets))}</span>` : '';
  return `<button type="button" class="cont-match${m.myCountry ? ' my-country' : ''}" data-cont-match='${esc(JSON.stringify(m))}'>
    <span class="cm-teams">
      <span class="cm-line"><span class="cm-name">${esc(m.home)}</span>${countryChip(m.homeCountry, m.homeCountryFr, m.homeCountryEn)}</span>
      <span class="cm-line"><span class="cm-name">${esc(m.away)}</span>${countryChip(m.awayCountry, m.awayCountryFr, m.awayCountryEn)}</span>
    </span>
    <span style="text-align:right"><span class="cont-score">${score}</span> ${sets}<br>${status}</span>
  </button>`;
}
function openContMatch(m){
  const ov = document.createElement('div');
  ov.className = 'overlay'; ov.id = 'contMatchOverlay';
  ov.innerHTML = `<div class="sheet">
    <span class="sheet-grab" aria-hidden="true"></span>
    <h2>${t('contReplay')} · ${esc(m.label || (t('contGroupWord') + ' ' + (m.group || '')))}</h2>
    <p class="muted small">${fmtDateTime(m.kickoff)} · 16h00 UTC · ${m.status === 'live' ? t('contLive') : m.status === 'done' ? t('contDone') : t('contUpcoming')}</p>
    <div class="vs" style="margin:var(--s13) 0">
      <div><div class="tn">${esc(m.home)}</div>${countryChip(m.homeCountry, m.homeCountryFr, m.homeCountryEn)}</div>
      <div class="x">${m.status === 'upcoming' ? 'VS' : (m.setsWon || [0,0]).join(' - ')}</div>
      <div><div class="tn">${esc(m.away)}</div>${countryChip(m.awayCountry, m.awayCountryFr, m.awayCountryEn)}</div>
    </div>
    ${m.sets && m.sets.length ? `<table>${m.sets.map((x, i) =>
      `<tr><td>${t('set')} ${i + 1}</td><td><strong>${x[0]} - ${x[1]}</strong></td></tr>`).join('')}</table>`
      : `<p class="muted">${t('contUpcoming')} : ${fmtDateTime(m.kickoff)} · 16h00 UTC</p>`}
    <button class="btn primary block" id="closeContMatch" style="margin-top:var(--s13)">${t('close')}</button>
  </div>`;
  document.body.appendChild(ov);
  $('#closeContMatch', ov).onclick = () => ov.remove();
  ov.onclick = e => { if (e.target === ov) ov.remove(); };
}
function renderContSpectator(){
  const host = $('#contSpectator');
  if (!host) return;
  if (!contData){ host.innerHTML = `<div class="loading">${t('loading')}</div>`; return; }
  const d = contData;
  const comp = d.competitions.find(c => c.id === contSel.comp) || d.competitions[0];
  const cont = state.continental || {};
  const groups = contSel.filterMy
    ? comp.groups.filter(g => g.clubs.some(c => c.myCountry || c.me))
    : comp.groups;
  const coef = d.coefficients || {table: []};
  const myCoef = (coef.table || []).find(r => r.code === state.club.country);
  const koSection = (title, ties) => ties && ties.length ? `
    <h3>${title}${comp.knockout.provisional ? ' · <span class="muted small">' + t('contProvisional') + '</span>' : ''}</h3>
    <div class="cont-ko">${ties.map(m => `<div class="cont-tie${m.myCountry ? ' my-country' : ''}">${contMatchHTML(m)}</div>`).join('')}</div>` : '';
  host.innerHTML = `
  <div class="cont-controls">
    <label class="f" style="margin:0"><span>${t('continent')}</span>
      <select id="contContinent">${d.continents.map(c =>
        `<option value="${esc(c)}" ${c === d.continent ? 'selected' : ''}>${esc(continentName(c))}</option>`).join('')}</select></label>
    <div class="cont-tabs" role="tablist">
      ${d.competitions.map(c => `<button class="btn sm ${c.id === comp.id ? 'primary' : ''}" data-cont-comp="${c.id}">${t(c.id === 'continental1' ? 'evCont1' : 'evCont2')}</button>`).join('')}
    </div>
    <button class="btn sm ${contSel.filterMy ? 'primary' : ''}" id="contFilterMy" aria-pressed="${contSel.filterMy}">${flagEmoji(state.club.country)} ${t('contFilterMy')}</button>
    <span class="muted small">${comp.clubsCount} ${t('contClubsEngaged')} · ${comp.groups.length} ${t('contGroups').toLowerCase()}</span>
    ${d.liveNow ? `<span class="cont-live">● ${t('contLive')}</span>` : ''}
  </div>
  <div class="cont-banner" id="contBanner">
    ${d.qualified
      ? `<strong class="gold">${t(d.userComp === 'continental1' ? 'evCont1' : 'evCont2')}</strong> · ${t('contQualified')}
         ${cont.stageLabel ? '· ' + esc(cont.stageLabel) : ''} · ${t('pointsEarned')} : <strong>${cont.pointsEarned != null ? cont.pointsEarned : 0}</strong>
         ${cont.alive && cont.opponent ? '<br>' + t('opponent') + ' : <strong>' + esc(cont.opponent.name) + '</strong> ' + countryChip(cont.opponent.country) : ''}
         ${cont.due ? `<button class="btn primary sm" data-play-type="${esc(cont.comp)}" style="margin-left:var(--s8)">${t('playCont')}</button>` : ''}`
      : `${flagEmoji(state.club.country)} <strong>${t('contNotQualifiedBanner')}</strong>
         <span class="muted small">${d.seasonOne ? t('contSeasonOne') : t('contQualifyHow')}</span>`}
    ${d.nextRound ? `<div class="muted small" style="margin-top:var(--s5)">${t('contNext')} : ${esc(d.nextRound.label)} · ${fmtDateTime(d.nextRound.kickoff)} · 16h00 UTC</div>` : ''}
  </div>
  ${comp.myCountryClubs.length ? `<h3>${flagEmoji(state.club.country)} ${t('contMyCountry')} · ${esc(countryName(state.club.country))} (${comp.myCountryClubs.length})</h3>
  <div class="cont-my">${comp.myCountryClubs.map(c => `
    <div class="cont-myclub${c.me ? ' me' : ''}">
      <strong>${esc(c.name)}${c.me ? ' <span class="gold">' + t('you') + '</span>' : ''}</strong>
      ${countryChip(c.country, c.countryFr, c.countryEn)}
      <span class="muted small">${t('contGroupWord')} ${esc(c.group)} · ${c.pos}${lang === 'fr' ? 'e' : ''} · ${c.pts} ${t('pts')} · ${c.w}${t('w')}/${c.l}${t('l')} · ${t('sets')} ${c.setsW}–${c.setsL}</span>
    </div>`).join('')}</div>` : ''}
  <h3>${t('contGroups')}${contSel.filterMy ? ' · ' + t('contMyCountry') : ''}</h3>
  <div class="cont-groups">
    ${groups.map(g => `
    <div class="cont-group${g.clubs.some(c => c.myCountry || c.me) ? ' mine' : ''}">
      <h3>${t('contGroupWord')} ${esc(g.name)}</h3>
      <div class="tablewrap"><table>
        <tr><th>${t('contPos')}</th><th>${t('team')}</th><th>${t('pts')}</th><th>${t('w')}</th><th>${t('l')}</th><th>${t('sets')}</th></tr>
        ${g.clubs.map(c => `<tr class="${c.me ? 'me' : c.myCountry ? 'my-country' : ''}">
          <td>${c.pos}</td><td style="text-align:left">${contClubCell(c)}</td>
          <td><strong>${c.pts}</strong></td><td>${c.w}</td><td>${c.l}</td><td>${c.setsW}–${c.setsL}</td></tr>`).join('')}
      </table></div>
      <h3>${t('contMatches')}</h3>
      ${g.matches.map(contMatchHTML).join('')}
    </div>`).join('') || `<div class="empty">—</div>`}
  </div>
  <h3 style="margin-top:var(--s21)">${t('contKnockout')}</h3>
  ${comp.knockout.champion ? `<p><strong class="gold">🏆 ${t('contChampion')} : ${esc(comp.knockout.champion)}</strong> ${countryChip(comp.knockout.championCountry)}</p>` : ''}
  ${koSection(t('contQuart'), comp.knockout.quart)}
  ${koSection(t('contDemi'), comp.knockout.demi)}
  ${koSection(t('contFinale'), comp.knockout.finale)}
  <h3 style="margin-top:var(--s21)">${t('coefTitle')} · ${esc(continentName(coef.continent || d.continent))}</h3>
  ${myCoef && d.continent === d.userContinent ? `<p class="small">${flagEmoji(myCoef.code)} ${esc(countryName(myCoef.code))} : <strong class="gold">${t('rank')} ${myCoef.rank}</strong>
    · ${t('coefficient')} ${myCoef.coefficient} · ${t('placesElite')} ${myCoef.placesElite} · ${t('placesCup2')} ${myCoef.placesCup2}</p>` : ''}
  <div class="scroll-y" style="max-height:420px"><table class="sticky-table">
    <tr><th>${t('rank')}</th><th>${t('country')}</th><th>${t('coefficient')}</th><th>${t('placesElite')}</th><th class="col-opt">${t('placesCup2')}</th></tr>
    ${(coef.table || []).map(r => `<tr class="${r.code === state.club.country ? 'me' : ''}">
      <td>${r.rank}</td><td style="text-align:left">${countryChip(r.code, r.fr, r.en)}</td>
      <td><strong>${r.coefficient}</strong></td><td>${r.placesElite}</td><td class="col-opt">${r.placesCup2}</td></tr>`).join('')}
  </table></div>
  ${coef.champions && coef.champions.length ? `<h3>${t('contChampions')}</h3>
    <table>${[...coef.champions].reverse().map(c => `<tr><td>${t('seasonWord')} ${c.season}</td>
      <td style="text-align:left">${t('evCont1')} : ${esc(c.continental1 ? c.continental1.club : '—')} ${c.continental1 ? countryChip(c.continental1.country) : ''}</td>
      <td style="text-align:left">${t('evCont2')} : ${esc(c.continental2 ? c.continental2.club : '—')} ${c.continental2 ? countryChip(c.continental2.country) : ''}</td></tr>`).join('')}</table>` : ''}`;
  const sel = $('#contContinent', host);
  if (sel) sel.onchange = () => { contSel.continent = sel.value; contData = null; renderContSpectator(); loadContSpectator(); };
  $$('[data-cont-comp]', host).forEach(b => b.onclick = () => { contSel.comp = b.dataset.contComp; renderContSpectator(); });
  const filt = $('#contFilterMy', host);
  if (filt) filt.onclick = () => { contSel.filterMy = !contSel.filterMy; renderContSpectator(); };
  $$('[data-cont-match]', host).forEach(b => b.onclick = () => {
    try { openContMatch(JSON.parse(b.dataset.contMatch)); } catch(e){}
  });
  bindPlayButtons();
}
async function loadContSpectator(){
  try {
    const d = await api('/api/continental?continent=' + encodeURIComponent(contSel.continent || ''));
    contData = d.continental;
    if (contData && !contSel.comp) contSel.comp = contData.userComp || 'continental1';
    if (contData) contSel.continent = contData.continent;
  } catch(e){ contData = null; }
  if (tab === 'tournaments' && sub.tournaments === 'cups') renderContSpectator();
}

function viewComps(){
  const cup = state.cup || {};
  const cont = state.continental || {};
  const coef = state.coefficients || {table: []};
  const playoff = state.playoff || {};
  const myCoef = (coef.table || []).find(r => r.code === state.club.country);
  viewEl().innerHTML = `
  <div class="card" id="cupCard">
    <h2>${t('cupTitle')} · ${t('seasonWord')} ${cup.season || state.season}</h2>
    ${cup.champion ? `<p>${t('cupChampion')} : <strong class="gold">${esc(cup.champion)}</strong></p>` : ''}
    ${cup.alive ? `<p><span class="badge gold">${t('cupAlive')}</span> ${t('cupRound')} : <strong>${esc(cup.roundName || '')}</strong></p>
      ${oppLine(cup.opponent, cup.home)}
      <p class="muted small">${t('kickoff')} : ${fmtDateTime(cup.nextKickoff)} · 13h00 UTC</p>
      ${cup.due ? `<button class="btn primary block" data-play-type="cup" style="margin-top:var(--s13)">${t('playCup')}</button>`
                : `<div class="eventcd" data-countdown="${esc(cup.nextKickoff || '')}">--:--:--</div>`}`
    : (!cup.champion ? `<p class="muted">${t('cupOut')} ${esc(cup.eliminatedRound || '—')}</p>` : '')}
    ${cup.history && cup.history.length ? `<h3>${t('myResults')}</h3>
      <table>${cup.history.map(h => `<tr><td style="text-align:left">${esc(h.round)} ${t('vs')} ${esc(h.opponent)}${h.opponentDivision ? ' (D' + h.opponentDivision + ')' : ''}</td>
        <td class="${h.won ? 'green' : 'red'}"><strong>${h.won ? t('w') : t('l')}</strong></td><td>${esc(setsStr(h.sets))}</td></tr>`).join('')}</table>` : ''}
    ${cup.otherResults && cup.otherResults.length ? `<h3>${t('otherResults')}</h3>
      <table>${cup.otherResults.map(r => `<tr><td style="text-align:left">${esc(r.home)} – ${esc(r.away)}</td>
        <td><strong>${r.setsWon ? r.setsWon.join('-') : ''}</strong></td></tr>`).join('')}</table>` : ''}
    ${cup.schedule ? `<h3>${t('schedule')}</h3>
      <table>${cup.schedule.map(r => `<tr class="${r.name === cup.roundName && cup.alive ? 'me' : ''}">
        <td style="text-align:left">${esc(r.name)}</td><td>${fmtDateTime(r.date)}</td><td class="muted">13h00 UTC</td></tr>`).join('')}</table>` : ''}
  </div>

  <div class="card" id="contCard">
    <h2>${t('contTitle')} · ${t('contSpectator')}</h2>
    <div id="contSpectator"><div class="loading">${t('loading')}</div></div>
  </div>

  <div class="card" id="playoffCard">
    <h2>${t('playoffTitle')}</h2>
    ${state.seasonOutcome ? `<p class="small">${t('seasonOutcome')} : <strong class="gold">${state.seasonOutcome.pos}</strong> · ${t('division')} ${state.seasonOutcome.division}</p>` : ''}
    ${playoff.pending ? `<p><strong>${playoff.kind === 'promotion' ? t('playoffPromotion') : t('playoffMaintien')}</strong></p>
      ${oppLine(playoff.opponent, playoff.home)}
      <p class="muted small">${t('kickoff')} : ${fmtDateTime(playoff.nextKickoff)} · 13h00 UTC</p>
      ${playoff.due ? `<button class="btn primary block" data-play-type="playoff" style="margin-top:var(--s13)">${t('playPlayoff')}</button>`
                    : `<div class="eventcd" data-countdown="${esc(playoff.nextKickoff || '')}">--:--:--</div>`}`
    : playoff.result ? `<p>${playoff.result.kind === 'promotion' ? t('playoffPromotion') : t('playoffMaintien')}
        ${t('vs')} ${esc(playoff.result.opponent)} :
        <strong class="${playoff.result.won ? 'green' : 'red'}">${playoff.result.won ? t('w') : t('l')}</strong>
        <span class="muted">${esc(setsStr(playoff.result.sets))}</span></p>`
    : `<p class="muted small">${t('noPlayoff')}</p>`}
  </div>

`;
  bindPlayButtons();
  bindCountdowns();
  if (!contSel) contSel = {continent: '', comp: (state.continental && state.continental.comp) || 'continental1', filterMy: true};
  contData = null;
  loadContSpectator();
  /* Directs continentaux : rafraîchir les scores pendant la fenêtre live. */
  every(30000, () => { if (contData && contData.liveNow) loadContSpectator(); });
}

/* ================= accueil : 4 pôles ================= */
function viewHome(){
  const club = state.club;
  const ev = nextEvent();
  const pos = clubPosition();
  const calNext = (state.calendar || []).find(c => c.md === state.matchday)
    || (state.calendar || []).find(c => !c.score);
  const oppOf = ev2 => {
    if (!ev2) return null;
    if (ev2.type === 'league' && calNext){
      const oppName = calNext.home === club.name ? calNext.away : calNext.home;
      return (state.standings || []).find(r => r.name === oppName) || {name: oppName};
    }
    if (ev2.type === 'cup' && state.cup && state.cup.opponent) return state.cup.opponent;
    if ((ev2.type === 'continental1' || ev2.type === 'continental2')
        && state.continental && state.continental.opponent) return state.continental.opponent;
    if (ev2.type === 'playoff' && state.playoff && state.playoff.opponent) return state.playoff.opponent;
    return null;
  };
  const nextOpp = oppOf(ev);
  const watchAlerts = (state.watchlist || []).filter(w => (w.alerts || []).length).length;
  const tile = (pole, badge) => {
    const [, titleKey, descKey, icon] = poleMeta(pole);
    return `<button class="hometile" data-go="${pole}">
       <span class="ht-icowrap">${pole === 'club'
         ? crestOf(state.identity ? {identity: state.identity, name: club.name} : club, 34)
         : `<svg class="ht-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg>`}</span>
       <span class="ht-title">${t(titleKey)}</span>
       <span class="ht-desc">${t(descKey)}</span>
       ${badge ? `<span class="navbadge ht-badge">${badge} ${t('alertsWord')}</span>` : ''}
     </button>`;
  };
  viewEl().innerHTML = `
  <div class="homewrap">
    <div class="homehead" id="homeClubInfo">
      <div class="clubchip">${crestOf(state.identity ? {identity: state.identity, name: club.name} : club, 44)}
        <span class="clubname">${esc(club.name)}<small>D${club.division} · ${t('group')} ${club.group}${pos ? ' · ' + pos + (lang === 'fr' ? 'e' : '') : ''} · ${esc(countryName(club.country))}</small></span>
      </div>
      <div class="homestats">
        <span class="homestat"><small>${t('budget')}</small><strong class="${state.budget < 0 ? 'red' : ''}">${fmtMoney(state.budget)}</strong></span>
        <span class="homestat"><small>${t('credits')}</small><strong class="gold">${fmtNum(state.credits)}</strong></span>
        <span class="homestat homeclock"><small id="homeDate"></small><strong id="homeTime"></strong></span>
      </div>
      ${modeBadgeHTML()}
      <button class="iconbtn" id="langBtn" aria-label="${esc(t('language'))}">${lang === 'fr' ? 'EN' : 'FR'}</button>
    </div>
    <div class="hometiles" id="homeTiles">
      ${tile('club')}
      ${tile('team')}
      ${tile('tournaments')}
      ${tile('transfers', watchAlerts || '')}
    </div>
    <div class="card homenext" id="homeNext">
      ${ev ? `<div class="duel">
        <span class="duel-side">${crestOf(state.identity ? {identity: state.identity, name: club.name} : club, 34)}<span class="duel-name">${esc(club.name)}</span></span>
        <span class="duel-vs">VS</span>
        <span class="duel-side">${nextOpp ? crestOf(nextOpp, 34) : ''}<span class="duel-name">${esc(nextOpp ? nextOpp.name : '—')}</span></span>
        <span class="duel-meta"><strong>${t('topNext')} · ${esc(eventLabel(ev))}</strong>
          <span class="muted small">${fmtDateTime(ev.date)} · ${EVENT_UTC_HOUR[ev.type] || ''}</span>
          ${ev.due ? '' : `<span class="cd-pill" data-countdown="${esc(ev.date)}">--:--:--</span>`}</span>
      </div>
      ${ev.due ? `<button class="btn primary" data-play-type="${esc(ev.type)}">${t('playNow2')}</button>` : ''}`
      : `<div style="flex:1;min-width:0"><strong>${esc(club.name)}</strong></div>`}
      ${liveBtnHTML('homeLiveBtn')}
      <button class="btn sm btn-ghost" id="homeFriendly">${t('playFriendly')}</button>
    </div>
  </div>`;
  $$('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  bindLang();
  bindLiveBtn('homeLiveBtn');
  bindPlayButtons();
  bindCountdowns();
  $('#homeFriendly').onclick = () => startMatch('friendly');
  const tickClock = () => {
    const now = new Date();
    const d = $('#homeDate'), tm = $('#homeTime');
    if (d) d.textContent = now.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', {weekday:'short', day:'numeric', month:'short'});
    if (tm) tm.textContent = now.toLocaleTimeString(lang === 'fr' ? 'fr-FR' : 'en-GB', {hour:'2-digit', minute:'2-digit'});
  };
  tickClock(); every(1000, tickClock);
}

/* ================= Club : finances, stade, staff, identité, social, journal, réglages ================= */
function viewClub(){
  ({finances: viewClubFinances, stadium: viewClubStadium, staff: viewStaff,
    identity: viewIdentity, social: viewSocial, journal: viewClubJournal,
    settings: viewClubSettings}[sub.club] || viewClubFinances)();
}
const kpiBox = (v, l) => `<div class="box"><div class="v">${v}</div><div class="l">${l}</div></div>`;
function budgetCurveSVG(history){
  const pts = (history || []).filter(h => h.balance != null).slice(-24);
  if (pts.length < 2) return '';
  const vals = pts.map(h => h.balance);
  const min = Math.min(...vals, 0), max = Math.max(...vals, 1);
  const X = i => 64 + i * 392 / (pts.length - 1);
  const Y = v => 70 - (v - min) / (max - min || 1) * 52;
  const line = pts.map((h, i) => `${X(i).toFixed(1)},${Y(h.balance).toFixed(1)}`).join(' ');
  const grid = [min, (min + max) / 2, max].map(v =>
    `<line x1="64" y1="${Y(v)}" x2="456" y2="${Y(v)}" class="bc-grid"/>
     <text x="60" y="${Y(v) + 4}" class="bc-lab" text-anchor="end">${esc(fmtMoney(v))}</text>`).join('');
  return `<svg class="budgetcurve" viewBox="0 0 520 84" role="img" aria-label="${esc(t('financeHistory'))}">
    ${grid}
    <polygon points="64,76 ${line} 456,76" fill="rgba(201,162,39,.12)"/>
    <polyline points="${line}" fill="none" stroke="#e6c65a" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="${X(0)}" cy="${Y(vals[0])}" r="4" fill="#98a3bd"/>
    <text x="${X(0)}" y="${Math.max(12, Y(vals[0]) - 8)}" class="bc-lab" text-anchor="middle">${esc(fmtMoney(vals[0]))}</text>
    <circle cx="${X(pts.length - 1)}" cy="${Y(vals[vals.length - 1])}" r="4.5" fill="#e6c65a"/>
    <text x="${X(pts.length - 1) + 6}" y="${Y(vals[vals.length - 1]) + 4}" class="bc-lab bc-end">${esc(fmtMoney(vals[vals.length - 1]))}</text>
  </svg>`;
}
function viewClubFinances(){
  const wages = state.wages != null ? state.wages : (state.squad || []).reduce((sum, x) => sum + (x.wage || 0), 0);
  const wb = state.wagesBreakdown || {};
  const fin = state.finance || {history: [], debtLevel: 0};
  viewEl().innerHTML = `
  <div class="card"><h2>${esc(state.club.name)}</h2>
    <div class="kpi">
      ${kpiBox(fmtMoney(state.budget) + (fin.history && fin.history.length
        ? `<span class="kpi-var ${fin.history[fin.history.length - 1].amount >= 0 ? 'green' : 'red'}">${fin.history[fin.history.length - 1].amount >= 0 ? '▲ +' : '▼ '}${fmtMoney(fin.history[fin.history.length - 1].amount)} · ${t('thisWeek')}</span>` : ''), t('budget'))}
      ${kpiBox(fmtNum(state.credits), t('credits'))}
      ${kpiBox(fmtMoney(wages), t('wages'))}
      ${kpiBox('D' + state.club.division, t('division') + ' · ' + t('group') + ' ' + state.club.group)}
    </div>
    ${budgetCurveSVG(fin.history)}
    <h3>${t('wages')}</h3>
    <div class="wagebreak">
      ${[[t('tabSquad'), wb.players], [t('staffTitle'), wb.staff]]
        .map(([lab, val]) => `<div class="wagebar-row"><span>${lab}</span>
          <span class="wagebar"><span style="width:${wages ? Math.min(100, Math.abs(val || 0) / wages * 100) : 0}%"></span></span>
          <strong>${fmtMoney(val)}</strong></div>`).join('')}
    </div>
    <div class="wagegrid">${[...(state.squad || [])].sort((a, b) => (b.wage || 0) - (a.wage || 0)).map(x => {
      const top = Math.max(1, ...(state.squad || []).map(y => y.wage || 0));
      return `<div class="wagebar-row"><span>${esc(x.name.split(' ').slice(-1)[0])} <span class="muted">${esc(x.pos)}</span></span>
       <span class="wagebar"><span style="width:${Math.min(100, (x.wage || 0) / top * 100)}%"></span></span>
       <strong>${fmtMoney(x.wage)}</strong></div>`; }).join('')}
    </div></div>
  <div class="card" id="financeCard"><h2>${t('finances')}</h2>
    <p>${t('debtLevel')} : <strong class="${fin.debtLevel ? 'red' : 'green'}">${fin.debtLevel || 0} — ${t('debt' + (fin.debtLevel || 0))}</strong></p>
    ${fin.pointsPenalty ? `<p class="red small">${t('pointsPenalty')} : -${fin.pointsPenalty}</p>` : ''}
    ${fin.bankruptcyPending ? `<p class="red small">${t('bankruptcy')}</p>` : ''}
    <h3>${t('financeHistory')}</h3>
    ${fin.history && fin.history.length ? `<div class="scroll-y" style="max-height:320px"><table>
      ${[...fin.history].reverse().map(h => `<tr>
        <td style="text-align:left">${esc(h.label)}<span class="muted small" style="display:block">${fmtDateTime(h.at)}</span></td>
        <td class="${h.amount >= 0 ? 'green' : 'red'}"><strong>${h.amount >= 0 ? '▲ +' : '▼ '}${fmtMoney(h.amount)}</strong></td>
        <td class="muted">${fmtMoney(h.balance)}</td></tr>`).join('')}
    </table></div>` : `<div class="empty">—</div>`}
  </div>
  <div class="card" id="sponsorCard"><h2>${t('sponsor')}</h2>
    ${state.sponsor
      ? `<p>${t('currentSponsor')} : <strong class="gold">${esc(state.sponsor.name)}</strong>
         · ${fmtMoney(state.sponsor.amount)} + ${fmtMoney(state.sponsor.perMatch)} ${t('perMatch')}
         ${state.sponsor.seasonsLeft ? ' · ' + state.sponsor.seasonsLeft + ' ' + t('seasonWord').toLowerCase() : ''}</p>`
      : `<p class="muted small">${t('noSponsor')}</p>`}
    <h3>${t('sponsorOffers')}</h3>
    ${(state.sponsorOffers || []).map(o => `<div class="row" style="justify-content:space-between;padding:var(--s8) 0;border-bottom:1px solid #222c49">
      <span><strong>${esc(o.name)}</strong><span class="muted small" style="display:block">${fmtMoney(o.amount)} + ${fmtMoney(o.perMatch)} ${t('perMatch')}</span></span>
      <button class="btn sm primary" data-sponsor="${esc(o.id)}">${t('choose')}</button>
    </div>`).join('') || `<div class="empty">—</div>`}
  </div>`;
  $$('[data-sponsor]').forEach(b => b.onclick = async () => {
    try { const d = await post('/api/sponsor', {id: b.dataset.sponsor}); state = d.state; render(); } catch(e){}
  });
}
function stadiumSVG(stadium){
  const prev = stadium.attendancePreview || {};
  const stands = prev.stands || [];
  const byKey = k => stands.find(x => x.key === k) || {name: (stadium.stands || {})[k] || k, fill: 0, attendance: 0, capacity: 0};
  const fillColor = f => `rgba(201,162,39,${0.12 + Math.min(1, (f || 0) / 100) * 0.75})`;
  const standRect = (k, x, y, w, h) => { const st = byKey(k);
    const f = Math.max(0, Math.min(1, (st.fill || 0) / 100));
    const horiz = w > h;
    const fw = horiz ? w * f : w, fh = horiz ? h : h * f;
    const fx = x, fy = horiz ? y : y + h - fh;
    return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#141d33" stroke="#3c4c78"/>
      <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="8" fill="${fillColor(st.fill)}"/>
      <text x="${x + w / 2}" y="${y + h / 2 - 4}" class="stad-name" textLength="${Math.min(w - 14, Math.max(40, String(st.name || '').length * 8.4))}" lengthAdjust="spacingAndGlyphs">${esc(st.name)}</text>
      <text x="${x + w / 2}" y="${y + h / 2 + 15}" class="stad-fill">${Math.round(st.fill || 0)} % · ${fmtNum(st.attendance)}/${fmtNum(st.capacity)}</text></g>`; };
  return `<svg class="stadiumviz" viewBox="0 0 640 360" role="img" aria-label="${esc(prev.arenaName || stadium.arenaName || t('stadium'))}">
    ${standRect('north', 150, 14, 340, 52)}
    ${standRect('south', 150, 294, 340, 52)}
    ${standRect('west', 14, 80, 110, 200)}
    ${standRect('east', 516, 80, 110, 200)}
    <rect x="150" y="86" width="340" height="188" rx="10" class="stad-court"/>
    <rect x="176" y="104" width="288" height="152" fill="none" stroke="rgba(238,241,248,.55)" stroke-width="2.5"/>
    <line x1="248" y1="104" x2="248" y2="256" class="court-line"/>
    <line x1="392" y1="104" x2="392" y2="256" class="court-line"/>
    <rect x="316" y="96" width="8" height="168" fill="rgba(238,241,248,.28)"/>
    ${Array.from({length: 11}, (_, i) => `<line x1="316" y1="${104 + i * 15}" x2="324" y2="${104 + i * 15}" stroke="rgba(238,241,248,.5)"/>`).join('')}
    <rect x="316" y="96" width="8" height="7" fill="#f5f7ff"/>
    <text x="320" y="292" class="stad-arena">${esc(prev.arenaName || stadium.arenaName || '')}</text>
  </svg>`;
}
const FAC_ICONS = {
  stands:'<path d="M4 18h16M6 18v-5h12v5M4 13l8-6 8 6M10 18v-4h4v4"/>',
  shop:'<path d="M5 8h14l-1.5 11h-11zM8 8a4 4 0 0 1 8 0"/>',
  academy:'<path d="M12 20v-7M12 13c0-4 3-7 8-7 0 5-3 8-8 7zM12 13c0-4-3-7-8-7 0 5 3 8 8 7z"/>',
  gym:'<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>',
  medical:'<path d="M12 5v14M5 12h14"/><circle cx="12" cy="12" r="9"/>',
  scouting:'<circle cx="10" cy="10" r="6"/><path d="M15 15l6 6M10 7v3l2 2"/>',
  fanzone:'<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M9 21h6M12 17v4M10 9l5 2-5 2z"/>',
  parking:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M10 17V7h4a3 3 0 0 1 0 6h-4"/>',
};
function facilityEffectText(id, level, stadium){
  const l = level;
  switch(id){
    case 'stands': return tpl(t('facEffStands'), {v: fmtNum(level === (stadium.level || 1)
      ? stadium.capacity : [1500,3000,5000,8000,12000,18000,25000][level - 1])});
    case 'shop': return tpl(t('facEffShop'), {v: (0.35 + (l - 1) * 0.45).toFixed(2).replace('.', lang === 'fr' ? ',' : '.')});
    case 'academy': return tpl(t('facEffAcademy'), {v: (l - 1) * 2});
    case 'gym': return tpl(t('facEffGym'), {v: (1 + (l - 1) * 0.07).toFixed(2).replace('.', lang === 'fr' ? ',' : '.')});
    case 'medical': return tpl(t('facEffMedical'), {v: ((l - 1) * 0.8).toFixed(1).replace('.', lang === 'fr' ? ',' : '.')});
    case 'scouting': return tpl(t('facEffScouting'), {v: ((l - 1) * 0.5).toFixed(1).replace('.', lang === 'fr' ? ',' : '.')});
    case 'fanzone': return tpl(t('facEffFanzone'), {v: (l - 1) * 2, w: (l - 1) * 4});
    case 'parking': return tpl(t('facEffParking'), {v: ((l - 1) * 1.5).toFixed(1).replace('.', lang === 'fr' ? ',' : '.')});
    default: return '';
  }
}
function viewClubStadium(){
  const stadium = state.stadium || {};
  const prev = stadium.attendancePreview || {};
  const facilities = stadium.facilities || [];
  viewEl().innerHTML = `
  <div class="card" id="stadiumCard"><h2>${t('stadium')} · ${esc(prev.arenaName || stadium.arenaName || '')}</h2>
    <div class="stadiumgrid">
      <div>${stadiumSVG(stadium)}</div>
      <div>
        <div class="kpi stadiumkpi">
          ${kpiBox(fmtNum(stadium.capacity), t('capacity'))}
          ${kpiBox(stadium.level || 1, t('academyLevel'))}
          ${kpiBox(fmtMoney(stadium.ticketPrice), t('ticketPrice'))}
          ${kpiBox(stadium.nextCapacity ? fmtNum(stadium.nextCapacity) : '—', t('facNext'))}
          ${kpiBox(fmtNum(prev.attendance) + ' · ' + Math.round(prev.fillPct || 0) + ' %', t('attendance'))}
          ${kpiBox(fmtMoney(prev.expectedIncome), t('expectedIncome'))}
        </div>
        <p class="muted small" style="margin-top:var(--s8)">${t('budget')} : <strong class="gold">${fmtMoney(state.budget)}</strong>
          ${prev.shopIncome != null ? '· ' + t('facShop') + ' : ' + fmtMoney(prev.shopIncome) + ' / match' : ''}</p>
        <button class="btn block" id="gotoIdentity" style="margin-top:var(--s8)">${t('subIdentity')} · ${t('stands')}</button>
      </div>
    </div>
    <h3 style="margin-top:var(--s21)">${t('facTitle')}</h3>
    <div class="facgrid" id="facilitiesGrid">
      ${facilities.map(f => `
      <div class="facbox" data-facility="${esc(f.id)}">
        <div class="fac-head">
          <svg class="fac-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FAC_ICONS[f.id] || ''}</svg>
          <span class="fac-name">${t('fac' + f.id[0].toUpperCase() + f.id.slice(1))}</span>
          <span class="badge gold">${t('academyLevel')} ${f.level}/${f.max}</span>
        </div>
        <div class="fac-pips">${Array.from({length: f.max}, (_, i) =>
          `<span class="${i < f.level ? 'on' : ''}"></span>`).join('')}</div>
        <div class="fac-effect">${esc(facilityEffectText(f.id, f.level, stadium))}</div>
        ${f.upgradeCost != null
          ? `<div class="fac-next">${t('facNext')} (${t('academyLevel')} ${f.level + 1}) : ${esc(facilityEffectText(f.id, f.level + 1, stadium))}</div>
             <button class="btn primary sm block" data-fac-upgrade="${esc(f.id)}"
               ${state.budget < f.upgradeCost ? 'disabled' : ''}>${t('facUpgrade')} · ${fmtMoney(f.upgradeCost)}</button>`
          : `<div class="fac-next">${t('facMax')}</div>`}
      </div>`).join('')}
    </div>
  </div>`;
  $$('[data-fac-upgrade]').forEach(b => b.onclick = async () => {
    const f = facilities.find(x => x.id === b.dataset.facUpgrade);
    if (!f) return;
    const name = t('fac' + f.id[0].toUpperCase() + f.id.slice(1));
    if (!confirm(tpl(t('upgradeConfirm'), {what: name, cost: fmtMoney(f.upgradeCost)}))) return;
    try {
      const d = await post('/api/facility/upgrade', {id: f.id});
      state = d.state; render();
    } catch(e){}
  });
  $('#gotoIdentity').onclick = () => go('club', 'identity');
}
function staffEffectText(role, eff){
  if (!eff) return '';
  if (role === 'assistant') return tpl(t('effTraining'), {v: eff.trainingMultiplier});
  if (role === 'scout') return tpl(t('effScout'), {v: eff.potentialHalfWidth});
  if (role === 'preparer') return tpl(t('effPreparer'), {v: eff.sectorAttrBonus, w: eff.trainingMultiplierOnSector}) +
    ' · ' + t('sector_' + (eff.sector || 'attack'));
  if (role === 'analyst') return tpl(t('effAnalyst'), {v: eff.detailLevel, w: (eff.unlocks || []).join(', ')});
  return '';
}
function viewStaff(){
  const staff = state.staff || {};
  const effects = state.staffEffects || {};
  const market = state.staffMarket || [];
  const roles = ['assistant','scout','preparer','analyst'];
  const sectors = ['serve','reception','setting','attack','block','defense','physical','mental'];
  viewEl().innerHTML = `
  <div class="card" id="staffCard"><h2>${t('staffTitle')}</h2>
    <p class="muted small">${t('staffWage')} : <strong class="gold">${fmtMoney(effects.totalWage)}</strong></p>
    <div class="staffgrid">
    ${roles.map(role => { const m = staff[role] || {};
      return `<div class="staffbox">
        ${portraitHTML(m.faceSeed, 52, clubColors(), m.nat, t('role_' + role).split(' ')[0])}
        <div style="flex:1;min-width:0">
          <strong>${esc(m.name || '—')}</strong> <span class="badge gold">${t('level')} ${m.level || '—'}</span>
          <div class="muted small">${t('role_' + role)} · ${esc(countryName(m.nat) || m.nat || '')} · ${m.age || ''} ${t('age')} · ${fmtMoney(m.wage)}</div>
          <div class="small gold">${esc(staffEffectText(role, effects[role]))}</div>
          ${role === 'preparer' ? `<label class="f" style="margin-top:var(--s8)"><span>${t('sector')}</span>
            <select id="preparerSector">${sectors.map(sec =>
              `<option value="${sec}" ${effects.preparer && effects.preparer.sector === sec ? 'selected' : ''}>${t('sector_' + sec)}</option>`).join('')}
            </select></label>` : ''}
        </div>
      </div>`; }).join('')}
    </div>
  </div>
  <div class="card" id="staffMarketCard"><h2>${t('staffMarket')}</h2>
    <div class="staffgrid">
    ${market.map(c => `<div class="staffbox">
        ${portraitHTML(c.faceSeed, 52, clubColors(), c.nat, t('role_' + c.role).split(' ')[0])}
        <div style="flex:1;min-width:0">
          <strong>${esc(c.name)}</strong> <span class="badge gold">${t('level')} ${c.level}</span>
          <div class="muted small">${t('role_' + c.role)} · ${esc(countryName(c.nat) || c.nat || '')} · ${c.age} ${t('age')} · ${fmtMoney(c.wage)}</div>
          <div class="small gold">${esc(staffEffectText(c.role, c.effect))}</div>
          <div class="muted small">${t('signingFee')} : ${fmtMoney(c.signingFee)}</div>
          <button class="btn sm primary" data-hire="${esc(c.id)}" style="margin-top:var(--s5)">${t('hire')}</button>
        </div>
      </div>`).join('') || `<div class="empty">—</div>`}
    </div>
  </div>`;
  const sel = $('#preparerSector');
  if (sel) sel.onchange = async () => {
    try { const d = await post('/api/staff/sector', {sector: sel.value}); state = d.state; render(); toast(t('saved'), true); } catch(e){}
  };
  $$('[data-hire]').forEach(b => b.onclick = async () => {
    const c = market.find(x => String(x.id) === String(b.dataset.hire));
    if (c && !confirm(tpl(t('hireConfirm'), {name: c.name, role: t('role_' + c.role), level: c.level, fee: fmtMoney(c.signingFee)}))) return;
    try { const d = await post('/api/staff/hire', {candidateId: b.dataset.hire}); state = d.state; render(); toast(t('saved'), true); } catch(e){}
  });
}
let identityDraft = null;
let identityDraftFor = null;
function viewIdentity(){
  if (!identityDraft || identityDraftFor !== state.club.name){
    identityDraft = JSON.parse(JSON.stringify(state.identity || {}));
    identityDraftFor = state.club.name;
  }
  const d = identityDraft;
  d.crest = d.crest || {}; d.kits = d.kits || {home: {}, away: {}}; d.stands = d.stands || {};
  const colorField = (id, label, value) => `<label class="f"><span>${label}</span>
    <span class="row"><input type="color" id="${id}" value="${esc(value || '#c9a227')}">
    <input type="text" id="${id}Hex" value="${esc(value || '#c9a227')}" maxlength="7" style="flex:1"></span></label>`;
  const kitEditor = venue => `<div class="kitbox">
      <h3>${t(venue === 'home' ? 'kitHome' : 'kitAway')}</h3>
      <div class="jerseys kitstyles" data-kit="${venue}">
        ${[0,1,2,3,4,5].map(j => `<button type="button" data-j="${j}" class="${Number(d.kits[venue].style) === j ? 'on' : ''}">${jerseySVG(d.kits[venue].primary, d.kits[venue].secondary, j, 48)}${t('j' + j)}</button>`).join('')}
      </div>
      ${colorField('kit-' + venue + '-c1', t('color1'), d.kits[venue].primary)}
      ${colorField('kit-' + venue + '-c2', t('color2'), d.kits[venue].secondary)}
    </div>`;
  viewEl().innerHTML = `
  <div class="card" id="identityCard"><h2>${t('identityTitle')}</h2>
    <div class="identitygrid">
      <div class="crestpreview"><span id="crestPreview">${crestSVG(d.crest, 150, state.club.name)}</span>
        <div class="crest-sizes" id="crestSizes">${[24,48,96].map(z => crestSVG(d.crest, z, state.club.name)).join('')}</div>
        <div class="kitpair">
          <figure><span id="kitHomePreview">${jerseySVG(d.kits.home.primary, d.kits.home.secondary, d.kits.home.style, 72)}</span>
            <figcaption>${t('kitHome')}</figcaption></figure>
          <figure><span id="kitAwayPreview">${jerseySVG(d.kits.away.primary, d.kits.away.secondary, d.kits.away.style, 72)}</span>
            <figcaption>${t('kitAway')}</figcaption></figure>
        </div>
      </div>
      <div>
        <div class="grid2">
          <label class="f"><span>${t('crestShape')}</span>
            <select id="crestShape">${CREST_SHAPES.map(sh => `<option value="${sh}" ${d.crest.shape === sh ? 'selected' : ''}>${t('shape_' + sh)}</option>`).join('')}</select></label>
          <label class="f"><span>${t('crestSymbol')}</span>
            <select id="crestSymbol">${CREST_SYMBOLS.map(sy => `<option value="${sy}" ${d.crest.symbol === sy ? 'selected' : ''}>${t('symbol_' + sy)}</option>`).join('')}</select></label>
          <label class="f"><span>${t('initials')}</span>
            <input type="text" id="crestInitials" maxlength="3" value="${esc(d.crest.initials || '')}"></label>
          <label class="f"><span>${t('arenaName')}</span>
            <input type="text" id="arenaName" maxlength="40" value="${esc(d.arenaName || '')}"></label>
        </div>
        <div class="grid2">
          ${colorField('crestPrimary', t('crestPrimary'), d.crest.primary)}
          ${colorField('crestSecondary', t('crestSecondary'), d.crest.secondary)}
          ${colorField('crestAccent', t('crestAccent'), d.crest.accent)}
        </div>
        <h3>${t('stands')}</h3>
        <div class="grid2">
          ${['north','south','east','west'].map(k =>
            `<label class="f"><span>${t('stand_' + k)}</span>
             <input type="text" id="stand-${k}" maxlength="40" value="${esc(d.stands[k] || '')}"></label>`).join('')}
        </div>
      </div>
    </div>
    <div class="grid2" style="margin-top:var(--s13)">${kitEditor('home')}${kitEditor('away')}</div>
    <button class="btn primary block" id="saveIdentity" style="margin-top:var(--s13)">${t('saveIdentity')}</button>
  </div>`;
  const redraw = () => {
    $('#crestPreview').innerHTML = crestSVG(d.crest, 150, state.club.name);
    const cs = $('#crestSizes'); if (cs) cs.innerHTML = [24,48,96].map(z => crestSVG(d.crest, z, state.club.name)).join('');
    $('#kitHomePreview').innerHTML = jerseySVG(d.kits.home.primary, d.kits.home.secondary, d.kits.home.style, 72);
    $('#kitAwayPreview').innerHTML = jerseySVG(d.kits.away.primary, d.kits.away.secondary, d.kits.away.style, 72);
    $$('.kitstyles').forEach(box => {
      const venue = box.dataset.kit;
      $$('button', box).forEach(b => {
        const j = Number(b.dataset.j);
        b.className = Number(d.kits[venue].style) === j ? 'on' : '';
        b.innerHTML = jerseySVG(d.kits[venue].primary, d.kits[venue].secondary, j, 48) + t('j' + j);
      });
    });
  };
  const bindColor = (id, apply) => {
    const pk = $('#' + id), hex = $('#' + id + 'Hex');
    if (!pk) return;
    pk.oninput = e => { apply(e.target.value); hex.value = e.target.value; redraw(); };
    hex.onchange = e => {
      const v = e.target.value.trim();
      if (/^#[0-9a-fA-F]{6}$/.test(v)){ apply(v); pk.value = v; redraw(); }
    };
  };
  bindColor('crestPrimary', v => d.crest.primary = v);
  bindColor('crestSecondary', v => d.crest.secondary = v);
  bindColor('crestAccent', v => d.crest.accent = v);
  bindColor('kit-home-c1', v => d.kits.home.primary = v);
  bindColor('kit-home-c2', v => d.kits.home.secondary = v);
  bindColor('kit-away-c1', v => d.kits.away.primary = v);
  bindColor('kit-away-c2', v => d.kits.away.secondary = v);
  $('#crestShape').onchange = e => { d.crest.shape = e.target.value; redraw(); };
  $('#crestSymbol').onchange = e => { d.crest.symbol = e.target.value; redraw(); };
  $('#crestInitials').oninput = e => { d.crest.initials = e.target.value.toUpperCase(); redraw(); };
  $$('.kitstyles button').forEach(b => b.onclick = () => {
    d.kits[b.closest('.kitstyles').dataset.kit].style = Number(b.dataset.j); redraw();
  });
  $('#saveIdentity').onclick = async () => {
    d.arenaName = $('#arenaName').value.trim();
    ['north','south','east','west'].forEach(k => d.stands[k] = $('#stand-' + k).value.trim());
    try {
      const r = await post('/api/club/identity', {identity: d});
      state = r.state; identityDraft = null;
      toast(t('identitySaved'), true);
      render();
    } catch(e){}
  };
}
function viewSocial(){
  const social = state.social || {};
  const profile = social.profile || {};
  const friends = social.friends || [];
  const requests = social.requests || [];
  const ranking = social.managerRanking || [];
  const friendIds = new Set(friends.map(f => String(f.id)));
  const profileLine = pf => `<div class="staffbox">
      ${crestOf(pf, 44)}
      <div style="flex:1;min-width:0"><strong>${esc(pf.username || '')}</strong>${pf.me ? ' <span class="gold">' + t('you') + '</span>' : ''}
        <div class="muted small">${esc(pf.club || '')} · ${esc(countryName(pf.country) || pf.country || '')} · D${pf.division || '—'}</div>
        <div class="muted small">${t('titles')} ${pf.titles || 0} · ${t('cupWins')} ${pf.cupWins || 0} · ${t('promotions')} ${pf.promotions || 0} · ${t('w')}/${t('l')} ${pf.wins || 0}/${pf.losses || 0}</div>
      </div>
      ${pf.score != null ? `<span class="badge gold">${t('score')} ${fmtNum(pf.score)}</span>` : ''}
    </div>`;
  viewEl().innerHTML = `
  <div class="card" id="socialCard"><h2>${t('socialTitle')}</h2>
    <h3>${t('managerProfile')}</h3>
    ${profileLine(profile)}
    ${appMode === 'online' ? `<div class="row" style="margin-top:var(--s13)">
      <input type="text" id="friendUsername" placeholder="${t('friendByUsername')}" style="flex:1">
      <button class="btn primary sm" id="friendByName">${t('sendRequest')}</button></div>` : ''}
    ${requests.length ? `<h3>${t('friendRequests')}</h3>
      ${requests.map(r => `<div class="eventrow"><div style="flex:1;min-width:0">
        <strong>${esc((r.profile || {}).username || '')}</strong>
        <span class="muted small">${esc((r.profile || {}).club || '')} · ${esc(r.direction)} · ${esc(r.status)}</span></div>
        ${r.direction === 'incoming' && r.status === 'pending'
          ? `<button class="btn sm primary" data-friend-accept="${esc(r.id)}">${t('accept')}</button>
             <button class="btn sm" data-friend-refuse="${esc(r.id)}">${t('refuse')}</button>` : ''}
      </div>`).join('')}` : ''}
    <h3>${t('friends')} (${friends.length})</h3>
    ${friends.length ? friends.map(f => `<div class="eventrow"><div style="flex:1;min-width:0">${profileLine(f)}</div>
      <button class="btn sm" data-friend-remove="${esc(f.id)}">${t('removeFriend')}</button></div>`).join('')
      : emptyStateHTML('hands', t('noFriends'), t('emptySeeManagers'), 'data-empty-go="managers"')}
  </div>
  <div class="card" id="managerRankingCard"><h2>${t('managerRanking')} · ${esc(countryName(social.country) || social.country || '')}</h2>
    <div class="scroll-y" style="max-height:420px"><table class="sticky-table">
      <tr><th>${t('rank')}</th><th>${t('player')}</th><th>${t('club')}</th><th class="col-opt">${t('division')}</th><th>${t('score')}</th><th></th></tr>
      ${ranking.map(r => `<tr class="${r.me ? 'me' : ''}"><td>${r.rank || ''}</td>
        <td style="text-align:left">${esc(r.username || '')}${r.me ? ' <span class="gold">' + t('you') + '</span>' : ''}</td>
        <td><span class="teamcell">${crestOf(r, 22)}<span>${esc(r.club || '')}</span></span></td>
        <td class="col-opt">D${r.division || '—'}</td><td><strong>${fmtNum(r.score)}</strong></td>
        <td>${!r.me && !friendIds.has(String(r.id))
          ? `<button class="btn sm" data-friend-add="${esc(r.id)}">${t('addFriend')}</button>` : ''}</td></tr>`).join('')}
    </table></div>
  </div>`;
  const after = d => { if (d.state) state = d.state; render(); };
  $$('[data-friend-add]').forEach(b => b.onclick = async () => {
    try { after(await post('/api/social/friend', {managerId: b.dataset.friendAdd})); toast(t('saved'), true); } catch(e){}
  });
  $$('[data-friend-remove]').forEach(b => b.onclick = async () => {
    try { after(await post('/api/social/friend/remove', {managerId: b.dataset.friendRemove})); } catch(e){}
  });
  $$('[data-friend-accept]').forEach(b => b.onclick = async () => {
    try { after(await post('/api/social/friend/respond', {requestId: b.dataset.friendAccept, accept: true})); } catch(e){}
  });
  $$('[data-friend-refuse]').forEach(b => b.onclick = async () => {
    try { after(await post('/api/social/friend/respond', {requestId: b.dataset.friendRefuse, accept: false})); } catch(e){}
  });
  const byName = $('#friendByName');
  if (byName) byName.onclick = async () => {
    try { after(await post('/api/social/friend', {username: $('#friendUsername').value.trim()})); toast(t('saved'), true); } catch(e){}
  };
}
function viewClubJournal(){
  const rivalries = state.rivalries || [];
  const journal = [...(state.journal || [])].reverse().slice(0, 30);
  viewEl().innerHTML = `
  <div class="card" id="rivalriesCard"><h2>${t('rivalries')}</h2>
    ${rivalries.length ? rivalries.map(r => `<div style="padding:var(--s8) 0;border-bottom:1px solid #222c49">
        <strong>${esc(r.name)}</strong>
        <span class="muted small">${r.played} ${t('played')} · ${r.won} ${t('won')} · ${r.lost} ${t('lost')} · ${t('sets')} ${r.setsW}–${r.setsL}</span>
        ${r.lastResults && r.lastResults.length ? `<div class="muted small">${t('lastMeetings')} :
          ${r.lastResults.map(x => `${esc(x.score)} (${esc(x.comp)}, ${t('seasonWord')} ${x.season})`).join(' · ')}</div>` : ''}
      </div>`).join('') : emptyStateHTML('ball', t('noRivalry'), t('emptySeeMatches'), 'data-empty-go="matches"')}
  </div>
  <div class="card" id="journalCard"><h2>${t('journalTitle')}</h2>
    <p class="muted small" style="margin-bottom:var(--s8)">${t('lockerRoom')}</p>
    ${journal.length ? `<ul class="news">${journal.map(e =>
      `<li><span class="badge">${esc(e.type || '')}</span> ${esc(e.text)}
       <span class="muted small" style="display:block">${fmtDateTime(e.at)}</span></li>`).join('')}</ul>`
    : emptyStateHTML('feather', t('noNews'), t('emptySeeMatches'), 'data-empty-go="matches"')}
  </div>
  <div class="card"><h2>${t('news')}</h2>
    ${(state.news && state.news.length) ? `<ul class="news">${state.news.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : `<div class="empty">${t('noNews')}</div>`}
  </div>`;
}
function viewClubSettings(){
  const online = !!accountUser;
  viewEl().innerHTML = `
  <div class="card account-state-card" id="accountCard">
    <h2>${t('accountTitle')}</h2>
    <p class="account-state"><span class="state-dot ${online ? 'on' : 'local'}" aria-hidden="true"></span>
      <strong>${online ? esc(accountUser.username) : t('modeLocalShort')}</strong>
      <span class="muted small">${online ? t('accountStateOnline') : t('accountStateLocal')}</span></p>
    ${online
      ? `<button class="btn block" id="accountLogoutBtn">${t('accountLogout')}</button>`
      : `<p class="muted small" style="margin-bottom:var(--s8)">${t('loginFirst')}</p>
         ${accountFormHTML('set')}`}
  </div>
  <div class="card" id="settingsCard"><h2>${t('settingsTitle')}</h2>
    <div class="row" style="justify-content:space-between;margin-bottom:var(--s13)">
      <span class="small">${t('language')}</span>
      <span class="lang-switch" role="group" aria-label="${esc(t('language'))}">
        <button class="lang-pill ${lang === 'fr' ? 'on' : ''}" data-lang="fr">FR</button>
        <button class="lang-pill ${lang === 'en' ? 'on' : ''}" data-lang="en">EN</button>
      </span>
    </div>
    <button class="btn block" id="replayTutorial">${t('helpTutorial')}</button>
    <h3>${t('notifTitle')}</h3>
    <p class="muted small">${t('notifD')}</p>
    <p class="small" id="notifStatus" style="margin:var(--s8) 0">${notifPlugin()
      ? (notifState.permission === 'granted' ? t('notifOn') + ' (' + notifState.scheduled + ')' : t('notifOff'))
      : t('notifUnsupported')}</p>
    ${notifPlugin()
      ? `<button class="btn block" id="notifEnable">${t('notifEnable')}</button>`
      : `<p class="disabled-note"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/></svg>${t('notifDisabledWhy')}</p>
         <button class="btn block" id="notifEnable" disabled>${t('notifEnable')}</button>`}
    <h3>${t('serverTitle')}</h3>
    <p style="margin-bottom:var(--s8)">${modeBadgeHTML()} <span class="muted small">${appMode === 'online' ? t('sourceOnline') : appMode === 'offline' ? t('sourceOffline') : t('sourceLocal')}</span></p>
    <p class="muted small" style="margin-bottom:var(--s8)">${t('serverD')}</p>
    <label class="f"><span>${t('serverUrl')}</span>
      <input type="text" id="serverUrlInput" placeholder="https://…" value="${esc(serverUrl())}"></label>
    <button class="btn block" id="serverSave">${t('serverSave')}</button>
    <button class="btn block" id="privacyBtn" style="margin-top:var(--s13)">${t('privacyBtn')}</button>
    <div id="privacySlot"></div>
  </div>
  <div class="card danger-zone" id="dangerCard">
    <h2>${t('dangerZone')}</h2>
    ${online
      ? `<p class="muted small" style="margin-bottom:var(--s8)">${t('accountDeleteD')}</p>
         <label class="f"><span>${t('password')}</span>
           <input type="password" id="deletePassword" maxlength="128" autocomplete="current-password"></label>
         <button class="btn block danger" id="accountDeleteBtn">${t('accountDelete')}</button>`
      : `<button class="btn block danger" id="resetLocalBtn">${t('logout')}</button>`}
  </div>`;
  $$('[data-lang]').forEach(b => b.onclick = () => {
    if (lang === b.dataset.lang) return;
    lang = b.dataset.lang;
    localStorage.setItem('vp-lang', lang);
    document.documentElement.lang = lang;
    render();
  });
  $('#replayTutorial').onclick = () => startTutorial(0);
  $('#notifEnable').onclick = async () => {
    const r = await scheduleNotifications({request: true});
    const el = $('#notifStatus');
    if (el) el.textContent = !r.supported ? t('notifUnsupported')
      : r.permission === 'granted' ? t('notifOn') + ' (' + r.scheduled + ')'
      : t('notifDenied');
    if (r.permission === 'granted') toast(t('notifOn'), true);
  };
  $('#serverSave').onclick = () => {
    const v = $('#serverUrlInput').value.trim().replace(/\/+$/, '');
    try {
      /* Champ vidé = choix explicite « aucun serveur » : sans ce
         marqueur, l'URL par défaut de l'app native reviendrait. */
      localStorage.setItem('vp-server-url', v || 'none');
    } catch(e){}
    serverFallbackWarned = false;
    if (v) setPreferLocal(false);
    toast(t('serverSaved'), true);
    if (v && !accountUser) boot();
    else render();
  };
  if (!accountUser) bindAccountForm('set');
  const logoutBtn2 = $('#accountLogoutBtn');
  if (logoutBtn2) logoutBtn2.onclick = async () => {
    try { await post('/api/logout'); } catch(e){}
    clearToken();
    match = null; matchReport = null; matchView = false; state = null; tab = 'home';
    bootScreen = serverUrl() ? 'account' : null;
    if (!bootScreen) await loadLocalGame();
    render();
  };
  const deleteBtn = $('#accountDeleteBtn');
  if (deleteBtn) deleteBtn.onclick = async () => {
    if (!confirm(t('accountDeleteConfirm'))) return;
    try {
      await post('/api/account/delete', {password: $('#deletePassword').value});
      clearToken();
      match = null; matchReport = null; matchView = false; state = null; tab = 'home';
      bootScreen = serverUrl() ? 'account' : null;
      if (!bootScreen) await loadLocalGame();
      render();
    } catch(e){ /* message déjà affiché */ }
  };
  $('#privacyBtn').onclick = () => {
    const slot = $('#privacySlot');
    slot.innerHTML = slot.innerHTML ? '' : privacyHTML();
  };
  const resetBtn = $('#resetLocalBtn');
  if (resetBtn) resetBtn.onclick = async () => {
    if (!confirm(t('resetConfirm'))) return;
    stopMatchLoop();
    match = null; matchReport = null; matchView = false;
    try { await post('/api/reset'); } catch(e){}
    state = null; tab = 'home'; clubDraft = null; identityDraft = null; marketData = null;
    render();
  };
}

/* ================= Équipe : entraînement, centre de formation ================= */
function viewTraining(){
  const axes = ['serve','reception','set','attack','block','defense','physical','mental'];
  const eff = state.staffEffects || {};
  viewEl().innerHTML = `
  <div class="card" id="trainingCard"><h2>${t('training')}</h2>
    <p class="muted small" style="margin-bottom:var(--s8)">${t('role_assistant')} : ${esc(staffEffectText('assistant', eff.assistant))} ·
      ${t('role_preparer')} : ${esc(staffEffectText('preparer', eff.preparer))}</p>
    ${state.trainDoneToday
      ? `<p class="muted">${t('trainDone')}</p>`
      : `<p class="muted small" style="margin-bottom:var(--s13)">${t('trainingD')}</p>
         <div class="axisgrid">${axes.map(a => `<button class="btn sm" data-axis="${a}">${t('ax_' + a)}</button>`).join('')}</div>`}
  </div>`;
  $$('[data-axis]').forEach(b => b.onclick = async () => {
    try {
      const d = await post('/api/train', {axis: b.dataset.axis});
      state = d.state;
      if (d.message) toast(d.message, true);
      render();
    } catch(e){}
  });
}
function viewAcademy(){
  const academy = state.academy || {level: 1, youths: []};
  viewEl().innerHTML = `
  <div class="card" id="academyCard"><h2>${t('academy')}</h2>
    <p>${t('academyLevel')} : <strong class="gold">${academy.level}/5</strong>
      ${(state.squad || []).length >= 18 ? `<span class="badge red">${t('squadFull')} (18)</span>` : ''}</p>
    ${academy.upgradeCost != null
      ? `<button class="btn block" id="academyUpgrade" style="margin:var(--s13) 0">${t('upgradeAcademy')} · ${fmtMoney(academy.upgradeCost)}</button>` : ''}
    <h3>${t('youths')} (${(academy.youths || []).length})</h3>
    ${(academy.youths || []).length ? academy.youths.map(y => `<div class="player" style="cursor:default">
        <span class="player-face">${portraitHTML(y.faceSeed, 44, clubColors(), y.nat)}<span class="rating-medal">${y.rating}</span></span>
        <span><span class="nm">${esc(y.name)}</span> <span class="pos ${esc(y.pos)}">${esc(y.pos)}</span>
        <span class="meta" style="display:block">${esc(countryName(y.nat) || y.nat)} · ${y.age} ${t('age')} · ${t('rating')} ${y.rating} · ${t('potentialEst')} ${esc(potentialLabel(y))}</span>
        <span class="meta" style="display:block">${moraleBadge(y)} ${traitsHTML(y)}</span></span>
        <button class="btn sm primary" data-promote="${esc(y.id)}" ${(state.squad || []).length >= 18 ? 'disabled' : ''}>${t('promote')}</button>
      </div>`).join('') : `<div class="empty">${t('noYouth')}</div>`}
  </div>`;
  $$('[data-promote]').forEach(b => b.onclick = async () => {
    const y = (academy.youths || []).find(x => String(x.id) === String(b.dataset.promote));
    if (!confirm(tpl(t('promoteConfirm'), {name: y ? y.name : ''}))) return;
    try { const d = await post('/api/academy/promote', {youthId: b.dataset.promote}); state = d.state; render(); } catch(e){}
  });
  const au = $('#academyUpgrade');
  if (au) au.onclick = async () => {
    if (!confirm(tpl(t('upgradeConfirm'), {what: t('upgradeAcademy'), cost: fmtMoney(academy.upgradeCost)}))) return;
    try { const d = await post('/api/academy/upgrade'); state = d.state; render(); } catch(e){}
  };
}

/* ================= Tournois : statistiques, palmarès ================= */
const pctCell = v => v == null ? '—'
  : `<span class="pctcell"><span class="pctbar"><span style="width:${Math.max(0, Math.min(100, v))}%"></span></span>${v}%</span>`;
function statsHTML(){
  const stats = state.stats || {};
  return `<div class="card" id="statsPlayersCard"><h2>${t('statsPlayers')}</h2>
    ${(stats.players && stats.players.length) ? `<div class="tablewrap"><table class="sticky-table">
      <tr><th>${t('rank')}</th><th>${t('player')}</th><th class="col-opt">${t('club')}</th><th>${t('st_pts')}</th><th class="col-opt">${t('st_aces')}</th><th class="col-opt">${t('st_blocks')}</th><th>${t('st_attPct')}</th><th>${t('st_recPct')}</th><th>${t('st_assists')}</th></tr>
      ${[...stats.players].sort((a, b) => (b.pts || 0) - (a.pts || 0)).slice(0, 30).map((p, i) =>
        `<tr class="${i % 2 ? 'zebra' : ''} ${p.club === state.club.name ? 'me' : ''}">
         <td><span class="rankmedal r${i + 1}">${i + 1}</span></td>
         <td style="text-align:left">${esc(p.name)}</td><td style="text-align:left" class="muted col-opt">${esc(p.club)}</td>
         <td><strong>${p.pts || 0}</strong></td><td class="col-opt">${p.aces || 0}</td><td class="col-opt">${p.blocks || 0}</td>
         <td>${pctCell(p.attPct)}</td><td>${pctCell(p.recPct)}</td><td>${p.assists || 0}</td></tr>`).join('')}
    </table></div>` : `<div class="empty">—</div>`}
  </div>
  <div class="card" id="statsTeamsCard"><h2>${t('statsTeams')}</h2>
    ${(stats.teams && stats.teams.length) ? `<div class="tablewrap"><table>
      <tr><th>${t('team')}</th><th class="col-opt">${t('st_aces')}</th><th class="col-opt">${t('st_blocks')}</th><th>${t('st_attPct')}</th><th>${t('st_recPct')}</th></tr>
      ${stats.teams.map((r, i) => `<tr class="${i % 2 ? 'zebra' : ''} ${r.name === state.club.name ? 'me' : ''}">
        <td><span class="teamcell">${crestOf(r, 22)}<span>${esc(r.name)}</span></span></td>
        <td class="col-opt">${r.aces != null ? r.aces : '—'}</td><td class="col-opt">${r.blocks != null ? r.blocks : '—'}</td>
        <td>${pctCell(r.attPct)}</td><td>${pctCell(r.recPct)}</td></tr>`).join('')}
    </table></div>` : `<div class="empty">—</div>`}
  </div>`;
}
function viewStats(){ viewEl().innerHTML = statsHTML(); }
function viewPalmares(){
  const records = state.records || {};
  const manager = state.manager || {};
  viewEl().innerHTML = `
  <div class="card" id="trophiesCard"><h2>${t('trophies')}</h2>
    ${(state.trophies || []).length
      ? `<ul class="news">${[...state.trophies].reverse().map(x =>
          `<li><strong class="gold">${esc(x.label)}</strong></li>`).join('')}</ul>`
      : emptyStateHTML('trophy', t('noTrophy'), t('emptySeeLeague'), 'data-empty-go="league"')}
    <h3>${t('records')}</h3>
    <table>
      <tr><td style="text-align:left">${t('bestPos')}</td><td><strong>${records.bestLeaguePos != null ? records.bestLeaguePos : '—'}</strong></td></tr>
      <tr><td style="text-align:left">${t('mostWins')}</td><td><strong>${records.mostWinsSeason || 0}</strong></td></tr>
      <tr><td style="text-align:left">${t('longestStreak')}</td><td><strong>${records.longestWinStreak || 0}</strong></td></tr>
      <tr><td style="text-align:left">${t('totalWins')} / ${t('totalLosses')}</td><td><strong>${records.totalWins || 0} / ${records.totalLosses || 0}</strong></td></tr>
      ${records.biggestWin ? `<tr><td style="text-align:left">${t('biggestWin')}</td>
        <td><strong>${esc(records.biggestWin.score)}</strong> ${t('vs')} ${esc(records.biggestWin.opponent)} (${t('seasonWord')} ${records.biggestWin.season})</td></tr>` : ''}
    </table>
    <h3>${t('managerCareer')}</h3>
    <div class="kpi">
      ${kpiBox(manager.seasons || 0, t('seasonsPlayed'))}
      ${kpiBox(manager.matches || 0, t('matchesPlayed'))}
      ${kpiBox((manager.wins || 0) + ' / ' + (manager.losses || 0), t('w') + ' / ' + t('l'))}
      ${kpiBox(manager.titles || 0, t('titles'))}
      ${kpiBox(manager.promotions || 0, t('promotions'))}
      ${kpiBox(manager.relegations || 0, t('relegations'))}
      ${kpiBox(manager.cupWins || 0, t('cupWins'))}
      ${kpiBox(manager.continentalTitles || 0, t('contTitles'))}
    </div>
  </div>`;
}

/* ================= Transferts : enchères compactes filtrables, surveillance ================= */
let marketFilters = {pos:'', nat:'', minAge:'', maxAge:'', minPrice:'', maxPrice:'',
  keyAttr:'', minKeyAttr:'', search:'', watchingOnly:'', sort:'endsAt'};
let marketData = null;
let compareSel = [];
async function loadMarket(){
  const q = new URLSearchParams();
  Object.entries(marketFilters).forEach(([k, v]) => { if (v !== '' && v != null) q.set(k, v); });
  try {
    const d = await api('/api/market?' + q.toString());
    marketData = d.market;
  } catch(e){ marketData = state.market || null; }
}
const auctionPrice = a => a.currentPrice != null ? a.currentPrice
  : (a.currentBid != null && a.currentBid > 0 ? a.currentBid : a.price);
const leaderLabel = leader => leader === 'you' ? (state.club && state.club.name) || t('you') : (leader || '—');
const auctionTopAttr = a => {
  const p = a.player || {};
  return a.topAttr && typeof a.topAttr === 'object' ? a.topAttr
    : (a.topAttr && p.attrs ? { key: a.topAttr, value: p.attrs[a.topAttr] } : null);
};
/* Ligne compacte : essentiel seulement, clic -> fiche complète. */
function auctionRowHTML(a){
  const p = a.player || {};
  const natCode = String(p.nat || '—').slice(0, 3).toUpperCase();
  return `<button type="button" class="auction-row${a.watching ? ' is-watched' : ''}${compareSel.includes(String(a.id)) ? ' is-compared' : ''}"
      data-auction="${esc(a.id)}" aria-label="${esc(p.name || '')}">
    ${portraitHTML(p.faceSeed, 26, null, null)}
    <span class="ar-name"><strong>${esc(p.name || '')}</strong>
      <span class="pos ${esc(p.pos || '')}">${esc(p.pos || '')}</span></span>
    <span class="ar-cell ar-age">${p.age || '—'} ${t('age')}</span>
    <span class="ar-cell ar-nat" title="${esc(countryName(p.nat) || p.nat || '')}">${esc(natCode)}</span>
    <span class="ar-cell ar-rating" title="${t('rating')}"><strong class="gold">${p.rating || '—'}</strong></span>
    <span class="ar-cell ar-pot" title="${t('potentialEst')}"><strong>${esc(potentialLabel(p))}</strong></span>
    <span class="ar-cell ar-price"><strong>${fmtMoney(auctionPrice(a))}</strong></span>
    <span class="ar-cell ar-leader" title="${t('leader')} : ${esc(leaderLabel(a.leader))}">${esc(leaderLabel(a.leader))}</span>
    <span class="ar-cell ar-ends" data-ends="${esc(a.endsAt || '')}">…</span>
    <span class="ar-watch${a.watching ? ' on' : ''}" title="${t(a.watching ? 'watching' : 'watch')}"
      aria-label="${t(a.watching ? 'watching' : 'watch')}">${a.watching ? '★' : '☆'}</span>
  </button>`;
}
/* Fiche précise d'une enchère : attributs, trait, point fort, valeur,
   salaire, contrat, historique, enchère/surveillance/comparaison. */
function openAuction(a, auctions){
  if (!a) return;
  const p = a.player || {};
  const price = auctionPrice(a);
  const topAttr = auctionTopAttr(a);
  const selected = compareSel.includes(String(a.id));
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.id = 'auctionOverlay';
  ov.innerHTML = `<div class="sheet sheet-wide auction-sheet">
    <span class="sheet-grab" aria-hidden="true"></span>
    <div class="row player-head">
      <button class="btn sm" id="auctionBack">‹ ${t('backToAuctions')}</button>
      <div style="flex:1"></div>
      <button class="iconbtn" id="closeAuction">${t('close')}</button>
    </div>
    <div class="auction-sheet-grid">
      <div class="auction-sheet-main">
        <div class="row player-head">
          ${faceSVG(p.faceSeed, 46)}
          <div class="player-head-main">
            <div style="font-size:20px;font-weight:800">${esc(p.name || '')} <span class="pos ${esc(p.pos || '')}">${esc(p.pos || '')}</span></div>
            <div class="muted small">${esc(countryName(p.nat) || p.nat || '—')} · ${p.age || '—'} ${t('age')}${p.height ? ' · ' + p.height + ' cm' : ''} · ${t('seller')} : ${esc(a.seller || t('free'))}</div>
            <div class="small">${t('rating')} <strong class="gold">${p.rating || '—'}</strong> · ${t('potentialEst')} <strong>${esc(potentialLabel(p))}</strong>${
              topAttr && topAttr.key && isFinite(topAttr.value)
                ? ` · ${t('topAttr')} : <strong>${t('a_' + topAttr.key)} ${Math.round(topAttr.value)}</strong>` : ''}</div>
            <div class="small" style="margin-top:var(--s5)">${traitsHTML(p, true)}</div>
          </div>
        </div>
        <div class="auction-kpi">
          <span><small>${t('value')}</small><strong>${fmtMoney(p.value)}</strong></span>
          <span><small>${t('wage')}</small><strong>${fmtMoney(p.wage)}</strong></span>
          <span><small>${t('contract')}</small><strong>${p.contractSeasons != null ? p.contractSeasons : '—'}</strong></span>
          <span><small>${t('budget')}</small><strong>${fmtMoney(state.budget)}</strong></span>
        </div>
        <h3 class="cond">${t('attrs')}</h3>
        <div class="auction-attrs">${attrBars(p, null, false)}</div>
      </div>
      <div class="auction-sheet-side">
        <div class="auction-pricebox">
          <div class="price">${fmtMoney(price)}</div>
          <div class="muted small">${t('currentBid')} · ${t('leader')} : <strong>${esc(leaderLabel(a.leader))}</strong></div>
          <div class="auction-ends" data-ends="${esc(a.endsAt || '')}">…</div>
        </div>
        <label class="f"><span>${t('yourBid')}</span>
          <input type="number" min="0" step="1000" id="bid-${esc(a.id)}"
                 value="${Math.round((price || 0) * 1.05 / 1000) * 1000}"></label>
        <button class="btn primary block" data-bid="${esc(a.id)}">${t('bid')}</button>
        <div class="auction-sheet-actions">
          <button class="btn sm ${a.watching ? 'on' : ''}" data-watch="${esc(a.id)}">${a.watching ? '★ ' + t('watching') : '☆ ' + t('watch')}</button>
          <button class="btn sm ${selected ? 'on' : ''}" data-compare="${esc(a.id)}">${t('compareSelect')}${selected ? ' ✓' : ''}</button>
        </div>
        ${compareSel.length === 2 ? `<button class="btn primary block" id="compareNowSheet">${t('compareNow')}</button>` : ''}
        <h3 class="cond">${t('bidHistory')}</h3>
        <ul class="bidhist auction-bidhist">
          ${(a.bids && a.bids.length) ? [...a.bids].reverse().map(b =>
            `<li>${esc(b.by)} — <strong>${fmtMoney(b.amount)}</strong></li>`).join('') : `<li>${t('noBid')}</li>`}
        </ul>
      </div>
    </div>
  </div>`;
  document.body.appendChild(ov);
  const close = () => ov.remove();
  ov.onclick = e => { if (e.target === ov) close(); };
  $('#closeAuction', ov).onclick = close;
  $('#auctionBack', ov).onclick = close;
  const tick = () => $$('[data-ends]', ov).forEach(el => {
    const ms = new Date(el.dataset.ends) - Date.now();
    el.textContent = ms > 0 ? t('endsIn') + ' ' + fmtCountdown(ms) : t('ended');
  });
  tick(); every(1000, tick);
  $('[data-bid]', ov).onclick = async () => {
    const amount = Number($('#bid-' + CSS.escape(String(a.id)), ov).value);
    try {
      const d = await post('/api/market/bid', {auctionId: a.id, amount});
      state = d.state; marketData = null; close(); render();
    } catch(e){}
  };
  $('[data-watch]', ov).onclick = async () => {
    try {
      const d = await post('/api/market/watch', {auctionId: a.id});
      state = d.state; marketData = null;
      scheduleNotifications({request: false}).catch(() => {});
      a.watching = !a.watching;
      close(); openAuction(a, auctions);
      if (tab === 'transfers' && sub.transfers === 'auctions') loadMarket().then(() => viewMarket());
    } catch(e){}
  };
  $('[data-compare]', ov).onclick = () => {
    const id = String(a.id);
    compareSel = compareSel.includes(id) ? compareSel.filter(x => x !== id)
      : [...compareSel.slice(-1), id];
    close(); openAuction(a, auctions);
    if (tab === 'transfers' && sub.transfers === 'auctions') viewMarket();
  };
  const cn = $('#compareNowSheet', ov);
  if (cn) cn.onclick = () => {
    const pool = auctions || (marketData && marketData.auctions) || [];
    const picked = compareSel.map(id => pool.find(x => String(x.id) === id)).filter(Boolean);
    if (picked.length === 2) { close(); openCompare(picked[0].player, picked[1].player); }
  };
}
async function viewMarket(){
  if (!marketData) await loadMarket();
  if (tab !== 'transfers' || sub.transfers !== 'auctions') return;
  const market = marketData || state.market || {auctions: state.auctions || [], facets: {}};
  const auctions = market.auctions || [];
  const facets = market.facets || {};
  const f = marketFilters;
  const opt = (v, label, cur) => `<option value="${esc(v)}" ${String(cur) === String(v) ? 'selected' : ''}>${esc(label)}</option>`;
  const activeFilters = Object.entries(f).filter(([k, v]) => k !== 'sort' && v !== '' && v != null).length;
  viewEl().innerHTML = `
  <div class="card" id="marketFilters">
    <details class="filters-details" ${activeFilters ? 'open' : ''}>
    <summary><span class="cond filters-title">${t('marketTitle')} · ${t('filters')}</span>
      <span class="muted small">${auctions.length} / ${market.total != null ? market.total : auctions.length} · ${t('budget')} ${fmtMoney(state.budget)}${activeFilters ? ' · ' + activeFilters + ' ●' : ''}</span>
      <span class="filters-chevron" aria-hidden="true">›</span></summary>
    <div class="filtergrid">
      <label class="f"><span>${t('search')}</span><input type="text" id="mf-search" value="${esc(f.search)}"></label>
      <label class="f"><span>${t('filterPos')}</span><select id="mf-pos">${opt('', t('all'), f.pos)}${(facets.positions || ['S','OH','MB','OPP','L']).map(x => opt(x, x, f.pos)).join('')}</select></label>
      <label class="f"><span>${t('filterNat')}</span><select id="mf-nat">${opt('', t('all'), f.nat)}${(facets.nationalities || []).map(x => opt(x, countryName(x) || x, f.nat)).join('')}</select></label>
      <label class="f"><span>${t('minAge')}</span><input type="number" id="mf-minAge" min="15" max="45" value="${esc(f.minAge)}"></label>
      <label class="f"><span>${t('maxAge')}</span><input type="number" id="mf-maxAge" min="15" max="45" value="${esc(f.maxAge)}"></label>
      <label class="f"><span>${t('minPrice')}</span><input type="number" id="mf-minPrice" min="0" step="1000" value="${esc(f.minPrice)}"></label>
      <label class="f"><span>${t('maxPrice')}</span><input type="number" id="mf-maxPrice" min="0" step="1000" value="${esc(f.maxPrice)}"></label>
      <label class="f"><span>${t('keyAttr')}</span><select id="mf-keyAttr">${opt('', t('all'), f.keyAttr)}${ATTRS.map(x => opt(x, t('a_' + x), f.keyAttr)).join('')}</select></label>
      <label class="f"><span>${t('minKeyAttr')}</span><input type="number" id="mf-minKeyAttr" min="0" max="150" value="${esc(f.minKeyAttr)}"></label>
      <label class="f"><span>${t('sortBy')}</span><select id="mf-sort">${['endsAt','priceAsc','priceDesc','rating','age','keyAttr'].map(x => opt(x, t('sort_' + x), f.sort)).join('')}</select></label>
      <label class="f checkf"><span>${t('watchingOnly')}</span><input type="checkbox" id="mf-watchingOnly" ${f.watchingOnly ? 'checked' : ''}></label>
    </div>
    </div></details>
    ${compareSel.length === 2 ? `<button class="btn primary block" id="compareNow" style="margin-top:var(--s8)">${t('compareNow')}</button>` : ''}
  </div>
  <div class="card auctionlist-card">
    <div class="auctionlist-head" aria-hidden="true">
      <span></span><span>${t('player')}</span><span>${t('age')}</span><span>${t('country')}</span>
      <span>${t('rating')}</span><span>${t('potential')}</span><span>${t('price')}</span>
      <span>${t('leader')}</span><span>${t('endsShort')}</span><span>★</span>
    </div>
    <div class="auctionlist" id="auctionList">
    ${auctions.length ? auctions.map(auctionRowHTML).join('') : `<div class="empty">${t('noAuction')}</div>`}
    </div>
  </div>
  <div class="card"><h2>${t('sellPlayer')}</h2>
    <div class="grid2">
    <label class="f"><span>${t('player')}</span>
      <select id="sellPlayer">${(state.squad || []).map(p =>
        `<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.pos)} · ${p.rating} · ${fmtMoney(p.value)})</option>`).join('')}</select></label>
    <label class="f"><span>${t('sellPrice')}</span><input type="number" min="0" step="1000" id="sellPrice" value="50000"></label>
    </div>
    <button class="btn block" id="sellBtn">${t('sell')}</button>
  </div>`;
  const reload = async () => { await loadMarket(); viewMarket(); };
  const bindFilter = (id, key, isCheck) => {
    const el = $('#mf-' + id); if (!el) return;
    el.onchange = () => { marketFilters[key] = isCheck ? (el.checked ? '1' : '') : el.value; reload(); };
  };
  ['pos','nat','minAge','maxAge','minPrice','maxPrice','keyAttr','minKeyAttr','sort']
    .forEach(k => bindFilter(k, k));
  bindFilter('watchingOnly', 'watchingOnly', true);
  const search = $('#mf-search');
  if (search) search.onchange = () => { marketFilters.search = search.value.trim(); reload(); };
  const tick = () => $$('[data-ends]').forEach(el => {
    const ms = new Date(el.dataset.ends) - Date.now();
    el.textContent = ms > 0 ? fmtCountdown(ms) : t('ended');
  });
  tick(); every(1000, tick);
  const cnList = $('#compareNow');
  if (cnList) cnList.onclick = () => {
    const picked = compareSel.map(id => auctions.find(a => String(a.id) === id)).filter(Boolean);
    if (picked.length === 2) openCompare(picked[0].player, picked[1].player);
  };
  $$('.auction-row').forEach(row => row.onclick = () => {
    const a = auctions.find(x => String(x.id) === String(row.dataset.auction));
    if (a) openAuction(a, auctions);
  });
  $('#sellBtn').onclick = async () => {
    try {
      const d = await post('/api/market/list', {playerId: $('#sellPlayer').value, price: Number($('#sellPrice').value)});
      state = d.state; marketData = null; render();
    } catch(e){}
  };
}
function openCompare(a, b){
  if (!a || !b) return;
  const ov = document.createElement('div');
  ov.className = 'overlay';
  const head = p => `<div class="comparehead">${faceSVG(p.faceSeed, 56)}
    <div><strong>${esc(p.name)}</strong> <span class="pos ${esc(p.pos)}">${esc(p.pos)}</span>
    <div class="muted small">${esc(countryName(p.nat) || p.nat)} · ${p.age} ${t('age')} · ${t('rating')} ${p.rating} · ${t('potentialEst')} ${esc(potentialLabel(p))}</div>
    <div class="small">${traitsHTML(p)}</div></div></div>`;
  ov.innerHTML = `<div class="sheet sheet-wide">
    <span class="sheet-grab" aria-hidden="true"></span>
    <div class="row" style="justify-content:space-between"><h2 class="cond" style="color:var(--gold2)">${t('compare')}</h2>
    <button class="iconbtn" id="closeCompare">${t('close')}</button></div>
    <div class="grid2" style="margin:var(--s13) 0">${head(a)}${head(b)}</div>
    ${attrBars(a, b, false)}
  </div>`;
  document.body.appendChild(ov);
  ov.onclick = e => { if (e.target === ov) ov.remove(); };
  $('#closeCompare', ov).onclick = () => ov.remove();
}
function viewWatchlist(){
  const list = state.watchlist || [];
  viewEl().innerHTML = `
  <div class="card" id="watchlistCard"><h2>${t('watchlistTitle')} (${list.length})</h2>
    ${list.length ? list.map(w => `<div class="eventrow">
      <div style="flex:1;min-width:0"><strong>${esc(w.playerName || '')}</strong>
        <div class="muted small">${fmtMoney(w.currentPrice)} · ${t('leader')} : ${esc(leaderLabel(w.leader))} · ${fmtDateTime(w.endsAt)}</div>
        ${(w.alerts || []).map(al => `<span class="badge ${al.type === 'outbid' ? 'red' : 'gold'}">${
          al.type === 'endingSoon' ? t('alertEnding') : al.type === 'outbid' ? t('alertOutbid') : t('alertEnded')}</span>`).join(' ')}
      </div>
      <div class="eventcd" data-ends="${esc(w.endsAt || '')}">…</div>
      <button class="btn sm" data-unwatch="${esc(w.auctionId)}">${t('removeFriend')}</button>
    </div>`).join('') : emptyStateHTML('eye', t('noWatch'), t('emptySeeAuctions'), 'data-empty-go="auctions"')}
  </div>`;
  const tick = () => $$('[data-ends]').forEach(el => {
    const ms = new Date(el.dataset.ends) - Date.now();
    el.textContent = ms > 0 ? fmtCountdown(ms) : t('ended');
  });
  tick(); every(1000, tick);
  $$('[data-unwatch]').forEach(b => b.onclick = async () => {
    try {
      const d = await post('/api/market/watch', {auctionId: b.dataset.unwatch});
      state = d.state; marketData = null;
      scheduleNotifications({request: false}).catch(() => {});
      render();
    } catch(e){}
  });
}
/* ================= point 3 : analyse d'après-match ================= */
function insightText(ins){
  const key = 'insight_' + String(ins.code || '').replace(/-/g, '_');
  const vars = {...ins};
  if (vars.efficiency != null) vars.efficiency = Math.round(vars.efficiency);
  if (vars.pct != null) vars.pct = Math.round(vars.pct);
  return t(key) !== key ? tpl(t(key), vars) : (ins.code || '');
}
function analysisHTML(analysis){
  if (!analysis) return `<div class="empty">—</div>`;
  const teams = analysis.teams || [];
  const mom = analysis.momentum || {};
  const teamBlock = (tm, idx) => {
    const zones = tm.zones || {};
    const zoneCell = z => { const zz = zones[z] || {};
      return `<div class="zonecell"><strong>${z === 'pipe' ? t('pipe') : 'Z' + z}</strong>
        <span>${zz.att || 0} att · ${zz.kill || 0} ✓</span>
        <span class="gold">${zz.pct != null ? Math.round(zz.pct) + ' %' : '—'}</span></div>`; };
    return `<div class="analysis-team">
      <h3><span class="team-pill">${esc(tm.name || '')}</span></h3>
      <p class="small">${t('sideOut')} : <strong class="gold">${tm.k1 ? Math.round(tm.k1.pct) : '—'} %</strong> (${tm.k1 ? tm.k1.won + '/' + tm.k1.played : ''})
        · ${t('breakPct')} : <strong class="gold">${tm.k2 ? Math.round(tm.k2.pct) : '—'} %</strong> (${tm.k2 ? tm.k2.won + '/' + tm.k2.played : ''})</p>
      <p class="muted small">${t('bestRotation')} : ${tm.bestRotation || '—'} · ${t('worstRotation')} : ${tm.worstRotation || '—'}</p>
      ${idx === 0 ? `<h4 class="cond analysis-rot-head">${t('rotations')}
        <span class="eff-scale"><span>−25%</span><span>0</span><span>+25%</span></span></h4>` : ''}
      <div class="tablewrap"><table>
        <tr><th>R</th><th>J</th><th>${t('w')}–${t('l')}</th><th>Eff.</th><th>K1</th><th>K2</th></tr>
        ${(tm.rotations || []).map(r => `<tr>
          <td>R${r.rotation}</td><td>${r.played}</td><td>${r.won}–${r.lost}</td>
          <td><span class="effcell"><span class="effbar effbar-lg"><span class="${r.efficiency >= 0 ? 'pos' : 'neg'}" style="width:${Math.min(50, Math.abs(r.efficiency) * 2)}%"></span></span>
            <strong class="${r.efficiency >= 0 ? 'green' : 'red'}">${r.efficiency > 0 ? '▲ +' : r.efficiency < 0 ? '▼ ' : ''}${Math.round(r.efficiency)}%</strong></span></td>
          <td>${r.sideOut ? Math.round(r.sideOut.pct) + ' %' : '—'}</td>
          <td>${r.break ? Math.round(r.break.pct) + ' %' : '—'}</td></tr>`).join('')}
      </table></div>
      <h4 class="cond" style="margin:var(--s8) 0">${t('zonesTitle')}</h4>
      <div class="zonemap">
        ${zoneCell('4')}${zoneCell('3')}${zoneCell('2')}
        ${zoneCell('5')}${zoneCell('6')}${zoneCell('1')}
        ${zoneCell('pipe')}
      </div>
    </div>`;
  };
  const run = mom.longestRun;
  const tp = mom.turningPoint;
  return `<div class="analysis" id="analysisBlock">
    <p class="muted small">${esc(analysis.compLabel || '')} · ${t('sets')} ${esc((analysis.sets || []).map(x => x.join('-')).join(' '))}
      · ${t('analystLevel')} ${analysis.analystLevel || 1}${analysis.estimated ? ' · ' + t('estimatedAnalysis') : ''}</p>
    <div class="analysisgrid">${teams.map(teamBlock).join('')}</div>
    <h3>${t('momentum')}</h3>
    ${run ? `<p class="small">${t('longestRun')} : <strong class="gold">${esc(run.name || '')}</strong> ×${run.length}
      (${t('set')} ${run.set}, ${esc((run.scoreBefore || []).join('-'))} → ${esc((run.scoreAfter || []).join('-'))})</p>` : ''}
    <p class="small">${t('leadChanges')} : ${mom.leadChanges != null ? mom.leadChanges : '—'}</p>
    ${tp ? `<p class="small">${t('turningPoint')} : <strong class="gold">${esc(tp.name || '')}</strong>
      ${t('set')} ${tp.set || ''} ${tp.scoreBefore ? esc(tp.scoreBefore.join('-')) + ' → ' + esc((tp.scoreAfter || []).join('-')) : ''}</p>`
      : `<p class="muted small">${t('turningPoint')} : ${t('lockedByAnalyst')}</p>`}
    ${(analysis.insights && analysis.insights.length) ? `<h3>${t('insights')}</h3>
      <ul class="news">${analysis.insights.map(i => `<li>${esc(insightText(i))}</li>`).join('')}</ul>` : ''}
    ${(analysis.recommendations && analysis.recommendations.length) ? `<h3>${t('recommendations')}</h3>
      <ul class="news">${analysis.recommendations.map(i => `<li>${esc(insightText(i))}${i.action ? ' — ' + esc(i.action) : ''}</li>`).join('')}</ul>`
      : `<p class="muted small">${t('lockedByAnalyst')}</p>`}
  </div>`;
}
function openAnalysis(analysis, resultCard){
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.className = 'overlay overlay-analysis';
  ov.innerHTML = `<div class="sheet sheet-wide">
    <span class="sheet-grab" aria-hidden="true"></span>
    <div class="row" style="justify-content:space-between">
      <h2 class="cond" style="color:var(--gold2)">${t('analysisTitle')}</h2>
      <span class="row">
        ${resultCard ? `<button class="btn sm btn-outline-gold" id="shareCardBtn">${t('shareCard')}</button>` : ''}
        <button class="iconbtn" id="closeAnalysis">${t('close')}</button>
      </span>
    </div>
    ${analysisHTML(analysis)}
  </div>`;
  document.body.appendChild(ov);
  ov.onclick = e => { if (e.target === ov) ov.remove(); };
  $('#closeAnalysis', ov).onclick = () => ov.remove();
  const sb = $('#shareCardBtn', ov);
  if (sb) sb.onclick = () => shareResultCard(resultCard);
}

/* ================= point 8 : carte de résultat partageable ================= */
function drawResultCard(card){
  const canvas = document.createElement('canvas');
  canvas.width = 1200; canvas.height = 630;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 1200, 630);
  grad.addColorStop(0, '#171f36'); grad.addColorStop(1, '#0d1220');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1200, 630);
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 6; ctx.strokeRect(24, 24, 1152, 582);
  /* Emblème Net Ascent : marches de filet + ballon doré (comme le logo). */
  [[48,86],[72,70],[96,54],[120,38]].forEach((s, i) => {
    ctx.fillStyle = 'rgba(201,162,39,' + (0.2 + i * 0.15) + ')';
    ctx.fillRect(s[0], s[1], 24, 118 - s[1]);
    ctx.fillStyle = i === 3 ? '#e6c65a' : '#f5f7ff';
    ctx.fillRect(s[0], s[1], 24, 5);
  });
  ctx.beginPath(); ctx.arc(132, 24, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#e6c65a'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#fff7dd'; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e6c65a'; ctx.font = '800 40px Arial';
  ctx.fillText('NET ASCENT', 600, 92);
  ctx.fillStyle = '#98a3bd'; ctx.font = '600 30px Arial';
  ctx.fillText(String(card.competition || ''), 600, 140);
  const drawCrest = (side, x) => {
    const crest = (side && (side.crest || (side.identity && side.identity.crest))) || {};
    ctx.beginPath(); ctx.arc(x, 268, 78, 0, Math.PI * 2);
    ctx.fillStyle = crest.primary || '#c9a227'; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = crest.accent || '#f5d76e'; ctx.stroke();
    ctx.fillStyle = crest.accent || '#f5d76e'; ctx.font = '800 52px Arial';
    ctx.fillText(String(crest.initials || ''), x, 288);
    ctx.fillStyle = '#eef1f8'; ctx.font = '800 36px Arial';
    ctx.fillText(String((side && side.name) || ''), x, 396);
  };
  drawCrest(card.home, 300); drawCrest(card.away, 900);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 110px Arial';
  const sw = card.setsWon || [0, 0];
  ctx.fillText(sw[0] + ' – ' + sw[1], 600, 300);
  ctx.fillStyle = '#e6c65a'; ctx.font = '700 36px Arial';
  ctx.fillText((card.sets || []).map(x => x.join('-')).join('   '), 600, 368);
  ctx.fillStyle = '#98a3bd'; ctx.font = '600 28px Arial';
  (card.topScorers || []).slice(0, 3).forEach((p, i) => {
    ctx.fillText(`${p.name} · ${p.pts} pts`, 600, 452 + i * 42);
  });
  if (card.manager){ ctx.fillStyle = '#e6c65a'; ctx.font = '700 28px Arial';
    ctx.fillText(String(card.manager), 600, 592); }
  return canvas;
}
async function shareResultCard(card){
  if (!card) return;
  const text = lang === 'fr' ? (card.shareTextFr || '') : (card.shareTextEn || card.shareTextFr || '');
  let blob = null;
  try {
    const canvas = drawResultCard(card);
    blob = await new Promise(res => canvas.toBlob ? canvas.toBlob(res, 'image/png') : res(null));
  } catch(e){ blob = null; }
  /* Partage natif Capacitor si le plugin est présent dans la coquille. */
  try {
    const cap = window.Capacitor;
    const share = cap && cap.Plugins && cap.Plugins.Share;
    if (share && share.share){
      await share.share({title: 'Net Ascent', text});
      return;
    }
  } catch(e){ /* repli ci-dessous */ }
  try {
    if (blob && navigator.share && navigator.canShare){
      const file = new File([blob], 'net-ascent-result.png', {type: 'image/png'});
      if (navigator.canShare({files: [file]})){
        await navigator.share({title: 'Net Ascent', text, files: [file]});
        return;
      }
    }
  } catch(e){ /* repli téléchargement */ }
  if (blob){
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'net-ascent-result.png';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast(t('downloadCard'), true);
  } else if (text) toast(text, true);
}

/* ================= écran 4 : match en direct ================= */
let match = null;          // objet match courant
let matchRunning = false;  // boucle /advance active
let matchFast = false;     // avance rapide (mode point ~1/sec)
let matchReport = null;
let matchTacticsOpen = false;
let matchJournal = [];     // lignes affichées localement (survit aux re-rendus)
let replayState = null;    // lecture d'un replay officiel terminé (figé)
let matchEpoch = 0;        // invalide les réponses advance en vol après tactique

async function startMatch(type){
  try {
    const d = await post('/api/match/start', {type});
    enterMatch(d.match, true);
  } catch(e){}
}
function enterMatch(m, autoRun){
  if (!matchView) matchReturn = {tab, sub: SUBS[tab] ? sub[tab] : null};
  dismissedLiveId = null;
  match = m; matchReport = null; matchFast = false; matchTacticsOpen = false; replayState = null; matchView = true;
  initCourtState(m);
  matchJournal = (m.journal || []).map(line => ({text: line, cls: 'info'}));
  renderMatch();
  if (autoRun) runMatchLoop();
}
function stopMatchLoop(){ matchRunning = false; if (replayState) replayState.playing = false; }
function enterReplay(replay){
  const first = (replay.actions || [])[0];
  match = {
    id: replay.id, type: replay.type, compLabel: replay.compLabel, replay: true,
    official: true, home: replay.home, away: replay.away, homeIdx: replay.homeIdx,
    sides: replay.sides, score: [0, 0], sets: [], setIndex: 0, setsWon: [0, 0],
    serving: first && first.court && first.court.serving === 1 ? 'away' : 'home',
    court: first ? first.court : null,
    otherScores: (replay.otherScores || []).map(o => ({...o, score: [], done: true})),
    replayReport: replay.report, journal: [],
    analysis: replay.analysis || (replay.report && replay.report.analysis),
    resultCard: replay.resultCard,
  };
  if (!matchView) matchReturn = {tab, sub: SUBS[tab] ? sub[tab] : null};
  matchReport = null; matchFast = false; matchTacticsOpen = false; matchView = true;
  replayState = { actions: replay.actions || [], idx: 0, playing: true, fast: false, running: false };
  initCourtState(match);
  matchJournal = [];
  renderMatch();
  runReplayLoop();
}

function scoreboardHTML(){
  const m = match;
  const done = !!matchReport || !!m.done;
  const sets = (m.sets || []).map((s, i) =>
    `<span class="st ${!done && i === m.setIndex ? 'cur' : ''}">${s[0]}–${s[1]}</span>`).join('');
  const big = done ? (m.setsWon || [0, 0]) : (m.score || [0, 0]);
  const side = team => `<div class="sb-side">${crestOf(team, 40)}
      <div class="tn sb-name-2l" title="${esc(team.name)}">${esc(team.name)}</div></div>`;
  const serveDot = which => (!done && m.serving === which)
    ? '<span class="serve-dot serve-dot-score" aria-label="service"></span>'
    : '<span class="serve-dot ghost"></span>';
  return `<div class="card scoreboard ${done ? 'done' : ''}">
    <div class="badge gold">${done ? t('matchOver') : m.replay ? t('replayLocalTitle') : t('live')} · ${esc(m.compLabel || t('friendly'))}${done ? '' : ' · ' + t('set') + ' ' + ((m.setIndex || 0) + 1)}</div>
    <div class="teams" style="margin-top:var(--s8)">
      ${side(m.home)}
      <div class="big">${serveDot('home')}${big[0]}<span class="sep">–</span>${big[1]}${serveDot('away')}</div>
      ${side(m.away)}
    </div>
    ${done ? '' : `<div class="muted small">${t('sets')} : <strong class="gold">${(m.setsWon || [0,0])[0]} – ${(m.setsWon || [0,0])[1]}</strong></div>`}
    <div class="setsline">${sets}</div>
  </div>`;
}
function otherScoresHTML(){
  const os = match.otherScores || [];
  if (!os.length) return '';
  return `<div class="card"><h2>${t('otherScores')}</h2>
    <table>${os.map(o => `<tr><td style="text-align:left">${esc(o.home)} – ${esc(o.away)}</td>
      <td>${o.sets && o.sets.length ? esc(o.sets.map(x => Array.isArray(x) ? x.join('-') : x).join(' ')) : ''}</td>
      <td><strong>${o.score ? esc(Array.isArray(o.score) ? o.score.join('–') : o.score) : ''}</strong></td></tr>`).join('')}
    </table></div>`;
}
function matchTacticsHTML(){
  const m = match;
  const onCourt = (m.onCourt || []).map(playerById).filter(Boolean);
  const bench = (m.bench || []).map(playerById).filter(Boolean);
  const cur = defaultSettings((m.settings && m.settings.k1) || (state.tactics || {}).k1);
  return `<div class="card" id="matchTacticsPanel">
    <h2>${t('btnTactics')}</h2>
    <div class="foreignbar ${m.foreigners > 3 ? 'over' : ''}">
      <span>${t('foreigners')} : ${m.foreigners != null ? m.foreigners : '?'}/3</span>
      <span class="muted small">${t('foreignersMax')}</span>
    </div>
    <p class="muted small">${t('subsUsed')} : ${m.subsUsed || 0}/6 · ${t('timeout')} : ${m.timeoutsUsed || 0}/2</p>
    <h3>${t('subs')}</h3>
    <div class="grid2">
      <label class="f"><span>${t('subOut')}</span>
        <select id="subOut">${onCourt.map(p => `<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.pos)} · ${p.rating})</option>`).join('')}</select></label>
      <label class="f"><span>${t('subIn')}</span>
        <select id="subIn">${bench.map(p => `<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.pos)} · ${p.rating})${isForeign(p) ? ' · ' + esc(p.nat) : ''}</option>`).join('')}</select></label>
    </div>
    <button class="btn block" id="makeSub" ${bench.length ? '' : 'disabled'}>${t('makeSub')}</button>
    <h3>${t('settings')}</h3>
    <label class="f"><span>${t('serveRisk')} : <strong class="gold" id="mt-riskV">${cur.serveRisk}</strong>/5</span>
      <input type="range" min="1" max="5" step="1" value="${cur.serveRisk}" id="mt-risk"></label>
    <div class="grid2">
      <label class="f"><span>${t('serveTarget')}</span>
        <select id="mt-target">${['weak','libero','oh'].map(v => `<option value="${v}" ${cur.serveTarget === v ? 'selected' : ''}>${t('t_' + v)}</option>`).join('')}</select></label>
      <label class="f"><span>${t('tempo')}</span>
        <select id="mt-tempo">${[1,2,3].map(v => `<option value="${v}" ${Number(cur.tempo) === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="f"><span>${t('blockMode')}</span>
        <select id="mt-block">${['commit','read'].map(v => `<option value="${v}" ${cur.block === v ? 'selected' : ''}>${t('b_' + v)}</option>`).join('')}</select></label>
      <label class="f"><span>${t('recFormation')}</span>
        <select id="mt-rec">${[3,4].map(v => `<option value="${v}" ${Number(cur.recFormation) === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    </div>
    <div class="row">
      <button class="btn sm" id="applySettings" style="flex:1">${t('applySettings')}</button>
      <button class="btn sm" id="timeoutBtn" style="flex:1" ${(m.timeoutsUsed || 0) >= 2 ? 'disabled' : ''}>${t('timeout')}</button>
    </div>
  </div>`;
}
function reportHTML(){
  const r = matchReport || {};
  const teams = r.teams || [];
  const players = r.players || [];
  return `<div class="card"><h2>${t('matchOver')}</h2>
    <h3>${t('reportTeams')}</h3>
    ${teams.length ? `<div class="tablewrap"><table>
      <tr><th>${t('team')}</th><th>${t('st_pts')}</th><th class="col-opt">${t('st_aces')}</th><th class="col-opt">${t('st_blocks')}</th><th>${t('st_attPct')}</th><th>${t('st_recPct')}</th></tr>
      ${teams.map(x => `<tr><td style="text-align:left">${esc(x.name || x.team || '')}</td>
        <td>${x.pts != null ? x.pts : '—'}</td><td class="col-opt">${x.aces != null ? x.aces : '—'}</td><td class="col-opt">${x.blocks != null ? x.blocks : '—'}</td>
        <td>${x.attPct != null ? x.attPct + '%' : '—'}</td><td>${x.recPct != null ? x.recPct + '%' : '—'}</td></tr>`).join('')}
    </table></div>` : '<div class="empty">—</div>'}
    <h3>${t('reportPlayers')}</h3>
    ${players.length ? (() => {
      const byTeam = {};
      players.forEach(x => { const k = x.team || ''; (byTeam[k] = byTeam[k] || []).push(x); });
      const teamObj = name => [match && match.home, match && match.away].find(tm => tm && tm.name === name) || {name};
      return Object.entries(byTeam).map(([teamName, list]) => `
      <div class="report-team-head">${crestOf(teamObj(teamName), 26)}<strong>${esc(teamName)}</strong></div>
      <div class="tablewrap"><table class="sticky-table">
        <tr><th>${t('player')}</th><th>${t('st_pts')}</th><th class="col-opt">${t('st_aces')}</th><th class="col-opt">${t('st_blocks')}</th><th>${t('st_kills')}</th><th class="col-opt">${t('st_digs')}</th><th>${t('st_assists')}</th></tr>
        ${[...list].sort((a, b) => (b.pts || 0) - (a.pts || 0)).map((x, i) =>
          `<tr class="${i % 2 ? 'zebra' : ''}"><td style="text-align:left">${esc(x.name)}</td>
           <td><strong>${x.pts || 0}</strong></td><td class="col-opt">${x.aces || 0}</td><td class="col-opt">${x.blocks || 0}</td>
           <td>${x.attKill != null ? x.attKill : (x.kills || 0)}</td><td class="col-opt">${x.digs || 0}</td><td>${x.assists || 0}</td></tr>`).join('')}
      </table></div>`).join('');
    })() : '<div class="empty">—</div>'}
    <div class="row" style="margin-top:var(--s13)">
      ${(r.analysis || (match && match.analysis)) ? `<button class="btn primary" id="reportAnalysisBtn" style="flex:1">${t('analysisTitle')}</button>` : ''}
      <button class="btn" id="reportShareBtn" style="flex:1">${t('shareCard')}</button>
    </div>
    <button class="btn primary block" id="backBtn" style="margin-top:var(--s13)">${t('backToClub')}</button>
  </div>`;
}

/* ================= terrain visuel en direct =================
   Vue de dessus SVG : exactement 6 marqueurs par équipe sur le terrain.
   Le libéro remplace le central en ligne arrière selon la rotation ; le
   central sorti attend en zone de remplacement (marqueur .court-sub, hors
   terrain) et revient quand il repasse devant — inverse pour le libéro.
   L'instantané terrain de chaque action vient du moteur (action.court :
   indices d'effectif des 6 + remplaçant, rotations, service), donc
   l'animation, le journal et les stats racontent la même chose, pour les
   deux équipes. Marqueurs persistants par joueur, transitions transform. */
let courtState = null;
const COURT_W = 720, COURT_H = 440, NET_X = 360;
/* zones P1..P6 de l'équipe de droite (filet vertical au centre) */
const ZONE_XY = [[618,352],[432,352],[432,220],[432,88],[618,88],[618,220]];
function contrastText(hex){
  const m = /^#([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return '#fff';
  const n = parseInt(m[1], 16);
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.62 ? '#171106' : '#ffffff';
}
function sideIndex(side){ return side === 'away' ? 1 : 0; }
function initCourtState(m){
  const userSide = (state && m.home && m.home.name === state.club.name) ? 'home' : 'away';
  courtState = {
    userSide, serving: m.serving || 'home',
    court: m.court || null, ball: null, actorKey: null,
    positions: {}, lastAction: null, ballAnim: 0, speedKmh: null,
  };
  courtState.ball = serveBallPos(courtState.serving);
}
function isRight(side){ return courtState && side === courtState.userSide; }
function zonePos(side, zone){
  const [x, y] = ZONE_XY[zone];
  return isRight(side) ? {x, y} : {x: COURT_W - x, y: COURT_H - y};
}
function subPos(side){
  /* Zone de remplacement intégrée à la carte (34px écran de chaque côté),
     hors du terrain, côté banc de chaque équipe. */
  return isRight(side) ? {x: 688, y: 220} : {x: 32, y: 220};
}
function serveBallPos(side){
  return isRight(side) ? {x: 668, y: 392} : {x: 52, y: 48};
}
function sidePlayersUI(side){
  const sd = match.sides && match.sides[sideIndex(side)];
  return sd ? sd.players : [];
}
function markerPos(side, pidx){
  if (courtState.positions && courtState.positions[side + ':' + pidx])
    return courtState.positions[side + ':' + pidx];
  const snap = courtState.court;
  if (!snap) return zonePos(side, 5);
  const slot = (snap[side] || []).indexOf(pidx);
  if (slot < 0) return subPos(side);
  const zone = (slot - snap.rotations[sideIndex(side)] + 6) % 6;
  return zonePos(side, zone);
}
/* ---- Chorégraphie vu du haut, comme un vrai match ----
   Coordonnées locales : u = distance au filet (0 filet, ~102 ligne des
   3 m, ~258 ligne de fond), lane = 0..1 d'une aile à l'autre dans le
   repère de l'équipe. Chaque action du moteur (viz : attaquant,
   bloqueurs, défenseur, qualité, vitesse) place les 12 joueurs :
   réception en arc + pénétration du passeur, élans d'attaque, centrale
   en course, pipe, bloc simple/double/triple face à l'attaquant,
   défense décalée selon la cible, libéro en couverture, retour en base,
   entrées/sorties libéro-central en zone de remplacement. Transitions
   CSS continues : aucune téléportation, personne figé pendant l'échange. */
function localPos(side, u, lane){
  const y = 52 + Math.max(0, Math.min(1, lane)) * 336;
  return isRight(side) ? {x: NET_X + u, y} : {x: NET_X - u, y: COURT_H - y};
}
function zoneOfPlayer(side, pidx){
  const snap = courtState.court;
  const slot = snap ? (snap[side] || []).indexOf(pidx) : -1;
  if (slot < 0) return -1;
  return (slot - snap.rotations[sideIndex(side)] + 6) % 6;
}
const ZONE_LANE = [0.84, 0.84, 0.5, 0.16, 0.16, 0.5];
function pidxById(side, id){
  if (id == null) return -1;
  return sidePlayersUI(side).findIndex(pl => String(pl.id) === String(id));
}
function setterTargetPos(side){ return localPos(side, 36, 0.72); }
function attackContactPos(side, kind, lane){
  const u = kind === 'PIPE' ? 112 : kind === 'MB' ? 15 : 17;
  return localPos(side, u, lane == null ? 0.5 : lane);
}
function computeCourtPositions(action){
  const snap = courtState.court;
  const positions = {};
  if (!snap) return positions;
  const viz = action.viz || {};
  const actionSide = action.team === 'away' ? 'away' : 'home';
  const otherSide = actionSide === 'home' ? 'away' : 'home';
  const serving = courtState.serving;
  const receiving = serving === 'home' ? 'away' : 'home';
  /* Rôles selon la phase */
  let atkSide = null, defSide = null;
  if (action.t === 'set' || action.t === 'attack') { atkSide = actionSide; defSide = otherSide; }
  else if (action.t === 'block' || action.t === 'defense') { defSide = actionSide; atkSide = otherSide; }
  else if (action.t === 'reception') { atkSide = actionSide; defSide = otherSide; }
  const attackerSide = atkSide;
  const attackerPidx = attackerSide ? pidxById(attackerSide, viz.attackerId) : -1;
  const setterPidx = atkSide ? pidxById(atkSide, viz.setterId) : -1;
  const defenderPidx = defSide ? pidxById(defSide, viz.defenderId) : -1;
  const receiverPidx = pidxById(receiving, viz.toId);
  const blockerPidx = new Set((viz.blockerIds || []).map(id => pidxById(defSide, id)));
  const atkLane = viz.lane != null ? viz.lane : 0.5;
  const targetLane = viz.targetLane != null ? viz.targetLane : 0.5;
  const targetDepth = viz.targetDepth != null ? viz.targetDepth : 0.6;

  for (const side of ['home', 'away']){
    const players = sidePlayersUI(side);
    const onCourt = snap[side] || [];
    const isServing = side === serving;
    const isAtk = side === atkSide, isDef = side === defSide;
    /* Réceptionneurs de l'équipe en réception (OH + libéro) triés par couloir */
    const receivers = onCourt.filter(i => ['OH', 'L'].includes((players[i] || {}).pos))
      .sort((a, b) => ZONE_LANE[zoneOfPlayer(side, a)] - ZONE_LANE[zoneOfPlayer(side, b)]);
    players.forEach((pl, pidx) => {
      const key = side + ':' + pidx;
      if (!onCourt.includes(pidx)){ positions[key] = subPos(side); return; }
      const zone = zoneOfPlayer(side, pidx);
      const front = zone >= 1 && zone <= 3;
      const lane = ZONE_LANE[zone];
      let u = front ? 44 : 202, ln = lane;
      const isSetter = pl.pos === 'S' || pidx === setterPidx;
      const isAttacker = side === attackerSide && pidx === attackerPidx;
      const isBlocker = side === defSide && blockerPidx.has(pidx);
      const isDefender = side === defSide && pidx === defenderPidx;
      const isReceiver = side === receiving && pidx === receiverPidx;
      const isServer = isServing && zone === 0;

      if (action.t === 'info' || action.t === 'serve'){
        if (isServing){
          if (isServer){ u = action.t === 'serve' ? 262 : 300; ln = 0.86; }
          else if (front){ u = 30; }
          else { u = 188; }
          if (pl.pos === 'L'){ u = 178; ln = 0.5; }
        } else {
          /* Formation de réception : arc OH/libéro, passeur en pénétration,
             centrale prête à courir, pointu caché derrière la réception. */
          const ri = receivers.indexOf(pidx);
          if (ri >= 0){ u = 232; ln = receivers.length === 1 ? 0.5 : 0.2 + ri * (0.6 / Math.max(1, receivers.length - 1)); }
          else if (isSetter){ u = 66; ln = 0.78; }
          else if (pl.pos === 'MB'){ u = 54; ln = 0.5; }
          else if (pl.pos === 'OPP'){ u = front ? 40 : 132; ln = 0.9; }
          else if (front){ u = 42; }
          if (isReceiver && action.t === 'serve'){
            u = 40 + (viz.depth != null ? viz.depth : 0.7) * 215;
            ln = viz.lane != null ? viz.lane : ln;
          }
        }
      } else if (action.t === 'reception'){
        if (isAtk){
          if (isReceiver){ u = 40 + (viz.depth != null ? viz.depth : 0.7) * 215; ln = viz.lane != null ? viz.lane : ln; }
          else if (isSetter){ u = 36; ln = 0.72; }
          else if (pl.pos === 'MB' && front){ u = 96; ln = 0.44; }
          else if (pl.pos === 'OH' && front){ u = 158; ln = 0.08; }
          else if (pl.pos === 'OH'){ u = 222; ln = 0.42; }
          else if (pl.pos === 'OPP'){ u = front ? 150 : 205; ln = 0.92; }
          else if (pl.pos === 'L'){ u = 196; ln = 0.5; }
          else if (front){ u = 58; }
        } else {
          if (front){ u = 30; }
          else { u = 192; ln = lane + (0.5 - lane) * 0.18; }
          if (pl.pos === 'L'){ u = 182; ln = 0.5; }
        }
      } else if (action.t === 'set'){
        if (isAtk){
          if (isAttacker){
            const c = attackContactPos(side, viz.attackKind, atkLane);
            positions[key] = c; return;
          }
          if (isSetter){ u = 36; ln = 0.72; }
          else if (pl.pos === 'MB' && front){ u = 52; ln = 0.38; }
          else if (pl.pos === 'OH' && front){ u = 86; ln = 0.1; }
          else if (pl.pos === 'OH'){ u = 168; ln = 0.4; }
          else if (pl.pos === 'OPP'){ u = front ? 82 : 150; ln = 0.9; }
          else if (pl.pos === 'L'){ u = 128; ln = atkLane; }
          else if (front){ u = 52; }
          else { u = 150; }
        } else {
          if (isBlocker){
            const idx = [...blockerPidx].indexOf(pidx);
            const spread = (idx - (blockerPidx.size - 1) / 2) * 0.085;
            u = 16; ln = 1 - atkLane + spread;
          } else if (front){ u = 34; ln = lane + ((1 - atkLane) - lane) * 0.35; }
          else {
            u = pl.pos === 'L' ? 178 : 204;
            ln = lane + ((1 - targetLane) - lane) * 0.38;
          }
        }
      } else if (action.t === 'attack' || action.t === 'block' || action.t === 'defense'){
        if (isAtk){
          if (isAttacker){
            const c = attackContactPos(side, viz.attackKind, atkLane);
            positions[key] = action.t === 'attack'
              ? localPos(side, (viz.attackKind === 'PIPE' ? 112 : 17) + 24, atkLane) : c;
            return;
          }
          if (isSetter){ u = 72; ln = 0.66; }
          else if (pl.pos === 'L'){ u = 112; ln = atkLane; }
          else if (front){ u = 58; ln = lane + (atkLane - lane) * 0.25; }
          else { u = 156; ln = lane + (atkLane - lane) * 0.2; }
        } else {
          if (isBlocker){
            const idx = [...blockerPidx].indexOf(pidx);
            const spread = (idx - (blockerPidx.size - 1) / 2) * 0.085;
            u = action.t === 'block' ? 26 : 15; ln = 1 - atkLane + spread;
          } else if (isDefender){
            u = 42 + targetDepth * 205; ln = 1 - targetLane;
          } else if (front){ u = 40; ln = lane + ((1 - atkLane) - lane) * 0.3; }
          else {
            u = pl.pos === 'L' ? 172 : 200;
            ln = lane + ((1 - targetLane) - lane) * 0.45;
          }
        }
      } else if (action.t === 'point'){
        const winner = action.winner != null ? (action.winner === 0 ? 'home' : 'away') : actionSide;
        if (side === winner){ u = front ? 66 : 168; ln = lane + (0.5 - lane) * 0.3; }
        else { u = front ? 52 : 196; }
        if (isServer && side !== winner){ u = 252; ln = 0.84; }
      }
      positions[key] = localPos(side, u, ln);
    });
  }
  return positions;
}
function ballWaypoints(action, positions){
  const viz = action.viz || {};
  const side = action.team === 'away' ? 'away' : 'home';
  const other = side === 'home' ? 'away' : 'home';
  const serving = courtState.serving;
  const receiving = serving === 'home' ? 'away' : 'home';
  const posOf = (sd, id) => {
    const i = pidxById(sd, id);
    return i >= 0 && positions[sd + ':' + i] ? positions[sd + ':' + i] : null;
  };
  const actorPos = action.actorId != null ? posOf(side, action.actorId) : null;
  const prev = courtState.ball || {x: NET_X, y: 220};
  const lift = action.t === 'set' || action.t === 'reception' ? 1.45
    : action.t === 'info' || action.t === 'point' ? 1 : 1.12;
  switch (action.t){
    case 'info': {
      const server = posOf(serving, viz.fromId) || serveBallPos(serving);
      return {points: [prev, server], lift: 1};
    }
    case 'serve': {
      const from = posOf(side, viz.fromId) || prev;
      const landing = localPos(other, 40 + (viz.depth != null ? viz.depth : 0.7) * 215,
        viz.lane != null ? viz.lane : 0.5);
      if (viz.outcome === 'error'){
        const out = localPos(other, 322, viz.lane != null ? viz.lane : 0.5);
        return {points: [from, landing, out], lift};
      }
      return {points: [from, landing], lift};
    }
    case 'reception': {
      const from = posOf(other, viz.fromId) || prev;
      const receiver = posOf(side, viz.toId) || actorPos || prev;
      const target = setterTargetPos(side);
      const q = viz.quality != null ? viz.quality : 2;
      const off = [0.72, 0.45, 0.18, 0][q] || 0;
      const end = {x: target.x + (receiver.x - target.x) * off,
                   y: target.y + (receiver.y - target.y) * off};
      if (viz.outcome === 'error')
        return {points: [from, receiver, {x: receiver.x + (isRight(side) ? 70 : -70), y: receiver.y + 60}], lift};
      return {points: [from, receiver, end], lift};
    }
    case 'set': {
      const from = posOf(side, viz.setterId) || actorPos || prev;
      if (viz.dump){
        const landing = localPos(other, 86, 1 - 0.62);
        return {points: [from, {x: NET_X, y: from.y}, landing], lift: 1.05};
      }
      const contact = attackContactPos(side, viz.attackKind, viz.lane);
      return {points: [from, contact], lift};
    }
    case 'attack': {
      const contact = attackContactPos(side, viz.attackKind, viz.lane);
      if (viz.outcome === 'error'){
        const out = localPos(other, 318, 1 - (viz.targetLane != null ? viz.targetLane : 0.5));
        return {points: [contact, out], lift};
      }
      const landing = localPos(other, 42 + (viz.targetDepth || 0.6) * 205,
        1 - (viz.targetLane != null ? viz.targetLane : 0.5));
      return {points: [contact, landing], lift};
    }
    case 'block': {
      const contact = attackContactPos(other, viz.attackKind, viz.lane);
      const blockPoint = {x: NET_X + (isRight(other) ? -8 : 8), y: contact.y};
      const rebound = localPos(other, 74, viz.lane != null ? viz.lane : 0.5);
      return {points: [contact, blockPoint, {x: rebound.x, y: rebound.y + 46}], lift};
    }
    case 'defense': {
      const contact = attackContactPos(other, viz.attackKind, viz.lane);
      const defender = posOf(side, viz.defenderId) || actorPos || prev;
      const target = setterTargetPos(side);
      const q = viz.quality != null ? viz.quality : 1;
      const off = [0.7, 0.42, 0.16, 0][q] || 0;
      const end = {x: target.x + (defender.x - target.x) * off,
                   y: target.y + (defender.y - target.y) * off};
      return {points: [contact, defender, end], lift};
    }
    case 'point':
      return {points: [prev, {x: prev.x, y: Math.min(404, prev.y + 26)}], lift: 1};
    default:
      return {points: [prev, actorPos || prev], lift};
  }
}
function animateBall(points, dur, lift){
  const svg = $('#liveCourt');
  const ball = svg && $('#courtBall', svg);
  const shadow = svg && $('#courtBallShadow', svg);
  if (!ball || !points.length) return;
  const animId = ++courtState.ballAnim;
  if (reducedMotion() || dur <= 0){
    const end = points[points.length - 1];
    ball.style.transform = `translate(${end.x}px,${end.y}px)`;
    courtState.ball = end;
    return;
  }
  const segs = [];
  let total = 0;
  for (let i = 1; i < points.length; i++){
    const d = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    segs.push(d); total += d;
  }
  if (!total) total = 1;
  const start = performance.now();
  const frame = now => {
    if (animId !== courtState.ballAnim) return;
    const k = Math.min(1, (now - start) / dur);
    let dist = k * total, pos = points[points.length - 1];
    for (let i = 0; i < segs.length; i++){
      if (dist <= segs[i] || i === segs.length - 1){
        const f = segs[i] ? Math.min(1, dist / segs[i]) : 1;
        /* Accélération/décélération selon le type de frappe */
        const e = lift > 1.3 ? f : Math.pow(f, 0.82);
        pos = {x: points[i].x + (points[i + 1].x - points[i].x) * e,
               y: points[i].y + (points[i + 1].y - points[i].y) * e};
        break;
      }
      dist -= segs[i];
    }
    const scale = 1 + (lift - 1) * Math.sin(Math.PI * k);
    ball.style.transform = `translate(${pos.x}px,${pos.y}px) scale(${scale.toFixed(3)})`;
    if (shadow){
      shadow.setAttribute('cx', pos.x); shadow.setAttribute('cy', pos.y + 14);
      shadow.setAttribute('rx', 12 / scale); shadow.setAttribute('opacity', 0.55 / scale);
    }
    courtState.ball = pos;
    if (k < 1) (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : fn => setTimeout(fn, 16))(frame);
  };
  (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : fn => setTimeout(fn, 16))(frame);
}
function courtSVGHTML(){
  const snap = courtState.court;
  const sideHTML = side => {
    const team = match[side] || {};
    return sidePlayersUI(side).map((pl, pidx) => {
      const pos = markerPos(side, pidx);
      const onCourt = snap && (snap[side] || []).includes(pidx);
      const isSub = snap && snap[side + 'Sub'] === pidx;
      const isLibero = pl.pos === 'L';
      const fill = isLibero ? (team.color2 || '#0d1220') : (team.color1 || '#c9a227');
      const stroke = isLibero ? (team.color1 || '#c9a227') : (team.color2 || '#0d1220');
      const parts = String(pl.name || '').trim().split(/\s+/);
      const label = (parts.length > 1 ? parts[parts.length - 1] : parts[0] || '').slice(0, 13);
      const isServer = snap && side === courtState.serving
        && (snap[side] || [])[snap.rotations[sideIndex(side)]] === pidx;
      return `<g class="${onCourt ? 'court-player' : isSub ? 'court-sub' : 'court-bench'}${courtState.actorKey === side + ':' + pidx ? ' actor' : ''}${isServer ? ' serving' : ''}"
        data-side="${side}" data-pidx="${pidx}"
        style="transform:translate(${pos.x}px,${pos.y}px)">
        <ellipse class="tok-shadow" cx="0" cy="17" rx="17" ry="5"></ellipse>
        <circle class="halo" r="23"></circle>
        <circle class="body" r="18" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="3"></circle>
        <text class="pnum" y="-1" fill="${contrastText(fill)}">${pl.number || pidx + 1}</text>
        <text class="ppos-in" y="14" fill="${contrastText(fill)}">${esc(pl.pos)}</text>
        ${isLibero ? `<g class="libero-badge"><circle cx="16" cy="-16" r="10"></circle><text x="16" y="-11">L</text></g>` : ''}
        <text class="pname" y="38">${esc(label)}</text>
      </g>`;
    }).join('');
  };
  const ball = courtState.ball || {x: NET_X, y: 220};
  const rightTeam = match[courtState.userSide] || {};
  const leftTeam = match[courtState.userSide === 'home' ? 'away' : 'home'] || {};
  const subRight = subPos(courtState.userSide);
  const subLeft = subPos(courtState.userSide === 'home' ? 'away' : 'home');
  return `<svg id="liveCourt" class="${matchFast || (replayState && replayState.fast) ? 'fast' : ''} ${reducedMotion() ? 'reduced' : ''}"
      viewBox="0 0 ${COURT_W} ${COURT_H}" role="img" aria-label="${esc(leftTeam.name || '')} / ${esc(rightTeam.name || '')}">
    <defs>
      <linearGradient id="courtFloorGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#24365e"/><stop offset=".5" stop-color="#1d2c4e"/>
        <stop offset="1" stop-color="#24365e"/></linearGradient>
      <pattern id="netMesh" width="9" height="9" patternUnits="userSpaceOnUse">
        <path d="M0 0H9M0 0V9" stroke="rgba(238,241,248,.55)" stroke-width="1"/></pattern>
    </defs>
    <rect x="64" y="28" width="592" height="384" rx="10" class="court-floor" fill="url(#courtFloorGrad)"></rect>
    <rect x="64" y="28" width="592" height="384" rx="10" fill="none" stroke="rgba(238,241,248,.5)" stroke-width="2.5"></rect>
    <line x1="${NET_X - 102}" y1="28" x2="${NET_X - 102}" y2="412" class="court-line"></line>
    <line x1="${NET_X + 102}" y1="28" x2="${NET_X + 102}" y2="412" class="court-line"></line>
    <rect x="${NET_X - 7}" y="24" width="14" height="392" fill="url(#netMesh)"></rect>
    <rect x="${NET_X - 7}" y="24" width="14" height="9" fill="#f5f7ff"></rect>
    <rect x="${NET_X - 7}" y="407" width="14" height="9" fill="rgba(245,247,255,.75)"></rect>
    <rect x="${subLeft.x - 24}" y="${subLeft.y - 86}" width="48" height="172" rx="8" class="court-subzone"></rect>
    <rect x="${subRight.x - 24}" y="${subRight.y - 86}" width="48" height="172" rx="8" class="court-subzone"></rect>
    <text class="court-sublabel" transform="rotate(-90 ${subLeft.x} ${subLeft.y - 62})" x="${subLeft.x}" y="${subLeft.y - 62}">${t('subZone')}</text>
    <text class="court-sublabel" transform="rotate(90 ${subRight.x} ${subRight.y - 62})" x="${subRight.x}" y="${subRight.y - 62}">${t('subZone')}</text>
    <text class="court-team" x="190" y="52">${esc(leftTeam.name || '')}</text>
    <text class="court-team" x="530" y="52">${esc(rightTeam.name || '')}</text>
    ${sideHTML('away')}${sideHTML('home')}
    <ellipse id="courtBallShadow" class="ball-shadow" cx="${ball.x}" cy="${ball.y + 14}" rx="12" ry="4"></ellipse>
    <text id="courtSpeed" class="court-team" x="360" y="24">${courtState.speedKmh ? courtState.speedKmh + ' km/h' : ''}</text>
    <g id="courtBall" style="transform:translate(${ball.x}px,${ball.y}px)">
      <circle class="ball-trail t3" cx="-30" cy="10" r="5"></circle>
      <circle class="ball-trail t2" cx="-20" cy="7" r="7"></circle>
      <circle class="ball-trail t1" cx="-11" cy="3" r="9"></circle>
      <circle r="11" class="ball-body"></circle>
      <path d="M-11 0 Q0 -7 11 0 M-6 -9 Q2 0 -6 9 M7 -8 Q-1 1 7 8" class="ball-seam"></path>
    </g>
  </svg>
  <p class="muted small" style="text-align:center">${t('courtSides')} · ${esc(match.compLabel || '')}</p>`;
}
function deduceActor(action){
  /* -> {side, pidx} | null : acteur exact du moteur (actorId) */
  const side = action.team === 'away' ? 'away' : 'home';
  if (action.actorId != null){
    const pidx = sidePlayersUI(side).findIndex(pl => String(pl.id) === String(action.actorId));
    if (pidx >= 0) return {side, pidx};
  }
  const snap = action.court || courtState.court;
  if (!snap) return null;
  const rot = snap.rotations[sideIndex(side)];
  const byZone = z => (snap[side] || [])[(rot + z) % 6];
  switch (action.t){
    case 'info': case 'serve': return {side, pidx: byZone(0)};
    case 'reception': case 'defense': {
      const lib = (snap[side] || []).find(i => (sidePlayersUI(side)[i] || {}).pos === 'L');
      return {side, pidx: lib != null ? lib : byZone(5)};
    }
    case 'set': {
      const st = (snap[side] || []).find(i => (sidePlayersUI(side)[i] || {}).pos === 'S');
      return {side, pidx: st != null ? st : byZone(1)};
    }
    case 'attack': return {side, pidx: byZone(3)};
    case 'block': return {side, pidx: byZone(2)};
    default: return null;
  }
}
function updateCourt(action){
  if (!courtState || !match) return;
  if (action.court) courtState.court = action.court;
  const snap = courtState.court;
  if (snap) courtState.serving = snap.serving === 1 ? 'away' : 'home';
  courtState.lastAction = action;
  const actor = deduceActor(action);
  courtState.actorKey = actor ? actor.side + ':' + actor.pidx : null;
  const viz = action.viz || {};
  courtState.speedKmh = viz.speedKmh || null;
  const positions = computeCourtPositions(action);
  courtState.positions = positions;
  const fast = !!(matchFast || (replayState && replayState.fast));
  const dur = reducedMotion() ? 0 : fast ? 130
    : Math.max(240, Math.min(980, (action.dur || 700) * 0.92));
  const svg = $('#liveCourt');
  if (!svg){
    const wp = ballWaypoints(action, positions);
    courtState.ball = wp.points[wp.points.length - 1];
    return;
  }
  svg.classList.toggle('fast', fast);
  const speedEl = $('#courtSpeed', svg);
  if (speedEl) speedEl.textContent = courtState.speedKmh ? courtState.speedKmh + ' km/h' : '';
  const blockerKeys = new Set();
  if (viz.blockerIds){
    const defSide = action.t === 'block' || action.t === 'defense'
      ? (action.team === 'away' ? 'away' : 'home')
      : (action.team === 'away' ? 'home' : 'away');
    viz.blockerIds.forEach(id => {
      const i = pidxById(defSide, id);
      if (i >= 0) blockerKeys.add(defSide + ':' + i);
    });
  }
  $$('.court-player, .court-sub, .court-bench', svg).forEach(el => {
    const side = el.dataset.side, pidx = Number(el.dataset.pidx);
    const key = side + ':' + pidx;
    const onCourt = snap && (snap[side] || []).includes(pidx);
    const isSub = snap && snap[side + 'Sub'] === pidx;
    el.classList.toggle('court-player', !!onCourt);
    el.classList.toggle('court-sub', !!isSub);
    el.classList.toggle('court-bench', !onCourt && !isSub);
    const pos = positions[key] || markerPos(side, pidx);
    el.style.transitionDuration = dur + 'ms';
    el.style.transform = `translate(${pos.x}px,${pos.y}px)`;
    el.classList.toggle('actor', courtState.actorKey === key);
    el.classList.toggle('blocking', blockerKeys.has(key)
      && ['set', 'attack', 'block', 'defense'].includes(action.t));
    const jumping = (action.t === 'attack' && courtState.actorKey === key)
      || ((action.t === 'attack' || action.t === 'block') && blockerKeys.has(key));
    el.classList.toggle('jumping', !!jumping);
    const isServer = snap && side === courtState.serving
      && (snap[side] || [])[snap.rotations[sideIndex(side)]] === pidx;
    el.classList.toggle('serving', !!isServer);
  });
  const wp = ballWaypoints(action, positions);
  animateBall(wp.points, dur, wp.lift);
}
function applyActionScore(action){
  if (action.scoreAfter){
    match.score = action.scoreAfter;
    if (action.setsAfter) match.sets = action.setsAfter;
    if (action.setsWonAfter) match.setsWon = action.setsWonAfter;
    if (action.setIndexAfter != null) match.setIndex = action.setIndexAfter;
  }
  if (action.court) match.serving = action.court.serving === 1 ? 'away' : 'home';
  const sb = $('#scoreboard'); if (sb) sb.innerHTML = scoreboardHTML();
  const os = $('#otherScores'); if (os) os.innerHTML = otherScoresHTML();
}

function renderMatch(){
  clearTimers();
  const done = !!matchReport;
  const official = isOfficialMatch(match);
  const replay = !!match.replay;
  const controls = done ? '' : replay
    ? `<div class="matchbtns">
        <button class="btn sm" id="replayPauseBtn">${replayState && replayState.playing ? t('replayPause') : t('replayPlay')}</button>
        <button class="btn sm ${replayState && replayState.fast ? 'on' : ''}" id="replayFastBtn">${t('btnFast')}</button>
        <button class="btn sm" id="replayEndBtn">${t('replayEnd')}</button>
      </div>
      <div class="card"><p class="muted small">${t('replayLocalNote')}</p></div>`
    : official
    ? `<div class="matchbtns official">
        <button class="btn sm ${matchTacticsOpen ? 'on' : ''}" id="mtBtn">${t('btnTactics')}</button>
      </div>
      <div class="card"><p class="muted small">${t('officialLiveNote')}</p></div>`
    : `<div class="matchbtns">
        <button class="btn sm ${matchTacticsOpen ? 'on' : ''}" id="mtBtn">${t('btnTactics')}</button>
        <button class="btn sm ${matchFast ? 'on' : ''}" id="fastBtn">${t('btnFast')}</button>
        <button class="btn sm danger" id="skipBtn">${t('btnSkip')}</button>
      </div>`;
  setShell('tournaments', `
    ${done ? `<div class="matchreport">
      <div id="scoreboard">${scoreboardHTML()}</div>
      ${reportHTML()}
      <div id="otherScores">${otherScoresHTML()}</div>
    </div>` : `
    <div class="matchlayout">
      <div class="matchcourt">
        <div class="card court-card" id="courtWrap">${courtSVGHTML()}</div>
        ${tut.active && tut.guided ? `<div class="card tut-hint"><p class="small">${t('tutHint')}</p>
          <button class="btn sm" id="tutSkipMatch" style="margin-top:var(--s8)">${t('skipTutorial')}</button></div>` : ''}
      </div>
      <div class="matchside">
        <div id="scoreboard">${scoreboardHTML()}</div>
        ${controls}
        ${matchRunning || replay ? '' : `<button class="btn primary block" id="resumeMatch" style="margin-bottom:var(--s13)">${t('resume')}</button>`}
        <div id="mtPanel">${matchTacticsOpen && !replay ? matchTacticsHTML() : ''}</div>
        <div class="card journalcard"><div class="journal" id="journal">
          ${matchJournal.slice(-120).map(l => `<div class="jl ${esc(l.cls)}"${l.edge ? ` style="border-left-color:${esc(l.edge)}"` : ''}>${esc(l.text)}</div>`).join('')}
        </div></div>
        <div id="otherScores">${otherScoresHTML()}</div>
      </div>
    </div>`}`, {back: true, dim: true, noAnim: true});
  const j = $('#journal'); if (j) j.scrollTop = j.scrollHeight;
  if (done){
    const rab = $('#reportAnalysisBtn');
    if (rab) rab.onclick = () => openAnalysis(
      (matchReport && matchReport.analysis) || match.analysis,
      (matchReport && matchReport.resultCard) || match.resultCard || state.lastResultCard);
    const rsb = $('#reportShareBtn');
    if (rsb) rsb.onclick = async () => {
      let card = (matchReport && matchReport.resultCard) || match.resultCard || state.lastResultCard;
      if (!card){
        try { const d = await api('/api/result-card'); card = d.resultCard; } catch(e){}
      }
      shareResultCard(card);
    };
    $('#backBtn').onclick = async () => {
      const wasGuided = tut.active && tut.guided;
      stopMatchLoop();
      match = null; matchReport = null; matchView = false; tac = null; leagueData = null; replayState = null; marketData = null;
      try { await refreshState(); } catch(e){}
      tab = 'home'; render();
      scheduleNotifications({request: false}).catch(() => {});
      if (wasGuided){ tut.guided = false; tut.step = 4; showTutStep(); }
    };
    return;
  }
  const tsm = $('#tutSkipMatch');
  if (tsm) tsm.onclick = () => { endTutorial(); renderMatch(); };
  const mtBtn = $('#mtBtn'); if (mtBtn) mtBtn.onclick = () => { matchTacticsOpen = !matchTacticsOpen; renderMatch(); };
  const fastBtn = $('#fastBtn');
  if (fastBtn) fastBtn.onclick = () => { matchFast = !matchFast; renderMatch(); if (!matchRunning) runMatchLoop(); };
  const skipBtn = $('#skipBtn');
  if (skipBtn) skipBtn.onclick = async () => {
    if (!confirm(t('skipConfirm'))) return;
    stopMatchLoop();
    try {
      const d = await post('/api/match/skip', {matchId: match.id});
      if (d.match) match = d.match;
      matchReport = d.report || {};
      renderMatch();
    } catch(e){ runMatchLoop(); }
  };
  const rp = $('#replayPauseBtn');
  if (rp) rp.onclick = () => {
    if (!replayState) return;
    replayState.playing = !replayState.playing;
    renderMatch();
    if (replayState.playing) runReplayLoop();
  };
  const rf = $('#replayFastBtn');
  if (rf) rf.onclick = () => { if (replayState){ replayState.fast = !replayState.fast; renderMatch(); } };
  const re = $('#replayEndBtn');
  if (re) re.onclick = () => { if (replayState) replayState.idx = replayState.actions.length; finishReplay(); };
  const rm = $('#resumeMatch');
  if (rm) rm.onclick = () => runMatchLoop();
  bindMatchTactics();
}
function bindMatchTactics(){
  const risk = $('#mt-risk');
  if (risk) risk.oninput = e => { $('#mt-riskV').textContent = e.target.value; };
  const apply = async payload => {
    try {
      const d = await post('/api/match/tactics',
        Object.assign({matchId: match.id, since: match.cursor || 0}, payload));
      matchEpoch++;
      (d.actions || []).forEach(a => { appendJournal([a]); updateCourt(a); applyActionScore(a); });
      if (d.journalNote) appendJournal([{t: 'info', text: d.journalNote}]);
      if (d.match) match = d.match;
      if (d.done){ matchReport = d.report || {}; stopMatchLoop(); }
      renderMatch();
      if (!d.done && !matchRunning) runMatchLoop();
    } catch(e){}
  };
  const sub = $('#makeSub');
  if (sub) sub.onclick = () => apply({subOut: $('#subOut').value, subIn: $('#subIn').value});
  const as = $('#applySettings');
  if (as) as.onclick = () => {
    const plan = {
      serveRisk: Number($('#mt-risk').value), serveTarget: $('#mt-target').value,
      tempo: Number($('#mt-tempo').value), block: $('#mt-block').value,
      recFormation: Number($('#mt-rec').value)
    };
    apply({settings: {k1: plan, k2: plan}});
  };
  const to = $('#timeoutBtn');
  if (to) to.onclick = () => apply({timeout: true});
}
function journalLine(a){
  const text = lang === 'en' && a.textEn ? a.textEn : (a.text || '');
  const low = text.toLowerCase();
  const highlight = /ace|bloc gagnant|block point|stuff block/.test(low);
  const cls = (a.t === 'point' ? 'point ' : a.t === 'info' ? 'info ' : 'action ')
    + (a.team || '') + (highlight ? ' highlight' : '');
  const team = a.team && match ? match[a.team] : null;
  const kit = team ? kitOf(team, a.team === 'home' ? 'home' : 'away') : null;
  const edge = kit && kit.color1 ? desaturate(kit.color1, 0.85) : '';
  const icon = highlight ? (/ace/.test(low) ? '◆ ' : '▦ ') : '';
  return {text: icon + text, cls, edge};
}
function appendJournal(actions){
  const j = $('#journal');
  actions.forEach(a => {
    if (matchFast && !match.replay && a.t !== 'point' && a.t !== 'info') return;
    const line = journalLine(a);
    matchJournal.push(line);
    if (j){
      const div = document.createElement('div');
      div.className = 'jl ' + line.cls;
      if (line.edge) div.style.borderLeftColor = line.edge;
      div.textContent = line.text;
      j.appendChild(div);
    }
  });
  if (j){
    while (j.children.length > 220) j.removeChild(j.firstChild);
    j.scrollTop = j.scrollHeight;
  }
}
async function recoverFinishedOfficial(){
  try {
    const finishedId = match && match.id;
    await refreshState();
    const live = liveOfficialMatch();
    if (live && live.id === finishedId) return false;
    const summary = (state.replays || []).find(r => r.matchId === finishedId)
      || (state.replays || [])[0];
    if (!summary) return false;
    const d = await api('/api/replay?id=' + encodeURIComponent(summary.id));
    if (!d.replay) return false;
    matchReport = d.replay.report || {};
    matchRunning = false;
    renderMatch();
    return true;
  } catch(e){ return false; }
}
async function runMatchLoop(){
  if (matchRunning || !match || matchReport || match.replay) return;
  matchRunning = true;
  const rb = $('#resumeMatch'); if (rb) rb.remove();
  const official = isOfficialMatch(match);
  while (matchRunning && match && !matchReport){
    let d;
    const epoch = matchEpoch;
    try {
      d = await post('/api/match/advance', {matchId: match.id, since: match.cursor || 0,
        mode: (!official && matchFast) ? 'point' : 'action'});
    } catch(e){
      /* Direct terminé et appliqué côté serveur entre deux polls :
         récupérer le bilan via le replay figé plutôt que rester bloqué. */
      if (official && match && await recoverFinishedOfficial()) return;
      break;
    }
    if (!matchRunning || epoch !== matchEpoch) continue;
    if (!match) break;
    if (d.interrupted && d.match){
      matchRunning = false;
      enterMatch(d.match, true); /* officiel simultané : priorité au direct */
      return;
    }
    const actions = d.actions || [];
    if (d.match) match = d.match;
    const offset = d.serverNow ? d.serverNow - Date.now() : 0;
    for (const a of actions){
      if (!matchRunning) break;
      appendJournal([a]);
      updateCourt(a);
      applyActionScore(a);
      if (official){
        /* Temps réel horloge : attendre la fin réelle de l'action ; les
           actions déjà passées (reprise après fermeture) s'affichent
           instantanément, sans jamais dépasser l'horloge. */
        const waitMs = (a.at || 0) + (a.dur || 800) - (Date.now() + offset);
        if (waitMs > 0) await sleep(Math.min(waitMs, 2000));
      } else {
        await sleep(matchFast ? 1000 : (a.dur != null ? a.dur : 800));
      }
    }
    if (d.done){
      matchReport = d.report || {};
      matchRunning = false;
      renderMatch();
      return;
    }
    if (!actions.length){
      if (official){
        const waitMs = d.nextActionAt ? d.nextActionAt - (Date.now() + offset) : 400;
        await sleep(Math.max(120, Math.min(waitMs, 1000)));
      } else await sleep(600);
    }
  }
  matchRunning = false;
  if (match && !matchReport && $('#journal')) renderMatch();
}
function finishReplay(){
  if (!match || !match.replay) return;
  if (replayState) replayState.playing = false;
  matchReport = match.replayReport || {};
  renderMatch();
}
async function runReplayLoop(){
  if (!replayState || replayState.running) return;
  replayState.running = true;
  while (replayState && replayState.playing && match && match.replay && !matchReport){
    if (replayState.idx >= replayState.actions.length){ finishReplay(); break; }
    const a = replayState.actions[replayState.idx++];
    appendJournal([a]);
    updateCourt(a);
    applyActionScore(a);
    await sleep(replayState.fast ? 110 : (a.dur != null ? a.dur : 800));
  }
  if (replayState) replayState.running = false;
}

/* ================= routage / démarrage ================= */
function render(){
  clearTimers();
  if (bootScreen === 'account') return renderAccount();
  if (bootScreen === 'offline') return renderOffline();
  if (bootScreen === 'migrate') return renderMigrate();
  if (!state || !state.club) return renderCreateClub();
  if (match && matchView) return renderMatch();
  renderGame();
}
async function boot(){
  document.documentElement.lang = lang;
  setShell('home', `${brandHeadHTML()}<div class="loading">${t('loading')}</div>`);
  bootScreen = null;
  try {
    const me = await api('/api/me');
    user = me.user; state = me.state;
    if (appMode === 'online' && accountUser && !state && localSave()){
      bootScreen = 'migrate';
    }
    if (state) loadCountries().then(() => { if (!match && !tut.active) render(); }).catch(() => {});
  } catch(e){
    if (e && e.offline){
      /* Compte en ligne, serveur injoignable : écran dédié, pas de repli. */
      appMode = 'offline';
      bootScreen = 'offline';
      user = accountUser || {username: 'Manager'};
      state = null;
    } else if (e && e.status === 401 && serverUrl() && !preferLocal() && localSave() && !storedToken()){
      /* Partie locale existante, pas encore de compte : on la préserve
         telle quelle, le compte en ligne se crée depuis les réglages
         (migration proposée après inscription, jamais imposée). */
      await loadLocalGame();
    } else if (e && e.status === 401 && serverUrl() && !preferLocal()){
      /* Serveur configuré, pas connecté, pas de partie locale :
         écran compte (choix explicite, « rester en local » possible). */
      appMode = 'online';
      bootScreen = 'account';
      user = null; state = null;
    } else {
      user = {username:'Manager'}; state = null;
    }
  }
  render();
  if (state && state.club){
    const flag = tutFlag();
    if (!flag){
      /* Partie existante d'avant l'onboarding : ne pas imposer le tutoriel. */
      tutSetFlag({done: true});
    } else if (!flag.done){
      startTutorial(Math.min(flag.step || 0, tutSteps().length - 1));
    }
    /* Reprogrammation des rappels si la permission est déjà accordée
       (aucune demande au boot). */
    scheduleNotifications({request: false}).catch(() => {});
  }
}
boot();

/* Veilleur officiel : à l'heure du coup d'envoi (13h/16h/19h UTC), le match
   démarre tout seul côté moteur ; l'UI rejoint le direct sans attendre un
   clic, même depuis un autre onglet. Hors match et hors tutoriel seulement,
   et sans re-rendu si rien ne démarre (ne casse pas une saisie en cours). */
setInterval(async () => {
  if (!state || match || tut.active || bootScreen) return;
  const due = (state.upcomingEvents || []).some(ev => new Date(ev.date).getTime() <= Date.now());
  if (!due && !liveOfficialMatch()) return;
  try {
    const d = await api('/api/state');
    if (d.state) state = d.state;
    const dismissed = dismissedLiveId && liveOfficialMatch()
      && (liveOfficialMatch().id || liveOfficialMatch().type) === dismissedLiveId;
    if (!maybeEnterOfficial() && due && !dismissed) render();
  } catch(e){}
}, 4000);

/* Hooks de test / débogage (aucun effet de bord). */
window.VPApp = {
  api, notificationPlan, scheduleNotifications, notifPlugin,
  startTutorial, endTutorial, serverUrl, DEFAULT_SERVER_URL, boot,
  getState: () => state, getMatch: () => match, getCourtState: () => courtState, liveOfficialMatch,
  enterReplay, isOfficialMatch,
  getMode: () => appMode, getAccountUser: () => accountUser, getBootScreen: () => bootScreen,
  go, goBack, handleBack, liveInfo, menuArtSVG, crestSVG, analysisHTML,
  getTab: () => tab, getSub: () => sub,
};
