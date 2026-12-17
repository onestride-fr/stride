# Mon programme r266 — reprise de la feuille de route

Périmètre unique : dialogue Mon programme, ouvert depuis la carte Accueil. La refonte du Parcours, de la consultation d'exercices et des retours Journal reste dans la branche du lot d'intégration et n'est pas revendiquée ici.

Le delta remplace seulement le bloc entre strideProgramRoadmap et journeyMarkup de demo2/index.html. Aucune modification du lecteur, du moteur, du stockage, du compteur, de l'écran d'accueil ni de l'Officielle. L'ancien calendrier à pois ne se trouve plus derrière l'entrée Mon programme ; lien direct vers Parcours. Pour le reste : quatre vues compactes, thème natif, métriques neutres, phases et répartitions lues depuis le vrai programme, explications paginées sans masquer de texte, accès directs aux anciens réglages uniquement hors séance, retour au nouveau programme. Validation des écritures Réglages/Journal hors périmètre et toujours bloquée.

Recette : partir de l'accueil réel, tailles 320×568, 390×844, 667×375 et 844×390, d'après des cas fictifs. Le script vérifie le blob r266 de référence avant de générer un candidat dans le répertoire QA, seuls les fichiers QA changent sur cette branche. L'essai Chromium est en cours, pas de test physique ni publication / fusion.
