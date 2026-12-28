'use strict';
/* Volley Pyramid — client app mobile (vanilla JS, aucun framework, hors ligne) */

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
  privacyBtn:"Politique de confidentialité", privacyTitle:"Confidentialité",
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
  tutWelcomeT:"Bienvenue, manager !", tutWelcomeD:"Voici ton accueil : prochains rendez-vous (coupe 13h, continental 16h, ligue 19h UTC), objectifs du jour et classement. Un match de ligue par jour, saison de 3 semaines.",
  tutSquadT:"Ton effectif", tutSquadD:"14 joueurs, 12 attributs chacun, moral, forme et contrats. Touche un joueur pour sa fiche : renouvellement et boutique de stats y vivent.",
  tutTacticsT:"Ta tactique", tutTacticsD:"Feuille de match en glisser-déposer, systèmes 5-1 et 6-2, plans K1/K2, quota de 3 étrangers parmi les 7. L'assistant peut tout choisir pour toi.",
  tutAssistant:"Laisser l'assistant choisir",
  tutMatchT:"Ton premier match", tutMatchD:"Lance un amical guidé : terrain en direct, action par action, bouton Tactique pour ajuster en cours de match. Aucun enjeu, juste pour apprendre.",
  tutFriendly:"Jouer l'amical guidé",
  tutMarketT:"Le marché", tutMarketD:"Enchères contre les clubs bots : recrute, vends, surveille les fins d'enchères. Ton budget et tes crédits sont en haut.",
  tutLeagueT:"Ligues & coupes", tutLeagueD:"Explore toutes les poules du monde ici, et retrouve coupe nationale, continentales et coefficients des pays dans l'onglet Coupes.",
  tutClubT:"Ton club", tutClubD:"Finances, stade, centre de formation, trophées, rivalités et réglages : tout se gère ici. Bonne saison, manager !",
  tutHint:"Amical guidé : suis le ballon sur le terrain, le journal raconte chaque action. Bouton Tactique = changements et réglages en direct.",
  courtYou:"Ton équipe en bas du terrain",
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
  privacyBtn:"Privacy policy", privacyTitle:"Privacy",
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
  tutWelcomeT:"Welcome, manager!", tutWelcomeD:"This is your home: upcoming fixtures (cup 13:00, continental 16:00, league 19:00 UTC), daily objectives and standings. One league match a day, 3-week seasons.",
  tutSquadT:"Your squad", tutSquadD:"14 players, 12 attributes each, morale, form and contracts. Tap a player for his profile: renewals and the stat shop live there.",
  tutTacticsT:"Your tactics", tutTacticsD:"Drag-and-drop team sheet, 5-1 and 6-2 systems, K1/K2 plans, max 3 foreigners among the 7. The assistant can pick everything for you.",
  tutAssistant:"Let the assistant pick",
  tutMatchT:"Your first match", tutMatchD:"Play a guided friendly: live court, action by action, Tactics button to adjust mid-match. Nothing at stake, just learn the ropes.",
  tutFriendly:"Play the guided friendly",
  tutMarketT:"The market", tutMarketD:"Auctions against bot clubs: sign, sell, watch auction deadlines. Your budget and credits are at the top.",
  tutLeagueT:"Leagues & cups", tutLeagueD:"Browse every group in the world here, and find the national cup, continental competitions and country coefficients in the Cups tab.",
  tutClubT:"Your club", tutClubD:"Finances, stadium, academy, trophies, rivalries and settings: manage it all here. Have a great season, manager!",
  tutHint:"Guided friendly: follow the ball on the court, the journal narrates every action. Tactics button = subs and live settings.",
  courtYou:"Your team at the bottom of the court",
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
/* Mode courant, affiché partout (topbar, réglages) pour éviter toute
   divergence : 'local' (source de vérité = appareil), 'online' (serveur),
   'offline' (compte en ligne mais serveur injoignable : on ne joue pas
   en local à la place de la partie en ligne). */
let appMode = 'local';
let accountUser = null; /* {username, hasClub} quand connecté au serveur */
let bootScreen = null;  /* null | 'account' | 'offline' | 'migrate' */
function serverUrl(){
  const fromShell = (typeof window !== 'undefined' && window.VP_SERVER_URL) || '';
  let stored = '';
  try { stored = localStorage.getItem('vp-server-url') || ''; } catch(e){}
  return String(fromShell || stored || '').trim().replace(/\/+$/, '');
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
        toast(e.message || t('errGeneric'));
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
  return `<svg width="${w}" height="${w}" viewBox="0 0 100 100" role="img" aria-hidden="true"><defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g><path d="${body}" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="2.5"/></svg>`;
}

/* ================= SVG : visage déterministe ================= */
function faceSVG(seed, size){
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
  return `<svg class="face" width="${w}" height="${w}" viewBox="0 0 100 100" role="img" aria-hidden="true">
    <rect width="100" height="100" fill="#1d2742"/>
    <path d="M18 100 Q22 84 50 83 Q78 84 82 100Z" fill="#2a3554"/>
    <rect x="43" y="72" width="14" height="14" rx="4" fill="${skin}"/>
    <ellipse cx="50" cy="50" rx="26" ry="32" fill="${skin}"/>
    <ellipse cx="24" cy="52" rx="4" ry="7" fill="${skin}"/><ellipse cx="76" cy="52" rx="4" ry="7" fill="${skin}"/>
    ${beardPath}
    <path d="M${50 - eyeGap - 6} ${browY} h11 M${50 + eyeGap - 5} ${browY} h11" stroke="${hair}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="${50 - eyeGap}" cy="50" r="2.6" fill="#1c1712"/><circle cx="${50 + eyeGap}" cy="50" r="2.6" fill="#1c1712"/>
    <path d="M50 52 L47 63 Q50 65 53 63" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2" stroke-linecap="round"/>
    <path d="M42 72 Q50 76 58 72" fill="none" stroke="rgba(0,0,0,.5)" stroke-width="2.5" stroke-linecap="round"/>
    ${hairPath}
  </svg>`;
}
function pyramidSVG(size){
  const w = size || 180;
  const rows = [[50,6,26],[38,26,50],[26,46,74],[14,66,98]];
  let g = '';
  rows.forEach((r, i) => {
    const y = r[1], x1 = r[0], x2 = r[2];
    g += `<polygon points="${x1},${y + 16} ${x2},${y + 16} ${x2 - 6},${y} ${x1 + 6},${y}" fill="${i === 0 ? '#e6c65a' : 'rgba(201,162,39,' + (0.75 - i * 0.16) + ')'}" stroke="#0d1220" stroke-width="1.5"/>`;
  });
  return `<svg class="pyr" width="${w}" height="${w * 0.82}" viewBox="0 0 112 92" role="img" aria-hidden="true">${g}<circle cx="56" cy="14" r="5" fill="#fff7dd"/></svg>`;
}
const logoSVG = '<svg width="30" height="26" viewBox="0 0 112 92" aria-hidden="true"><polygon points="50,22 62,22 56,6" fill="#e6c65a"/><polygon points="38,42 74,42 68,26 44,26" fill="rgba(201,162,39,.8)"/><polygon points="26,62 86,62 80,46 32,46" fill="rgba(201,162,39,.55)"/><polygon points="14,82 98,82 92,66 20,66" fill="rgba(201,162,39,.32)"/></svg>';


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
        title: 'Volley Pyramid — ' + eventLabel(ev),
        body: `${t('kickoff')} : ${fmtDateTime(ev.date)} (${EVENT_UTC_HOUR[ev.type] || ''})`,
        at: new Date(at).toISOString(), kickoff: ev.date, type: ev.type,
      };
    });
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
let tut = {active: false, step: 0, guided: false};
function tutFlag(){
  try { return JSON.parse(localStorage.getItem(TUT_KEY) || 'null'); } catch(e){ return null; }
}
function tutSetFlag(v){ try { localStorage.setItem(TUT_KEY, JSON.stringify(v)); } catch(e){} }
function tutSteps(){
  return [
    {tab:'match',    title:t('tutWelcomeT'), text:t('tutWelcomeD'), sel:'#upcomingCard'},
    {tab:'squad',    title:t('tutSquadT'),   text:t('tutSquadD'),   sel:'#view .player'},
    {tab:'tactics',  title:t('tutTacticsT'), text:t('tutTacticsD'), sel:'#court', action:'assistant', actionLabel:t('tutAssistant')},
    {tab:'match',    title:t('tutMatchT'),   text:t('tutMatchD'),   sel:'#playFriendly', action:'friendly', actionLabel:t('tutFriendly')},
    {tab:'market',   title:t('tutMarketT'),  text:t('tutMarketD')},
    {tab:'league',   title:t('tutLeagueT'),  text:t('tutLeagueD')},
    {tab:'club',     title:t('tutClubT'),    text:t('tutClubD')},
  ];
}
function startTutorial(step){
  tut = {active: true, step: step || 0, guided: false};
  tutSetFlag({done: false, step: tut.step});
  showTutStep();
}
function endTutorial(){
  tut = {active: false, step: 0, guided: false};
  tutSetFlag({done: true});
  const ov = $('#tutorialOverlay'); if (ov) ov.remove();
  $$('.tut-highlight').forEach(el => el.classList.remove('tut-highlight'));
  /* Bon moment pour demander la permission de rappels : onboarding terminé. */
  scheduleNotifications({request: true}).catch(() => {});
  if (state && !match) render(); // fait apparaître le résumé d'absence en attente
}
function showTutStep(){
  const steps = tutSteps();
  const st = steps[tut.step];
  if (!st){ endTutorial(); return; }
  tutSetFlag({done: false, step: tut.step});
  if (tab !== st.tab){ tab = st.tab; }
  render();
  $$('.tut-highlight').forEach(el => el.classList.remove('tut-highlight'));
  let ov = $('#tutorialOverlay');
  if (!ov){ ov = document.createElement('div'); ov.id = 'tutorialOverlay'; document.body.appendChild(ov); }
  ov.innerHTML = `<div class="tut-card" role="dialog" aria-label="${esc(st.title)}">
    <div class="tut-progress">${steps.map((_, i) => `<span class="${i <= tut.step ? 'on' : ''}"></span>`).join('')}</div>
    <h3>${esc(st.title)}</h3>
    <p>${esc(st.text)}</p>
    ${st.action ? `<button class="btn primary block" id="tutAction">${esc(st.actionLabel)}</button>` : ''}
    <div class="tut-btns">
      <button class="btn sm" id="tutSkip">${t('skipTutorial')}</button>
      ${tut.step > 0 ? `<button class="btn sm" id="tutBack">${t('back')}</button>` : ''}
      <button class="btn sm primary" id="tutNext">${tut.step === steps.length - 1 ? t('finishTutorial') : t('next')}</button>
    </div>
  </div>`;
  const target = st.sel ? $(st.sel) : null;
  if (target){
    target.classList.add('tut-highlight');
    try { target.scrollIntoView({block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth'}); } catch(e){}
  }
  $('#tutSkip', ov).onclick = () => { endTutorial(); tab = 'match'; render(); };
  const back = $('#tutBack', ov);
  if (back) back.onclick = () => { tut.step--; showTutStep(); };
  $('#tutNext', ov).onclick = () => {
    if (tut.step >= steps.length - 1){ endTutorial(); tab = 'match'; render(); }
    else { tut.step++; showTutStep(); }
  };
  const act = $('#tutAction', ov);
  if (act) act.onclick = async () => {
    if (st.action === 'assistant'){
      try {
        const d = await post('/api/assistant');
        state = d.state; tac = null;
        toast(t('saved'), true);
        showTutStep();
      } catch(e){}
    } else if (st.action === 'friendly'){
      tut.guided = true;
      const o = $('#tutorialOverlay'); if (o) o.remove();
      $$('.tut-highlight').forEach(el => el.classList.remove('tut-highlight'));
      startMatch('friendly');
    }
  };
}

/* ================= état global ================= */
let user = null;          // {username} | null
let state = null;         // game state | null
let countries = null;     // cache des 195 pays
let tab = 'match';
let authMode = 'register';
let timers = [];
function clearTimers(){ timers.forEach(clearInterval); timers = []; }
function every(ms, fn){ const id = setInterval(fn, ms); timers.push(id); return id; }

const playerById = id => (state && state.squad || []).find(p => String(p.id) === String(id));
const countryName = code => {
  const c = (countries || []).find(x => x.code === code);
  return c ? (lang === 'fr' ? c.fr : c.en) : (code || '');
};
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
function topbarHTML(){
  const club = state && state.club;
  return `<div class="topbar">
    <div class="logo">${logoSVG}<span>Volley <em>Pyramid</em></span></div>
    ${modeBadgeHTML()}
    <div class="spacer"></div>
    ${club ? `<div class="clubchip">${jerseySVG(club.color1, club.color2, club.jersey, 34)}<span class="clubname">${esc(club.name)}<small>${esc(countryName(club.country))} · D${club.division} · ${t('group')} ${club.group}</small></span></div>` : ''}
    <button class="iconbtn" id="langBtn" aria-label="Language">${lang === 'fr' ? 'EN' : 'FR'}</button>
    ${user ? `<button class="iconbtn" id="logoutBtn">${appMode === 'online' || accountUser ? t('accountLogout') : t('logout')}</button>` : ''}
  </div>`;
}
function bindTopbar(){
  const lb = $('#langBtn');
  if (lb) lb.onclick = () => {
    lang = lang === 'fr' ? 'en' : 'fr';
    localStorage.setItem('vp-lang', lang);
    document.documentElement.lang = lang;
    render();
  };
  const lo = $('#logoutBtn');
  if (lo) lo.onclick = async () => {
    stopMatchLoop();
    if (accountUser || storedToken()){
      /* Déconnexion du compte en ligne : la partie reste sur le serveur. */
      try { await post('/api/logout'); } catch(e){ /* hors ligne : jeton effacé localement */ }
      clearToken();
      match = null; matchReport = null; state = null; tab = 'match'; clubDraft = null;
      bootScreen = serverUrl() ? 'account' : null;
      if (!bootScreen) await loadLocalGame();
      render();
      return;
    }
    if (!confirm(t('resetConfirm'))) return;
    match = null; matchReport = null;
    try { await post('/api/reset'); } catch(e){}
    state = null; tab = 'match'; clubDraft = null;
    render();
  };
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
    user = data.user; state = data.state; tab = 'match';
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
  $('#app').className = 'no-nav';
  $('#app').innerHTML = `${topbarHTML()}
  <div class="card" id="accountCard"><h2>${t('accountTitle')} · ${t('modeOnline')}</h2>
    <p class="muted small" style="margin-bottom:var(--s13)">${t('serverD')}</p>
    <p class="small" style="margin-bottom:var(--s13)">${t('loginFirst')}</p>
    ${accountFormHTML('acc')}
    <button class="btn block" id="stayLocalBtn" style="margin-top:var(--s13)">${t('stayLocal')}</button>
  </div>
  ${privacyHTML()}`;
  bindTopbar();
  bindAccountForm('acc');
  $('#stayLocalBtn').onclick = async () => { await loadLocalGame(); render(); };
}
function renderOffline(){
  $('#app').className = 'no-nav';
  $('#app').innerHTML = `${topbarHTML()}
  <div class="card" id="offlineCard"><h2>${t('offlineTitle')}</h2>
    <p class="small" style="margin-bottom:var(--s13)">${t('offlineD')}</p>
    <p class="muted small" style="margin-bottom:var(--s13)">${t('sourceOffline')}</p>
    <button class="btn primary block" id="retryBtn">${t('retry')}</button>
    <button class="btn block" id="stayLocalBtn" style="margin-top:var(--s8)">${t('stayLocal')}</button>
  </div>`;
  bindTopbar();
  $('#retryBtn').onclick = () => boot();
  $('#stayLocalBtn').onclick = async () => { await loadLocalGame(); render(); };
}
function renderMigrate(){
  const local = localSave();
  const clubName = local && local.club ? local.club.name : '';
  $('#app').className = 'no-nav';
  $('#app').innerHTML = `${topbarHTML()}
  <div class="card" id="migrateCard"><h2>${t('migrateTitle')}</h2>
    <p class="small" style="margin-bottom:var(--s13)">${tpl(t('migrateD'), {club: esc(clubName)})}</p>
    <p class="muted small" style="margin-bottom:var(--s13)">${t('accountNoClub')}</p>
    <button class="btn primary block" id="migrateBtn">${t('migrateBtn')}</button>
    <button class="btn block" id="createOnlineBtn" style="margin-top:var(--s8)">${t('createOnlineClub')}</button>
    <button class="btn block" id="stayLocalBtn" style="margin-top:var(--s8)">${t('stayLocal')}</button>
    <div id="migrateAdjustments"></div>
  </div>
  ${privacyHTML()}`;
  bindTopbar();
  $('#migrateBtn').onclick = async () => {
    try {
      const data = await post('/api/migrate-local', {local: localSave()});
      state = data.state; bootScreen = null; tab = 'match';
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
  $('#app').className = 'no-nav';
  if (!countries){
    $('#app').innerHTML = `${topbarHTML()}<div class="loading">${t('loading')}</div>`;
    bindTopbar();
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
    `<span class="${i <= step ? 'on' : ''}"></span>`).join('')}</div>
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
      ${[0,1,2,3,4,5].map(j => `<button type="button" data-j="${j}" class="${clubDraft.jersey === j ? 'on' : ''}">${jerseySVG(clubDraft.color1, clubDraft.color2, j, 56)}${t('j' + j)}</button>`).join('')}
    </div>
    <div class="row" style="justify-content:center;margin:var(--s21) 0">
      <span id="ccPreview">${jerseySVG(clubDraft.color1, clubDraft.color2, clubDraft.jersey, 110)}</span>
    </div>
    <div class="row">
      <button class="btn" id="ccBack" style="flex:1">${t('back')}</button>
      <button class="btn primary" id="ccNext" style="flex:2">${t('next')}</button>
    </div>`;
  } else {
    body = `<div class="vs">
      <div>${jerseySVG(clubDraft.color1, clubDraft.color2, clubDraft.jersey, 88)}
        <div class="tn">${esc(clubDraft.name)}</div>
        <div class="muted small">${esc(countryName(clubDraft.country))} · ${t('j' + clubDraft.jersey)}</div></div>
    </div>
    <p class="muted small" style="margin-bottom:var(--s21)">${t('ccRecapD')}</p>
    <div class="row">
      <button class="btn" id="ccBack" style="flex:1">${t('back')}</button>
      <button class="btn primary" id="ccCreate" style="flex:2">${t('createBtn')}</button>
    </div>`;
  }
  $('#app').innerHTML = `${topbarHTML()}
  <div class="card">
    <h2>${t('createClub')}</h2>
    <p class="muted small" style="margin-bottom:var(--s13)">${t('createClubSub')}</p>
    ${stepsHead}
    <div style="margin-top:var(--s21)">${body}</div>
  </div>`;
  bindTopbar();
  const redrawJerseys = () => {
    $$('#ccJerseys button').forEach(b => {
      const j = Number(b.dataset.j);
      b.className = clubDraft.jersey === j ? 'on' : '';
      b.innerHTML = jerseySVG(clubDraft.color1, clubDraft.color2, j, 56) + t('j' + j);
    });
    const pv = $('#ccPreview');
    if (pv) pv.innerHTML = jerseySVG(clubDraft.color1, clubDraft.color2, clubDraft.jersey, 110);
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
      state = d.state; clubDraft = null; tab = 'match'; tac = null;
      render();
      startTutorial(0); // onboarding guidé, une seule fois (flag persistant)
    } catch(e){}
  };
}

/* ================= écran 3 : jeu ================= */
const TABS = [
  ['match','tabMatch','<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3.5 8h17M3.5 16h17"/>'],
  ['squad','tabSquad','<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5M16 5.5a3.5 3.5 0 0 1 0 6M18.5 14.8c1.7.8 2.8 2.4 2.8 5.2"/>'],
  ['tactics','tabTactics','<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 12h16M9 7.5h.01M15 7.5h.01M12 16.5h.01"/>'],
  ['league','tabLeague','<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>'],
  ['comps','tabComps','<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>'],
  ['market','tabMarket','<path d="M4 7h16l-1.5 9h-13zM8 7a4 4 0 0 1 8 0"/>'],
  ['club','tabClub','<path d="M12 3l8 4v5c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V7z"/>']
];
const OFFICIAL_TYPES_UI = ['league','cup','continental1','continental2','playoff'];
const isOfficialMatch = m => !!m && (m.official || OFFICIAL_TYPES_UI.includes(m.type));
/* Direct officiel courant, local (state.liveMatch) ou en ligne
   (state.online.liveOfficial.match, aussi exposé en state.liveMatch). */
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
  enterMatch(m, true);
  return true;
}
function renderGame(){
  if (maybeEnterOfficial()) return;
  $('#app').className = '';
  $('#app').innerHTML = `${topbarHTML()}<main id="view"></main>
  <nav class="bottomnav">${TABS.map(([id, key, icon]) =>
    `<button data-tab="${id}" class="${tab === id ? 'on' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">${icon}</svg><span class="navlabel">${t(key)}</span></button>`).join('')}
  </nav>`;
  bindTopbar();
  $$('.bottomnav button').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });
  ({match:viewMatch, squad:viewSquad, tactics:viewTactics, league:viewLeague, comps:viewComps, market:viewMarket, club:viewClub}[tab] || viewMatch)();
  maybeShowAbsence();
  refreshNotifications();
}
function standingsTable(rows, highlightMe){
  if (!rows || !rows.length) return `<div class="empty">${t('noNews')}</div>`;
  return `<div class="tablewrap"><table>
    <tr><th>${t('pos')}</th><th>${t('team')}</th><th>${t('pts')}</th><th class="col-opt">${t('w')}</th><th class="col-opt">${t('l')}</th><th>${t('sets')}</th></tr>
    ${rows.map((r, i) => {
      const pos = r.pos || i + 1;
      const cls = [highlightMe && r.me ? 'me' : '', pos >= 9 ? 'releg' : '', pos <= 2 ? 'promo' : ''].join(' ');
      return `<tr class="${cls}"><td>${pos}</td>
        <td><span class="teamcell">${jerseySVG(r.color1, r.color2, r.jersey, 24)}<span>${esc(r.name)}${r.me ? ' <span class="gold">' + t('you') + '</span>' : ''}</span></span></td>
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
      <div>${jerseySVG(club.color1, club.color2, club.jersey, 64)}<div class="tn">${esc(club.name)}</div><div class="muted small">${meHome ? t('home') : t('away')}</div></div>
      <div class="x">VS</div>
      <div>${jerseySVG(oppRow.color1, oppRow.color2, oppRow.jersey, 64)}<div class="tn">${esc(oppName)}</div><div class="muted small">${meHome ? t('away') : t('home')}</div></div>
    </div>`;
  }
  const online = state.online || null;
  /* Replays unifiés local/en ligne : state.replays, détail /api/replay. */
  const localReplays = (state.replays && state.replays.length) ? state.replays
    : (online ? (online.replays || []).map(r => ({
        ...r, home: {name: r.home}, away: {name: r.away}, kickoffAt: r.kickoffAt || r.at,
      })) : []);
  const liveOfficial = liveOfficialMatch();
  $('#view').innerHTML = `
  ${online ? `<div class="card" id="onlineCard"><h2>${t('modeOnline')} · ${t('season')} ${online.world.season}</h2>
    <p class="muted small">${t('sourceOnline')}</p>
    <p class="small" style="margin-top:var(--s8)">${t('humansInGroup')} : ${online.groupHumans.map(h => esc(h.club) + ' (' + esc(h.manager || '') + ')').join(' · ') || '—'}</p>
  </div>` : ''}
  ${state.phase === 'intersaison' ? `<div class="card"><h2>${t('intersaison')}</h2>
    ${state.seasonOutcome ? `<p>${t('finishedPos')} : <strong class="gold">${state.seasonOutcome.pos}</strong> · ${t('division')} ${state.seasonOutcome.division}</p>` : ''}
    <p class="muted small">${t('cupTitle')} 13h00 UTC · ${t('contTitle')} 16h00 UTC · ${t('playoffTitle')} 13h00 UTC</p></div>` : ''}
  ${liveOfficial ? `<div class="card" id="officialLiveCard"><h2>${t('live')} · ${esc(liveOfficial.compLabel || '')}</h2>
    <p class="muted small" style="margin-bottom:var(--s13)">${t('officialLiveNote')}</p>
    <button class="btn primary block" id="joinOfficial">${t('officialJoin')}</button></div>` : ''}
  ${upcomingHTML()}
  ${localReplays.length ? `<div class="card" id="replaysCard"><h2>${t('replayLocalTitle')}</h2>
    <p class="muted small" style="margin-bottom:var(--s8)">${t('replayLocalNote')}</p>
    ${localReplays.map(r => `<div class="eventrow"><div style="flex:1;min-width:0">
      <strong>${esc(r.compLabel)}</strong>
      <div class="muted small">${esc(r.home.name)} – ${esc(r.away.name)} · ${esc((r.sets || []).map(x => x.join('-')).join(' '))} · ${fmtDateTime(r.kickoffAt)}</div></div>
      <button class="btn sm" data-local-replay="${esc(r.id)}">${t('replayBtn')}</button></div>`).join('')}
  </div>` : ''}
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
  return `<span class="${cls}" title="${t('morale')}">${t('morale')} ${m}</span>`;
}
function playerRow(p){
  const contract = p.contractSeasons != null
    ? ` · <span class="${p.contractSeasons <= 1 ? 'red' : ''}">${t('contract')} ${p.contractSeasons} ${t('seasonWord').toLowerCase()}</span>` : '';
  return `<button class="player" data-pid="${esc(p.id)}">
    ${faceSVG(p.faceSeed, 46)}
    <span><span class="nm">${esc(p.name)}</span> <span class="pos ${esc(p.pos)}">${esc(p.pos)}</span>
    <span class="meta" style="display:block">${esc(countryName(p.nat) || p.nat)} · ${p.age} ${t('age')} · ${p.height ? p.height + ' cm' : ''}${contract}</span>
    <span class="meta" style="display:block">${moraleBadge(p)}${p.form != null ? ' · ' + t('form') + ' ' + Math.round(p.form) : ''}</span></span>
    <span class="rating">${p.rating}</span></button>`;
}
function viewSquad(){
  const order = {S:0, OH:1, MB:2, OPP:3, L:4};
  const squad = [...(state.squad || [])].sort((a, b) => (order[a.pos] - order[b.pos]) || (b.rating - a.rating));
  $('#view').innerHTML = `<div class="card"><h2>${t('tabSquad')} (${squad.length})</h2>
    ${squad.map(playerRow).join('') || `<div class="empty">—</div>`}</div>`;
  $$('.player').forEach(el => el.onclick = () => openPlayer(playerById(el.dataset.pid)));
}
function attrBars(p, other, buyable){
  const shop = state.statShop || {};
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
function openPlayer(p, compareId){
  if (!p) return;
  const other = compareId ? playerById(compareId) : null;
  const st = p.stats || {};
  const attPct = st.att ? Math.round(100 * (st.attKill || 0) / st.att) : 0;
  const recPct = st.rec ? Math.round(100 * (st.recPos || 0) / st.rec) : 0;
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.innerHTML = `<div class="sheet">
    <div class="row player-head">
      ${faceSVG(p.faceSeed, 72)}
      <div class="player-head-main"><div style="font-size:22px;font-weight:800">${esc(p.name)} <span class="pos ${esc(p.pos)}">${esc(p.pos)}</span></div>
      <div class="muted small">${esc(countryName(p.nat) || p.nat)} · ${p.age} ${t('age')} · ${p.height ? p.height + ' cm' : ''}</div>
      <div class="small">${t('rating')} <strong class="gold">${p.rating}</strong> · ${t('potential')} <strong>${p.potential}</strong></div></div>
      <div style="flex:1"></div>
      <button class="iconbtn" id="closeSheet">${t('close')}</button>
    </div>
    <div class="kpi" style="margin:var(--s21) 0">
      <div class="box"><div class="v">${fmtMoney(p.value)}</div><div class="l">${t('value')}</div></div>
      <div class="box"><div class="v">${fmtMoney(p.wage)}</div><div class="l">${t('wage')}</div></div>
      <div class="box"><div class="v">${p.form != null ? p.form : '—'}</div><div class="l">${t('form')}</div></div>
      <div class="box"><div class="v">${p.morale != null ? p.morale : '—'}</div><div class="l">${t('morale')}</div></div>
    </div>
    <h3 class="cond">${t('contract')}</h3>
    <p class="small">${p.contractSeasons != null ? `<strong class="${p.contractSeasons <= 1 ? 'red' : 'gold'}">${p.contractSeasons}</strong> ${t('contractLeft')}` : '—'}
      ${p.contractSeasons != null && p.contractSeasons <= 1 ? `<span class="red" style="display:block">${t('contractWarn')}</span>` : ''}</p>
    <div class="row" style="margin:var(--s8) 0">
      <button class="btn sm" id="renew1">${t('renew1')} · ${fmtMoney(Math.round((p.renewalCost2Seasons || 0) / 2))}</button>
      <button class="btn sm" id="renew2">${t('renew2')} · ${fmtMoney(p.renewalCost2Seasons)}</button>
    </div>
    <h3 class="cond">${t('attrs')}${other ? ' · ' + t('vs') + ' ' + esc(other.name) : ''}</h3>
    <p class="muted small">${tpl(t('statShopD'), {cap: (state.statShop || {}).capPerSeason || 40})}</p>
    <p class="small" style="margin:var(--s5) 0">${t('credits')} : <strong class="gold">${fmtNum(state.credits)}</strong>
      · ${t('statCapLeft')} : <strong>${(state.statShop || {}).remainingCap != null ? state.statShop.remainingCap : '—'}/${(state.statShop || {}).capPerSeason || 40}</strong>
      ${p.boughtPoints ? ' · +' + p.boughtPoints + ' (' + esc(p.name.split(' ').slice(-1)[0]) + ')' : ''}</p>
    ${attrBars(p, other, !other)}
    <h3 class="cond" style="margin-top:var(--s21)">${t('statsPlayers')}</h3>
    <div class="tablewrap"><table><tr><th>${t('st_pts')}</th><th>${t('st_aces')}</th><th>${t('st_blocks')}</th><th class="col-opt">${t('st_kills')}</th><th>${t('st_attPct')}</th><th>${t('st_recPct')}</th><th class="col-opt">${t('st_digs')}</th><th class="col-opt">${t('st_assists')}</th></tr>
    <tr><td>${st.pts || 0}</td><td>${st.aces || 0}</td><td>${st.blocks || 0}</td><td class="col-opt">${st.attKill || 0}</td><td>${attPct}%</td><td>${recPct}%</td><td class="col-opt">${st.digs || 0}</td><td class="col-opt">${st.assists || 0}</td></tr></table></div>
    <h3 class="cond" style="margin-top:var(--s21)">${t('compare')}</h3>
    <select id="cmpSel"><option value="">${t('compareWith')}</option>
      ${(state.squad || []).filter(x => String(x.id) !== String(p.id))
        .map(x => `<option value="${esc(x.id)}" ${other && String(other.id) === String(x.id) ? 'selected' : ''}>${esc(x.name)} (${esc(x.pos)} · ${x.rating})</option>`).join('')}
    </select>
  </div>`;
  document.body.appendChild(ov);
  const close = () => ov.remove();
  ov.onclick = e => { if (e.target === ov) close(); };
  $('#closeSheet', ov).onclick = close;
  $('#cmpSel', ov).onchange = e => { close(); openPlayer(p, e.target.value || null); };
  const renew = seasons => async () => {
    const cost = seasons === 2 ? p.renewalCost2Seasons : Math.round((p.renewalCost2Seasons || 0) / 2);
    if (!confirm(tpl(t('renewConfirm'), {name: p.name, seasons, cost: fmtMoney(cost)}))) return;
    try {
      const d = await post('/api/contract/renew', {playerId: p.id, seasons});
      state = d.state;
      toast(t('saved'), true);
      close(); openPlayer(playerById(p.id));
      if (tab === 'squad') viewSquad();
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
const SLOT_XY = [[78,80],[78,58],[50,58],[22,58],[22,80],[50,80]];
const SLOT_LABEL = ['P1','P2','P3','P4','P5','P6'];
function chipHTML(p, sel){
  return `<div class="chip ${sel ? 'sel' : ''} ${isForeign(p) ? 'foreign' : ''}" draggable="true" data-pid="${esc(p.id)}">
    ${faceSVG(p.faceSeed, 34)}
    <div class="pn">${esc(p.name.split(' ').slice(-1)[0])}</div>
    <div class="pp">${esc(p.pos)} · ${p.rating}${isForeign(p) ? ' · ' + esc(p.nat) : ''}</div></div>`;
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
  $('#view').innerHTML = `
  <div class="card">
    <h2>${t('tacticsTitle')}</h2>
    <p class="muted small" style="margin-bottom:var(--s13)">${t('tacticsHelp')}</p>
    <div class="row" style="margin-bottom:var(--s13)">
      <label class="f" style="flex:1;min-width:0;margin:0"><span>${t('system')}</span>
        <select id="tacSystem"><option value="5-1" ${tac.system === '5-1' ? 'selected' : ''}>5-1</option>
        <option value="6-2" ${tac.system === '6-2' ? 'selected' : ''}>6-2</option></select></label>
      <button class="btn sm" id="assistantBtn" style="align-self:flex-end">${t('assistant')}</button>
    </div>
    <div class="court" id="court">
      ${tac.lineup.map((id, i) => {
        const p = id ? playerById(id) : null;
        return `<div class="slot" data-slot="${i}" style="left:${SLOT_XY[i][0]}%;top:${SLOT_XY[i][1]}%">
          ${p ? chipHTML(p, String(tacSel) === String(p.id)) : `<div class="empty-slot">${SLOT_LABEL[i]}</div>`}
        </div>`;
      }).join('')}
    </div>
    <div class="foreignbar ${fc > 3 ? 'over' : ''}">
      <span>${t('foreigners')} : ${fc}/3</span>
      <span class="muted small">${fc > 3 ? t('foreignersOver') : t('foreignersMax')}</span>
    </div>
    <h3 class="cond">${t('libero')}</h3>
    <div class="slot libero-slot" data-slot="libero">
      ${lib ? chipHTML(lib, String(tacSel) === String(lib.id)) : `<div class="empty-slot">${t('libero')}</div>`}
    </div>
    <p class="muted small" style="margin-top:var(--s8)">${t('liberoNote')}</p>
    <h3 class="cond" style="margin-top:var(--s21)">${t('bench')}</h3>
    <div class="bench" id="bench">
      ${bench.map(p => `<button class="benchchip ${String(tacSel) === String(p.id) ? 'sel' : ''} ${isForeign(p) ? 'foreign' : ''}" draggable="true" data-pid="${esc(p.id)}">
        ${faceSVG(p.faceSeed, 26)}<span>${esc(p.name)} <span class="muted">${esc(p.pos)} · ${p.rating}</span></span></button>`).join('') || '<span class="muted small">—</span>'}
    </div>
  </div>
  ${settingsHTML('k1', tac.k1)}
  ${settingsHTML('k2', tac.k2)}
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
  $('#view').innerHTML = `
  <div class="card">
    <h2>${t('leagueTitle')}</h2>
    <p class="muted small" style="margin-bottom:var(--s13)">${t('leagueHelp')}</p>
    <div class="grid2">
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
  <div class="card"><h2>${t('statsPlayers')}</h2>
    ${(stats.players && stats.players.length) ? `<div class="tablewrap"><table>
      <tr><th>${t('player')}</th><th class="col-opt">${t('club')}</th><th>${t('st_pts')}</th><th class="col-opt">${t('st_aces')}</th><th class="col-opt">${t('st_blocks')}</th><th>${t('st_attPct')}</th><th>${t('st_recPct')}</th><th>${t('st_assists')}</th></tr>
      ${[...stats.players].sort((a, b) => (b.pts || 0) - (a.pts || 0)).slice(0, 30).map(p =>
        `<tr><td style="text-align:left">${esc(p.name)}</td><td style="text-align:left" class="muted col-opt">${esc(p.club)}</td>
         <td><strong>${p.pts || 0}</strong></td><td class="col-opt">${p.aces || 0}</td><td class="col-opt">${p.blocks || 0}</td>
         <td>${p.attPct != null ? p.attPct + '%' : '—'}</td><td>${p.recPct != null ? p.recPct + '%' : '—'}</td><td>${p.assists || 0}</td></tr>`).join('')}
    </table></div>` : `<div class="empty">—</div>`}
  </div>
  <div class="card"><h2>${t('statsTeams')}</h2>
    ${(stats.teams && stats.teams.length) ? `<div class="tablewrap"><table>
      <tr><th>${t('team')}</th><th class="col-opt">${t('st_aces')}</th><th class="col-opt">${t('st_blocks')}</th><th>${t('st_attPct')}</th><th>${t('st_recPct')}</th></tr>
      ${stats.teams.map(r => `<tr class="${r.name === state.club.name ? 'me' : ''}">
        <td><span class="teamcell">${r.color1 ? jerseySVG(r.color1, r.color2, r.jersey, 22) : ''}<span>${esc(r.name)}</span></span></td>
        <td class="col-opt">${r.aces != null ? r.aces : '—'}</td><td class="col-opt">${r.blocks != null ? r.blocks : '—'}</td>
        <td>${r.attPct != null ? r.attPct + '%' : '—'}</td><td>${r.recPct != null ? r.recPct + '%' : '—'}</td></tr>`).join('')}
    </table></div>` : `<div class="empty">—</div>`}
  </div>`;
  const reload = async () => {
    try {
      leagueData = await api(`/api/league?country=${encodeURIComponent(leagueSel.country)}&division=${leagueSel.division}&group=${leagueSel.group}`);
      if (leagueSel.group > (leagueData.groups || 1)) leagueSel.group = 1;
    } catch(e){ leagueData = null; }
    if (tab === 'league') viewLeague();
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
  return `<p>${t('opponent')} : <strong>${esc(opp.name)}</strong>
    <span class="muted small">${opp.country ? esc(countryName(opp.country) || opp.country) + ' · ' : ''}${opp.division ? 'D' + opp.division + ' · ' : ''}${t('level')} ${opp.level != null ? opp.level : '—'} · ${home ? t('home') : t('away')}</span></p>`;
}
function viewComps(){
  const cup = state.cup || {};
  const cont = state.continental || {};
  const coef = state.coefficients || {table: []};
  const playoff = state.playoff || {};
  const myCoef = (coef.table || []).find(r => r.code === state.club.country);
  $('#view').innerHTML = `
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
    <h2>${t('contTitle')}</h2>
    ${cont.comp ? `<p><strong class="gold">${t(cont.comp === 'continental1' ? 'evCont1' : 'evCont2')}</strong>
        · ${t('contStage')} : ${esc(cont.stageLabel || '—')}
        · ${t('pointsEarned')} : <strong>${cont.pointsEarned != null ? cont.pointsEarned : 0}</strong></p>
      ${cont.champion ? `<p>${t('cupChampion')} : <strong class="gold">${esc(cont.champion)}</strong></p>` : ''}
      ${cont.alive ? `${oppLine(cont.opponent, cont.home)}
        <p class="muted small">${t('kickoff')} : ${fmtDateTime(cont.nextKickoff)} · 16h00 UTC</p>
        ${cont.due ? `<button class="btn primary block" data-play-type="${esc(cont.comp)}" style="margin-top:var(--s13)">${t('playCont')}</button>`
                   : `<div class="eventcd" data-countdown="${esc(cont.nextKickoff || '')}">--:--:--</div>`}`
      : (!cont.champion && cont.eliminatedStage ? `<p class="muted">${t('cupOut')} ${esc(cont.eliminatedStage)}</p>` : '')}
      ${cont.group && cont.group.length ? `<h3>${t('contGroup')}</h3>
        <div class="tablewrap"><table>
        <tr><th>${t('pos')}</th><th>${t('team')}</th><th>${t('pts')}</th><th class="col-opt">${t('w')}</th><th class="col-opt">${t('l')}</th><th>${t('sets')}</th></tr>
        ${cont.group.map((g, i) => `<tr class="${g.me ? 'me' : ''}"><td>${i + 1}</td>
          <td style="text-align:left">${esc(g.name)} <span class="muted small">${esc(countryName(g.country) || g.country || '')}</span>${g.me ? ' <span class="gold">' + t('you') + '</span>' : ''}</td>
          <td><strong>${g.pts}</strong></td><td class="col-opt">${g.w}</td><td class="col-opt">${g.l}</td><td>${g.setsW}–${g.setsL}</td></tr>`).join('')}
        </table></div>` : ''}
      ${cont.history && cont.history.length ? `<h3>${t('myResults')}</h3>
        <table>${cont.history.map(h => `<tr><td style="text-align:left">${esc(h.stage)} ${t('vs')} ${esc(h.opponent)}${h.opponentCountry ? ' (' + esc(h.opponentCountry) + ')' : ''}</td>
          <td class="${h.won ? 'green' : 'red'}"><strong>${h.won ? t('w') : t('l')}</strong></td><td>${esc(setsStr(h.sets))}</td></tr>`).join('')}</table>` : ''}
      ${cont.schedule ? `<h3>${t('schedule')}</h3>
        <table>${cont.schedule.map(r => `<tr><td style="text-align:left">${esc(r.label)}</td>
          <td>${fmtDateTime(r.date)}</td><td class="muted">16h00 UTC</td></tr>`).join('')}</table>` : ''}`
    : `<p class="muted">${t('notQualified')}</p><p class="muted small" style="margin-top:var(--s8)">${t('contQualifyHow')}</p>`}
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

  <div class="card" id="coefCard">
    <h2>${t('coefTitle')} · ${esc(continentName(coef.continent || ''))}</h2>
    ${myCoef ? `<p class="small">${esc(countryName(myCoef.code))} : <strong class="gold">${t('rank')} ${myCoef.rank}</strong>
      · ${t('coefficient')} ${myCoef.coefficient}
      · ${t('placesElite')} ${myCoef.placesElite} · ${t('placesCup2')} ${myCoef.placesCup2}</p>` : ''}
    <div class="scroll-y" style="max-height:420px"><table>
      <tr><th>${t('rank')}</th><th>${t('country')}</th><th>${t('coefficient')}</th><th>${t('placesElite')}</th><th class="col-opt">${t('placesCup2')}</th></tr>
      ${(coef.table || []).map(r => `<tr class="${r.code === state.club.country ? 'me' : ''}">
        <td>${r.rank}</td><td style="text-align:left">${esc(lang === 'fr' ? r.fr : r.en)}</td>
        <td><strong>${r.coefficient}</strong></td><td>${r.placesElite}</td><td class="col-opt">${r.placesCup2}</td></tr>`).join('')}
    </table></div>
    ${myCoef && myCoef.history && myCoef.history.length ? `<h3>${t('coefHistory')}</h3>
      <table><tr><th>${t('seasonWord')}</th><th>${t('pts')}</th><th>${t('coefficient')}</th><th>${t('rank')}</th></tr>
      ${myCoef.history.map(h => `<tr><td>${h.season}</td><td>${h.points}</td>
        <td>${h.coefficient != null ? h.coefficient : '—'}</td><td>${h.rank != null ? h.rank : '—'}</td></tr>`).join('')}</table>` : ''}
    ${coef.champions && coef.champions.length ? `<h3>${t('contChampions')}</h3>
      <table>${[...coef.champions].reverse().map(c => `<tr><td>${t('seasonWord')} ${c.season}</td>
        <td style="text-align:left">${t('evCont1')} : ${esc(c.continental1 ? c.continental1.club : '—')}${c.continental1 ? ' (' + esc(c.continental1.country) + ')' : ''}</td>
        <td style="text-align:left">${t('evCont2')} : ${esc(c.continental2 ? c.continental2.club : '—')}${c.continental2 ? ' (' + esc(c.continental2.country) + ')' : ''}</td></tr>`).join('')}</table>` : ''}
  </div>`;
  bindPlayButtons();
  bindCountdowns();
}

/* ---------- onglet Marché ---------- */
function viewMarket(){
  const auctions = state.auctions || [];
  $('#view').innerHTML = `
  <div class="card"><h2>${t('marketTitle')}</h2>
    <div class="kpi" style="grid-template-columns:repeat(2,minmax(0,1fr))">
      <div class="box"><div class="v">${fmtMoney(state.budget)}</div><div class="l">${t('budget')}</div></div>
      <div class="box"><div class="v">${fmtNum(state.credits)}</div><div class="l">${t('credits')}</div></div>
    </div></div>
  <h3 class="cond" style="margin:var(--s13) 0">${t('auctions')} (${auctions.length})</h3>
  ${auctions.length ? auctions.map(a => {
    const p = a.player || {};
    const price = a.currentBid != null && a.currentBid > 0 ? a.currentBid : a.price;
    return `<div class="card auction">
      <div class="head">
        ${faceSVG(p.faceSeed, 52)}
        <div style="flex:1;min-width:0"><strong>${esc(p.name || '')}</strong> <span class="pos ${esc(p.pos || '')}">${esc(p.pos || '')}</span>
          <div class="muted small">${esc(countryName(p.nat) || p.nat || '')} · ${p.age || ''} ${t('age')} · ${t('rating')} ${p.rating || ''} · ${t('potential')} ${p.potential || ''}</div>
          <div class="muted small">${t('seller')} : ${esc(a.seller || t('free'))}</div></div>
        <div style="text-align:right"><div class="price">${fmtMoney(price)}</div>
          <div class="muted small">${t('currentBid')}</div>
          <div class="small">${t('leader')} : <strong>${esc(a.leader || '—')}</strong></div>
          <div class="small gold" data-ends="${esc(a.endsAt || '')}">…</div></div>
      </div>
      <div class="row" style="margin-top:var(--s13)">
        <input type="number" min="0" step="1000" id="bid-${esc(a.id)}" placeholder="${t('yourBid')}"
               value="${Math.round((price || 0) * 1.05 / 1000) * 1000}" style="flex:1">
        <button class="btn primary sm" data-bid="${esc(a.id)}">${t('bid')}</button>
      </div>
      <ul class="bidhist"><li class="cond" style="color:var(--muted)">${t('bidHistory')}</li>
        ${(a.bids && a.bids.length) ? [...a.bids].reverse().slice(0, 8).map(b =>
          `<li>${esc(b.by)} — <strong>${fmtMoney(b.amount)}</strong></li>`).join('') : `<li>${t('noBid')}</li>`}
      </ul></div>`;
  }).join('') : `<div class="card"><div class="empty">${t('noAuction')}</div></div>`}
  <div class="card"><h2>${t('sellPlayer')}</h2>
    <label class="f"><span>${t('player')}</span>
      <select id="sellPlayer">${(state.squad || []).map(p =>
        `<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.pos)} · ${p.rating} · ${fmtMoney(p.value)})</option>`).join('')}</select></label>
    <label class="f"><span>${t('sellPrice')}</span><input type="number" min="0" step="1000" id="sellPrice" value="50000"></label>
    <button class="btn block" id="sellBtn">${t('sell')}</button>
  </div>`;
  const tick = () => $$('[data-ends]').forEach(el => {
    const ms = new Date(el.dataset.ends) - Date.now();
    el.textContent = ms > 0 ? t('endsIn') + ' ' + fmtCountdown(ms) : t('ended');
  });
  tick(); every(1000, tick);
  $$('[data-bid]').forEach(b => b.onclick = async () => {
    const amount = Number($('#bid-' + CSS.escape(b.dataset.bid)).value);
    try {
      const d = await post('/api/market/bid', {auctionId: b.dataset.bid, amount});
      state = d.state; render();
    } catch(e){}
  });
  $('#sellBtn').onclick = async () => {
    try {
      const d = await post('/api/market/list', {playerId: $('#sellPlayer').value, price: Number($('#sellPrice').value)});
      state = d.state; render();
    } catch(e){}
  };
}

/* ---------- onglet Club : finances, stade, académie, palmarès, réglages ---------- */
function viewClub(){
  const wages = state.wages != null ? state.wages : (state.squad || []).reduce((sum, x) => sum + (x.wage || 0), 0);
  const axes = ['serve','reception','set','attack','block','defense','physical','mental'];
  const fin = state.finance || {history: [], debtLevel: 0};
  const stadium = state.stadium || {};
  const academy = state.academy || {level: 1, youths: []};
  const records = state.records || {};
  const manager = state.manager || {};
  const rivalries = state.rivalries || [];
  const journal = [...(state.journal || [])].reverse().slice(0, 30);
  const kpiBox = (v, l) => `<div class="box"><div class="v">${v}</div><div class="l">${l}</div></div>`;
  $('#view').innerHTML = `
  <div class="card"><h2>${esc(state.club.name)}</h2>
    <div class="kpi">
      ${kpiBox(fmtMoney(state.budget), t('budget'))}
      ${kpiBox(fmtNum(state.credits), t('credits'))}
      ${kpiBox(fmtMoney(wages), t('wages'))}
      ${kpiBox('D' + state.club.division, t('division') + ' · ' + t('group') + ' ' + state.club.group)}
    </div>
    <h3>${t('wages')}</h3>
    <table>${[...(state.squad || [])].sort((a, b) => (b.wage || 0) - (a.wage || 0)).map(x =>
      `<tr><td style="text-align:left">${esc(x.name)} <span class="muted">${esc(x.pos)}</span></td>
       <td>${x.contractSeasons != null ? x.contractSeasons + ' ' + t('seasonWord').toLowerCase() : ''}</td>
       <td>${fmtMoney(x.wage)}</td></tr>`).join('')}
    </table></div>

  <div class="card" id="financeCard"><h2>${t('finances')}</h2>
    <p>${t('debtLevel')} : <strong class="${fin.debtLevel ? 'red' : 'green'}">${fin.debtLevel || 0} — ${t('debt' + (fin.debtLevel || 0))}</strong></p>
    ${fin.pointsPenalty ? `<p class="red small">${t('pointsPenalty')} : -${fin.pointsPenalty}</p>` : ''}
    ${fin.bankruptcyPending ? `<p class="red small">${t('bankruptcy')}</p>` : ''}
    <h3>${t('financeHistory')}</h3>
    ${fin.history && fin.history.length ? `<div class="scroll-y" style="max-height:320px"><table>
      ${[...fin.history].reverse().map(h => `<tr>
        <td style="text-align:left">${esc(h.label)}<span class="muted small" style="display:block">${fmtDateTime(h.at)}</span></td>
        <td class="${h.amount >= 0 ? 'green' : 'red'}"><strong>${h.amount >= 0 ? '+' : ''}${fmtMoney(h.amount)}</strong></td>
        <td class="muted">${fmtMoney(h.balance)}</td></tr>`).join('')}
    </table></div>` : `<div class="empty">—</div>`}
  </div>

  <div class="card" id="stadiumCard"><h2>${t('stadium')}</h2>
    <div class="kpi">
      ${kpiBox(fmtNum(stadium.capacity), t('capacity') + ' (' + t('places') + ')')}
      ${kpiBox(stadium.level || 1, t('academyLevel'))}
      ${kpiBox(fmtMoney(stadium.ticketPrice), t('ticketPrice'))}
      ${kpiBox(stadium.nextCapacity ? fmtNum(stadium.nextCapacity) : '—', t('nextCapacity'))}
    </div>
    ${stadium.upgradeCost != null
      ? `<button class="btn primary block" id="stadiumUpgrade" style="margin-top:var(--s13)">${t('upgradeStadium')} · ${fmtMoney(stadium.upgradeCost)}</button>`
      : `<p class="muted small" style="margin-top:var(--s13)">${t('stadiumMax')}</p>`}
  </div>

  <div class="card" id="academyCard"><h2>${t('academy')}</h2>
    <p>${t('academyLevel')} : <strong class="gold">${academy.level}/5</strong>
      ${(state.squad || []).length >= 18 ? `<span class="badge red">${t('squadFull')} (18)</span>` : ''}</p>
    ${academy.upgradeCost != null
      ? `<button class="btn block" id="academyUpgrade" style="margin:var(--s13) 0">${t('upgradeAcademy')} · ${fmtMoney(academy.upgradeCost)}</button>` : ''}
    <h3>${t('youths')} (${(academy.youths || []).length})</h3>
    ${(academy.youths || []).length ? academy.youths.map(y => `<div class="player" style="cursor:default">
        ${faceSVG(y.faceSeed, 46)}
        <span><span class="nm">${esc(y.name)}</span> <span class="pos ${esc(y.pos)}">${esc(y.pos)}</span>
        <span class="meta" style="display:block">${esc(countryName(y.nat) || y.nat)} · ${y.age} ${t('age')} · ${t('rating')} ${y.rating} · ${t('potential')} ${y.potential}</span>
        <span class="meta" style="display:block">${moraleBadge(y)}</span></span>
        <button class="btn sm primary" data-promote="${esc(y.id)}" ${(state.squad || []).length >= 18 ? 'disabled' : ''}>${t('promote')}</button>
      </div>`).join('') : `<div class="empty">${t('noYouth')}</div>`}
  </div>

  <div class="card"><h2>${t('sponsor')}</h2>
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
  </div>

  <div class="card"><h2>${t('training')}</h2>
    ${state.trainDoneToday
      ? `<p class="muted">${t('trainDone')}</p>`
      : `<p class="muted small" style="margin-bottom:var(--s13)">${t('trainingD')}</p>
         <div class="axisgrid">${axes.map(a => `<button class="btn sm" data-axis="${a}">${t('ax_' + a)}</button>`).join('')}</div>`}
  </div>

  <div class="card" id="trophiesCard"><h2>${t('trophies')}</h2>
    ${(state.trophies || []).length
      ? `<ul class="news">${[...state.trophies].reverse().map(x =>
          `<li><strong class="gold">${esc(x.label)}</strong></li>`).join('')}</ul>`
      : `<div class="empty">${t('noTrophy')}</div>`}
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
  </div>

  <div class="card" id="rivalriesCard"><h2>${t('rivalries')}</h2>
    ${rivalries.length ? rivalries.map(r => `<div style="padding:var(--s8) 0;border-bottom:1px solid #222c49">
        <strong>${esc(r.name)}</strong>
        <span class="muted small">${r.played} ${t('played')} · ${r.won} ${t('won')} · ${r.lost} ${t('lost')} · ${t('sets')} ${r.setsW}–${r.setsL}</span>
        ${r.lastResults && r.lastResults.length ? `<div class="muted small">${t('lastMeetings')} :
          ${r.lastResults.map(x => `${esc(x.score)} (${esc(x.comp)}, ${t('seasonWord')} ${x.season})`).join(' · ')}</div>` : ''}
      </div>`).join('') : `<div class="empty">${t('noRivalry')}</div>`}
  </div>

  <div class="card" id="journalCard"><h2>${t('journalTitle')}</h2>
    <p class="muted small" style="margin-bottom:var(--s8)">${t('lockerRoom')}</p>
    ${journal.length ? `<ul class="news">${journal.map(e =>
      `<li><span class="badge">${esc(e.type || '')}</span> ${esc(e.text)}
       <span class="muted small" style="display:block">${fmtDateTime(e.at)}</span></li>`).join('')}</ul>`
    : `<div class="empty">—</div>`}
  </div>

  <div class="card" id="settingsCard"><h2>${t('settingsTitle')}</h2>
    <button class="btn block" id="replayTutorial">${t('helpTutorial')}</button>
    <h3>${t('notifTitle')}</h3>
    <p class="muted small">${t('notifD')}</p>
    <p class="small" id="notifStatus" style="margin:var(--s8) 0">${notifPlugin()
      ? (notifState.permission === 'granted' ? t('notifOn') + ' (' + notifState.scheduled + ')' : t('notifOff'))
      : t('notifUnsupported')}</p>
    <button class="btn block" id="notifEnable" ${notifPlugin() ? '' : 'disabled'}>${t('notifEnable')}</button>
    <h3>${t('serverTitle')}</h3>
    <p style="margin-bottom:var(--s8)">${modeBadgeHTML()} <span class="muted small">${appMode === 'online' ? t('sourceOnline') : appMode === 'offline' ? t('sourceOffline') : t('sourceLocal')}</span></p>
    <p class="muted small" style="margin-bottom:var(--s8)">${t('serverD')}</p>
    <label class="f"><span>${t('serverUrl')}</span>
      <input type="text" id="serverUrlInput" placeholder="https://…" value="${esc(serverUrl())}"></label>
    <button class="btn block" id="serverSave">${t('serverSave')}</button>
    <h3>${t('accountTitle')}</h3>
    ${accountUser
      ? `<p class="small" style="margin-bottom:var(--s8)">${tpl(t('accountConnected'), {username: esc(accountUser.username)})}</p>
         <button class="btn block" id="accountLogoutBtn">${t('accountLogout')}</button>
         <p class="muted small" style="margin:var(--s13) 0 var(--s8)">${t('accountDeleteD')}</p>
         <label class="f"><span>${t('password')}</span>
           <input type="password" id="deletePassword" maxlength="128" autocomplete="current-password"></label>
         <button class="btn block danger" id="accountDeleteBtn">${t('accountDelete')}</button>`
      : `<p class="muted small" style="margin-bottom:var(--s8)">${t('loginFirst')}</p>
         ${accountFormHTML('set')}`}
    <button class="btn block" id="privacyBtn" style="margin-top:var(--s13)">${t('privacyBtn')}</button>
    <div id="privacySlot"></div>
  </div>`;

  const after = d => { state = d.state; render(); };
  $$('[data-sponsor]').forEach(b => b.onclick = async () => {
    try { after(await post('/api/sponsor', {id: b.dataset.sponsor})); } catch(e){}
  });
  $$('[data-axis]').forEach(b => b.onclick = async () => {
    try {
      const d = await post('/api/train', {axis: b.dataset.axis});
      state = d.state;
      if (d.message) toast(d.message, true);
      render();
    } catch(e){}
  });
  $$('[data-promote]').forEach(b => b.onclick = async () => {
    const y = (academy.youths || []).find(x => String(x.id) === String(b.dataset.promote));
    if (!confirm(tpl(t('promoteConfirm'), {name: y ? y.name : ''}))) return;
    try { after(await post('/api/academy/promote', {youthId: b.dataset.promote})); } catch(e){}
  });
  const au = $('#academyUpgrade');
  if (au) au.onclick = async () => {
    if (!confirm(tpl(t('upgradeConfirm'), {what: t('upgradeAcademy'), cost: fmtMoney(academy.upgradeCost)}))) return;
    try { after(await post('/api/academy/upgrade')); } catch(e){}
  };
  const su = $('#stadiumUpgrade');
  if (su) su.onclick = async () => {
    if (!confirm(tpl(t('upgradeConfirm'), {what: t('upgradeStadium'), cost: fmtMoney(stadium.upgradeCost)}))) return;
    try { after(await post('/api/stadium/upgrade')); } catch(e){}
  };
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
      if (v) localStorage.setItem('vp-server-url', v);
      else localStorage.removeItem('vp-server-url');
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
    match = null; matchReport = null; state = null; tab = 'match';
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
      match = null; matchReport = null; state = null; tab = 'match';
      bootScreen = serverUrl() ? 'account' : null;
      if (!bootScreen) await loadLocalGame();
      render();
    } catch(e){ /* message déjà affiché */ }
  };
  $('#privacyBtn').onclick = () => {
    const slot = $('#privacySlot');
    slot.innerHTML = slot.innerHTML ? '' : privacyHTML();
  };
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
  match = m; matchReport = null; matchFast = false; matchTacticsOpen = false; replayState = null;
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
  };
  matchReport = null; matchFast = false; matchTacticsOpen = false;
  replayState = { actions: replay.actions || [], idx: 0, playing: true, fast: false, running: false };
  initCourtState(match);
  matchJournal = [];
  renderMatch();
  runReplayLoop();
}

function scoreboardHTML(){
  const m = match;
  const sets = (m.sets || []).map((s, i) =>
    `<span class="st ${i === m.setIndex ? 'cur' : ''}">${s[0]}–${s[1]}</span>`).join('');
  return `<div class="card scoreboard">
    <div class="badge gold">${m.replay ? t('replayLocalTitle') : t('live')} · ${esc(m.compLabel || t('friendly'))} · ${t('set')} ${(m.setIndex || 0) + 1}</div>
    <div class="teams" style="margin-top:var(--s13)">
      <div>${jerseySVG(m.home.color1, m.home.color2, m.home.jersey, 52)}
        <div class="tn">${m.serving === 'home' ? '<span class="serve-dot"></span>' : ''}${esc(m.home.name)}</div></div>
      <div class="big">${(m.score || [0,0])[0]}<span class="sep">–</span>${(m.score || [0,0])[1]}</div>
      <div>${jerseySVG(m.away.color1, m.away.color2, m.away.jersey, 52)}
        <div class="tn">${esc(m.away.name)}${m.serving === 'away' ? '<span class="serve-dot"></span>' : ''}</div></div>
    </div>
    <div class="muted small">${t('sets')} : <strong class="gold">${(m.setsWon || [0,0])[0]} – ${(m.setsWon || [0,0])[1]}</strong></div>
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
    ${players.length ? `<div class="tablewrap"><table>
      <tr><th>${t('player')}</th><th class="col-opt">${t('team')}</th><th>${t('st_pts')}</th><th class="col-opt">${t('st_aces')}</th><th class="col-opt">${t('st_blocks')}</th><th>${t('st_kills')}</th><th class="col-opt">${t('st_digs')}</th><th>${t('st_assists')}</th></tr>
      ${[...players].sort((a, b) => (b.pts || 0) - (a.pts || 0)).map(x =>
        `<tr><td style="text-align:left">${esc(x.name)}</td><td style="text-align:left" class="muted col-opt">${esc(x.team || '')}</td>
         <td><strong>${x.pts || 0}</strong></td><td class="col-opt">${x.aces || 0}</td><td class="col-opt">${x.blocks || 0}</td>
         <td>${x.attKill != null ? x.attKill : (x.kills || 0)}</td><td class="col-opt">${x.digs || 0}</td><td>${x.assists || 0}</td></tr>`).join('')}
    </table></div>` : '<div class="empty">—</div>'}
    <button class="btn primary block" id="backBtn" style="margin-top:var(--s21)">${t('backToClub')}</button>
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
const COURT_W = 400, COURT_H = 540, NET_Y = 270;
/* zones P1..P6 de l'équipe du bas (filet en haut de sa moitié) */
const ZONE_XY = [[305,455],[305,332],[200,324],[95,332],[95,455],[200,468]];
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
  };
  courtState.ball = serveBallPos(courtState.serving);
}
function isBottom(side){ return courtState && side === courtState.userSide; }
function zonePos(side, zone){
  const [x, y] = ZONE_XY[zone];
  return isBottom(side) ? {x, y} : {x: COURT_W - x, y: COURT_H - y};
}
function subPos(side){
  /* Zone de remplacement : hors du terrain, côté banc de chaque équipe. */
  return isBottom(side) ? {x: 379, y: 468} : {x: 21, y: 72};
}
function serveBallPos(side){
  return isBottom(side) ? {x: 330, y: 516} : {x: 70, y: 24};
}
function sidePlayersUI(side){
  const sd = match.sides && match.sides[sideIndex(side)];
  return sd ? sd.players : [];
}
function markerPos(side, pidx){
  const snap = courtState.court;
  if (!snap) return zonePos(side, 5);
  const slot = (snap[side] || []).indexOf(pidx);
  if (slot < 0) return subPos(side);
  const zone = (slot - snap.rotations[sideIndex(side)] + 6) % 6;
  return zonePos(side, zone);
}
function courtSVGHTML(){
  const snap = courtState.court;
  const sideHTML = side => {
    const team = match[side] || {};
    const c1 = esc(team.color1 || '#c9a227'), c2 = esc(team.color2 || '#0d1220');
    const onCourt = snap ? (snap[side] || []) : [];
    const sub = snap ? snap[side + 'Sub'] : -1;
    /* Marqueurs persistants pour tout l'effectif (changements en cours de
       match inclus) : 6 court-player + 1 court-sub visibles, banc masqué. */
    return sidePlayersUI(side).map((pl0, pidx) => {
      const pl = sidePlayersUI(side)[pidx] || {name: '', pos: '', number: pidx + 1};
      const isLibero = pl.pos === 'L';
      const pos = markerPos(side, pidx);
      const fill = isLibero ? c2 : c1, stroke = isLibero ? c1 : c2;
      const last = (pl.name || '').split(' ').slice(-1)[0];
      const label = isLibero ? last + ' · L' : last;
      return `<g class="${pidx === sub ? 'court-sub' : onCourt.includes(pidx) ? 'court-player' : 'court-bench'}" data-side="${side}" data-pidx="${pidx}"
          style="transform:translate(${pos.x}px,${pos.y}px)">
        <circle class="halo" r="28"></circle>
        <circle class="body" r="21" fill="${fill}" stroke="${stroke}" stroke-width="4"></circle>
        <text class="pnum" y="6" fill="${contrastText(fill)}">${pl.number}</text>
        <text class="pname" y="36">${esc(label)}</text>
        <text class="ppos" y="-27">${esc(pl.pos)}</text>
      </g>`;
    }).join('');
  };
  const ball = courtState.ball || {x: 200, y: NET_Y};
  const bottomTeam = match[courtState.userSide] || {};
  const topTeam = match[courtState.userSide === 'home' ? 'away' : 'home'] || {};
  const subBottom = subPos(courtState.userSide);
  const subTop = subPos(courtState.userSide === 'home' ? 'away' : 'home');
  return `<svg id="liveCourt" class="${matchFast || (replayState && replayState.fast) ? 'fast' : ''} ${reducedMotion() ? 'reduced' : ''}"
      viewBox="0 0 ${COURT_W} ${COURT_H}" role="img" aria-label="${esc(bottomTeam.name || '')} / ${esc(topTeam.name || '')}">
    <rect x="38" y="18" width="324" height="504" rx="10" class="court-floor"></rect>
    <line x1="38" y1="${NET_Y - 90}" x2="362" y2="${NET_Y - 90}" class="court-line"></line>
    <line x1="38" y1="${NET_Y + 90}" x2="362" y2="${NET_Y + 90}" class="court-line"></line>
    <rect x="30" y="${NET_Y - 5}" width="340" height="10" class="court-net"></rect>
    <rect x="${subTop.x - 19}" y="${subTop.y - 34}" width="38" height="72" rx="8" class="court-subzone"></rect>
    <rect x="${subBottom.x - 19}" y="${subBottom.y - 34}" width="38" height="72" rx="8" class="court-subzone"></rect>
    <text class="court-sublabel" x="${subTop.x}" y="${subTop.y + 52}">${t('subZone')}</text>
    <text class="court-sublabel" x="${subBottom.x}" y="${subBottom.y + 52}">${t('subZone')}</text>
    <text class="court-team" x="200" y="42">${esc(topTeam.name || '')}</text>
    <text class="court-team" x="200" y="512">${esc(bottomTeam.name || '')}</text>
    ${sideHTML('away')}${sideHTML('home')}
    <g id="courtBall" style="transform:translate(${ball.x}px,${ball.y}px)">
      <circle r="11" class="ball-body"></circle>
      <path d="M-11 0 Q0 -7 11 0 M-6 -9 Q2 0 -6 9 M7 -8 Q-1 1 7 8" class="ball-seam"></path>
    </g>
  </svg>
  <p class="muted small" style="text-align:center">${t('courtYou')} · ${esc(match.compLabel || '')}</p>`;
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
function ballTargetFor(action, actor){
  const side = action.team === 'away' ? 'away' : 'home';
  const other = side === 'home' ? 'away' : 'home';
  const text = (action.text || '').toLowerCase();
  const actorPos = actor ? markerPos(actor.side, actor.pidx) : {x: 200, y: NET_Y};
  switch (action.t){
    case 'info': return serveBallPos(side);
    case 'serve':
      if (/faute|error/.test(text)) return isBottom(side) ? {x: 200, y: 24} : {x: 200, y: 516};
      return zonePos(other, 4);
    case 'reception': return actorPos;
    case 'set': return {x: actorPos.x, y: actorPos.y + (isBottom(side) ? -52 : 52)};
    case 'attack':
      if (/gagnante|kill/.test(text)) return zonePos(other, 5);
      if (/faute|error/.test(text)) return {x: actorPos.x < 200 ? 28 : 372, y: NET_Y + (isBottom(side) ? -70 : 70)};
      return {x: actorPos.x, y: NET_Y + (isBottom(side) ? 10 : -10)};
    case 'block': return {x: actorPos.x, y: NET_Y + (isBottom(side) ? -8 : 8)};
    case 'defense': return actorPos;
    case 'point': {
      const winner = action.winner != null ? (action.winner === 0 ? 'home' : 'away') : side;
      const loser = winner === 'home' ? 'away' : 'home';
      return {x: 200, y: isBottom(loser) ? 432 : 108};
    }
    default: return actorPos;
  }
}
function updateCourt(action){
  if (!courtState || !match) return;
  if (action.court) courtState.court = action.court;
  const snap = courtState.court;
  if (snap) courtState.serving = snap.serving === 1 ? 'away' : 'home';
  const actor = deduceActor(action);
  const target = ballTargetFor(action, actor);
  courtState.ball = target;
  courtState.actorKey = actor ? actor.side + ':' + actor.pidx : null;
  const svg = $('#liveCourt');
  if (!svg) return;
  svg.classList.toggle('fast', !!(matchFast || (replayState && replayState.fast)));
  $$('.court-player, .court-sub, .court-bench', svg).forEach(el => {
    const side = el.dataset.side, pidx = Number(el.dataset.pidx);
    const onCourt = snap && (snap[side] || []).includes(pidx);
    const isSub = snap && snap[side + 'Sub'] === pidx;
    el.classList.toggle('court-player', !!onCourt);
    el.classList.toggle('court-sub', !!isSub);
    el.classList.toggle('court-bench', !onCourt && !isSub);
    const pos = markerPos(side, pidx);
    el.style.transform = `translate(${pos.x}px,${pos.y}px)`;
    el.classList.toggle('actor', courtState.actorKey === side + ':' + pidx);
    const isServer = snap && side === courtState.serving
      && (snap[side] || [])[snap.rotations[sideIndex(side)]] === pidx;
    el.classList.toggle('serving', !!isServer);
  });
  const ball = $('#courtBall', svg);
  if (ball){
    const dur = reducedMotion() ? 0 : (matchFast || (replayState && replayState.fast)) ? 110
      : Math.min(650, Math.max(220, (action.dur || 700) * 0.75));
    ball.style.transitionDuration = dur + 'ms';
    ball.style.transform = `translate(${target.x}px,${target.y}px)`;
  }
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
  $('#app').className = 'no-nav';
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
  $('#app').innerHTML = `${topbarHTML()}
    <div id="scoreboard">${scoreboardHTML()}</div>
    ${done ? reportHTML() : `
    ${controls}
    ${matchRunning || replay ? '' : `<button class="btn primary block" id="resumeMatch" style="margin-bottom:var(--s13)">${t('resume')}</button>`}
    <div id="mtPanel">${matchTacticsOpen && !replay ? matchTacticsHTML() : ''}</div>
    ${tut.active && tut.guided ? `<div class="card tut-hint"><p class="small">${t('tutHint')}</p>
      <button class="btn sm" id="tutSkipMatch" style="margin-top:var(--s8)">${t('skipTutorial')}</button></div>` : ''}
    <div class="card court-card" id="courtWrap">${courtSVGHTML()}</div>
    <div class="card"><div class="journal" id="journal">
      ${matchJournal.slice(-120).map(l => `<div class="jl ${esc(l.cls)}">${esc(l.text)}</div>`).join('')}
    </div></div>`}
    <div id="otherScores">${otherScoresHTML()}</div>`;
  bindTopbar();
  const j = $('#journal'); if (j) j.scrollTop = j.scrollHeight;
  if (done){
    $('#backBtn').onclick = async () => {
      const wasGuided = tut.active && tut.guided;
      stopMatchLoop();
      match = null; matchReport = null; tac = null; leagueData = null; replayState = null;
      try { await refreshState(); } catch(e){}
      tab = 'match'; render();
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
function appendJournal(actions){
  const j = $('#journal');
  actions.forEach(a => {
    if (matchFast && !match.replay && a.t !== 'point' && a.t !== 'info') return;
    const cls = (a.t === 'point' ? 'point ' : a.t === 'info' ? 'info ' : '') + (a.team || '');
    matchJournal.push({text: lang === 'en' && a.textEn ? a.textEn : (a.text || ''), cls});
    if (j){
      const div = document.createElement('div');
      div.className = 'jl ' + cls;
      div.textContent = lang === 'en' && a.textEn ? a.textEn : (a.text || '');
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
  if (match) return renderMatch();
  renderGame();
}
async function boot(){
  document.documentElement.lang = lang;
  $('#app').innerHTML = `<div class="loading">${t('loading')}</div>`;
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
    } else if (e && e.status === 401 && serverUrl() && !preferLocal()){
      /* Serveur configuré, pas connecté : écran compte (choix explicite). */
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
    if (!maybeEnterOfficial() && due) render();
  } catch(e){}
}, 4000);

/* Hooks de test / débogage (aucun effet de bord). */
window.VPApp = {
  api, notificationPlan, scheduleNotifications, notifPlugin,
  startTutorial, endTutorial, serverUrl, boot,
  getState: () => state, getMatch: () => match, getCourtState: () => courtState, liveOfficialMatch,
  enterReplay, isOfficialMatch,
  getMode: () => appMode, getAccountUser: () => accountUser, getBootScreen: () => bootScreen,
};
