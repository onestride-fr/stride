# Chapitre 16 · Techniques avancées · Démo 1.0.211 r264

Branche coach/advanced-techniques-r264, base 069fcac5d1ec7ed644df526f5bf11ab5e498b2a8, moteur aba7e2154a88946897aed3ace4a0136cf199c7e1. Intégration dans cette branche uniquement. Le Lab affiche 41 %. La grille de phase 2 passe de 20 à **22/25 (88 %)**. Un point par critère démontré, zéro si incomplet. Ce score technique ne certifie aucune publication ou validation utilisateur. Les numéros de parcours renvoient à coach-biset-browser.cjs.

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
| 21 | Catalogue complet et asymétries | coach-techniques-r264-browser, 46–50 | 1 |
| 22 | Téléphone réel et arrière-plan | Émulation tactile uniquement | 0 |
| 23 | Restauration et conflits sur deux appareils | Deux contextes isolés et service simulé | 0 |
| 24 | Ancien client puis reprise hors ligne | HTML 6ffbdd2c, A1 enregistré, rechargement hors ligne sur le nouveau cache, reprise et validation de B1 | 1 |
| 25 | Maison et Ponctuel de la création au bilan pour chaque technique éligible | Démarrage natif, tempo sur 9 séries, bilan et Journal dans trois parcours. Autres méthodes non exhaustives | 0 |

## Développement et preuves

Portage ciblé sur le lecteur natif. strideRestartableSession distingue séance active et archive. strideRestartExerciseIndex cible le dernier mouvement pendant la transition. strideRestartSessionNow conserve les contrôles r264 et la protection contre le rejeu. REC-001 maintient les recommandations sans veto de fréquence. RESET-001 préserve le travail voisin ou rétablit le plan initial. BONUS-001 conserve les ajouts volontaires et la médiane basse. Les séries communes alternent puis le surplus se termine individuellement.

Les 45 parcours historiques et 13 supplémentaires passent. Les cas 46–49 couvrent 4+3, 2+4, 1+3 et 3+1. Les cas 50–58 vérifient ajouts, réinitialisations, annulation, ancien format, récupération, propositions et marqueurs du Journal. Le test coach-rest-complements charge les dépendances natives du sélecteur et vérifie choix périmé, doublons, trois insertions, minuteur et absence de mutation. L'ancien veto de durée est remplacé par le contrôle du conseil sur créneau court et du refus sans budget.

Sur 115 entrées, 13 110 couples ordonnés distincts examinés, 189 bisets et 3 294 supersets exécutés sur un tour avec contrôle de douleur, 9 627 exclus. Les 64 mouvements participants dépendent du profil et des prescriptions synthétiques. Le balayage ne démontre ni la pertinence de chaque exclusion ni tous les profils en interface. Contrôles tactiles en 320×568, 390×844, 844×390 et 640×360. Migration avec ancien HTML et ressources actuelles, distincte du test de mise à jour du cache r264, import en échec puis réussi et retour arrière. Horloges accélérées pour les phases minutées.

101/104 suites hors navigateur réussies et 9/9 suites navigateur réussies. En plus, quality-restore-cache passe avec attente explicite du service worker. SHA-256 du HTML en cache a3275fae8eb7120c4b7b9f94670a25d0be72059013c780a52d513722de2ab31f. Échecs reproduits sur la base pour busy-regression et coach-regression (extraction HTML) et goal-intent (window absent). Hors décompte, local-sharing-smoke utilise un chemin Unix et son adaptation temporaire ne retrouve pas la commande de partage attendue. Ces contrôles restent ouverts. Voir PREUVES.json pour le détail.

## Recette reproductible

Dans un espace de test isolé, utiliser Node 22, Playwright 1.56.1, Chrome dans CHROME_BIN et Edge pour le parcours biset. Depuis la racine du dépôt, exporter sans conversion de caractères le HTML de la phase 2 et extraire demo2 de la base dans stock264. Exemple en shell POSIX.

```sh
git show 6ffbdd2c36524f98ee560696b1e4cedad6eb1840:demo2/index.html > phase2.html
mkdir -p stock264
git archive 069fcac5d1ec7ed644df526f5bf11ab5e498b2a8 demo2 | tar xf - -C stock264 --strip-components=1
node demo2/tests/coach-biset-browser.cjs "$EDGE_BIN"
node demo2/tests/coach-techniques-r264-browser.cjs demo2 phase2.html
node demo2/tests/quality-restore-cache.cjs demo2 stock264 "$CHROME_BIN"
node demo2/tests/coach-rest-complements.cjs
```

## Recette humaine à effectuer

Utiliser une origine HTTPS privée dédiée, deux appareils A et B et un compte de recette vide. Consigner le SHA, les versions OS et navigateur, les dimensions, le sens de rotation, l'heure, les révisions et des captures anonymisées. Ne pas connecter le compte de production.

1. Sur A, ouvrir une séance programmée malgré un entraînement récent. Vérifier la disponibilité normale, les recommandations de récupération et l'absence de mutation du programme avant confirmation. Choisir une paire 4 + 3, consigner A1 et tourner l'écran. B1, charge et commandes doivent rester accessibles. Verrouiller puis réveiller après expiration de la pause. Vérifier l'absence de double décompte ou double validation.
2. Tester un poste B occupé, un remplacement puis une restriction simulée. A reste acquis. La restriction interdit le mouvement concerné. Sans restriction, compléter les tours puis la série isolée. Ajouter une série et un exercice pendant la récupération. Vérifier cinq choix quand disponibles, la catégorie et la médiane basse. Relancer un exercice puis la séance entière. Vérifier successivement la conservation de l'autre exercice puis le plan initial sans extras. Annuler le redémarrage sans créer d'entrée au Journal.
3. Après chargement en ligne, passer en mode avion entre A et B, fermer complètement puis rouvrir. Reprendre B une fois. Refaire pendant un rest-pause puis un drop set. Comparer pause restante, charges, répétitions, volume, Journal et progression avant et après reconnexion.
4. Synchroniser A après A1, restaurer sur B et vérifier B1 et les rangs. Isoler A du réseau. Valider B1 sur B, synchroniser puis tenter une sauvegarde concurrente depuis A. Refuser tout écrasement silencieux. Restaurer la version choisie sur les deux appareils. Terminer sur B puis contrôler sur A une seule séance, des volumes identiques et un seul avancement pour le programme. Inverser les rôles et vérifier aussi un redémarrage sans résurrection des séries supprimées.
5. Pour Maison programmée, Ponctuel Maison et Ponctuel Salle, passer par les écrans de création. Pour chaque méthode éligible, noter profil et matériel, accepter puis finir jusqu'au bilan. Refaire en refusant la méthode. Contrôler une entrée par séance et aucun avancement du programme en ponctuel. Documenter les exclusions et les écarts avant de créditer les critères ouverts.
