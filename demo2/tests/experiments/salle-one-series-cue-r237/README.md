# Salle r237 — progression d'une seule série et témoin indépendant Guide

Expériences **non publiées**, limitées à localhost et profils fictifs. Aucun changement au produit, main, Lab, Officielle, historiques ou charges réelles. Contrôle r237 1.0.184 / Coach 0.3.127 au pin `9aae4f6db6785c8f57342263239c1b55cbe0659f`. Source stock SHA256 `13e19577f875f485b16935aae3a646bfeb5420257bfed370dd9c57145256673e`, contrôle Pages exact `87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d`. Combinaison RAW `3df915804eca7e699fe90324d0af1b5121cff3077005af1535d259e017120b05`, HTML test combiné `699e516c161230b54961fa42b6f2b9e3564d1637050e7b88abfe8d040f075d72` et veto seul `146dd15ad1757fc7cf3bc30c34bf10062b2c63b26ae596557fc8e5ec2bcec684`. Non vérifiés contre r238 ou ultérieur.

## A — Consigne précise, pas de nouveau programme

Sur 2–3 séances, adulte Débutant ou Régulier qui déclare commencer/reprendre la musculation et une pratique sportive régulière. Après la première semaine et pas en bilan. Programme déjà commencé, station compatible et explicitement confirmée, deux séances terminées et tolérées du même programme depuis la dernière modification, même station, salle, dose, repos, charge, séries correctement numérotées, sans trace de saut/substitution ambiguë ni reprise de salle. Aucune augmentation sur une simple comparaison de chiffres : le moteur r237 doit déjà autoriser un conseil de répétitions, pas une hausse de charge. Même série unique moins avancée lors des deux passages; tentative éventuelle exactement +1 dans la fourchette actuelle. Les séries voisines ne sont pas prescrites à la baisse ni à la hausse. Ex. `[12,11,9]` deux fois → « essaie 10 sur la 3e série, même charge ». À 2 séries, le texte vise la 2e. Ne touche ni dose, ni poids prérempli, ni cadence. Un créneau manqué n'est pas une interruption par lui-même si deux séances comparables restent assez rapprochées; l'historique interrompu et l'absence prolongée ne donnent pas de nouvelle consigne.

Banc source : 108 trajectoires × 4/8/12 semaines × fréquence 2/3, 2 172 occasions (2 160 plans calculés présents), 359 conseils ciblés dont 51 dans les trajectoires avec un créneau manqué. Zéro modification de mouvement, dose ou validité versus stock, et aucun conseil ciblé dans les 84 créneaux volontairement adverses. Le banc crée des journaux de test, pas une preuve d'amélioration physiologique. Le premier essai a révélé six faux positifs partiels quand l'exercice de tête changeait après une séance interrompue; le garde final refuse aussi une interruption plus récente du programme, indépendamment de l'exercice de tête.

## B — Témoin stock indépendant : un set signalé difficile

En Renforcement global, une séance active du Programme peut encore afficher le conseil générique « essaie 10 » après avoir validé une série du Chest Press comme difficile. Capture du vrai bouton de validation et du Guide native. Le prototype **veto-only** remplace ce conseil générique par « Pas de hausse aujourd’hui : garde une marge confortable » seulement pour ce contexte et le même exercice touché. Il n'installe pas le ciblage de A. Un enregistrement fictif dur pour un exercice différent du même actif n'efface pas la consigne du Chest Press. Le moteur de dose, rappel de charge et journal sont inchangés. La variante A seule apporte le ciblage, avec son propre garde, mais ne répare pas le message stock générique après l'échec de ce garde. Les deux générateurs sont donc séparables.

## Reproduire
Démo r237 exacte dans trois dossiers isolés, chacun avec les actifs du même pin. Le runner Chromium confirme Parcours → vrai Démarrer → Guide; service worker désactivé sur ce banc, pas de preuve de refresh natif ou hors ligne. 13 parcours par build (stock, A+B, B seul; 39 au total) dont preuves préremplissage 30 kg non changé, ancien poste différent ne réinjecte pas son poids, et six contrôles négatifs. Huit suites Coach Pages passées sur checkout intégral contre le combiné de test. Aucune validation sur téléphone réel.

```sh
node precision-stage.cjs CONTROL/index.html PRECISION/index.html --public-fixture
node combined-stage.cjs CONTROL/index.html COMBINED/index.html --public-fixture
node guide-veto-stage.cjs CONTROL/index.html VETO/index.html --public-fixture
node matrix.cjs RAW/demo2/index.html RAW/demo2 source-only
STRIDE_CHROMIUM=/path/to/chromium node native.cjs CONTROL
STRIDE_CASE=prototype STRIDE_CHROMIUM=/path/to/chromium node native.cjs COMBINED
STRIDE_CASE=prototype STRIDE_CHROMIUM=/path/to/chromium node veto-native.cjs VETO
```

Prochaine étape éventuelle : contrôler B seul sur la base Démo réellement approuvée et analyser la portée avant un transfert; A dépend des traces de provenance explicites et ne motive rien à partir d'un profil réel. Aucun passage automatique en production.
