# Matrice de décision · C1

A désigne les conditions d'exclusivité de [la stratégie A](A.md). B01 à B22 désignent les [cas de lecture en mémoire](report.jsonl). Les liens antérieurs sont des preuves réutilisées. Une réussite de diagnostic ne valide aucun écrivain.

| Condition | Test ou témoin | Critère pour sortir du HOLD | État |
|---|---|---|---|
| Périmètre complet A1 | [Avant, pendant, après](../handoff/orders.jsonl) et [contre-modèle](exclusivity.jsonl) | Tous les chemins couverts, y compris client inconnu ou gelé | Échec r272 |
| Révocation A2 | Essayer une ancienne opération hors ligne, puis réveiller le document et restaurer une image ancienne | Rejet effectif à la persistance, même sans réseau, ancienne génération inutilisable | Réveil en échec, image non éprouvée |
| Frontière A3 | Écriture entre v1 et complete, puis contrôle de chaque branche | Aucune écriture acceptée au-delà de la coupure, toutes les opérations en vol justifiées | Échec historique |
| Preuve indépendante A4 | Invalider le témoin, le rejouer, inverser l'ordre des contrôles, faire revenir un client caché | Preuve opposable, non rejouable, refus si absente ou expirée | Non établie. Les 120 ordres restent théoriques |
| Continuité A5 et zéro perte | [Même empreinte finale](../decision/matrix.jsonl), B01, B11, B13, B16 et B17 | Toute occurrence connue vérifiable dans chaque origine et témoin antérieur pour l'exhaustivité | Fidélité des exemples seulement. Passé incomplet indécidable |
| Zéro écriture si preuve insuffisante | B01 à B22, y compris copies égales. [Repli précédent](../handoff/fallback.jsonl) | Aucune commande, aucune promotion, aucun appel de stockage | Zéro accès surveillé dans le comparateur. Ancien client hors contrôle |
| Zéro duplication et rejeu | B01, B07 et B08, [reçu isolé](../atomic/candidate.jsonl) | Même identité et contenu, une observation commune sans ajout. Contenu différent ou doublon interne, arrêt | Diagnostic établi, intégration non établie |
| Zéro mutation du voisin | B09 et B15, contrôle des entrées figées avant et après chaque cas | Aucun changement ni transfert de propriétaire, aucune divulgation de contenu voisin | Établi en mémoire. Perte observée avant capture |
| Programmée active ou interrompue | B02 et B03 | Conserver les statuts incompatibles. Aucune clôture ou reprise implicite | Refus logique, partielle programmée produit non admise |
| Ponctuelle complète ou interrompue | B04 et B18, [preuve Ponctuelle](../atomic/candidate.jsonl) | Ne jamais avancer automatiquement le programme, conserver les séries et la tentative | Diagnostic et témoin isolé uniquement |
| Partagée clôturée ou active | B05 et B20 | Établir le propriétaire, la provenance et les droits de chaque partie. Sinon isoler | Refus. Droits réels non vérifiés |
| RESET et identité inconnue | B06, B14, B19 et B22 | Ne pas ranimer une tentative révoquée ni confondre deux tentatives | Refus logique |
| Quota et crash | B10 et B11, [interruption réelle antérieure](../atomic/interrupt.jsonl) | Pièce manquante ou tronquée non utilisable. Aucun résidu présenté comme un succès | Modèle de panne, sans saturation matérielle |
| Restauration | B12 et B21 | Origines indépendantes, aucune collision de lignée, de tentative ou de voisin, aucun recul d'autorité | Refus logique. Aucune restauration exécutée |
| Retour de version | B13 et B22, [repli hors ligne](../handoff/fallback.jsonl) | Conserver les deux copies, interdire la réouverture d'un écrivain obsolète | Repli de lecture éprouvé précédemment, exclusivité non prouvée |

Les cas B vérifient aussi l'invariance du rapport au rejeu, à l'échange des entrées et à trois ordres d'horodatage, dont une égalité. Une observation unique peut provenir d'une autre pièce illisible. Elle ne suffit jamais à conclure qu'une séance a été effacée. Les marqueurs de panne ou restauration sont des entrées fictives. Aucune écriture, migration, panne de service ou bascule réelle n'a été provoquée.

## Contre-revue GPT · [traces G](report.jsonl)

| Cas | Observation contrôlée | Limite |
|---|---|---|
| G1 × 3 | Deux clôtures égales sans séries ni reçu. Format inconnu insuffisant, historical-v1 partiel, receipt-v2 rejeté | Formats du banc. Même SHAPE_ONLY ne valide aucun reçu |
| G2 × 3 | Contexte vide insuffisant. Liste vide sans témoin, témoin lié à une origine, référence, empreinte et compte nul au seul point initial, ou témoin incohérent | Aucun constat global de vide |
| G3 × 3 | Clé events répétée, échappée ou doublon imbriqué. JSON.parse interdit durant ces essais | Chaînes originales intactes en mémoire, longueur et SHA-256 UTF-16LE. Aucun archivage durable |
| G4 × 2 | Trois puis six pièces, dont origine inconnue, invalide, répétée ou sans référence. Un emplacement par pièce | Inventaire de ce qui est fourni uniquement |
| G5 | Original disponible et copie absente inventoriés séparément | Aucun remplacement implicite |
| [Maquette](browser.jsonl) | Deux colonnes, 320, 390 et 1280 px, détails consultables, zéro requête et aucune commande d'écriture | Chromium hors ligne sur document statique |
| [Origines](isolation.jsonl) | Clé historique modifiable et accès direct interdit à l'autre fenêtre | Gel non observé, autorité non établie |
| [Protocole](protocol.jsonl) | Identités, époque, RESET, import, reçu perdu ou en double, charge et ordre modifiés, recul de tête, rejeu | Lecture de faits supposés, aucune preuve transactionnelle |

Même avec flags=[] la qualification de chaque pièce reste distincte du comptage des observations communes. Toutes les conclusions portent la mention « exhaustivité inconnue / aucune autorité d’écriture ».
