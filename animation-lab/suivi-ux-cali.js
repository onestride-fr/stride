// Suivi éditorial du Lab. Une preuve de recette est distincte d’une publication.
const lots = [
  {
    "id": "UX-01 · Interface et navigation",
    "state": "Assemblé et testé sur copie",
    "proof": "Barre commune corrigée sur 63ce0fb7. 756 touchers et 450 mesures à 320–390 px, jusqu’à 150 %. Retours ciblés sur 37094148. Reste à vérifier : Contrôler zones sûres et retours sur téléphone, y compris les dialogues.",
    "chapters": [
      [
        "Composants et navigation",
        "Accueil, Parcours, Stats, Journal et Santé. Maison, chemin, barres, carnet et cœur. SVG 24 px, cibles 44 px minimum et zone sûre. Marquer l’onglet actif par la couleur, le texte et un trait. Tester aussi les retours, la position, les filtres, les dialogues, le clavier et les erreurs."
      ],
      [
        "01. Charte mobile et inventaire initial",
        "- Avant développement, relever les champs, unités, valeurs possibles, conditions d’affichage, écrans et actions de la version de départ. Dans le compte rendu, associer chaque champ à son nouvel écran et à sa valeur sauvegardée. Toute suppression ou nouvelle question obligatoire demande un arbitrage.\n- Un écran de création traite un sujet. En haut, retour et repère de progression discret. Au centre, titre direct et choix lisibles. En bas, une action principale accessible au pouce. Un choix unique immédiat avance directement quand la maquette le prévoit.\n- Fond sombre OneStride, titres contrastés, texte secondaire lisible, espacements réguliers, séparateurs fins. Réserver la couleur du personnage à la sélection, la progression et l’action principale. Garder un repère de sélection visible sans dépendre de la couleur. Éviter les cadres imbriqués et les grands espaces vides.\n- Aucun défilement nécessaire à taille standard pour une étape, le choix du mode, les sept jours, Ajuster ou la fiche exercice. Si une étape est trop dense, la découper par sujet. Ne jamais cacher un champ, tronquer un bouton ou réduire la taille du texte pour faire tenir l’écran. Avec clavier ou texte agrandi, garder tout accessible. Les catalogues et listes longues peuvent défiler.\n- Conserver les couleurs du profil et les visuels de son personnage. Une illustration manquante bloque la validation graphique. Signaler le fichier, le personnage, la pose et la vue concernés.\n\nContrôle. Présenter les mêmes écrans en Émeraude et Améthyste, avec une valeur longue et une valeur absente. La couleur de sélection suit le profil. Le logo Google garde ses couleurs. Les titres, jours et chiffres restent lisibles."
      ],
      [
        "02. Navigation et reprise",
        "Départ · Action · Destination attendue\n|---|---|---|\nPremière inscription · Continuer · Première rubrique qui reste à compléter\nCréation en cours · Retour puis Continuer · Réponses précédentes conservées\nProfil ou Objectifs existant · Toucher une rubrique · Même écran que pendant la création, valeurs préremplies\nModification · Enregistrer ou annuler · Synthèse d’origine, sans redémarrage du questionnaire\nAccueil · Carte Mon programme · Feuille de route et stratégie\nBarre principale · Parcours · Semaine actuelle et séances\nSéance · Ouvrir puis fermer un exercice · Même séance, même position\n\nLe bouton de retour, le geste système et la fermeture d’une fiche doivent préserver le même contexte. Ne pas empiler deux fois un écran après un double appui. Au changement de profil, ne reprendre aucun brouillon de l’utilisateur précédent."
      ]
    ],
    "demo": null,
    "official": null,
    "pages": "2, 7, 12, 18, 22, 26",
    "level": 2
  },
  {
    "id": "UX-02 · Compte",
    "state": "Compte connecté non testé",
    "proof": "La notice précède le profil fictif. L’accès local et le refus d’origine ne testent aucun compte connecté. Reste à vérifier : Google, courriel, récupération et renvoi réservés à un environnement autorisé. Ne pas simuler de connexion.",
    "chapters": [
      [
        "Officielle uniquement",
        "Continuer avec Google et Continuer avec mon e-mail. Boutons de même taille, G officiel et enveloppe. Conserver les mécanismes réels. Tester récupération, renvoi si disponible, annulation et retour au bon profil. La Démo isolée ne demande aucun accès réel."
      ],
      [
        "03. Identification et création de compte",
        "Entrée. Afficher « Continuer avec Google » avec le G multicolore officiel et « Continuer avec mon e-mail » avec une enveloppe. Même largeur, même hauteur, alignement des icônes et des textes. Conserver l’accès au compte existant et la récupération d’accès. Respecter les règles graphiques Google.\n\nConnexion. Réutiliser les circuits existants. Pendant la requête, empêcher un second envoi. Au retour Google ou après vérification e-mail, retrouver le compte associé. Un compte complet rejoint son accueil. Un profil incomplet reprend à la première rubrique manquante. Annulation, lien expiré ou réseau indisponible doivent permettre de réessayer sans créer de doublon.\n\nÀ vérifier. Une adresse déjà associée à un compte ne doit pas engendrer un deuxième profil vide. Ne pas fusionner automatiquement deux comptes sur leur seul libellé. Conserver les protections et mécanismes d’authentification existants. Ne saisir aucun secret dans les preuves."
      ],
      [
        "04. Interruption et erreurs de connexion",
        "Situation · Comportement attendu\n|---|---|\nL’utilisateur ferme Google · Retour au choix de connexion, autres moyens toujours disponibles\nE-mail en attente de vérification · Expliquer la suite et proposer le renvoi si disponible\nLien expiré ou invalide · Permettre de demander un autre lien sans ressaisir le profil\nRéseau coupé pendant la validation · Garder les champs non sensibles, afficher Réessayer, vérifier l’état avant tout nouvel envoi\nSession existante valide · Reprendre le bon profil sans nouvel écran de connexion\n\nTester le retour dans le navigateur et dans la PWA installée. Distinguer une simulation du fournisseur d’une véritable connexion de test."
      ]
    ],
    "demo": null,
    "official": null,
    "pages": "2, 3",
    "level": 0
  },
  {
    "id": "UX-03 · Profil",
    "state": "Assemblé et testé sur copie",
    "proof": "Viren, inventaire, voisin et retours éprouvés. C6 sur a322f1a6, 13 scénarios complets sur 14. Annulation native du fichier établie dans Chromium. Reste à vérifier : Annulation système WebKit non démontrée. Import et photo volontairement coupés dans l’enveloppe.",
    "chapters": [
      [
        "Configuration",
        "Profil, verrouillage, aide et FAQ, salles, inventaire privé, vidéos Maison et télévision, illustrations hors ligne, sauvegarde et restauration, version. Vérifier les sous-menus, y compris les équipements personnalisés et les poids sélectionnés."
      ],
      [
        "05. Création guidée du profil",
        "Regrouper les champs existants par sujet, notamment identité, caractéristiques physiques, expérience et activité. Le personnage est confirmé avant l’inscription et impose son univers. Conserver le choix du lieu et le matériel au point pertinent du parcours, une seule fois. Ne jamais attribuer par défaut la salle d’un autre profil. Pour Maison, conserver l’inventaire personnel. Retour restitue les valeurs saisies.\n\nOrdre de référence proposé pour les champs déjà disponibles\n\nRubrique · Présentation et contrôle\n|---|---|\nIdentité · Nom affiché et informations personnelles existantes, indication claire des champs facultatifs\nMesures · Unités visibles, valeurs préremplies si connues, virgule décimale acceptée, absence distincte de zéro\nExpérience · Distinguer activité sportive générale et pratique de la musculation si les deux données existent\nPersonnage · Aperçu réel du personnage et de sa couleur, sélection identifiable\nLieu · Salle existante ou création selon les droits, Maison avec inventaire personnel modifiable\nVérification · Synthèse relisible et accès à chaque correction sans effacer la suite\n\nUn élément déjà saisi dans Profil ne doit pas être redemandé dans Objectifs. Si le lieu est actuellement saisi dans Objectifs, conserver une seule saisie et réutiliser sa valeur dans Profil."
      ],
      [
        "06. Synthèse et modification du profil",
        "Modification. « Modifier mon profil » ouvre une synthèse avec une ligne par rubrique, la valeur actuelle et un chevron. Une valeur facultative vide affiche « Non renseigné ». Toucher la ligne rouvre le composant de création prérempli. Enregistrer revient à la synthèse actualisée. Annuler conserve les données précédentes. Changer de personnage ne réinitialise ni le lieu ni l’objectif ni le Journal.\n\nRecette. Créer deux profils fictifs distincts. Changer le personnage du premier, annuler un changement de poids, rouvrir le premier puis le second. Seul le premier profil change de personnage et d’univers. Une annulation ne doit pas créer de mesure dans l’historique."
      ]
    ],
    "demo": null,
    "official": null,
    "pages": "2, 3, 4, 5",
    "level": 2
  },
  {
    "id": "UX-04 · Objectifs",
    "state": "Assemblé et testé sur copie",
    "proof": "Création native puis Parcours, quatre passages sur 0356d51d. Programme de huit semaines retrouvé. Reprise locale confirmée sur enveloppe 58. Reste à vérifier : Autonomie indisponible. Ne pas extrapoler la première création aux trois chemins d’édition ni au téléphone.",
    "chapters": [
      [
        "07. Discipline",
        "Dès la prochaine Démo, afficher « Musculation / Fitness » et « Callisthénie » sur le premier écran de choix de la discipline. Sous « Callisthénie », afficher « Prochainement » en texte secondaire lisible. Cette carte est inactive, sans chevron. Seule « Musculation / Fitness » ouvre le choix Coach ou autonomie. Cette décision remplace toute ancienne consigne de page d’attente.\n\nContrôle en création et en modification — toucher « Callisthénie » ne change ni l’écran, ni la sélection, ni le programme. Aucun dialogue ne s’ouvre. Annoncer la carte indisponible au lecteur d’écran. Pour un profil disposant d’un programme, « Reprendre mon programme » reste directement accessible. Un simple passage dans Objectifs ne régénère rien."
      ],
      [
        "08. Choix de l’accompagnement",
        "Comment veux-tu t’entraîner ?\n\n- « Avec le Coach » — « Un entraînement adapté à tes objectifs. » Icône cerveau et chevron.\n- « En autonomie » — « Construis tes propres séances et programmes. » Icône haltère et chevron.\n\nDeux lignes de choix uniquement. Toute la surface est tactile. Aucun tableau comparatif, liste d’avantages, troisième choix ou bouton de validation supplémentaire. Retour permet de revoir le choix. Un changement de mode ne supprime aucune création."
      ],
      [
        "09. Parcours avec le Coach",
        "Avec le Coach. Conserver objectifs libres et guidés, priorités et éventuelle échéance. Recueillir la durée cible d’une séance en minutes, la fréquence et les jours habituels. Le Coach détermine la durée totale en semaines et la présente avec sa proposition. Ne jamais demander à l’utilisateur de choisir cette durée à la création dans ce mode.\n\nOrdre fonctionnel. Intention principale → priorités complémentaires → éventuelle échéance → lieu et matériel si manquants → temps disponible par séance → organisation hebdomadaire → synthèse et proposition. Réutiliser les valeurs connues. Afficher l’objectif interprété avant validation si la demande a été saisie en texte libre. Ne pas remplacer une demande ambiguë par un programme générique sans le signaler."
      ],
      [
        "10. Autonomie et modification",
        "En autonomie. Permettre de construire ses séances et programmes, choisir la durée totale pour un programme et organiser sa semaine. Une séance isolée ne demande aucune durée de programme. Aucun recalcul automatique d’une création manuelle.\n\nConserver les accès existants à Mes créations, à la séance ponctuelle et au partage. Ils restent accessibles dans leur contexte. Ne pas les transformer en modes supplémentaires au chapitre 08. Une séance ponctuelle ne fait pas avancer le programme principal.\n\nModifier mes objectifs. Même principe que Profil. Présenter les valeurs enregistrées par rubrique. Ouvrir seulement la rubrique touchée, préremplie. Si la modification affecte un programme existant, présenter ses conséquences avant confirmation. Annuler laisse ensemble les objectifs et le programme précédents."
      ]
    ],
    "demo": null,
    "official": null,
    "pages": "4, 6",
    "level": 2
  },
  {
    "id": "UX-05 · Organisation",
    "state": "Assemblé et testé sur copie",
    "proof": "Trois jours, mardi, jeudi et dimanche, cible 60 min et incohérence refusée. Les jours sont conservés après validation. Sept séances contrôlées à 320 px. Reste à vérifier : Vérifier le sélecteur dans ses trois contextes, le texte agrandi et les rotations sur appareil.",
    "chapters": [
      [
        "11. Fréquence et jours habituels",
        "- Un seul sélecteur partagé. Afficher Lun, Mar, Mer, Jeu, Ven, Sam, Dim sur une ligne, sans balayage horizontal ni retour à la ligne. Préremplir les préférences du profil. Distinguer visuellement les jours choisis. Donner le nom complet et l’état aux lecteurs d’écran.\n- Pour trois séances, sélectionner par exemple mardi, jeudi et dimanche. Afficher « 3 jours choisis sur 3 ». Placer dans l’ordre les trois séances sur ces jours dès la première ouverture de Parcours. Ne jamais bloquer un entraînement un autre jour.\n- En passant à quatre séances, conserver les trois jours et demander le quatrième. En réduisant la fréquence, laisser choisir le jour à retirer. Ne jamais effacer silencieusement une préférence. Si un ancien profil n’a aucun jour renseigné, garder son programme accessible et proposer la sélection dans Ajuster sans lui attribuer les jours du responsable produit.\n- Les sept lignes acceptent quatorze cartes au maximum. Cette capacité ne change pas les fréquences proposées par le Coach. Si le produit prend déjà en charge plus de sept séances, préciser avant intégration comment affecter deux séances au même jour. Ne pas inventer de nouvelle fréquence sportive."
      ],
      [
        "12. Règles de synchronisation",
        "Action · Portée · Valeurs préservées\n|---|---|---|\nDéplacer dans Parcours · Une séance dans la semaine consultée · Autres semaines, habitudes, contenu sportif\nModifier uniquement les jours · Séances futures concernées · Ordre sportif, charges, séries et historique\nModifier le temps par séance · Durée cible en minutes · Durée totale en semaines sauf décision explicite\nModifier fréquence ou semaines · Nouvelle proposition pour la suite · Historique, séance active, créations personnelles\nAnnuler la proposition · Aucune écriture · Planning et préférences précédents\n\nLes jours suivent la date locale. Sauvegarder l’identité de chaque séance, indépendamment de sa position. Si une nouvelle répartition écrase un déplacement volontaire futur, signaler le conflit avant confirmation. Ce dernier comportement est une proposition de protection à vérifier sur la Démo."
      ]
    ],
    "demo": null,
    "official": null,
    "pages": "6, 8, 11",
    "level": 2
  },
  {
    "id": "UX-06 · Parcours",
    "state": "Assemblé et testé sur copie",
    "proof": "Sur 37094148, C6 confirme 40 retours et 8 rejets Repos avec focus. Deux cartes possibles. Le programme est conservé après rechargement. Reste à vérifier : Glisser mardi vers jeudi temporaire en Démo 1 et 2. La persistance du déplacement est une évolution distincte. Cartes parfois partielles.",
    "chapters": [
      [
        "Ponctuelles et invitations",
        "Afficher la séance confirmée chez son auteur puis chez les invités qui acceptent. Empiler les séances du même jour avec titres entiers. Conserver les anciens partages et les statuts. Ne pas avancer le programme pour une ponctuelle."
      ],
      [
        "13. Arrivée dans Parcours",
        "Suivre TV 08 et 11 pour la composition. La carte « Mon programme » de l’accueil ouvre toujours la feuille de route du Coach. L’onglet « Parcours » sert à consulter et organiser les séances.\n\n1. Programme. Titre, progression globale, séances validées sur séances prévues et semaine réelle sur le nombre total. Compter séparément les récupérations facultatives. Distinguer une séance partiellement effectuée et validée d’une séance entièrement terminée.\n2. Séance. En cours, montrer nom, zone travaillée, exercices terminés sur total, jauge, « Reprendre ma séance » et « Voir l’itinéraire de la séance ». Sans séance active, présenter la prochaine et l’accès à sa préparation. Un seul bouton principal de reprise."
      ],
      [
        "14. Sélection de semaine et sept lignes",
        "1. Semaines. Ouvrir la semaine actuelle. Flèches, titre « Semaine 3 sur 8 » et boutons S1 à S8 selon la durée réelle. Distinguer la semaine consultée et la semaine actuelle. Sélectionner S4 change uniquement le planning affiché. Supprimer le menu déroulant et les onglets Aujourd’hui, Semaines, Exercices et Options.\n2. Planning. Exactement sept lignes, du lundi au dimanche, sous les semaines. Le jour reste visible. Aucun second calendrier. Une carte Repos occupe une ligne vide. Une séance occupe toute la largeur disponible. Deux séances se partagent cette largeur à égalité. Chaque carte indique numéro, nom et état, même en demi-largeur.\n3. Pied de page. « Ajuster mon programme » reste accessible en bas au-dessus de la navigation et de la zone de sécurité du téléphone. La ligne dimanche doit rester entièrement accessible.\n\nExemple de contrôle pour la semaine 3\n\nJour · Au départ · Après déplacement du jeudi au mardi\n|---|---|---|\nLundi · Repos · Repos\nMardi · Séance 7 · Séance 7 et séance 8 côte à côte\nMercredi · Repos · Repos\nJeudi · Séance 8 · Repos\nVendredi · Repos · Repos\nSamedi · Repos · Repos\nDimanche · Séance 9 · Séance 9"
      ],
      [
        "15. Déplacement tactile",
        "Déplacement. Tester cet exemple avec trois séances à venir. Une pression simple ouvre la séance. Glisser une carte déplaçable affiche la destination puis enregistre la nouvelle position dans cette semaine seulement. Une carte quittant une ligne double rend aussitôt toute la largeur à celle qui reste. Prévoir une action accessible équivalente au glisser. Un dépôt hors cible annule le geste. Pour une troisième carte, conserver l’ordre initial et afficher « Ce jour contient déjà deux séances. Choisis un autre jour. » Ne jamais remplacer une séance. En cas d’échec d’écriture, restaurer le dernier état confirmé et proposer de réessayer.\n\nCas limites. Tester la première et la dernière semaine, le passage de deux séances à une, de une à zéro, un dépôt sur la ligne de départ et une interruption du geste. Tester aussi les sept jours avec deux cartes chacun sur des données fictives. Garder les séances terminées et actives à l’abri de toute réécriture."
      ]
    ],
    "demo": null,
    "official": null,
    "pages": "8, 11, 14",
    "level": 2
  },
  {
    "id": "UX-07 · Séances",
    "state": "Assemblé et testé sur copie",
    "proof": "Retours aux deux fiches, accès Catalogue, zoom et Guide testés sur les cumuls. 49 contrôles Guide rapportés sur 70eb9b6f. Reste à vérifier : Ajouts multiples sur fiche future en aperçu. Ponctuelle bloquée en cas d’échec d’écriture, voir P316.",
    "chapters": [
      [
        "Préparer, relire et partager",
        "Objectif, durée, niveau et intensité propres à la séance. Deux restrictions indépendantes, sans appui ni charge sur les bras et sans sauts ni impacts. Précisions et analyse Coach. Tout doit tenir clavier fermé. Avant le départ ou l’envoi, afficher lieu, temps prévu et disponible, nombre, ordre, muscles, séries et répétitions. Modifier puis recalculer le résumé. Tester seul, à deux et à plusieurs. Conserver la sélection entre recherches et le bouton visible avec clavier."
      ],
      [
        "16. Détail et retour",
        "- Séance passée → ouvrir son bilan. Retour → semaine consultée, même position. Depuis Journal → bilan → retour à la liste du Journal. Ne jamais renvoyer systématiquement à l’accueil.\n- Séance à venir → afficher la semaine, le numéro, le nom, le lieu, la durée et les exercices. Conserver miniature, groupe musculaire ajusté au texte, séries et répétitions ou temps. Réordonner au doigt et au clavier. Vérifier l’ordre après réouverture et au lancement."
      ],
      [
        "17. Catalogue et ajouts",
        "- « + Ajouter un exercice » en bas → groupe musculaire → catalogue compatible → sélection multiple → ajouter à la séance choisie. Permettre de recommencer. Respecter les filtres de matériel, expliquer les indisponibilités. Aligner une liste courte en haut avec un espacement constant. Conserver les séries déjà faites et la position active pendant une consultation.\n\nAfficher le nombre sélectionné avant ajout. Une annulation restaure la liste initiale. Un double appui ne doit pas insérer deux fois la sélection. Comparer les résultats d’un même groupe entre la préparation et la séance active en tenant compte du lieu et des exercices déjà présents."
      ],
      [
        "18. Guide de l’exercice",
        "- Une fiche commune montre le visuel du personnage entre les silhouettes transparentes de face et de dos, puis Installation, Mouvement et À éviter. Garder les consignes utiles sur un écran. Si plusieurs images existent, petits points discrets, sans compteur ni gros boutons. Supprimer les pages Consignes vides. Retour restitue exactement la liste ouverte.\n\nContrôler un exercice chronométré et un exercice en séries, puis un nom long. Le changement de photo ne doit pas déplacer les consignes. Consulter une fiche ne valide aucune série et ne décale pas la reprise."
      ]
    ],
    "demo": null,
    "official": null,
    "pages": "9, 10, 11, 15, 16",
    "level": 2
  },
  {
    "id": "UX-08 · Programme",
    "state": "Ajuster testé en aperçu ; nouvel enregistrement non prouvé",
    "proof": "Sur 696f850e, 24 ouvertures et annulations d’Ajuster. Défilement conservé sur petit écran. La création du programme est distincte. Reste à vérifier : Ne pas créditer la sauvegarde de semaines, fréquence ou jours dans Ajuster. La durée native seule ne suffit pas.",
    "chapters": [
      [
        "19. Feuille de route",
        "Le résumé explique l’objectif, la durée totale, la durée par séance et la progression. Écrire « Semaine 3 sur 8 · semaine en cours », puis une seule répartition indiquant « Haut du corps · 2 séances » et « Bas du corps · 1 séance ». Adapter le singulier et le pluriel. Utiliser les chiffres réels.\n\nDans le détail, regrouper objectifs et répartition sur la première vue, toutes les phases depuis la semaine 1 sur la suivante. Balayage dans les deux sens et petits points discrets. Expliquer le dernier ajustement seulement s’il existe. Exemple conditionnel — « Tu as choisi de passer à la séance suivante après une séance partielle. Le Coach a gardé le même niveau de difficulté. »"
      ],
      [
        "20. Ajuster mon programme",
        "Reproduire l’ordre et la sobriété de la maquette. Ajouter uniquement la rangée de jours entre la fréquence et le récapitulatif. Ne pas reprendre la mention « Maquette illustrative ».\n\n1. Titre et nom du programme actif.\n2. « Durée totale du programme » en semaines, préremplie avec la durée réelle. Modification volontaire possible même après proposition du Coach.\n3. « Séances par semaine » avec les valeurs prises en charge. La maquette illustre 2 à 6. Afficher la fréquence réelle sélectionnée.\n4. « Jours d’entraînement » sur une ligne. Reprendre le sélecteur d’Objectifs.\n5. « Nouveaux paramètres » actualisé immédiatement avec semaines, fréquence et jours. Préserver la durée par séance. Une cible de 60 min ne doit jamais revenir à 30 min.\n6. « Ajuster mon programme » applique les changements confirmés une seule fois. Retour sans validation annule les modifications. Aucun détour par Réglages manuels. Si une séance active interdit l’application immédiate, expliquer quand valider et protéger la séance."
      ],
      [
        "21. Recalcul de la suite",
        "- Jours seuls → redistribuer les séances futures en conservant exercices, volumes, ordre sportif et progression. Un déplacement ponctuel dans Parcours ne change jamais les jours habituels.\n- Durée ou fréquence → recalculer la suite avec le Coach selon objectifs, acquis, matériel, temps par séance, répartition de l’effort et progression. Pour un programme neuf de 4 semaines à 3 séances passant à 6 semaines à 4, vérifier 24 séances prévues si chaque semaine comporte quatre entraînements. Pour un programme commencé, conserver le passé et recalculer uniquement la partie restante. Ne jamais ajouter 24 séances au passé par défaut.\n- Si la durée demandée est incompatible avec l’historique, expliquer le conflit avant écriture. Si le moteur ne sait pas assurer le recalcul, conserver le programme précédent et documenter le blocage. Aucun succès simulé. Après validation, Accueil, Objectifs, feuille de route et Parcours doivent afficher des données cohérentes.\n\nComparer deux états avec le même profil. Relever le nombre de séances restantes, la répartition des groupes, les volumes, la durée prévue et les changements de progression. Un changement du seul compteur ne valide pas le lot."
      ]
    ],
    "demo": null,
    "official": null,
    "pages": "6, 7, 8, 11",
    "level": 1
  },
  {
    "id": "UX-09 · Protection des données",
    "state": "Protection de l’historique non démontrée",
    "proof": "QA59 préserve le cache actif et les profils fictifs. Le Lab documente néanmoins une perte du Journal de deux séances à une lors du passage r272 à r276. Reste à vérifier : HOLD écriture. Cas 11 non exécuté. Exiger deux onglets, hors ligne et preuve de conservation de deux séances et quinze séries.",
    "chapters": [
      [
        "Mise à jour sur place",
        "Sur copie isolée de l’Officielle, tester mise à jour sans réinstallation et retour arrière. Conserver identité, origine, profils, réglages, programmes, séances, partages, mesures et Journal. Différer l’activation pendant une séance. Vérifier plusieurs onglets, hors ligne et reconnexion. Aucun transfert de données de test."
      ],
      [
        "22. Sauvegarde et historique",
        "Conserver les identifiants des séances, les tentatives, les séries, les charges et les répétitions déjà enregistrées. Une donnée absente reste distincte d’un zéro. La restauration d’un ancien onglet ne peut pas écraser une séance clôturée plus récemment. En cas de conflit, relire la version récente et laisser l’utilisateur reprendre sa modification sans remplacement silencieux."
      ],
      [
        "23. Contrôles de reprise",
        "1. Dans la Démo isolée, ouvrir le même profil fictif dans deux onglets. Conserver un onglet sur l’état initial.\n2. Dans l’autre, clôturer hors ligne une deuxième séance de 15 séries. Rétablir la connexion, confirmer que les deux séances sont présentes.\n3. Depuis l’ancien onglet, tenter de modifier la répartition. Relancer l’application et contrôler les deux séances, les 15 séries et leurs valeurs.\n4. Si une donnée disparaît, maintenir le blocage. Un test qui reproduit la perte prouve le défaut. Pour lever le blocage, il faut une preuve de conservation."
      ]
    ],
    "demo": null,
    "official": null,
    "pages": "17, 18, 19, 20, 21, 27",
    "level": 0
  },
  {
    "id": "UX-10 · Recette et livraison",
    "state": "Copie locale testée ; aucun lien iPhone",
    "proof": "QA59 passe les deux raccords de cache. C6 confirme séparément la reprise de l’enveloppe 58, sans accès distant. Reste à vérifier : L’enveloppe 58 ne contient pas CH15. Aucun lien iPhone, installation Safari/PWA ou essai Android physique qualifié.",
    "chapters": [
      [
        "Dossier de preuve",
        "Référence et capture côte à côte, scénario, appareil, version, résultat, écarts et lien vers la preuve. Tester 320 px, iPhone sous Safari et en application, Android, portrait et paysage, clavier et texte agrandi. Faire contrôler chaque sous-menu. Aucune publication officielle sans accord de Ben."
      ],
      [
        "24. Recette de bout en bout",
        "Vérifier les composants partagés ensemble. Pour chaque test, inscrire dans le Lab la version, le support, le résultat observé, la preuve et les écarts. Distinguer « réussi », « échoué », « bloqué » et « non testé ».\n\nTest · Manipulation · Résultat exigé\n|---|---|---|\n01 · Créer un profil neuf par e-mail puis tester Google sur un autre compte de test · Retour au bon profil, aucune duplication, reprise après interruption\n02 · Annuler Google, simuler un lien expiré et réessayer · Message utile, autre moyen de connexion accessible\n03 · Modifier une rubrique Profil puis une rubrique Objectifs · Écran de création prérempli, retour à la synthèse, autres valeurs intactes\n04 · Tester les deux modes · Le Coach décide des semaines à la création. L’utilisateur autonome garde la main\n05 · Choisir mardi, jeudi, dimanche puis rouvrir l’application · Séances placées sur ces jours, quatre lignes Repos\n06 · Déplacer jeudi vers mardi, tenter une troisième carte, puis séparer les deux · Deux demi-cartes, refus sans perte, retour en pleine largeur, positions sauvegardées\n07 · Changer de semaine, ouvrir le bilan, revenir puis recharger · Bonne semaine au retour, déplacements locaux à la semaine, aucune perte\n08 · Réordonner, ajouter deux exercices, consulter une fiche puis démarrer · Ordre et ajouts conservés, fiche lisible, aucun changement de séance involontaire\n09 · Modifier les jours seuls puis tester le passage de 4 × 3 à 6 × 4 · Comparer les exercices avant et après, justifier le recalcul, vérifier la cible de 60 min\n10 · Répéter avec un historique, une séance active, une erreur réseau et un double appui · Historique, séries et reprise préservés, aucune double écriture\n11 · Rejouer le défaut Journal avec deux onglets et une clôture hors ligne de 15 séries · Après écriture de l’ancien onglet et synchronisation, les deux séances et les 15 séries subsistent\n12 · Contrôler petit smartphone, iPhone, Android, portrait, paysage, clavier et texte agrandi · Aucun jour coupé, action masquée ou chevauchement. Séparer preuves simulées et essais physiques\n\nLivraison. Joindre les captures comparées aux deux références, une vidéo du glisser tactile avec réouverture, les résultats des tests, la branche, le commit et la version Démo vérifiable. Documenter tout écart avant de modifier le parcours convenu. Mettre à jour la Page commune et le Lab après vérification et publication. Le testeur doit pouvoir recréer un profil en Démo et tester de bout en bout. L’Officielle reste inchangée jusqu’à son accord explicite."
      ]
    ],
    "demo": null,
    "official": null,
    "pages": "2, 7, 12, 17, 21, 27",
    "level": 2
  },
  {
    "id": "PRE-01 · Accueil et navigation",
    "chapters": [
      [
        "Écran et interactions",
        "Reproduire la dernière maquette. Avant le démarrage, afficher le temps disponible, la durée estimée et « C’est parti ». Après démarrage, « Reprendre ma séance » en pleine largeur. « Annuler le démarrage » sur une ligne si autorisé, sinon progression, temps restant et « Voir ma séance ». Reprise au point enregistré. Vérifier la feuille de route, le détail de séance, Objectifs et Lieu. Version et actualisation accessibles dans le menu Démo."
      ]
    ],
    "state": "Assemblé et testé sur copie",
    "proof": "Accueil 5295d50, durée unique et commandes Objectifs/Lieu alignées. Scénarios 60 et 45 min. Navigation commune testée en cumul. Reste à vérifier : Comparer les états avant séance et reprise TV 07/14. Hiérarchie et scène manga non acceptées.",
    "pages": "7, 14",
    "level": 2
  },
  {
    "id": "PRE-02 · Cardio",
    "chapters": [
      [
        "Écran et interactions",
        "Rang, temps restant, illustration, silhouettes sans fond et grand chrono circulaire. Afficher la cible, autoriser le dépassement et enregistrer le temps réel. Ressenti direct, conseil dépliable et alertes de sécurité conservées."
      ]
    ],
    "state": "Aperçu partiel vérifié",
    "proof": "Cardio et minuteurs testés sur 702e0082. Contrôles de présentation à 150 % sur une copie TV 12–13. Reste à vérifier : Manque une preuve de bout en bout du cardio en cumul, avec cible et chrono. Défilement secondaire à 320 px.",
    "pages": "12",
    "level": 1
  },
  {
    "id": "PRE-03 · Musculation",
    "chapters": [
      [
        "Écran et interactions",
        "Conserver Guide, Réglages, zoom, carrousel à petits points, charge mémorisée, saisie directe et touches + et −. Distinguer série, cible et répétitions réalisées. Garder Occupé, Indisponible et Passer visibles en cardio et musculation."
      ]
    ],
    "state": "Assemblé et testé sur copie",
    "proof": "Presse et Guide éprouvés. CH15 vérifie les accès matériel crunch et backext. Les 102 paires C6 sont des lectures de fonctions. HTML exact servi par le worker QA59. Reste à vérifier : Pas de validation des charges ou écritures de séries. Extension RDL non activée. Gestes physiques à contrôler.",
    "pages": "12",
    "level": 2
  },
  {
    "id": "PRE-04 · Récupération",
    "chapters": [
      [
        "Écran et interactions",
        "Grand chrono et deux vignettes lisibles. « À la reprise » affiche la série immédiate. « Prochain exercice » permet de repérer la machine suivante, de zoomer et de signaler son occupation. Décaler les aperçus entre exercices. Masquer le second si la liste est épuisée. Corriger la série précédente sans doublon ni redémarrage du chrono. Préserver les ajouts, la vue séance, la reprise, les options et la fin."
      ]
    ],
    "state": "Assemblé et testé sur copie",
    "proof": "Chrono de récupération et rotation contrôlés. Archive 57e8d62e, huit passages de seuil sans perte du plan sur le banc concerné. Reste à vérifier : Ne pas étendre aux anciennes révisions ni aux juniors. Prouver les deux vignettes et leur ordre.",
    "pages": "13",
    "level": 2
  },
  {
    "id": "PRE-05 · Objectif atteint",
    "chapters": [
      [
        "Écran et interactions",
        "Personnage de fin de séance adapté au profil. Afficher durée, exercices et séries réellement effectués. Adapter le message aux séances partielles. Ajouter une série ouvre les exercices de la séance. Ajouter un exercice ouvre les suggestions et le catalogue. Terminer mène au bilan."
      ]
    ],
    "state": "Aperçu partiel vérifié",
    "proof": "Ouverture et retour du panneau de fin testés. La présentation des métriques a progressé sur les versions de revue. Reste à vérifier : La pose Victoire manque. Revoir les deux entrées, les séries, les actions et la fidélité TV 17 avant crédit du lot assemblé.",
    "pages": "17",
    "level": 1
  },
  {
    "id": "PRE-06 · Suggestions du Coach",
    "chapters": [
      [
        "Écran et interactions",
        "Propositions pour cette séance avec image, nom et muscle. Espacement constant à partir du haut. Préserver les avertissements. Le bouton compte les exercices sélectionnés et reste inactif à vide."
      ]
    ],
    "state": "Onglet présent, comportement non vérifié",
    "proof": "Dans QA59, os2-catalogue.js relie Suggestions du Coach au programme. L’existence de l’onglet est établie. Reste à vérifier : Pas de preuve dédiée du contenu personnalisé, des avertissements, du compteur ni du bouton à vide. Ne pas déduire des tests Catalogue.",
    "pages": "15, 17",
    "level": 0
  },
  {
    "id": "PRE-07 · Catalogue",
    "chapters": [
      [
        "Écran et interactions",
        "Recherche par nom et groupes musculaires illustrés par les silhouettes aux couleurs du profil. Donner accès à tous les exercices compatibles, même hors suggestions du Coach."
      ]
    ],
    "state": "Assemblé et testé sur copie",
    "proof": "Dos et Abdos distingués. Groupe, recherche et retour en mémoire, remise à zéro selon le contexte. Filtre assemblé sur 63ce0fb7. Reste à vérifier : Ne pas créditer les illustrations fixes isolées. La recherche et l’admission du RDL restent à arbitrer.",
    "pages": "15, 16",
    "level": 2
  },
  {
    "id": "PRE-08 · Sélection multiple",
    "chapters": [
      [
        "Écran et interactions",
        "Vignette, nom, matériel, coche. Conserver les choix entre groupes et onglets. Deux choix puis un troisième dans Dos donnent trois ajouts dans cette séance uniquement. Garder deux résultats groupés en haut. Sur liste longue, seuls les résultats défilent, bouton visible."
      ]
    ],
    "state": "Aperçu partiel vérifié",
    "proof": "Sélection et retour sur copie. Deux ajouts observés sur Ponctuelle, contexte différent du Catalogue. QA59 affiche un rappel de sélection hors groupe. Reste à vérifier : Deux choix puis un troisième dans Dos, maintien entre onglets et portée à cette seule séance non démontrés.",
    "pages": "15, 16, 17",
    "level": 1
  },
  {
    "id": "PRE-09 · Options",
    "chapters": [
      [
        "Écran et interactions",
        "Panneau bas sur la séance. Distinguer recommencer un exercice et recommencer la séance entière. Confirmer le périmètre avant remise à zéro. Fermer sans modification."
      ]
    ],
    "state": "Assemblé et testé sur copie",
    "proof": "32 annulations de redémarrage sur copie. Sur le HTML qualifié, Occupé et Indisponible ouverts et annulés pour deux postes, sans mutation. Reste à vérifier : Ne pas inférer la réussite d’un redémarrage confirmé. Contrôler les confirmations système et les autres sous-menus.",
    "pages": "12, 15, 17",
    "level": 2
  },
  {
    "id": "PRE-10 · Bilan",
    "chapters": [
      [
        "Écran et interactions",
        "Difficulté, fatigue et plaisir en sélection directe. Commentaire facultatif. Conserver les choix existants et la poursuite en cas de séance partielle. Vérifier qu’un double appui ne crée qu’une entrée dans le Journal."
      ]
    ],
    "state": "Bilan testé sur copie ; visuel final et clôture à vérifier",
    "proof": "Bilan, rotations, retours clavier et tactiles. Motif douleur puis temps conservant le signal. Fichiers exacts servis hors ligne dans l’enveloppe. Reste à vérifier : Plaisir, pose Victoire et conformité TV 17 restent ouverts. Aucune clôture, écriture Journal ou validation finale déduite.",
    "pages": "17",
    "level": 2
  },
  {
    "id": "SJ-01 · Stats et indices",
    "state": "Assemblé et testé sur copie",
    "proof": "Seuils 0 à 3 et cinq destinations. Le comptage lignes/points concorde sur 108 sélections. Focus vérifié sur les cumuls. Reste à vérifier : Période vide, valeurs ex æquo 75/77 kg, mesure future et lecture du bandeau à arbitrer avant recette globale.",
    "chapters": [
      [
        "Expérience attendue",
        "Débloquer l’indice personnel après trois séances terminées, ponctuelles et partagées comprises. Chaque catégorie demande trois séances ciblées. Afficher le reste à faire, les silhouettes face et dos, la durée, le cardio, le volume et les charges par machine."
      ]
    ],
    "pages": "22, 23, 24",
    "level": 2
  },
  {
    "id": "SJ-02 · Mensurations et Santé",
    "state": "Assemblé et testé sur copie",
    "proof": "Quatre périodes, saisie en trois étapes, suppression ciblée sur copie fictive. 40 contrôles Santé sur 70eb9b6f. Reste à vérifier : Conserver hips combiné sans dupliquer ni migrer. Arbitrer Hanches/Fessiers et cohérence avec Stats. Visuels incomplets.",
    "chapters": [
      [
        "Expérience attendue",
        "Une entrée Mes mensurations depuis Stats. Historique par indicateur sur un mois, trois mois, un an ou toute la période. Saisie via Santé. Poids et masse musculaire en kg, masse grasse en %, pouls au repos en bpm. Ventre, taille, hanches et fessiers, poitrine, bras, cuisse et mollet en cm. Préserver les fonctions existantes de courbe et photos datées sans les ajouter à la vue TV 25."
      ]
    ],
    "pages": "25, 26, 27",
    "level": 2
  },
  {
    "id": "SJ-03 · Journal et programmes",
    "state": "Consultation assemblée et testée ; écritures bloquées",
    "proof": "Consultation, filtres et retours clavier. 40/40 retours sur 31d55d04. Ce crédit porte sur la lecture intégrée uniquement. Reste à vérifier : HOLD écriture distinct d’UX-09. Unicité, partage, conservation et illustration de groupe restent ouverts. Cas 11 non exécuté.",
    "chapters": [
      [
        "Expérience attendue",
        "Séances et Programmes. Filtrer la chronologie, conserver les participants et activités extérieures. Programme en cours puis autres programmes. Ouvrir les tentatives, date, exercice, séries, charge et ressenti. Distinguer étape validée, séance partielle, interruption et annulation. Retour au bon filtre ou à la bonne semaine."
      ]
    ],
    "pages": "18, 19, 20, 21",
    "level": 2
  },
  {
    "id": "SJ-04 · Illustrations et icône",
    "state": "Galerie vérifiée ; usage des images dans les écrans non prouvé",
    "proof": "Univers associé au personnage et galerie de 20 portraits testés. Saphir absent sans substitution. La sélection interne de fichiers ne prouve pas leur usage dans QA59. Reste à vérifier : Inventorier les poses dans les écrans, vérifier l’icône installée et Victoire. Consultation fixe séparée de l’exécution et du Guide.",
    "chapters": [
      [
        "Expérience attendue",
        "Inventorier les poses des 20 personnages. Réutiliser les ressources validées selon le profil, le mouvement et la progression. Le personnage fixe son univers ; l’interface reste neutre jusqu’à sa confirmation ou à la restauration du profil. Accueil, menus, Stats, Journal, programmes et mesures. Dragon en relief formant le O autour du S, sans numéro sur l’icône."
      ]
    ],
    "pages": "2, 5, 7, 9, 12, 13, 17, 18, 19, 20, 22, 23, 25, 26, 27",
    "level": 1
  }
];
const themes = [
  [
    "Discipline et lieu",
    "Choisir la discipline dans Objectifs, indépendamment du lieu. Conserver Musculation par défaut pour les profils existants. La carte « Callisthénie » affiche « Prochainement » juste en dessous du titre. Elle reste inactive, sans navigation."
  ],
  [
    "Parcs et matériel",
    "Prévoir les parcs publics de Street Workout et leur inventaire. Distinguer les équipements d’un lieu partagé du matériel personnel à domicile."
  ],
  [
    "Objectifs et progression",
    "Prévoir des arbres de progression spécifiques aux figures, dont le Handstand. Conserver les prérequis et le suivi de la progression propres à la discipline."
  ],
  [
    "Guidage en séance",
    "Réutiliser le guidage de séance pour les répétitions, les maintiens chronométrés, les tentatives, les charges et les assistances."
  ],
  [
    "Catalogue et personnages",
    "Prévoir une bibliothèque dédiée et les illustrations correspondant au personnage sélectionné."
  ],
  [
    "Journal et statistiques",
    "Distinguer tentatives, maintiens et répétitions dans le Journal et les statistiques. Préserver les données de musculation."
  ],
  [
    "Profils de recette",
    "Essayer à domicile avec une barre de traction, des parallettes, des élastiques et le poids du corps. Comparer avec un profil disposant uniquement d’anneaux et du poids du corps."
  ],
  [
    "Programmes hybrides",
    "Évolution envisagée après la discipline dédiée. Ne pas lancer le développement sportif avant la finalisation du Coach 2.0."
  ]
];
const calisthenieChapters = [
  [
    "1. Objectif du projet",
    "Intégrer la callisthénie et le Street Workout comme une véritable discipline sportive de OneStride, avec un Coach spécialisé capable de construire des programmes personnalisés d'apprentissage et de progression technique.\n\nNe pas transformer OneStride en application de suivi multisport généraliste.\n\nConserver son identité : un Coach intelligent associé à un GPS d'exercices."
  ],
  [
    "2. Choix de la discipline",
    "Intégrer le choix de la discipline au début de la page Objectifs :\n\n- Musculation & Fitness.\n- Callisthénie & Street Workout.\n\nMusculation & Fitness reste sélectionné par défaut pour les utilisateurs existants.\n\nLes objectifs, les réglages et les propositions du Coach s'adaptent ensuite à la discipline sélectionnée.\n\nLa page Objectifs doit rester simple et accessible."
  ],
  [
    "3. Indépendance entre discipline et lieu",
    "Les disciplines doivent pouvoir être pratiquées dans différents lieux :\n\n- Salle de sport.\n- Maison.\n- Parc de Street Workout.\n- Extérieur.\n\nUne même salle, comme ON AIR Pessac, peut proposer du matériel destiné aux deux disciplines.\n\nRéutiliser les inventaires existants et les enrichir lorsque nécessaire, sans dupliquer les lieux."
  ],
  [
    "4. Objectifs spécifiques",
    "Prévoir notamment :\n\n- Découvrir la callisthénie.\n- Renforcement au poids du corps.\n- Première traction.\n- Premiers dips.\n- Handstand.\n- Front Lever.\n- Back Lever.\n- Planche.\n- Muscle-up.\n- L-Sit.\n- Équilibre et contrôle du corps.\n- Mobilité et souplesse spécifiques.\n- Perfectionnement des figures.\n\nPermettre de sélectionner plusieurs compétences, de définir des priorités et d'exprimer librement ses objectifs.\n\nLe Coach choisit la stratégie adaptée."
  ],
  [
    "5. Évaluation du niveau",
    "Ne pas assimiler le niveau général en musculation au niveau en callisthénie.\n\nDistinguer :\n- Condition physique générale.\n- Expérience au poids du corps.\n- Force relative.\n- Mobilité.\n- Équilibre.\n- Maîtrise technique.\n- Compétences déjà acquises.\n- Restrictions physiques.\n\nUn utilisateur peut être expérimenté en musculation mais débutant en callisthénie, ou maîtriser certaines figures et débuter sur d'autres.\n\nPrévoir des évaluations facultatives et progressives, sans imposer systématiquement des tests maximaux."
  ],
  [
    "6. Arbres de progression",
    "Construire un véritable système de progression par compétence.\n\nChaque figure possède :\n- Des prérequis.\n- Des exercices préparatoires.\n- Des variantes intermédiaires.\n- Des alternatives adaptées au matériel.\n- Des critères de maîtrise.\n- Des possibilités de régression ou de progression.\n\nExemple pour le Front Lever : renforcement préparatoire, Tuck, Advanced Tuck, variantes intermédiaires, puis Full Front Lever.\n\nLes parcours ne doivent pas être considérés comme obligatoirement linéaires.\n\nNe jamais débloquer automatiquement une variante complexe uniquement parce qu'une durée ou un nombre de séances est atteint.\n\nLes critères techniques et sportifs devront être documentés et validés."
  ],
  [
    "7. Bibliothèque d'exercices",
    "Créer un catalogue spécifique comprenant notamment :\n- Pompes et variantes.\n- Tractions et variantes.\n- Dips et variantes.\n- Suspensions.\n- Travail scapulaire.\n- Gainage.\n- Exercices de mobilité.\n- Exercices d'équilibre.\n- Figures statiques.\n- Figures dynamiques.\n- Exercices assistés.\n- Variantes préparatoires.\n\nRéutiliser les exercices communs déjà présents dans OneStride.\n\nChaque exercice doit posséder ses groupes musculaires, son matériel nécessaire, son niveau technique, ses consignes, ses précautions et ses liens de progression.\n\nNe pas introduire automatiquement les figures spécifiques dans les programmes de musculation classiques."
  ],
  [
    "8. Gestion du matériel",
    "Enrichir les inventaires avec notamment :\n- Barre de traction.\n- Barres parallèles.\n- Parallettes.\n- Anneaux.\n- Élastiques.\n- Structures de Street Workout.\n- Mur et supports stables.\n- Tapis.\n- Matériel de lestage.\n\nLe Coach doit pouvoir adapter les séances au matériel réellement disponible.\n\nUn exercice nécessitant un équipement absent ne doit pas être proposé comme directement réalisable."
  ],
  [
    "9. Moteur de programmation",
    "Créer des stratégies spécifiques à la callisthénie permettant de combiner intelligemment :\n- Apprentissage technique.\n- Force.\n- Renforcement musculaire.\n- Équilibre.\n- Mobilité.\n- Récupération.\n- Exercices complémentaires.\n\nAdapter la programmation selon la fréquence, la durée disponible, le niveau et les compétences recherchées.\n\nNe pas simplement remplacer les exercices d'un programme de musculation par des exercices au poids du corps."
  ],
  [
    "10. Progression et périodisation",
    "Le Coach doit pouvoir gérer :\n- Augmentation des répétitions.\n- Augmentation du temps de maintien.\n- Amélioration technique.\n- Réduction progressive de l'assistance.\n- Changement de variante.\n- Progression de la difficulté mécanique.\n- Ajout éventuel de lest.\n- Adaptation du volume.\n- Semaines de récupération.\n- Reprise après interruption.\n\nS'appuyer sur les performances réellement enregistrées et les bilans utilisateur.\n\nNe pas confondre durée de maintien et maîtrise technique."
  ],
  [
    "11. Adaptation du GPS d'exercices",
    "Conserver l'interface actuelle de OneStride et l'adapter automatiquement au type d'exercice.\n\nPrévoir les modes suivants :\n- Séries et répétitions au poids du corps.\n- Séries et répétitions avec lest.\n- Séries et répétitions avec assistance.\n- Séries chronométrées avec temps de maintien.\n- Tentatives techniques.\n- Exercices de mobilité et de récupération chronométrés.\n- Exercices combinant plusieurs mesures.\n\nMasquer les champs inutiles selon l'exercice.\n\nConserver les gros affichages, les illustrations, le Guide, les zones musculaires, la barre de progression, les temps de récupération et les fonctionnalités actuelles de modification de séance.\n\nRespecter les modes portrait et paysage."
  ],
  [
    "12. Chronomètres et validation",
    "Permettre d'enregistrer :\n- La durée réellement tenue.\n- Les répétitions réellement effectuées.\n- Le nombre de tentatives.\n- L'assistance utilisée.\n- La difficulté ressentie.\n- La qualité technique déclarée.\n- La réussite complète ou partielle.\n\nPrévoir une manipulation simple du chronomètre, notamment lorsque les mains sont occupées.\n\nUne fin de chronomètre ne doit pas valider automatiquement la maîtrise d'une figure.\n\nLes résultats doivent alimenter la progression future du Coach."
  ],
  [
    "13. Illustrations et personnages",
    "Conserver l'identité graphique de OneStride.\n\nChaque nouvel exercice devra disposer d'illustrations adaptées à tous les avatars concernés.\n\n- Figures statiques : une pose correcte lorsque suffisante.\n- Mouvements dynamiques : plusieurs poses cohérentes.\n- Exercices asymétriques : positions opposées lorsque nécessaires.\n- Transitions techniques : poses intermédiaires pertinentes.\n- Silhouettes des zones musculaires correspondantes.\n\nUtiliser le Lab et son processus actuel de validation.\n\nNe pas commencer une production massive avant d'avoir défini et validé la bibliothèque des exercices et variantes.\n\nPrioriser les illustrations réutilisables et éviter les doublons."
  ],
  [
    "14. Suivi des compétences",
    "Créer une page de progression permettant de visualiser, pour chaque compétence :\n- La figure recherchée.\n- Les prérequis.\n- Les variantes déjà maîtrisées.\n- La variante actuellement travaillée.\n- Les prochaines étapes possibles.\n- Les performances et records.\n- L'historique de progression.\n\nRéutiliser les illustrations des avatars pour rendre le parcours compréhensible.\n\nUne compétence ne doit pas être déclarée maîtrisée sur la seule base d'une estimation du Coach."
  ],
  [
    "15. Journal et statistiques",
    "Conserver un Journal commun aux disciplines.\n\nIdentifier la discipline de chaque séance et conserver les mesures spécifiques aux exercices réalisés.\n\nPrévoir des statistiques adaptées :\n- Records de maintien.\n- Records de répétitions.\n- Progression par variante.\n- Évolution de l'assistance.\n- Compétences acquises.\n- Régularité.\n\nNe pas appliquer artificiellement les indicateurs de tonnage de la musculation aux figures statiques."
  ],
  [
    "16. Échauffement et récupération",
    "Adapter les recommandations aux mouvements et compétences travaillés.\n\nTenir compte des poignets, épaules, coudes et autres articulations sollicitées lorsque pertinent.\n\nPrévoir des préférences d'échauffement compatibles avec le socle commun : cardio, mobilité, activation ou mixte.\n\nRespecter les préférences utilisateur tout en conservant les alertes et garde-fous de sécurité nécessaires."
  ],
  [
    "17. Séances et programmes personnalisés",
    "Assurer la compatibilité avec OneStride — Personnalisation et partage 1.0 :\n- Séances personnalisées.\n- Programmes personnalisés.\n- Séances ponctuelles.\n- Bibliothèque personnelle.\n- Partage.\n- Binômes.\n- Défis et habitudes.\n\nUne séance ponctuelle dans une autre discipline ne doit pas faire avancer automatiquement le programme principal."
  ],
  [
    "18. Programmes hybrides",
    "Prévoir une architecture permettant à terme de combiner volontairement musculation et callisthénie.\n\nCette fonctionnalité n'est pas obligatoire pour la première version.\n\nAucun mélange de disciplines ne doit être imposé par défaut."
  ],
  [
    "19. Sécurité et qualité sportive",
    "Documenter les références et principes de programmation retenus.\n\nPrévoir une vigilance particulière pour les figures avancées, les mouvements inversés, les fortes contraintes articulaires et les mouvements à risque de chute.\n\nLe Coach doit savoir proposer une variante préparatoire ou plus accessible lorsque nécessaire.\n\nNe pas garantir l'acquisition d'une figure dans un délai prédéterminé.\n\nFaire vérifier les critères techniques par des personnes compétentes dans la discipline avant de considérer les parcours avancés comme validés."
  ],
  [
    "20. Architecture et compatibilité",
    "Réutiliser le moteur commun d'entraînement et créer des modules de coaching spécialisés.\n\nPréserver :\n- Les profils existants.\n- Les programmes existants.\n- Le Journal et les statistiques.\n- Les séances en cours.\n- Les sauvegardes.\n- Le fonctionnement hors ligne.\n- Les illustrations déjà validées.\n- Les fonctionnalités de la Démo et de l'Officielle.\n\nPrévoir une migration rétrocompatible des anciennes données.\n\nÉviter de dupliquer inutilement les moteurs, écrans et systèmes de stockage."
  ],
  [
    "21. Tests et validation",
    "Créer des profils fictifs représentatifs :\n- Débutant complet.\n- Sportif débutant en callisthénie.\n- Pratiquant intermédiaire.\n- Pratiquant avancé.\n- Utilisateur sans matériel.\n- Utilisateur disposant d'un parc complet.\n- Utilisateur pratiquant en salle.\n- Utilisateur ayant des restrictions.\n- Utilisateur visant plusieurs figures.\n\nTester les programmes sur plusieurs semaines, les progressions, les régressions, les interruptions, les changements de matériel et les parcours du GPS.\n\nVérifier également l'absence de régression sur les programmes de musculation.\n\nDistinguer les tests logiciels, les simulations sportives et les validations réelles sur le terrain."
  ],
  [
    "22. Organisation du développement",
    "Créer un chantier indépendant intitulé :\n\n**OneStride — Callisthénie & Street Workout 1.0**\n\nCréer son propre tableau de bord, distinct du Coach 2.0, de Qualité et de Personnalisation.\n\nDistinguer clairement les fonctionnalités :\n- À développer.\n- En développement.\n- En prototype.\n- Testées et validées.\n- Publiées en Démo.\n- Publiées en Officielle.\n\nJosé conserve la coordination, la revue fonctionnelle et les publications.\n\nCodex pourra prendre en charge les développements structurels.\n\nLe Lab conserve la production et la validation des illustrations."
  ],
  [
    "23. Priorités et autorisations",
    "La préparation architecturale peut être anticipée dans le Coach 2.0, sans ralentir ses développements prioritaires.\n\nLe développement complet de la callisthénie sera lancé après autorisation spécifique.\n\nAucune modification de l'Officielle sans validation préalable.\n\nAucun coût supplémentaire engagé.\n\nNe pas suspendre les chantiers existants ni les alertes planifiées.\n\nAucune intégration du running ou d'un suivi GPS géographique dans le périmètre actuel."
  ],
  [
    "24. Critère final de réussite",
    "Un utilisateur souhaitant apprendre une figure de callisthénie doit pouvoir renseigner ses objectifs, son niveau et son matériel, obtenir un programme cohérent, être guidé pendant chaque exercice et constater sa progression au fil des séances.\n\nUn utilisateur pratiquant uniquement la musculation doit continuer à bénéficier de OneStride sans complexité supplémentaire ni modification involontaire de son expérience."
  ]
];
// À chaque revue, mettre à jour le niveau et la preuve du lot concerné.
// 1 = aperçu vérifié, 2 = assemblage testé, 3 = recette Démo réussie, 4 = accord de Ben.
const stages=['À documenter','Aperçu vérifié','Assemblage testé','Recette réussie','Validé par Ben'];
export async function meter(host){
 const {dashboard}=await import('./suivi-compact.js?v=359');
 dashboard(host,'demo',lots);
}
function originalMeter(host){
 const max=lots.length*4,n=lots.reduce((a,l)=>a+l.level,0);
 const label=document.createElement('strong');
 label.textContent=(100*n/max).toLocaleString('fr-FR',{maximumFractionDigits:1})+' % · '+n+' / '+max+' jalons';
 const bar=document.createElement('progress');bar.max=max;bar.value=n;
 bar.setAttribute('aria-label','OneStride 2.0');
 bar.style.cssText='display:block;width:100%;height:13px;accent-color:#66dcb2;margin:6px 0';
 host.append(label,bar);
}
const tv=[["Univers","Galerie neutre, titre « Choisis ton univers », 20 personnages en grille de deux colonnes, noms, univers, pagination et « J’ai déjà un compte ». Aucun choix présélectionné.","Fiche en grand, retour à la galerie, nom, univers, bascule Départ / 100 %, explication et « Choisir [prénom] ». La prévisualisation reste neutre.","Après confirmation uniquement, afficher le logo, le personnage et son aura, « Bienvenue », la devise puis les moyens de connexion. Viren active Émeraude. Tester à froid et à la réouverture."],["Connexion et profils","Officielle uniquement. Portrait et logo au-dessus de « Connexion par e-mail », adresse, Continuer, Récupérer mon accès. Vérifier le lien reçu et reprendre le bon compte.","Mon profil, progression, « Faisons connaissance », ajout de photo facultatif, identifiant, naissance, aide et Continuer. Revenir conserve les valeurs.","« Qui s’entraîne ? » affiche les portraits en lignes, le profil actif coché, Ajouter un profil, Modifier mon profil, Retirer de cet appareil, puis Continuer avec le prénom choisi. Tester deux profils isolés."],["Lieu, discipline et mode","« Où t’entraînes-tu ? » avec progression, grande image du lieu, salle cochée ou À la maison, Créer ma salle et Continuer. Maison ouvre l’inventaire lors du premier choix.","« Quelle discipline ? » avec deux grandes scènes sportives. Musculation / Fitness ouvre le mode. Calisthénie reste visuellement distincte avec la disponibilité réelle.","« Comment veux-tu t’entraîner ? » affiche Avec le Coach puis En autonomie, chacun avec icône, explication et chevron. Le Coach mène aux objectifs. Vérifier chaque mode disponible."],["Configuration et équipements","Bandeau illustré puis Aide et FAQ, Profils, Verrouillage, Mes salles, Équipements, Vidéos à domicile, Illustrations hors ligne, Sauvegarde et restauration, À propos. Contrôler chaque destination et retour.","Mes salles présente des cartes illustrées Salle et Maison avec sélection, puis Ajouter une salle, Gérer les salles affichées, Voir les équipements. Conserver les droits existants.","Matériel à domicile avec personnage et vignettes du matériel. Ouvrir les haltères, cocher une charge, vérifier son contraste, enregistrer et rouvrir. Les poids disponibles dépendent du profil."],["Objectifs","Ta priorité présente des lignes avec icônes et sélection unique, puis « Avec tes mots », analyse facultative et Continuer. Conserver la saisie lors du retour.","Ton rythme place le nombre entre moins et plus, puis les sept jours, le compteur de jours choisis et la durée par séance. Vérifier la concordance entre fréquence, jours et durée.","Mes objectifs propose des lignes modifiables avec valeur et chevron pour priorité, complément, niveau, rythme, autres sports, échéance et précautions. « Créer mon programme » suit la synthèse. Tester une correction isolée."],["Accueil et entraînement","De haut en bas, menu à gauche, marque centrée avec Démo uniquement sur la Démo, profil à droite. « On bouge, [prénom] ? » puis lieu. Carte Mon programme avec titre, grand pourcentage, étapes validées et barre à gauche, personnage en puissance et aura à droite. La carte ouvre la feuille de route.","Sous la carte, « Prochaine séance », semaine et numéro, titre, nombre d’exercices et durée, chevron vers le détail. Objectifs et Lieu côte à côte, « C’est parti » pleine largeur, « Autres façons de s’entraîner », navigation. Tester 8/24 → 33 % et séance 9.","« S’entraîner » présente Séance ponctuelle, Créer une séance, Ma bibliothèque, Partages, Défis, chacune avec icône, sous-titre et chevron. Expliquer l’effet sur le Journal. Retour à Accueil."],["Mon parcours","Retour, semaine sur total, séances validées sur total, barre fine, sélecteur S1 à Sn, lundi à dimanche dans cet ordre. Afficher l’icône de repos ou le nom complet de chaque séance. Deux séances le même jour gardent chacune leur poignée et leur zone tactile.","« Ajuster mon programme » sous dimanche. Reproduire « Préparer mon programme » dans l’état illustré. Vérifier sa condition d’affichage avec TV 11. Tester sélection, déplacement, annulation et réouverture. Un déplacement provisoire doit rester identifié comme tel."],["Itinéraire et démonstration","Retour à la semaine consultée, nom, lieu et nombre d’exercices. Séparer temps disponible et estimation, par exemple 45 et 23 min. Lignes ordonnées avec vignette du mouvement, nom, groupe, durée ou séries × répétitions et poignée. Ajouter un exercice puis Démarrer ma séance.","Ouvrir Échauffement doux. Afficher durée et mobilité, personnage en mouvement au centre, repères du carrousel, nom de la phase, consigne et Retour à la séance. Restaurer l’ordre et la position. Aucun cadre image vide."],["Ponctuelle et invitation","Séance ponctuelle indique que le programme reste inchangé. Présenter objectif, durée, niveau, intensité, adaptations, texte facultatif, analyse, « Préparer pour moi » et « Préparer et partager ».","Après l’aperçu TV 11, Partager ma séance rappelle le contenu, la durée et les adaptations. Rechercher un identifiant. Afficher avatar, nom et identifiant, cocher plusieurs personnes, mettre le compteur à jour. Envoyer l’invitation reste accessible au clavier. Vérifier zéro sélection et double appui."],["Aperçu partagé et planning","Aperçu de la séance avec cible, nombre de mouvements et durée estimée. Chaque ligne affiche sa vignette, sa prescription, son menu et sa poignée. Ajouter un exercice précède « Choisir les participants ». Tous les invités reçoivent la même version vérifiée.","Après acceptation, retrouver dans Parcours la semaine navigable et le jour avec les deux cartes distinctes, programme et ponctuelle partagée. Afficher le partenaire et l’état. Ouvrir chaque carte et vérifier que la ponctuelle ne valide aucune étape du programme."],["Entraînement actif","Socle commun. Retour, exercice sur total, temps restant, menu ⋯ et barre segmentée. Silhouette face à gauche, illustration exacte au centre, dos à droite. Zones sollicitées, Guide et Réglages. En bas, ressenti, validation principale puis Occupé, Indisponible, Passer. Tester les trois issues séparément.","Vélo assis. Chrono circulaire central, temps réalisé, objectif, Conseil du Coach et « Valider le temps ». Tester le dépassement de cible et l’arrêt partiel.","Leg Press. Série en cours sur total, objectif de répétitions, charge en kg et répétitions réglables séparément par moins et plus. « Valider la série » enregistre une fois puis ouvre la récupération. Vérifier notamment une charge ramenée à zéro."],["Récupération","Titre et barre segmentée, grand anneau de décompte centré. « À la reprise » avec vignette, exercice, prochaine série et répétitions, « Corriger la série » avec le bon numéro. Puis « Prochain exercice » avec image distincte, groupe, séries et « Machine occupée ? ».","Aligner + Série, + Exercice, Voir la séance. Placer « Reprendre maintenant » au-dessus de Options et Terminer. Vérifier correction de la série 1, reprise sur la 2, expiration du chrono et absence de doublon après retour."],["Reprise","Reprendre le cadre TV 07 avec « On reprend, [prénom] ? », lieu et progression conservés. « Séance en cours » remplace la prochaine séance. Afficher semaine, numéro, titre, exercices, durée et avancement réel. « Reprendre ma séance » reprend la bonne série.","« Annuler le démarrage » est visible dans l’état sans série enregistré de la planche. Tester aussi le cas avec données, sans permettre une perte silencieuse. Vérifier fermeture, retour et relance hors ligne."],["Catalogue et options","Ajouter un exercice. Onglets Suggestions du Coach et Catalogue, recherche, lignes illustrées par zone musculaire avec chevron. Voir ma sélection affiche le compteur réel.","Dos. Compteur disponible, vignettes, noms, matériel, coches, Changer de groupe, rappel des autres sélections et Ajouter N exercices. Tester deux groupes puis désélection et retour.","Le menu ⋯ ouvre par-dessus la séance assombrie le panneau bas « Options de la séance ». Recommencer un exercice et Recommencer la séance sont distincts. Fermer conserve tout. Tester annulation et confirmation dans une copie isolée."],["Variantes et aucun résultat","Depuis Groupes, ouvrir Bras. Afficher lieu, filtres Tous / Biceps / Triceps, images, mouvement et matériel. Le plus devient coche. Le bouton d’ajout reflète la sélection.","Maison sans candidat. Illustration des haltères, « Aucun autre exercice compatible », explication du lieu, matériel et restrictions, Voir mes critères, Changer de groupe. Aucune action « Ajouter 0 ». Préserver les sélections des autres groupes."],["Fin de séance et bilan","Objectif atteint. Numéro en haut à gauche, menu ⋯ à droite ouvrant TV 15. Grande illustration de victoire, tête levée, mains sur le débardeur et aura du personnage. Puis coche, « Objectif atteint ! », nom, durée réelle, nombres d’exercices et de séries alignés. Sous « Envie de continuer ? », exactement deux lignes avec icônes et chevrons, « Ajouter une série » puis « Ajouter un exercice ». « Terminer la séance » pleine largeur en bas. Réserver la victoire au bon état.","Ajouter un exercice ouvre Suggestions du Coach avec Catalogue en second onglet. Afficher les suggestions illustrées, groupes et coches, avertissement de volume si pertinent, puis « Ajouter N exercices ». Revenir sans ajout conserve la séance. Garder l’accès aux exercices du programme et hors programme sans rétablir les deux anciens boutons.","Ton bilan. Retour en haut, coche, numéro et nom, mêmes trois totaux. Trois sélecteurs horizontaux. Difficulté → Facile / Bien dosée / Difficile. Fatigue → Faible / Modérée / Forte. Plaisir → Peu / Bien / Excellent. Commentaire facultatif puis « Enregistrer mon bilan ». Contrôler la correspondance avec les valeurs historiques avant modification. Un double appui ne crée pas deux bilans."],["Journal des séances","Mon journal et nombre d’entraînements à gauche, personnage en haut à droite et icône de filtre. Onglets Séances et Programmes, actif souligné. Sous Séances, Tout / Ponctuelles / Partagées / Autres. Le changement de filtre modifie la liste sans masquer les onglets.","Grouper par date décroissante. Vignette à gauche, titre, lieu ou partenaire, durée connue, état avec pictogramme et texte, chevron à droite. Illustration de groupe pour une séance partagée. Distinguer Partielle et Étape validée. Vérifier le retour au même filtre et à la même position."],["Détail et séries","Retour Journal, numéro sur total, date, horaires, lieu, portrait et statuts distincts. Trois colonnes pour minutes, exercices et séries. Lignes illustrées avec réalisé sur prévu, puis Voir les N exercices. Cas de référence, 42 min, 7 exercices, 12 séries, vélo 5 s sur 6 min, presse 3 sur 3.","Toucher Leg Press. Retour à la séance, nom, traduction, image de la presse en action, total validé et tableau Série / Charge / Rép. / Ressenti. Conserver un vrai 0 kg et distinguer une charge inconnue. Vérifier trois lignes de six répétitions puis Voir la fiche de l’exercice."],["Journal des programmes","Activer Programmes. Conserver l’en-tête du Journal. Séparer « En cours » et « Autres programmes ». Par programme, scène dédiée, numéro, titre, étapes validées sur total, barre et chevron. Ne pas développer tout l’historique dans la liste.","Ouvrir Programme 4. Retour Journal, titre et personnage à l’effort, 8/24 et 33 %, barre, tentatives datées avec statut, durée et chevron. « Voir dans Parcours » sous l’historique."],["Tentatives et validation","Rejouer les trois essais de l’étape 8. Les 16 et 17 décembre sont interrompus. Le 18 est partiel avec étape validée. Afficher trois entrées et compter une seule étape. Conserver la date de départ à cheval sur minuit. Distinguer durée écoulée et temps d’effort si les deux existent.","Chaque tentative ouvre ses propres données. Retour vers Programme 4 puis Voir dans Parcours ouvre le planning correspondant. Vérifier récupération des séries après relance. La lecture correcte de cet écran ne prouve pas la sûreté des écritures."],["Stats","Ma progression. Personnage à droite de la carte Indice personnel. Avant trois séances terminées, compteur et nombre restant, puis valeur réelle et Voir mes indices. Inclure les ponctuelles et partagées terminées. Tester les seuils 0, 1, 2 et 3.","Sous Entraînement, quatre lignes avec pictogramme et chevron, Muscles travaillés, Durée et cardio, Volume par séance, Charges par machine. Section Mensurations distincte avec Mes mensurations et sous-titre Poids et tours du corps. Tester les cinq ouvertures."],["Muscles travaillés","Retour Stats, titre, période, silhouettes du profil face et dos côte à côte avec zones colorées. Puis « Séries par muscle » avec libellé, total à droite et chevron, Voir tous les muscles. Changer la période met à jour simultanément silhouettes et nombres. Vérifier une période vide et le retour depuis un muscle."],["Indices","Retour Stats, Mes indices, explication courte. Lignes illustrées avec groupe, séances ciblées et indice sur dix. Sous « En évaluation », afficher la progression vers trois séances, par exemple épaules 2/3 et triceps 1/3. Le seuil est propre à chaque catégorie.","Comprendre mes indices explique l’usage des séances et du ressenti et les limites de l’indicateur. Contrôler l’indépendance des compteurs et vérifier toute divergence avec l’indice global sur les mêmes données."],["Mensurations","Retour Stats. Poids en kg, puis Haut du corps avec poitrine et bras, Tronc avec taille, ventre et hanches, Bas du corps avec fessiers, cuisses et mollets. Icône, valeur en cm et chevron par ligne. Conserver les autres mesures disponibles. Saisir dans Santé ouvre la saisie.","Tour de ventre. Dernière valeur et date à gauche, personnage mesurant son tour à droite. Périodes 1 mois / 3 mois / 1 an / Tout puis Historique daté décroissant et Voir dans Santé. Vérifier 93 → 91 cm et la virgule décimale. Revenir au même indicateur."],["Santé et saisie","Ma santé et portrait. Mes mesures avec date du dernier relevé, poids en kg, masse grasse en %, masse musculaire en kg et fréquence au repos en bpm. Toutes mes mesures, Historique puis Ajouter des mesures.","Composition corporelle, étape 1 sur 3, barre de progression, personnage écrivant dans son carnet, quatre champs avec unités à droite, aide et Suivant. Une saisie partielle laisse les inconnues vides. Préserver les tours en cm aux étapes suivantes. Contrôler leurs écrans séparément."],["Historique Santé","Retour Santé, Historique, mois et personnage avec gourde et serviette. Déplier le jour choisi avec chevron et crayon, afficher les mesures et unités puis Modifier et Supprimer. Les autres dates restent accessibles.","Tester le relevé à deux mesures. Modifier le ventre puis annuler une suppression. Confirmer ensuite la suppression de cette seule valeur sur profil fictif. Le poids reste intact. Vérifier après réouverture dans Santé et Stats, y compris les valeurs antérieures."]];
const criteria=["Pour chaque vue, joindre la page et la position du téléphone dans TV v5, l’état testé, le chemin exact depuis l’accueil ou l’ouverture, les données fictives, la branche, le commit et la capture réelle. Les numéros ci-dessous indiquent les pages du PDF. Les paragraphes suivent la lecture de haut en bas ou de gauche à droite. Les chiffres, prénoms et dates sont des exemples dynamiques.","Comparer côte à côte à largeur de téléphone égale, sans étirer ni couper les images. Mesurer sur le téléphone de référence la position et la taille relatives de chaque zone, les marges, le rapport d’image, les alignements, le nombre de lignes et la place des boutons. Joindre une superposition et justifier chaque différence. Ne pas reproduire la légende de la diapositive dans l’application.","Vérifier sur chaque écran le titre, chaque donnée et unité, le texte intégral des actions, leur ordre, l’illustration et sa pose, les pictogrammes, les états sélectionnés et le retour. Toute omission, substitution de portrait, troncature, ancienne commande ou abréviation « exo » impose une reprise. Un écart métier ou une contradiction entre deux vues demande une décision explicite.","Les vues avec barre basse présentent Accueil, Parcours, Stats, Journal, Santé dans cet ordre. Utiliser des icônes vectorielles cohérentes, libellé et trait actif, cibles de 44 px minimum et zone sûre. Conserver le contexte de la section. Tester 320 × 568, 390 × 844 et 844 × 390, rotation aller-retour, clavier ouvert, texte long, relance et mode hors ligne. Distinguer simulation, Safari sur iPhone et PWA installée.","Pour chaque bouton, documenter état initial, toucher, écran ou panneau ouvert, valeurs possibles, sélection, effet sauvegardé, annulation et retour. Décrire les états vide, indisponible, erreur et reprise quand applicables. Joindre une capture du menu ouvert. Une commande visible ne prouve pas sa destination. Pour toute vue sans visuel validé, conserver son action existante et inscrire « référence à compléter ». Ne pas inventer une composition.","Distinguer maquette approuvée, développement, test fonctionnel, comparaison visuelle et validation de Ben. José vérifie les preuves avant présentation. Une réussite technique ne vaut pas validation graphique. Journal en lecture et sécurité d’écriture restent deux contrôles distincts. Aucune publication de la Démo ni de l’Officielle au titre de cette revue."];
const gaps=["TV 07–11 et 14 • Revoir la hiérarchie de l’accueil et la place du personnage, prouver les deux états. Vérifier la visibilité du dimanche et des commandes basses, la sauvegarde du déplacement et le retour à la semaine consultée.","TV 12–16 • Joindre les panneaux effectivement ouverts pour Occupé, Indisponible, Passer, les confirmations de redémarrage, la correction et les retours. Contrôler images hors ligne et gestes sur appareil.","TV 17 • Lot TV17-20 à reprendre. Le portrait ordinaire remplace la victoire. Rétablir les deux entrées, les métriques lisibles et le menu ⋯ en haut. Retirer les trois anciennes commandes de premier niveau. Refaire le bilan à trois choix par ligne et remonter le retour. Prouver séparément l’ajout et le menu ouvert.","TV 18–21 • Rétablir l’illustration de groupe des partages et les icônes vectorielles. Vérifier le retour aux filtres, les trois tentatives et l’unicité de validation. Contrôler les ressources manquantes hors ligne sous WebKit. Maintenir la recette de conservation multi-onglets avant toute ouverture des écritures.","TV 22–27 • Prouver les destinations secondaires de Stats, les périodes et toutes les mesures, les étapes de saisie suivantes et la suppression ciblée. Les parcours de test identifient les manques. Ils ne constituent pas une validation des écrans."];
for(const lot of lots) {
 const views=lot.pages.split(', ').map(n=>['TV '+n.padStart(2,'0')+' · '+tv[n-2][0],tv[n-2].slice(1).join('\n\n')]);
 lot.chapters.unshift(...views);
}
const refs=["https://chatgpt.com/library?file_id=libfile_24270cedad84819193865cddeda8aca0&account_id=personal","https://chatgpt.com/library?file_id=libfile_2bc56c37ce5c8191a030fcc46b917e32&account_id=personal","https://chatgpt.com/library?file_id=libfile_f932cb0941dc8191b309ae7cc9dd4e54&account_id=personal","https://chatgpt.com/library?file_id=libfile_8199c0ce97f48191952403349be2bd27&account_id=personal","https://chatgpt.com/library?file_id=libfile_c4697b72a6008191b2d08be6fd7025e0&account_id=personal","https://chatgpt.com/library?file_id=libfile_4dd243d3ff6c8191aba7ea387d897635&account_id=personal","https://chatgpt.com/library?file_id=libfile_ef7cc887592c8191b95a7752a5fe81b0&account_id=personal"];

export async function mount(panel) {

  const ux = panel.id === 'labParcoursProfil';
  const root = document.createElement('article');
  root.className = 'os-spec';
  function add(host,tag,label,cls='') {
    const n=document.createElement(tag);
    n.className=cls;
    n.textContent=label;
    host.append(n);
    return n;
  }
  add(root,'style',`
    .os-spec{max-width:860px;margin:auto;padding:14px 6px 50px;color:#e3efea;line-height:1.5;overflow-wrap:anywhere}
    .os-spec h2{font-size:clamp(22px,5vw,32px);line-height:1.2;margin:8px 0}
    .os-spec .kicker,.os-spec small{color:#95d8be;font-weight:650}
    .os-spec small{display:block;font-size:14px;margin:6px 0}
    .os-spec p{margin:8px 0 16px;white-space:pre-line}
    .os-spec details{border-top:1px solid #46574f;padding:4px 0}
    .os-spec summary{cursor:pointer;padding:12px 0;line-height:1.4;font-weight:700}
    .os-spec summary::marker{color:#8bd5b2}
    .os-spec details details{margin-left:10px;font-size:15px}
    .os-spec input{width:100%;box-sizing:border-box;font:inherit;background:#18241f;color:inherit;padding:12px;border:1px solid #658276;border-radius:12px;margin:8px 0 14px}
    .os-spec .status{background:#1b3029;border-radius:14px;padding:12px 16px;margin:16px 0}
    .os-spec .status p{margin:4px 0}
  `);
  add(root,'div',ux?'SUIVI DU PROJET  ·  19 DÉC. 2026':'SUIVI DU PROJET  ·  18 DÉC. 2026','kicker');
  add(root,'h2',ux?'OneStride 2.0':'Callisthénie & Street Workout');
  const box=add(root,'div','','status');
  if(ux){
    originalMeter(box);
    add(box,'p','18 décembre 2026 au soir · 11 / 96 jalons (11,5 %). Écart au 19 décembre · 26 jalons. Ce suivi compte les preuves par lot, pas le pourcentage d’une Démo qui serait déjà livrée.');
    add(box,'small','24 lots · '+lots.filter(l=>l.level===4).length+' validés par Ben. Les jalons déjà documentés sont conservés.');
    for(const [key,name] of [['UX','Profil, objectifs et parcours'],['PRE','Interface et séance'],['SJ','Stats, Journal et illustrations']]){
      const group=lots.filter(l=>l.id.startsWith(key));
      add(box,'p',name+' · '+group.reduce((n,l)=>n+l.level,0)+' / '+group.length*4);
    }
    add(root,'h3','Cahier des charges · OneStride 2.0');
    add(root,'p','Codex 3 assemble la Démo 2.0 ; Codex 4 prépare les correctifs, Codex 5 les illustrations fixes et Codex 6 vérifie les candidats. Le travail de suivi ne change pas la Démo publique.');
    add(root,'p','Créer une Démo distincte à partir de la première. Refaire le visuel et la navigation, conserver les fonctions, le Coach, les calculs et les données. Isoler manifeste, cache, stockage et origine de test. Garder la Démo témoin et l’Officielle intactes.');
    add(root,'p','Joindre une maquette pour chaque écran, menu, sous-menu et état avant intégration. Compléter les vues manquantes. Seules les maquettes validées par Ben font référence. Les illustrations ne changent aucune règle métier.');
    add(root,'small','TV v5 · 26 fiches de contrôle dans les 24 lots. Chercher TV 17 pour la fin de séance. Les indications visuelles de ces fiches priment sur les anciennes descriptions. Les fonctions et les protections du Journal restent en vigueur.');
    const checks=add(root,'details','');add(checks,'summary','Reprises demandées · 18 décembre');
    gaps.forEach(line=>add(checks,'p',line));
    const criteriaBox=add(root,'details','');add(criteriaBox,'summary','Comment vérifier chaque écran');
    criteria.forEach(line=>add(criteriaBox,'p',line));
    const latest=add(root,'div','','status');
    add(latest,'strong','État des travaux · 19 décembre, 15 h');
    add(latest,'p',"Sur une ancienne copie locale, le programme a été retrouvé dans Parcours après rechargement. Le déplacement des séances n’y reste pas enregistré. Cette copie n’est pas le prochain aperçu à tester.");
    add(latest,'p',"La correction des indications de matériel pour le crunch et les extensions du dos a été relue sur une copie de test. L’aperçu local a été testé hors ligne, pas sur un iPhone physique.");
    add(latest,'p',"Parcours fictif vérifié sur ordinateur : 24 retours sur 24 à la bonne séance, puis 2 sur 2 après correction du contour clavier. Le changement de navigation de la vraie Démo est en revue : retour au Profil après annulation, et accès à Parcours pour un programme déjà présent. Rien n’a été publié ; le Journal reste suspendu.");
    const still=add(root,'details','');still.open=true;add(still,'summary','Bibliothèque d’illustrations de présentation · 2.0');
    add(still,'p','Consulter ou choisir : une illustration statique du personnage actif dans Catalogue, Suggestions, Ajouter un exercice (même en séance), listes, Parcours et Journal.');
    add(still,'p','Exécuter ou ouvrir le guide : conserver les illustrations pédagogiques, le carrousel et les silhouettes existants. Cartes de progression, transformations, dragons et effets inchangés.');
    add(still,'p','Viren et Vespera : 82 exercices sur 94 ont chacun une illustration fixe retenue en revue interne, soit 164 images. Ce sous-ensemble ne représente pas les 20 personnages, ne compte pas les animations et n’est ni intégré ni validé par Ben.');
    add(still,'p','Cobalt : 45 illustrations de présentation ont été réunies et vérifiées, hors elliptique et pont fessier. Une version plus légère est en cours de vérification. Rien n’a été ajouté à la Démo ni aux animations.');
    add(still,'p','Critère éliminatoire validé par Ben : aucun arrêt sur image avant/après, aucune capture, aucun recadrage ou recoloration des animations. Artworks originaux distincts, style manga immersif TV v5, cadrage cinématographique, éclairage et énergie de l’univers, posture et matériel exacts. Validation du pilote par Ben avant production en masse.');
    add(still,'p','Recette : ajouter pendant une séance → illustration statique → démarrer → animation pédagogique → retour à la liste statique. Sélection automatique selon le contexte.');
    add(still,'p','Lot pilote proposé : Viren et Vespera × Chest Press, Hip Thrust, Bird Dog et vélo assis. Huit illustrations à produire et comparer à TV v5 avant de déployer le style en série.');
    add(root,'small','Quatre jalons par lot · aperçu vérifié, assemblage testé, recette en environnement isolé, validation de Ben. Le score mesure les preuves, indépendamment de la publication.');
    const ref=add(root,'details','');root.insertBefore(ref,checks);ref.open=true;add(ref,'summary','Maquettes et documents de référence');
    const urls=['https://chatgpt.com/library?file_id=libfile_23758c3efe2c8191bd27cd25fb937ebe&account_id=personal','https://chatgpt.com/library?file_id=libfile_3733b10494b481918c962ea8d64bb8c9&account_id=personal','https://chatgpt.com/space/page_b23674c0e178819195a62760fef79b23','https://chatgpt.com/space/page_619c8c9adc3c8191918b8456a6abf671',refs[1]];
    ['OneStride-TV-v5.pdf','OneStride-Univers.pdf','Cahier des charges · section VI','Page commune · reprises','Ressources · icônes SVG'].forEach((name,i)=>{
      const a=add(ref,'a',name+' ↗');a.href=urls[i];a.target='_blank';a.rel='noopener noreferrer';a.style.cssText='display:block;color:#9beaca;padding:10px 0';
    });
  } else {
    add(box,'strong','En attente de la finalisation du Coach 2.0');
    add(box,'p',calisthenieChapters.length+' chapitres · Avancement non évalué');
    add(root,'p','Cahier des charges original du 15 décembre 2026. L’atelier sert à consulter le document : aucun développement de la discipline n’est lancé.');
  }
  const label=add(root,'label',ux?'Rechercher un lot ou un chapitre':'Rechercher un chapitre');
  const input=add(label,'input','');input.type='search';input.placeholder=ux?'Ex. Google, Journal, PRE-04':'Ex. anneaux, Handstand';
  const result=add(root,'small','');result.setAttribute('aria-live','polite');
  const list=add(root,'div','');
  const normal=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  if(ux){
    const {demoView}=await import('./suivi-compact.js?v=359');
    demoView(root,lots,stages,input,result,list);
    const delivery=add(root,'div','','status');
    add(delivery,'strong','Démo 2.0 : pas encore de lien iPhone');
    add(delivery,'p','L’aperçu fictif est vérifié sur ordinateur. Le premier changement de la vraie Démo est en revue et n’est pas encore testable.');
    root.insertBefore(delivery,root.querySelector('details'));
    panel.replaceChildren(root);return {};
  }
  function draw(){
    const q=normal(input.value.trim());
    list.replaceChildren();
    for(const [id,text] of calisthenieChapters){
      if(!normal(id+' '+text).includes(q))continue;
      const row=add(list,'details','');row.open=!!q;
      add(row,'summary',id);add(row,'p',text);
    }
    result.textContent=list.childElementCount?(q?'Résultats · '+list.childElementCount:''):'Aucun résultat. Essaie un autre mot.';
  }
  if(!ux){
    const notes=add(root,'details','');
    add(notes,'summary','Compléments de cadrage (hors des 24 chapitres)');
    for(const [title,body] of themes){add(notes,'h3',title);add(notes,'p',body);}
  }
  input.addEventListener('input',draw);draw();panel.replaceChildren(root);return {};
}
