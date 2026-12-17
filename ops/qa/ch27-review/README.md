# Coach 2.0 · CH27 · Variété observable et qualité du choix

**Résultat : meilleure adéquation locale au matériel, aucune baisse mesurée de la répétition hebdomadaire sur ce panneau.** QA uniquement ; ne pas fusionner la branche. [CI définitive 49972059230](https://github.com/onestride-fr/stride/actions/runs/49972059230/job/154032484491), banc `e218dec78fd6e3eac35bcccc4715c54069e0dd1f`.

## Dénominateur et méthode

- Stock exactement r265 `e6a379c4593c5d20365b9171e067dd21e4151b86` (HTML Git blob `c0946665f3904760cc4aaa23e335083954ecc64b`), candidat CH15 **non publié** HTML blob `6192f148f4a65776516cc2a5c566c8ebf9f20591` / module familles `81c080b893d45f59c0559feb9769d03e8d36cd29`, reconstruits avec la recette CH15 et attestés en CI.
- Le banc historique des 516 programmes / 5 049 comparaisons n’a pas été retrouvé de manière reproductible dans le dossier r233 courant. Celui-ci contient des matrices de sélection ciblées, pas l’audit global. On ne compare donc pas directement son ancien taux avec celui ci-dessous.
- Panneau fixé avant exécution : 4 objectifs Fessiers / Pectoraux / Épaules / Force × 3 niveaux × 2/3/4 créneaux × 45/75 min × 2 inventaires. Les 144 configurations sont communes aux deux éditions. Chaque créneau est recalculé sur quatre semaines dans le vrai moteur en Chromium, profil et contexte fixes. Ce n’est pas l’historique de quatre semaines réellement exécutées ; aucune séance passée n’est simulée pour les 144 profils, et les compléments conditionnés à une preuve réelle peuvent donc ne pas s’activer. Cinq témoins séparés utilisent le vrai aperçu et lancement, avec données de salle ou séries antérieures fictives dans les cas ciblés.
- Répétition : même créneau de deux semaines consécutives, seulement si valide dans les deux éditions aux deux dates. Liste entière = ordre et identifiants, une permutation seule est également comptée à part ; compléments = ensemble trié des exercices de travail en dehors du repère calculé, à condition que les quatre ensembles soient non vides. Repère de mesure (heuristique) : rôle Force étiqueté en priorité, sinon premier mouvement composé pour le groupe cible, sinon premier mouvement composé. Dose = séries/répétitions/repos/minutes du moteur, cible directe = séries du groupe principal (total non chronométré faute de groupe unique en Force). Bien distinguer proxy de famille motrice, exercice différent et meilleur choix de matériel.

## Résultats sur dénominateurs identiques

| Mesure | r265 | candidat CH15 |
|---|---:|---:|
| Créneaux valides | 1 728/1 728 | 1 728/1 728 |
| Même liste entière sur deux semaines consécutives | 1 296/1 296 (100 %) | 1 296/1 296 (100 %) |
| Même liste indépendamment de l’ordre | 1 296/1 296 | 1 296/1 296 |
| Mêmes compléments non vides | 1 200/1 200 | 1 200/1 200 |
| Repère mesurable conservé d’une semaine à l’autre | 1 200/1 296 | 1 200/1 296 |
| Occurrences de travail sans confirmation d’équipement | 284 | 220 |
| Exercices de travail distincts observés | 28 | 29 |

**64/1 728 créneaux diffèrent entre versions (3,7 %)**, répartis sur 16 programmes et tous pour Épaules : élévation latérale `lateral` présumée → élévation latérale haltères `dblateral` confirmée. 32 au niveau Régulier, 32 Expérimenté, aucun Débutant. 32 à 3 créneaux et 32 à 4, aucun à 2 ; 32 pour chaque durée et inventaire. Aucun changement d’ancre mesurée ni suppression d’un repère stock, aucune permutation seule, aucun nouveau motif biomécanique détecté par le proxy. Sur les 64 substitutions : groupe direct et séries/répétitions/repos/minutes strictement identiques, aucun report de charge ciblée, aucune nouvelle proposition de travail non confirmée. Aucun changement des doses des exercices voisins, du volume direct, de durée estimée, de faisabilité ou hausse du nombre d’exercices non sûrs ; aucun dépassement de durée estimée. Ce sont de meilleurs choix locaux, **pas** des séances réellement plus variées. Le fichier de métriques ventile chaque strate.

## Cinq vérifications natives par édition, hors panneau

- Épaules 3×75 : machine Shoulder Press présumée → développé haltères réellement pratiqué dans la salle (matériel confirmé), reste de la séance intact.
- Pectoraux 3×75 : Pec Deck présumé → écarté poulie confirmé, Chest Press repère conservé et reste de la séance intact.
- Fessiers Expérimenté 3×75 en inventaire sans leg curl confirmé : séance Bas témoin inchangée dans **cette** fixture ; ne pas prétendre que toute absence de leg curl implique une charnière. Le dossier spécialisé CH15 couvre les scénarios exacts où celle-ci était admise.
- Force Expérimenté 2×75 : poussée poulie identique ; Fessiers Débutant 2×45 : liste identique.
- Les cinq vues et ateliers natifs correspondent à la prescription calculée dans chaque édition (liste et dose affichées/lancées) ; aucun Journal ou programme réécrit. Pas de clôture ni de téléphone physique. Une première exécution avait déjà produit le panneau et les 10 lancements mais échouait après impression dans le script de rapport (variable réutilisée) ; corrigé dans le banc, CI finale verte.

Ne pas transformer ce résultat en note de qualité scientifique ou en garantie chez de vrais sportifs. Prochaine mesure structurelle utile : comparateur à historisation identique, priorités/repères fixes et verdict biomécanique explicite sur les compléments avant d'annoncer un gain de variété longitudinale.
