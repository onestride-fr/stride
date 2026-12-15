# Retour au calme après reprise — paquet QA final, non publié

Entrée : Officielle **1.2.21 r81**, HEAD `b6f2c2d7b9e8cc79a61653bc2f8d8fc8ad563b6f` relu en lecture seule. La version, la révision, l’HTML et le SW de la racine publique ont été retéléchargés et comparés octet pour octet au stock. L’index r81 est `458c5a2f202912ccef1b2cb22893cf4d4d9685d3c3d886f848a5e8d976e5abe9`, le SW r81 `a7a65e320c434f82a631d9e7c6defb50d4697548d249b1ed4a49b0207cf9d2e3`. Rejeter une autre source. La reconstruction permet le retour exact à r81 avec les illustrations.

Sortie : **1.2.22 r82 provisoire**, index `b86cdc81066accb87ac7042b91594cbbe790818df73acad5ab8667af8116892f`, SW `2b77c3f61e177266d59266fcceffb09dc85ae19b494d2b8512e3e0c17c38c04e`. La recette gèle puis rematérialise f140e49 sans le modifier; seul son index varie. Stock → final : six chemins précis (`BUILD_REVISION`, `CHANGELOG.md`, `VERSION`, `index.html`, `release-history.json`, `sw.js`); 543 autres fichiers identiques, dont 492 WebP approuvés et le Coach stock. Media cache inchangé. Pas de modification main, Officielle, Lab, backend, données ni pipeline.

## Rejeu en racine neuve

Reconstituer la fixture exacte intégrale **549 fichiers** comme détaillé dans le README parent (assets du shell et 492 WebP, SHA des assets de chaque manifeste vérifiés). Fournir le dossier `R81` et une racine vide `D`. Exécuter depuis ce dossier QA :
```sh
D="$(mktemp -d)"
export QA_TMP_ROOT="$D" CHROME_BIN=/chemin/chromium TZ=Europe/Paris
bash rebuild.sh "$R81" "$D"
C=b86cdc81066accb87ac7042b91594cbbe790818df73acad5ab8667af8116892f
H=097285b0e6231cc786e6dc6b6a211815927e369b3f06090284a64cc21a478c5e
EXPECT_BASELINE=1 node ../packaged-native.cjs "$R81"
node ../packaged-native.cjs "$D/candidate" "$C"
node native-negative.cjs "$D/historical" candidate "$H"
node native-resumed.cjs "$D/candidate" candidate "$C"
node ../cache-rehearsal.cjs "$R81" "$D/candidate" "$D/verified-pins.json"
```
Rejeu complet réalisé dans une racine indépendante : mêmes SHA de résultats que lors de la validation, repères et sorties brutes dans proof.json. Le témoin historique doit rendre **Partiel** lorsque seul le retour au calme d’une archive Maison reste malgré quatre séries vérifiables. Ce défaut est corrigé : même trajet Journal → Reprendre → Passer cette phase → bilan rend **Terminée** quand les quatre séries de la même archive le prouvent. Si le programme n’avait pas avancé, le compteur avance exactement une fois (1→2). Rattrapage déjà comptabilisé : reste à 3. Cible principale non vérifiable : Partiel. Douleur : reprise refusée. Double clic sur le saut et le bilan : une ligne et un événement, conservés après recharge avec le profil témoin et les lignes voisines. Les chemins directs complet/partiel/annulé/sécurité restent vérifiés. Vrai SW r81→candidat→r81 : octets de chaque shell vérifiés, séance préservée, Journal/paliers intacts hors ligne après retour.

Non couvert : iPhone/Android physique, données réelles, sync, quotas distants, publication ou approbation. Ne pas publier sur cette base si 1.2.22/r82 est entre-temps attribuée ou si la prod ne correspond plus aux SHA. Rejouer après adaptation si nécessaire. Une autorisation explicite et séparée reste indispensable; n’inclut aucun Coach Salle ni autre changement.
