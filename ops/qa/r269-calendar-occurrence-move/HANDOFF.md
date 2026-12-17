# Déplacer dans le calendrier Parcours : contrat r269 et décision HOLD

Ce dossier ne change ni Démo, ni Officielle, ni moteur, ni lecteur, ni éditeur d’exercices, ni sauvegarde. L'action « Confirmer l’aperçu » n’applique rien ; l’aperçu disparaît au rechargement. Les programmes du test sont fictifs.

## R269 ne permet pas l’enregistrement d’un déplacement par occurrence

- `strideWeekdays` est une préférence récurrente, pas un calendrier d’occurrences persistées. Toucher un jour modifie toutes les semaines. `stridePriorityCalendarKey` inclut les jours : ce changement peut écarter un ordre de rôles déjà calculé. Ne jamais le faire pour un simple déplacement local.
- `strideProjectedSessionDate` est une estimation à partir de la date de calcul (et pas un rendez-vous confirmé). Le même ordinal peut recevoir un jour différent le lendemain. Il faut une semaine d’origine fixée/confirmée pour pouvoir éditer.
- `completed`, le Journal, la prescription active et les ordres d’exercices se rattachent à des ordinals de séance. `strideRouteProgramKey` combine programme, ordinal, durée et salle : changer un jour de cadence ne décale pas la clé, mais réattribuer du contenu physique à cet ordinal inverserait les séances et fausserait le sens des clés.
- Le sérialiseur pilote `backup-core.js` émet une liste fermée de champs. En r269, les jours récurrents, les ordres d’exercices et toute exception fictive essayée sont filtrés dans ce format ; le Journal et ses charges restent présents. Ce n’est pas une preuve sur tous les formats de sauvegarde.
- Ne pas détourner `confirmProgram`, `stridePassRecovery`, un démarrage ou un écrivain de profil. BEN conserve uniquement la lecture du tableau 7 jours tant que la persistance n’est pas admise.

## Plus petit contrat présentable

La modification est une exception de **date**, pas de séance : `profileId + programId + ordinal` est l'identité ; la semaine d’origine est figée par `weekKey + lundi ISO civil + zone IANA` ; l’origine et la destination contiennent date ISO locale et heure locale optionnelle. La première phase n’admet que les créneaux à la journée (heure nulle). Les heures précises nécessitent une politique DST et la gestion du décalage d’heure, pas une conversion implicite. En version jour seul, la date de l’appareil doit être fournie dans la zone du calendrier et l’arithmétique ISO civile traverse le changement d’heure sans saut.

Proposition : seulement jour futur ou courant non passé, libre, **dans la même semaine**, entre les positions des voisins pour préserver le flux `completed→next`. Une récupération facultative prescrite a un ordinal et se déplace comme une séance ; une journée libre est une destination, pas un objet. Ne jamais réécrire un ordinal commencé, réalisé, tenté/partiel/annulé, présent au Journal, ni toucher une semaine voisine. Ne pas bloquer toutes les semaines juste parce que quelqu’un a une séance active : seules les occurrences concernées et la chronologie sont protégées.

À la confirmation réévaluer exactement les droits de modification : propriétaire et programme, date civile, bornes, absence de séance/historique, révision du programme, époque de restauration du profil et révision du registre calendrier, plus une empreinte de la semaine. Si stale, refaire l’aperçu. Le banc n’effectue aucune validation durable. Boutons/clavier équivalents au drag tactile ; indiquer l’origine/destination avant la confirmation. Aucune réorganisation automatique des semaines voisines.

## Avant d’autoriser une vraie sauvegarde

Registre d’exceptions isolé, versionné par profil et programme ; opération locale idempotente et compare-and-set/FIFO verrouillée; relecture avant commit et confirmation visible seulement après écriture relue. Synchronisation et inclusion explicite dans export/import/backup (cas profil supprimé, restauration ancienne, deux onglets, hors ligne). L’ancien onglet ne connaît pas le registre : s’il change la cadence, l’ordinal/Journal ou le programme, invalider proprement l’exception via les empreintes / époque / avance et ne pas la ressusciter. Tant qu’un vieux writer peut écraser les données du cycle, ne pas promouvoir cette capacité au produit. Le lecteur garde les mêmes ordinals, règles REC/RESET/BONUS, repères et prescriptions ; seules les dates affichées changent et restent non bloquantes, sans rendez-vous/notification implicite.

**Échanger deux occurrences futures ordonnées** n’est pas ce contrat. Si l’échange inverse leur ordre, l’ordre chronologique du calendrier diverge de l’ordinal `completed`. Afficher la divergence comme une vraie réorganisation serait trompeur. Une phase suivante doit posséder des IDs d’occurrence immuables, un rang d’exécution distinct, et une migration validée des projections, des ordres par occurrence, du lecteur et des anciens writers ; aucune reclairance rétroactive. Cas déjà admissible conceptuellement : déplacer séance ou récup facultative vers une journée libre sans croiser les autres ordinals, dans sa semaine, puis rendre ce déplacement durable seulement après admission du registre.

Recette : Node pur + Chromium sur le vrai HTML r269, périmètre indépendant. Garde-fous sur Storage/IDB/écrivains après fixture, preuve backup pilote, annulation et rechargement avec réseau coupé (page test locale, pas SW produit). Aucun téléphone physique, backend ou donnée réelle. 
