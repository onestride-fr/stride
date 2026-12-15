# Démo r236 — essai isolé de sauvegarde d’une série ordinaire

Ne pas publier cette branche. Base `b2b2bea11e7b53020045bdaf9f65fb7cd10964c4`.
HTML exact emballé/public Démo r236 : SHA-256 `316746d85371d7402c496e94766d5f23858485e3d2ee6134058dd3ab9939643f`.
HTML expérimental généré sur cette base : SHA-256 `d0fa8fdb9be43303e30d0eb0fa216d0fd9d4c0ad10878d25539a88c2fa1d5b22`.
La tentative précédente est `bc45c89ca7df437b641572129b39f894e962f266` (r234) ; les quatre ancrages de remplacement restent uniques sur r236. Seuls changent les épingles et l’archivage ; aucun fichier livré n’est remplacé par ce commit.

## Exécuté sur r236

Le banc Node utilise des fonctions prises directement de l’HTML et un stockage fictif. Sur le stock r236 lorsqu’une écriture canonique de série ordinaire échoue, l’état en mémoire avance d’une série et lance le repos, alors que le disque reste à zéro ; seule une écriture auxiliaire de file matériel apparaît. Sur le candidat, zéro en mémoire et sur disque, pas de repos, pas de file ni d’écriture secondaire, alerte de réessai sans nouveau rendu. Après retrait de la panne, deux appels enregistrent au total une série ; le profil témoin ne bouge pas. Les scénarios stockage inventaire/file/miroir confirment qu’une série canonique enregistrée n’est pas déclarée en échec. La succession valide ordinaire atteint deux séries sur les deux versions. Le résultat brut est dans `node-results.json`.

## À exécuter sur un environnement inscriptible avec Chromium

Le dossier BASE doit être un export **complet** de la vraie Démo r236 ; pas un index issu directement de la source sans sa transformation Pages. Les deux HTML doivent correspondre aux SHA ci-dessus. L’instrumentation de l’archive bloque le réseau externe et neutralise le service worker ; aucune donnée réelle, aucun service distant. Tester d’abord sur copie indépendante réversible.

```sh
export BASE=/chemin/vers/export-complet-r236
export QA_TMP_ROOT="$(mktemp -d)"
export CHROME_BIN=/chemin/vers/chrome-headless-shell
export NODE_PATH=/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules
H=316746d85371d7402c496e94766d5f23858485e3d2ee6134058dd3ab9939643f
C=d0fa8fdb9be43303e30d0eb0fa216d0fd9d4c0ad10878d25539a88c2fa1d5b22
mkdir "$QA_TMP_ROOT/candidate"
cp -a -- "$BASE/." "$QA_TMP_ROOT/candidate/"
# Ne pas garder un lien symbolique vers l’index original.
rm "$QA_TMP_ROOT/candidate/index.html"
node draft.cjs "$BASE/index.html" > "$QA_TMP_ROOT/node-results.json"
node draft.cjs "$BASE/index.html" --emit-index > "$QA_TMP_ROOT/candidate/index.html"
node primary-button.cjs "$BASE" base "$H"
node primary-button.cjs "$QA_TMP_ROOT/candidate" candidate "$C"
node classic-gate.cjs "$BASE" base "$H" > "$QA_TMP_ROOT/base-classic.json"
node classic-gate.cjs "$QA_TMP_ROOT/candidate" candidate "$C" > "$QA_TMP_ROOT/candidate-classic.json"
node compare.cjs "$QA_TMP_ROOT/base-classic.json" "$QA_TMP_ROOT/candidate-classic.json"
```

Le parcours navigateur n’a pas été rejoué ici : l’exécuteur était en lecture seule. La reprise et le double-tap sont attendus via bouton natif ; une identité fictive voisine préservée dans le banc ne démontre pas à elle seule une bascule native entre profils. Les branches douleur, minuteur, abandon et fin de séance sont des témoins de non-régression **en fonctionnement normal**, pas couvertes par ce garde lorsqu’un quota échoue. Pas de preuve iOS/Android physique, de saturation réelle ni de persistance/synchronisation distante.
