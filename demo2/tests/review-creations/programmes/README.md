# Programmes manuels Maison / Salle

Base b496a09, commit 8cc633a2e27a21660e6c7953c203553092f22802. [Résultats Chromium](results.log). Depuis demo2, lancer `node tests/creations-library.cjs` avec Node 24, Playwright et Chromium.

Dans chaque lieu, enregistrer une séance dans Objectifs → Mes créations. Choisir Créer un programme, donner un nom, ordonner les séances par semaine puis enregistrer. Lancer l’étape proposée. Chaque étape terminée est reconnue par identifiant de programme manuel et position dans le Journal. Une tentative incomplète ne valide pas cette position. Le programme conserve une copie locale des prescriptions, même si les modèles évoluent.

Le parcours vérifié a refusé la salle depuis Maison, puis terminé deux semaines successives dans le lecteur avec 18 et 0 kg. Deux bilans et un programme Coach identique ont été contrôlés. La progression ne dépend pas de dates simulées. Les changements de lieu sont injectés dans les profils fictifs du banc. Aucun test physique.

Les programmes sont limités à 12 par profil, 52 semaines par programme et 7 séances par semaine. Pas de planification calendaire automatique. La restauration locale de données contenant manualPlans passe par le même ajout de profil que les séances. Ce prédicat dans index.html est le seul raccord supplémentaire à rapprocher avec José / GPT. Les validations de semaine et la projection restent dans onestride-creations.js.
