# CH16 · admission r269 · HOLD

**Activation refusée.** Une validation r269 dans un ancien onglet réécrit le document de profils entier. Deux nouvelles entrées synthétiques disparaissent dans la source historique, dont celle du profil voisin. Leur copie isolée prise avant cette validation reste intacte. Aucune garantie pour une écriture survenue puis perdue entre deux captures.

## Reproduire

Depuis ce dossier avec Node 24, Playwright, Chromium Linux dans /usr/bin/chromium, Python 3, tar, Git et les objets be390d5e9b5de5eb9afde8d5d1847ebf3c4be8bf et 121894ca7ab66c1a539ff76697113ebc8abd8d5a disponibles localement.

```sh
node run.cjs
```

Le serveur écoute sur la boucle locale. Contexte Chromium vierge avec profil Test et voisin fictif. Voir [résultats JSONL](chromium.jsonl). Les dates des séances changent les empreintes à chaque passage. Le banc vérifie les égalités sur les octets et sur les objets, indépendamment des empreintes affichées.

La référence c1847c59 désigne le HTML construit par le catalogue, à partir de be390d5e. [build.cjs](build.cjs) vérifie les SHA-256 complets du HTML c1847c59… et du service worker 29d5de5a… après substitution du préfixe de cache. Ces références correspondent au témoin du [workflow de recette r269](https://github.com/onestride-fr/stride/blob/7d89a6c25112dac86c5e6d2b7e7915b081857c80/.github/workflows/qa-coach-salle-r269-fundamental-admission.yml). Pas de requête à la Démo. Le serveur garde les tests de l'archive comme fichiers locaux et utilise la racine locale au lieu du chemin public. Aucune modification des octets de l'ancien lecteur.

## Quelle copie fait foi ?

| Espace | Preuve | Limite |
|---|---|---|
| Source historique | Onglet r269 inchangé après prise de contrôle par le nouveau worker. Reprise pendant la capture puis validation à 10 kg après repli. | Peut toujours écraser les deux Journaux historiques. |
| Copies d'examen | IndexedDB dédiée. Ajout seul, transaction stricte. Capture des clés de profils, salles et modèles reconnues, plus fichier QA original à la restauration. | Aucun transfert d'autorité. Plusieurs clés localStorage ne forment pas une transaction. |
| Lecteur compatible | [Témoin r265 figé](../r265/README.md) avec révision, tentative, transaction par validation, clôture et refus des conflits. | Reste séparé. Aucune écriture de séance compatible n'est autorisée par la porte r269. |
| Reprise | Un doublon de clé provoque un véritable abandon IndexedDB. Rechargement hors ligne avant confirmation d'une restauration, puis nouvel examen du même fichier. | Une capture non confirmée par IndexedDB peut manquer. Le fichier reste indispensable. |
| Repli | Passage réel du worker historique au lecteur d'examen 10 puis 11. Les cinq copies survivent. Navigation hors ligne et requête non cachée en échec. | 11 réinstalle le même mode de lecture seule avec un nouveau cache. Aucun retour à un r265 ou r269 écrivain. |
| Association | Sauvegarde QA synthétique A1 à 8 kg, ordre dbrow, dbpress, dblateral et indices 2 et 0 conservés octet pour octet. | Aucun calcul d'indice, aucune promotion du fichier, aucune validation B1 sur r269. |

## Chronologie du contre-test

1. Après l'abandon transactionnel, une capture réussit. Même avec une source identique, la confirmation affiche WRITER_UNFENCED. La page refuse systématiquement l'activation.
2. Le banc suspend la deuxième capture après lecture et avant la transaction. L'ancien onglet valide sa reprise par le vrai bouton. La copie conserve les octets lus et la page signale SOURCE_CHANGED. Le rechargement ne réimporte rien.
3. Deux examens du même fichier encadrent une interruption. Pendant la seconde confirmation, une écriture concurrente injectée dans l'ancien onglet ajoute une entrée au Journal de Test et au voisin. La page refuse le changement et préserve les captures. Une cinquième capture fige aussi les deux nouvelles entrées.
4. Après repli, la vraie validation de série depuis le vieil onglet fait disparaître les deux entrées historiques. La page ne réécrit aucune clé. Les cinq captures restent strictement identiques après rechargement. Dans les traces, legacy donne la source initiale, la reprise, les deux ajouts et la perte. preserved doit correspondre aux indices 0, 0, 1, 1, 2 de cette liste.

Le refus repose sur l'absence de preuve d'exclusion. Ni un événement storage, ni une période calme, ni une liste ponctuelle de fenêtres ne garantissent qu'un ancien client ne reprendra pas. Les événements servent à signaler les divergences. L'écran reste bloqué même en leur absence.

## Repos et invariants

Les deux bancs d'origine échouent sur la fonction strideRestInsertSlots absente de leurs extractions. [rest.cjs](rest.cjs) les exécute d'abord tels quels, puis fabrique des copies diagnostiques temporaires avec les fonctions de la même base. Les tests d'origine restent intacts.

- **Actions de séance.** L'ancien appel fournit une chaîne. Le lecteur attend une liste de prescriptions fraîches et les revalide. Le faux rendu ignorait aussi le libellé de statut. Les 34 assertions passent avec les entrées et le rendu adaptés, refus de stockage compris.
- **Compléments.** L'attente de trois choix et les sélecteurs d'ajout immédiat sont historiques. Le code propose jusqu'à cinq familles distinctes, avec repli sur les muscles directement sollicités par le plan initial. Dans le jeu synthétique, legext cible les quadriceps déjà travaillés par leg. La durée initiale seule ne disqualifie plus un ajout volontaire. Le calcul restManualComplement maintient le plafond de dose, les exclusions et le facteur de récupération. Le diagnostic conserve les refus pour absence de dose, fatigue récente et matériel non confirmé. Les anciennes assertions DOM sont remplacées par le parcours Chromium, sans reprendre le compteur historique.
- **Navigateur stock.** En repos intra puis inter-exercices, ouverture de la galerie et sélection sans sauvegarde, confirmation explicite, position exacte, séries, charges, échéance du repos, programme et Journal inchangés. Une répétition est refusée. Avec toutes les alternatives temporairement indisponibles, un message apparaît et le profil ne change pas. Ces écarts relèvent des attentes des bancs dans les cas testés. Les règles de dose ne constituent pas une validation clinique.

REC-001, RESET, BONUS-001 et les séries supplémentaires sont rejoués sur la base exacte. Le [contrat de stockage Codex 2](../r265/README.md) et [ses preuves transactionnelles](../r265/chromium.jsonl) restent séparés au commit 72a7d1ce39b49487ec7b2d6f93deeec6fd0f89a3. Les [27 parcours Salle, Maison et Ponctuel](../../coach-16-r264/PARCOURS.md) sont des preuves du candidat 121894ca exclusivement.

## Limites pour GPT

Avant toute décision, prévoir une génération indépendante, l'arrêt vérifiable des anciennes écritures ou une résolution explicite des branches divergentes, la protection de chaque profil et une reprise idempotente par Journal et tentative. La simple fermeture demandée à l'utilisateur est insuffisante. Restent hors preuve la migration produit, l'éviction de la base, un crash matériel, les téléphones, l'installation autonome et la synchronisation cloud. L'archive locale de recette contient plusieurs profils fictifs et ne doit pas être distribuée comme export individuel.
