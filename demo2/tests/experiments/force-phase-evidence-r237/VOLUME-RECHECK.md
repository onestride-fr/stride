# Prototype interface : diagnostic de volume confirmé, relecture sans lancement

Cette amélioration de **présentation** est distincte du moteur d'alternance. Le générateur `volume-recheck-raw-stage.cjs` vérifie le source r237 exact. L'option `--public-fixture` permet de répéter les mêmes ancrages sur l'HTML public exact r237 dans une copie de test. Rien de ce dossier n'est automatiquement chargé par l'app ni publié.

## Contrat
Uniquement actuel, Salle et stations confirmées, Force adultes expérimentés quatre séances, Upper A/B, aucun bloc contraire de santé/fatigue/événement, allocation normale vide `volume_or_time`. Le diagnostic tient durée, station, type de mouvement et sécurité fixes. On réexécute le vrai allocateur sur composés confirmés, d'abord avec les crédits actuels, puis sans ces crédits **dans une copie de diagnostic**. Il faut que la première n'ait aucune dose de deux séries et que la seconde en ait une. Cette seconde prescription n'est ni stockée, ni montrée, ni démarrée. Il n'y a aucun changement de limites, de calendrier ou d'état actif.

« Le volume déjà enregistré pour ces muscles atteint la limite prévue par le Coach pour ce créneau. La séance du programme reste à faire. » Bouton « Vérifier à nouveau » dans Parcours et le conseil de lancement. Il recalcule au moment de l'appui et affiche l'aperçu; ne lance jamais une séance. Garde propriétaire, programme, slot, dialogue, active. Aucun délai ni rééligibilité garantis.

## Validation
- Différentiel source r237, 16 trajectoires / 256 occasions (4 semaines, 30–90 min, deux calendriers, absence/présence du feedback): prescriptions, mouvements, rôles, validité, statut, reason et alternative **strictement identiques**. 12 explications, toutes seulement quand la séance est invalide pour `volume_or_time`. Zéro mutation, changement de durée ou écart de sécurité.
- Chromium mobile émulé, port loopback et requêtes externes bloquées. Contrôle public HTML `87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d`; prototype exact `08a6387353b48914bc57641367369cc85f406d8e340eba1135c185c3bc1aad44`; SW prototype à cache privé `664c82057af01ca2d9055d8caf18bc34e20e3332e092ebaf6db48388cde5f507`. 9 cas : limite à H et H+20, vrai lancement à H+21, douleur, fatigue, manque partiel, alerte médicale, aucune station, créneau 15 min. Les deux boutons recheck, dans le cas H, affichent à H+21 fictive ≈88 min et ne changent ni actif, ni journal, ni programme. Le vrai lancement distinct écrit 28 lignes et avance normalement. La restriction partielle laissant des composés confirmés peut bien obtenir le diagnostic, contrairement à l'absence de stations. Les symptômes de santé et les créneaux courts n'ont aucun texte ajouté dans les témoins vérifiés.
- Tests exacts r237 Force, rotation, phase complémentaire réussis. Le runner agrégé progression dépend des autres scripts du dépôt; essai sur miroir clairsemé arrêté au module manquant, et sûreté a exécuté 216 formulations avant de rencontrer une dépendance manquante. Test physique, vrai cycle de mise à jour Pages et suites complètes à refaire avant éventuelle publication.

```sh
# Dans une copie contrôlée, jamais sur la version de production :
node volume-recheck-raw-stage.cjs CONTROL/index.html STAGE/index.html --public-fixture
sed -i 's/stride-demo-current-v1.0.184-r237/stride-demo-current-v1.0.184-r237-volume-local-only/;s/stride-demo-illustrations-v7-1/stride-demo-illustrations-v7-1-volume-local-only/' STAGE/sw.js
STRIDE_CHROMIUM=/path/to/chromium node volume-recheck-native.cjs STAGE volume-recheck-native-fixtures.json
```

À intégrer seulement après contrôle indépendant sur la source Démo cible. Pas de patch de volume global ni avantage sportif affirmé. Ne pas changer l'Officielle, Lab ou profils.
