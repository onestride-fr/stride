# Coach 2.0 · Chapitre 16 · Phase 2

Base de travail r255 (a9ad2a5) et première phase (9cfc73b). Aucun changement du Lab. Le Lab indiquait 41 % en r254. Les 60 % proposés en phase 1 étaient une estimation.

## Mesure proposée

Un point par critère démontré et zéro pour tout critère incomplet. Les scénarios sont numérotés dans l’ordre du tableau final de coach-biset-browser.cjs. Cette grille de recette donne **20/25, soit 80 % en branche**. Elle ne constitue pas un barème officiel ni une mesure de la version en ligne. Une anomalie reproductible retire le point correspondant. L’absence de preuve sur appareil ou entre comptes ne vaut aucun crédit.

| N° | Critère vérifiable | Preuve ou manque | Point |
|---|---|---|---|
| 1 | Enchaîner deux exercices du même groupe | 14, curl puis curl marteau | 1 |
| 2 | Alterner deux groupes et reprendre au bon rang | 1, 2, 13, 15, haut et bas du corps | 1 |
| 3 | Déplacer un accessoire sans franchir une phase fixe | 36, 37, ordre restauré après redémarrage | 1 |
| 4 | Enregistrer une charge réduite et refuser une hausse | 18, 20, 39 | 1 |
| 5 | Imposer la pause avant les répétitions à charge identique | 19, 45, horloge virtuelle Chromium | 1 |
| 6 | Guider et enregistrer une pyramide ascendante | 17, 8/9/10 kg et 12/10/8 répétitions | 1 |
| 7 | Afficher un repère de cadence et permettre son abandon | 16, 40 | 1 |
| 8 | Distinguer pratique de la musculation et niveau général | 4, 13, 16, niveau régulier et déclaration débutante | 1 |
| 9 | Revoir la décision selon objectif, effort, disponibilité et durée | 1, 3–5, 7, 12, 34 | 1 |
| 10 | Décliner ou quitter l’alternance sans perdre le rang suivant | 4, 6, 40 | 1 |
| 11 | Bloquer le mouvement restreint et attribuer correctement une douleur | 7, 8, 21 | 1 |
| 12 | Remplacer ou abandonner un poste occupé en gardant A | 10, 11 | 1 |
| 13 | Reprendre les compteurs après lecture du profil stocké | 1, 2, 18, 19 | 1 |
| 14 | Redémarrer un exercice en conservant le travail de l’autre | 23–26, 28, 44 | 1 |
| 15 | Redémarrer la séance et rétablir l’ordre, avec marqueur r255 | 27, 36, 43 | 1 |
| 16 | Afficher les techniques dans le Journal et compter la charge additionnelle une seule fois | 41, 42, trois séries et 330 kg cumulés | 1 |
| 17 | Restaurer localement les rangs, les segments et la pause via le format de sauvegarde | 29–32, transport injecté dans la page de test | 1 |
| 18 | Préserver le stockage après quota ou modification concurrente simulée | 9, 38 | 1 |
| 19 | Accepter une paire Maison avec matériel déclaré | 33, profil synthétique haltères et banc | 1 |
| 20 | Permettre le tempo en séance ponctuelle | 22, 35, état ponctuel injecté | 1 |
| 21 | Vérifier les associations pertinentes sur tout le catalogue et les prescriptions asymétriques | Paires à nombre égal seulement, couverture par échantillon | 0 |
| 22 | Vérifier ergonomie, arrière-plan et transitions sur téléphone physique | Edge de bureau uniquement | 0 |
| 23 | Valider une restauration sur deux appareils et les écritures concurrentes réelles | Sérialisation locale et conflit simulé uniquement | 0 |
| 24 | Rejouer une séance commencée sur un ancien client puis reprise hors ligne sur la branche | Pas de migration interversions complète | 0 |
| 25 | Parcourir Maison et Ponctuel de la création native au bilan pour toutes les techniques éligibles | Tests ciblés sur séances préparées | 0 |

## Règles et portée

Les options sont proposées sur la fiche de la série. La série classique reste le choix par défaut. L’état actif, les séries en attente, le repos, le Journal et les transactions du Coach restent la source de vérité. Les prolongations sont attachées à une seule série. La pyramide est guidée, sans changement automatique du poids. Le tempo est un repère visuel, sans mesure du geste.

La paire est choisie dans la prescription, selon les mouvements, les groupes musculaires, le matériel et le budget estimé. La confirmation porte sur les deux postes. Les accessoires ultérieurs peuvent remonter dans le plan. Les séries de nombres différents restent classiques. Les associations de même groupe sont plus conservatrices. L’expérience repose sur deux expositions récentes réussies par mouvement. Les 28 jours, la transition jusqu’à 30 s, la confirmation de 120 s et la pause de 20 s sont des paramètres de conception à évaluer, sans prétention de seuil physiologique universel.

- [Zhang et coll., 2025](https://pubmed.ncbi.nlm.nih.gov/39903375/) observent une durée plus courte et un effort perçu plus élevé avec les supersets. Le moteur tient compte du temps et revient au classique après un effort difficile.
- [Synthèse des méthodes avancées, 2026](https://pubmed.ncbi.nlm.nih.gov/41718208/) sur des adultes entraînés. Le bénéfice hypertrophique global reste incertain. Le rest-pause présente un signal modeste. Les prolongations restent facultatives, sur la dernière série de mouvements connus et sans objectif d’échec.
- [Revue des pyramides, 2023](https://pubmed.ncbi.nlm.nih.gov/37330772/) et [essai comparatif, 2017](https://pubmed.ncbi.nlm.nih.gov/28130627/). L’augmentation progressive de charge est une variante de répartition de l’effort. Le Coach conserve la fourchette de répétitions prescrite.

## Reproduction et réserves

Depuis la racine du dépôt, avec Node et un exécutable Chromium ou Edge local, lancer `node demo2/tests/coach-biset-browser.cjs /chemin/vers/chromium`. Le script utilise une copie HTML temporaire, un profil navigateur isolé et un budget de temps virtuel. Pour cette recette, le script CommonJS a été exécuté dans une VM Node avec Edge headless. Les données sont fictives. Certains contrôles appellent directement les actions natives. Le test du générateur demande réellement la prescription Salle, puis positionne le curseur sur la paire.

45 parcours réussis. Sur 14 points d’entrée de régression, 13 réussites, dont coach-safety et ses sous-tests, coach-extra-series, coach-rest-reference, coach-series-target, coach-history-health, coach-resistance-experience, coach-volume-era, coach-volume, coach-force, coach-home-force, coach-exercise-health, coach-recent-health et coach-force-rotation. Les suites sont imbriquées, leurs nombres d’assertions ne doivent pas être additionnés.

coach-rest-complements.cjs échoue sur la branche et sur le HTML r255 intact. Son extraction de fonctions omet strideRestInsertSlots. La suite n’a pas été modifiée. Les profils restaurés peuvent ne pas contenir tous les renseignements requis pour proposer une nouvelle technique. Les services de synchronisation n’ont pas été activés. Les tests de stockage ne prouvent pas la résolution d’une course entre deux appareils.
