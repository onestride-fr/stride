# Chapitre 15 — variantes accessoires Salle, base r264

**Candidat, pas de publication.** Une seule variante maximum et jamais le premier mouvement, une charge d’une autre machine, une série en plus ni une modification de semaine. L’allocation stock est réexécutée : chaque position, série, répétition, temps de repos et coût doit rester identique sauf l’identifiant de l’accessoire. Le Coach ne change pas un accessoire déjà établi sur ce créneau, mais maintient, lorsque les preuves le permettent, la variante déjà choisie. Le programme reste utilisable s’il n’y a pas de matériel compatible ou de preuve suffisante. Préparation et historique de preuves insuffisants => plan stock. Pas de nouvelle règle de récupération, de quota ou d’activation des techniques avancées.

## Intégration

- Chargement du module à la suite de stride-coach-aerobic.js ; une entrée de shell SW. Réserver un nouveau cache de version selon la procédure normale **au moment d’un éventuel bump**, pas sur cette branche de validation r264.
- Point de raccord : `coachPrescription`, après les replis débutant, pectoraux et fessiers, immédiatement avant la boucle de transformation des lignes en prescription. Conserver cette couture lors de la consolidation. Ne remplace pas l’interface, l’écriture des séries ni les règles REC-001, RESET-001 et BONUS-001.
- Les candidats sont des identifiants déjà présents dans le catalogue actif. Une illustration publiée est requise et aucun asset nouveau n’est introduit. Aucune charge n’est copiée du mouvement remplacé. Les mouvements composés et les rôles force/technique sont protégés. Sans restrictions, profil Salle adulte pratiquant, lieu et exercice confirmés, et selon une exposition réelle d’un jour de complément, pas suivant un indice de semaine aléatoire.
- Le test natif réemploie le parcours de validation des cycles r254 : deux semaines fictives, création, aperçu réellement affiché, lancement, rechargement actif, repos et clôture. CI compare au même r264, avec matériel confirmé, indisponible ou présumé. Les tests de politique ne sont pas un test observé d'entraînement humain.

## Référence négative

La branche de recherche précédente `7f57b5c` avait 19 cas de politique mais aucun effet natif (run 49832141380). Ce candidat ne réutilise pas la règle mollets, ni une exigence de presse à cuisses pour permettre une variante bras/pectoraux. Un écart affiché et persistant dans le vrai parcours avec les mêmes doses, et des témoins négatifs, est obligatoire avant revue de livraison. Les logements de cycle non encore amorcés en calendrier montrent le stock tant que leur exposition préalable est inconnue ; aucun changement garanti à l’utilisateur.

Deux profils complémentaires sont vérifiés en isolant les destinations : Pectoraux / poulie et Haut du corps / haltères. La charge fictive du poste d’origine est 20 kg ; celle du nouvel accessoire est 12 kg, ce qui vérifie que la saisie n’importe pas la charge du mouvement remplacé.

Correction du témoin Pectoraux : r264 place parfois Pec Deck dans le catalogue des compléments de durée et non dans la liste principale, bien qu’il apparaisse dans la prescription finale. Le raccord remplace le candidat dans la **même** liste que le mouvement initial, en conservant ses limites d’accessoires ; il ne le promeut pas au rang d’un repère et rejette tout écart d’ordre ou de dose.
