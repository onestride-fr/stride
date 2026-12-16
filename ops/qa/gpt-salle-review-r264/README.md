# Revue indépendante GPT — quatre lots Salle r264

Base du banc : efbea8d39671ea5e4e4d86f64b9b084a17789a8b, recette 49851918396. Le patch de composition et les quatre empreintes applicatives sont repris sans modification ; aucune publication ni changement de main.

Le banc commun initial ne couvrait que trois profils Régulier/Familier, sans jours déclarés, deux semaines. Il ne prouve donc pas les effets des chapitres 13 et 14 ni les nouvelles cibles du 17. Ce banc complémentaire rejoue les parcours natifs des chapitres 13,14,17 sur le candidat composé, en plus de la recette ch15 déjà verte. REC-001 / RESET-001 / BONUS-001 et sécurité sont rejoués.

Anomalie ch13 reproduite indépendamment sur les fonctions natives extraites, dans une VM à dépendances contrôlées : programme Fessiers + Haut, Régulier, jours lundi/mardi/dimanche, ordre optimisé upperA, lowerA, lowerB. Après upperA terminé, demander le choix valide lowerfocus. strideCommitProgramLayout fixe at=3 ; strideProgramLayout reste vide jusqu'à ce jalon. Pourtant strideReadPriorityCalendar refuse toute stridePendingLayout, ce qui fait retomber immédiatement sur lowerA, upperA, lowerB : upperA est proposé deux fois, lowerA omis. Le test calendar-transition.py doit reproduire ce problème dans le navigateur, via le vrai programme et une clôture native. La validation bloque si le rôle change avant la frontière de semaine.

Les harnais sont repris à l'identique des lots sources (sauf sélecteur de comparaison par objectif et cas supplémentaire calendrier). Exécution synthétique, service worker désactivé ; ni validation physique ni compte réel.
