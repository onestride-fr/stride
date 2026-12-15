# Rythme Salle de découverte : édition Démo r227

Ce prototype est devenu une option automatique étroite de la Démo : adultes
Régulier ou Expérimenté déclarant débuter ou reprendre la musculation,
avec cinq ou six disponibilités et un objectif général de renforcement ou
de muscle, sans répartition explicite ni activité concurrente déclarée,
et familles de postes confirmées. Un cycle déjà pratiqué, un autre profil
ou une séance ouverte ne changent pas. Les trois créneaux de musculation
et les récupérations facultatives utilisent l’exécution habituelle.

La limite de 45 minutes du moteur concerne seulement son allocation sur un
créneau plus long de cette stratégie. Elle ne modifie pas la durée choisie.
Ce garde produit a été retenu après des comparaisons de prescriptions ; ce
n’est pas un seuil clinique. Quand les créneaux sont courts, le Coach répartit
le travail du haut et du bas sur la semaine. Si la dernière séance prévue
pour travailler aussi les jambes perd tous ses postes compatibles, le moteur
explique ce manque et propose, si possible, une récupération complémentaire
sans l’enregistrer comme travail de jambes effectué.

## Résultats et exécution des témoins

- Démo r226 comme référence, dépôt du premier essai non public à eb97004.
- Sur 360 cycles fictifs avec historiques synthétiques, 168 contrôles sont
  identiques. Les 44 semaines avec hausse de séries dans le premier essai
  sont rejouées sans hausse dans le candidat. 48 refus de sécurité et 72
  créneaux sans poste de jambes sont identifiés, aucun poste interdit choisi.
- Deux matrices de 1 152 cycles par version vérifient les durées limites ou
  courantes, les groupes travaillés dans chaque semaine et le matériel.
- Le navigateur Chromium rejoue le vrai aperçu, le démarrage, le maintien
  de la séance ouverte, le passage de la récupération et l’alternative
  complémentaire après retrait du matériel ; seule une simulation locale.
- Les trois scripts navigateur prennent le dossier du build statique exact.
  Pour intro-engine-browser.cjs, utiliser INTRO_TEST_LIMITS=1 pour les durées
  15/20/25/120, autrement 30/45/60/90. INTRO_TEST_PORT permet des instances
  concurrentes. Tous les profils sont fictifs et le réseau est bloqué hors
  boucle locale. Aucun appareil physique testé.
