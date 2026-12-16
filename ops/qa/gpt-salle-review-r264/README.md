# Revue indépendante GPT — quatre lots Salle r264

Base du banc : efbea8d39671ea5e4e4d86f64b9b084a17789a8b, recette 49851918396. Le patch de composition et les quatre empreintes applicatives sont repris sans modification ; aucune publication ni changement de main.

Le banc commun initial ne couvrait que trois profils Régulier/Familier, sans jours déclarés, deux semaines. Il ne prouve donc pas les effets des chapitres 13 et 14 ni les nouvelles cibles du 17. Ce banc complémentaire rejoue les parcours natifs des chapitres 13,14,17 sur le candidat composé, en plus de la recette ch15 déjà verte. REC-001 / RESET-001 / BONUS-001 et sécurité sont rejoués.

Anomalie ch13 reproduite indépendamment sur les fonctions natives extraites, dans une VM à dépendances contrôlées : programme Fessiers + Haut, Régulier, jours lundi/mardi/dimanche, ordre optimisé upperA, lowerA, lowerB. Après upperA terminé, demander le choix valide lowerfocus. strideCommitProgramLayout fixe at=3 ; strideProgramLayout reste vide jusqu'à ce jalon. Pourtant strideReadPriorityCalendar refuse toute stridePendingLayout, ce qui fait retomber immédiatement sur lowerA, upperA, lowerB : upperA est proposé deux fois, lowerA omis. Le test calendar-transition.py doit reproduire ce problème dans le navigateur, via le vrai programme et une clôture native. La validation bloque si le rôle change avant la frontière de semaine.

Les harnais sont repris à l'identique des lots sources (sauf sélecteur de comparaison par objectif et cas supplémentaire calendrier). Exécution synthétique, service worker désactivé ; ni validation physique ni compte réel.

## Reprise après correctif cbe88f4

La recette 49854091007 a validé cinq des six jobs : calendrier poitrine/fessiers, niveaux, progression poitrine/jambes. Le sixième a reproduit la régression dans Chromium. La révision précédente 49853831727 comportait une erreur de nommage Python corrigée par aa875ad.

La composition exacte et ses quatre empreintes initiales sont conservées. Seule la fonction strideReadPriorityCalendar est remplacée par sa version exacte de cbe88f4daa6c1a7b86317aac86f8997614b97e1b, vérifiée par comparaison intégrale des deux HTML du chapitre 13. Le script de portage refuse tout écart de contexte. Les cas du correctif sont rejoués sur la composition (témoin cassé, bascule différée, annulation et bascule à la frontière). Les trois comparatifs de variété sur quatre semaines de 89a47cf2a1e2ede82ec3c58dec9f6fa49e497022 sont également rejoués ; contrôle de l'intégrité de l'historique et du compteur à chaque clôture. Les tests de niveau, calendrier et progression sont conservés. Le candidat demeure un patch appliqué à la volée dans la CI ; aucune publication, pas de test physique ni de cache réel.

## Recette hors ligne réelle
Candidat fonctionnel 11fd699, 12/12 jobs verts (49858866613). Nouveau workflow dédié : contrôle des empreintes du candidat, préparation des deux versions via le constructeur catalogue de Pages, installation et activation du vrai service worker Chromium, coupure serveur et navigateur, empreintes SHA-256 du document et des modules mis en cache, suppression de l'ancien cache, reprise native, clôture, démarrage suivant et retour arrière. Horloge du cardio accélérée uniquement pour le banc. Pas de compte distant ni de téléphone physique. Le nouveau correctif 4 jours des agents est exclu de ce candidat ; rejouer sur le build final. Aucun déploiement.
