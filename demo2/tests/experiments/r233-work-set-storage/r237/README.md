# Démo r237 — validation expérimentale, sans publication

Source 9aae4f6db6785c8f57342263239c1b55cbe0659f. Index de la Démo publique 1.0.184 r237 téléchargé, SHA256 87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d. Index candidat local 88e22a9356daa727241a456ea4ecaeb8db4e487afe854491136d69d14ff9ed7b. Adaptation unique des épingles du prototype r236, code métier inchangé. Aucun changement de version, d’Officielle, de Lab, de backend ou de profil réel.

## Résultat natif Chromium

Depuis le bouton Valider la série, un refus simulé d’écriture canonique fait partir le repos sur le stock; le disque/prochain chargement restent à zéro alors que la file secondaire a été écrite. Le candidat ne rend aucun succès au refus, garde 27,5 kg et 9 reps, et effectue zéro écriture secondaire. Deux clics après suppression de la panne ne produisent qu’une série; un rechargement retrouve cette seule série puis une validation normale permet la deuxième.

Parité des 7 scénarios classiques : dernière série haut/bas, reprise après rechargement, passer un exercice, vélo chronométré (temps simulé), douleur et restriction. Exercices chronométrés, douleurs, reprise et fin de séance ne sont PAS couverts par ce garde lors d’un refus de stockage : seuls cas normaux testés. 3 refus d’écritures auxiliaires distinctes (file, inventaire et miroir) ne signalent pas comme perdue une série déjà écrite. Bascule UI entre deux profils fictifs et retour : historique du voisin et profil source intacts, ajout normal de strideGymConfirmed au profil voisin minimal identique stock et candidat.

Chromium local, viewport mobile, réseau externe bloqué et service worker neutralisé. Aucun appareil réel, système saturé réel, backend, partage ni synchronisation ne sont couverts. Les résultats restent sur la branche expérimentale.

## Rejeu

Préparer le même déploiement r237 dans BASE, utiliser une autre racine temporaire inscriptible et Chromium. Le script de correction refuse un HTML ambigu et les tests utilisent des épingles précises.

```sh
export QA_TMP_ROOT="$(mktemp -d)" CHROME_BIN=/chemin/chromium TZ=Europe/Paris
export NODE_PATH=/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules
H=87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d
C=88e22a9356daa727241a456ea4ecaeb8db4e487afe854491136d69d14ff9ed7b
mkdir "$QA_TMP_ROOT/candidate"
cp -a "$BASE/." "$QA_TMP_ROOT/candidate/"
rm "$QA_TMP_ROOT/candidate/index.html"
node draft.cjs "$BASE/index.html" > "$QA_TMP_ROOT/node.json"
node draft.cjs "$BASE/index.html" --emit-index > "$QA_TMP_ROOT/candidate/index.html"
node primary-button.cjs "$BASE" base "$H"
node primary-button.cjs "$QA_TMP_ROOT/candidate" candidate "$C"
node classic-gate.cjs "$BASE" base "$H" > "$QA_TMP_ROOT/base-classic.json"
node classic-gate.cjs "$QA_TMP_ROOT/candidate" candidate "$C" > "$QA_TMP_ROOT/candidate-classic.json"
node compare.cjs "$QA_TMP_ROOT/base-classic.json" "$QA_TMP_ROOT/candidate-classic.json"
```
