# Coach Salle : expérience technique et station familière (QA r245)

**HOLD.** Prototype généré en mémoire ou sur loopback à partir du moteur exact Démo r245 `ef178ecee06c88b242951fcfde8aa0b4fcc9f4a9`. Aucun code produit modifié ni publié, et aucun compte/donnée réels. Ne pas fusionner.

## Résultats reproductibles

- Matrice r245 `49675149815` et répétition + Chrome natif `49675378412`, 3 240 cas fictifs pour chaque build.
- 34 substitutions : 24 poitrine (portage témoin r241), 10 tirage vertical à la poulie haute avec barre à la place du Lat Pulldown. Les deux mouvements du second cas sont des tirages verticaux bilatéraux, même famille et crédits. Une barre/accessoire isolé ne vaut pas confirmation du mouvement. Ni traction assistée ni tirage horizontal. Ce n'est pas une affirmation d'identité mécanique des machines.
- Conditions : salle et deux mouvements explicitement confirmés ; pratiquant Régulier/Avancé déclarant qu'il connaît la musculation, programme vierge, deux dernières tentatives terminées et comparables en six semaines, deux jours différents, même lieu et clé exacte, aucun ancien repère valide sur la machine remplacée. Aucune déduction par sexe, sport annoncé ou âge (garde adulte seulement). Zéro substitution en reprise/novice, équipement absent, autre salle, substitution dans l'historique, preuve incomplète, douleur, séance active ou projection future.
- Les doses détaillées, budget de minutes, ordre des autres exercices et profil avant prescription sont identiques. Le vrai bouton « C'est parti » puis le vrai Guide ont été ouverts sur trois profils fictifs dans Chrome. Le témoin familier a gardé 15 kg exactement du tirage à la poulie, jamais repris d'un autre poste et sans écrire de série ; un ancien repère Lat reste à 65 kg. Pour atteindre le Guide ciblé le curseur est explicitement placé par le banc, sans exercice validé. Aucun test réel d'effort, Safari, PWA ni téléphone physique.
- Blocage d'admission : sur les six créneaux inspectés le moteur r245 donne Lat aux séances 1/3/4/6. Le prototype donne poulie en séance 1 seulement, puis Lat aux séances 3/4/6 (2/5 restent bas du corps). Un choix automatique qui disparaît à la prochaine exposition est un mauvais « repère ». Le texte générique de phase de base « Apprends le mouvement » reste aussi à concilier avec le message de familiarité sans gonfler la dose. Lancer une séance fictive et calculer six aperçus n'est pas tester six séances achevées.

## Prochaine admission

Soit demander un choix explicite **ponctuel** avec le même poste et sans transfert de charge, soit persister un repère choisi et réellement validé par famille/programme/lieu, le relire dans Parcours et au lancement, réévaluer si le matériel ou une restriction change, conserver programme actif et ancien repère. Aucune activation tant qu'un rappel S3/S4 et le retour multisalle/ancien cache ne restent pas cohérents. Une substitution automatique sur seule déclaration reste exclue.

## Rejouer

`node demo2/tests/experiments/coach-station-skill-r245/matrix.cjs demo2`, puis suivre `.github/workflows/qa-station-r245.yml` pour les deux copies Chrome. Le moteur instrumenté exige `127.0.0.1`; les requêtes extérieures sont bloquées dans le banc.
