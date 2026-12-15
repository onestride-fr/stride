# Second paire de séries alternées — étude r237
Aucun code produit ajouté, aucune activation et aucun déploiement. Base expérimentale : `7ce899e903888acbff2ad9241e76a7e39345a14e`. HTML généré r237 `87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d`, SW `a8817fb672983fc5095c65267fc1618c4c424c583e7b63678d183765fe15e2ef`.

## Trajectoires qui existent déjà
`node second-pair-matrix.cjs /chemin/vers/demo2-construit-r237` vérifie le HTML, charge le vrai moteur et ses modules, et utilise exclusivement des salles/profils fictifs. 1 620 plans valides : niveau Expérimenté et profil déjà familier, trois objectifs compatibles avec le pilote (muscle, haut, équilibré), 2–4 séances/semaine, 30–120 min, deux moments du cycle, cinq inventaires explicites. Les résultats « budget » sont des présélections sur doses natives, pas des admissions ni des expériences avec de vrais sportifs. On ne déplace aucun exercice et on ne change aucune dose.

| Situation | Les deux | Adjacentes, dans l’ordre | Dose et première estimation compatibles |
|---|---:|---:|---:|
| Développé haltères → tirage haltère sur banc, témoin positif | 186 | 178 | 178 |
| Pompes TRX → tirage TRX, salle avec sangles confirmées | 188 | 180 | 180 |
| Pec Deck → Reverse Fly, salle complète | 10 | 8 | 8 |
| Pec Deck → Reverse Fly, salle restreinte | 42 | 0 | 0 |
| Développé double poulie → tirage unilatéral poulie, salle à câbles | 186 | 106 | 106 |

La paire TRX couvre une poussée et un tirage horizontaux (pas des stabilisateurs d’épaule indépendants). Exemple stock 30 min : vélo → pompes TRX → tirage TRX → presse à cuisses ; 3 × 8–12 et 90 s pour chacun des deux mouvements TRX, soit 18 min allouées aux deux. Le modèle conservateur préliminaire donne 13:45 en réservant 45 s dans **les deux directions**, en dehors des 90 s de récupération, et le retour classique si une transition dépasse 45 s ou demande un réajustement mal maîtrisé. Ajouter le reste planifié (12:00) donne 25:45, pas une durée réelle promise. Le prototype existant ne réserve pas actuellement un chrono autonome B→A : ne pas copier son résultat brut ni transformer une minuterie expirée en preuve que le poste est prêt.

## Pourquoi aucun deuxième couple n’est activable
- Le TRX est la piste la plus cohérente matériellement : deux mouvements sur les mêmes sangles fixées au même ancrage, si espace et réglages le permettent. L’inventaire sait confirmer `eq_trx`, pas identifier cet ancrage physique, les positions de pieds, la longueur ou l’espace. Ne jamais en déduire une station partagée libre. Même station et possibilité d’exécuter les deux positions sans modifier l’ancrage, choix explicite à chaque séance. Pas d’orientation différente implicite ni de gain affiché sans budget.
- Le contrôle de maîtrise du pilote requiert actuellement deux séances comparables, même salle et cycle, mêmes séries et répétitions, charge positive stable, bons retours et aucune alerte. Sur TRX, la difficulté varie avec l’inclinaison, le placement des pieds, la longueur et la configuration. Zéro kg n’est pas une preuve d’une résistance comparable ; des kg fictifs seraient trompeurs. Il faut une façon simple de consigner une position reproductible par mouvement et d’établir qu’elle correspond aux deux essais antérieurs du même contexte ; jusque-là, séries séparées.
- Pec Deck et Reverse Fly sont deux confirmations indépendantes dans l’inventaire et les réglages sont personnels par mouvement. Les illustrations montrent deux variantes d’orientation et de prises, pas une attestation d’une machine convertible. Une variante demande potentiellement de régler siège, poignées et bras. Même exclusion pour des poulies haute/basse, simple/double ou plusieurs accessoires individualisés : la seule proximité et même un type de matériel commun ne suffisent pas.
- Si le pilote TRX est repris, conserver le refus/retour classique, les séries déjà validées, le verrou sur la séance, chaque récupération complète et le calcul du budget restant incluant les transitions aller/retour. Exiger une preuve native de fin unique au Journal, ainsi que l’expérience réelle des réglages et de l’espace, avant toute proposition d’activation.
