## Qualité : dernière semaine partielle (prototype isolé)

Le contrat précédent refuse une dernière semaine courte, même lorsque le nombre total de séances est fiable. Sur un total explicite, l’enveloppe limite les séances de la dernière semaine au nombre restant. Aucune séance fictive n’est ajoutée. Le déplacement reste limité à cette semaine ; séance terminée/en cours et semaine précédente protégées. Ne jamais déduire les dates si leur source historique est inconnue.

Exécution : `node check.cjs` (34 contrôles précédents), puis `node partial.cjs` (21 contrôles à 3/5/7 séances, deux créneaux à la fin). `previous.cjs` est le `calendar.cjs` du commit parent, copié pour la comparaison. Toujours sans intégration UI, transport, téléphone ni verrouillage production des anciens clients.
