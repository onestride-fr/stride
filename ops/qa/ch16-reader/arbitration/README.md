# Journal C1 · arbitrage P0 · HOLD

**Je recommande à GPT de maintenir le refus d'activation et l'examen séparé des sources.** Le repli limite les actions du lecteur compatible. Il ne neutralise pas un ancien onglet. Aucune des deux stratégies ne prouve aujourd'hui une bascule sans perte. Référence de décision, revue GPT du 18 décembre à 22 h 47, Page commune séquence 739, section C1.

| Question | A · Exclusivité vérifiable | B · Refus et lecture seule |
|---|---|---|
| Où se décide une écriture ? | Au point de persistance, sous une barrière extérieure à tous les clients | Aucune commande d'écriture dans l'examen |
| Que devient r272 hors ligne ou suspendu ? | Son opération devrait être rejetée même sans coopération et après restauration. Ce contrôle manque sur localStorage. | Il peut encore écrire sa source. Une différence impose un nouvel examen, jamais une copie automatique. |
| Que garantit un accord entre copies ? | Rien sur les données perdues avant révocation | Seulement l'accord des éléments lus |
| Coût et limite | Nécessite une autorité capable de bloquer chaque chemin, y compris hors ligne. Aucun mécanisme démontré. | L'utilisateur ne peut pas poursuivre depuis ce lecteur. Les pièces non capturées restent inconnues. |
| Décision | Bloquée. Voir [conditions et tests de réfutation](A.md). | Retenir comme politique de refus. Aucune sauvegarde durable créée par cette étude. |

### Preuve minimale déjà disponible

Les [trois ordonnancements](../handoff/orders.jsonl) montrent un historique amputé accepté avant capture, une écriture r272 pendant la transaction et un retour après fermeture des onglets compatibles. Les [empreintes comparées](../decision/matrix.jsonl) montrent trois passés différents pour un même état final. Un client peut donc perdre 15 ou 24 lignes, avec ou sans perte voisine, sans que le dernier état permette de trancher. Les [reçus atomiques isolés](../atomic/candidate.jsonl) ne renseignent que leur propre génération. Aucun de ces essais n'a été rejoué.

### B · Procédure d'examen proposée sur papier

1. **Geler les décisions.** Signaler « Activation refusée. L'historique peut être incomplet. » Ne pas demander de fermer un onglet comme preuve. Ne pas effacer de cache, réinitialiser, importer ou relancer une ancienne version pour résoudre le conflit.
2. **Inventorier les pièces déjà disponibles.** Distinguer source historique, copie compatible, reçus, tentative active, marques RESET, sauvegardes et enveloppes partagées. Une pièce absente ou illisible reste inconnue. Le mandat actuel ne crée aucune archive durable.
3. **Exiger une copie brute indépendante pour chaque origine avant toute résolution.** Si cette collecte est autorisée ultérieurement, chaque pièce doit garder son identifiant d'origine, sa représentation exacte avant décodage, son format, sa longueur, son empreinte, son propriétaire et sa lignée vérifiables, sa révision et son parent s'ils existent. Prévoir des emplacements indépendants, protégés par profil, hors de portée des anciens clients et de la restauration examinée. Relire et comparer chaque copie à sa source. Conserver aussi les pièces en erreur. Même empreinte ne signifie pas même origine. Si la source bouge, si la copie est tronquée, si la provenance ou l'indépendance manque, arrêter. Ne jamais remplacer une pièce précédente.
4. **Établir un relevé sans fusion.** Grouper par propriétaire, lignée, séance et tentative. Présenter pour chaque ligne les origines, les écarts de séries, statut, programme et reçu. Isoler le voisin et les droits du partage. Deux occurrences identiques restent deux preuves d'une même observation, sans ajouter de séance. Un horodatage sert à contextualiser, jamais à choisir. Aucun rang ou indice de déplacement absent n'est déduit.
5. **Soumettre les divergences.** Pour chaque dossier, présenter les options « conserver séparément », « demander une pièce indépendante » ou « consigner une préférence à examiner ». Exiger une justification liée à la tentative, à son reçu et au parent, et la validation du propriétaire concerné. Une préférence ne permet ni de reprendre ni de supprimer. En cas de doute, garder les versions concurrentes. La procédure s'arrête avant toute application. Une résolution future requerrait un mandat distinct et les preuves de la matrice.
6. **Retour.** Rester sur le dernier lecteur compatible de consultation vérifié. Si la lecture est impossible, signaler l'indisponibilité sans afficher zéro séance. Préserver les pièces, ne pas restaurer r272 comme écrivain. Si une nouvelle branche apparaît, suspendre la décision précédente et rouvrir l'examen.

### Preuves de sortie et limites

[Matrice condition par condition](MATRICE.md) · [Résultats A](exclusivity.jsonl) · [Résultats B](report.jsonl)

Depuis ce répertoire, Node 24 suffit. Les commandes affichent les résultats sur la sortie standard.

```sh
node exclusivity.cjs
node test.cjs
```

A est un contre-modèle conditionnel. B travaille sur des chaînes synthétiques figées, en mémoire uniquement. Le comparateur reçoit des copies avant analyse. Il n'a aucun chemin de sélection d'une version gagnante. Le test surveille les accès aux API listées dans test.cjs. Ce contrôle de code connu ne constitue pas une isolation de sécurité. Une copie de chaîne en mémoire ne démontre ni une sauvegarde indépendante durable ni une capture cohérente entre magasins. Les contrôles de fidélité concernent les unités UTF-16 du modèle. Aucun décodage de base produit ni validation de schéma réel.

**Arbitrage demandé.** GPT peut retenir B comme limite d'action et spécifier quelle autorité indépendante serait recevable pour A. Sans cette preuve, aucun passage à l'écriture. Sans témoin antérieur, aucune déclaration de complétude. Aucune contre-recette Démo 2.0.
