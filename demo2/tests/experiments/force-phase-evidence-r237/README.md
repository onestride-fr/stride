# Force Salle : alternance conditionnelle et cadence à 90 min, r237

Expérience hors app. Code r237 `9aae4f6db6785c8f57342263239c1b55cbe0659f`, source HTML SHA256 `13e19577f875f485b16935aae3a646bfeb5420257bfed370dd9c57145256673e`, contrôle natif exact HTML `87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d`, SW `a8817fb672983fc5095c65267fc1618c4c424c583e7b63678d183765fe15e2ef`. Le banc est dérivé du contrôle indépendant `bff4f36c1c037a2488fc2039091480223792b335` et n'écrit rien dans les profils, Démo, Officielle, Lab ou backend.

## Partie A — projection sans fabriquer de performance

La projection passe à l'allocateur r237 ses **crédits théoriques de séances**, datés selon les jours déclarés. Elle ne crée aucun poids, ressenti, RIR, historique, douleur ou réussite future. `forceCheck` valide la faisabilité standard et le rapport marque expressément la technique future « non confirmée ». La boucle de comparaison reste une autre simulation fictive, avec sets exécutés en haut des plages de test et poids constants, pas un résultat physiologique.

48 trajectoires × cycles nominaux 4/8/12 semaines, deux calendriers de 4 jours, 30/45/60/90 min, feedback absent ou explicite normal; 1 536 occasions de prescription, pas 1 536 séances terminées. 1 048 comparaisons d'identifiants de mouvements à dates égales dans les fenêtres projetées valides, tous identiques au déroulé comparé. Pas une preuve des futures séries/répétitions réelles ni une règle universelle. Aucun rôle spécial dans les 768 occasions sans feedback; 54 Force et 54 Technique au total avec feedback normal, performances comparables et conditions d'éligibilité respectées, exclusivement de 30 à 60 min dans ce banc. Aucun changement de dose ni d'exercice justifié par ces résultats seuls.

## Partie B — heures d'expiration du volume.

À 90 min les quatre premières séances sont possibles. La semaine suivante, au même jour et à la même heure, une partie du volume de la première séance figure encore dans les changements glissants de 7 jours. À 18h00, 18h19 et 18h20 (UTC), pression poitrine/triceps déjà 12/12, `volume_or_time`, plan vide. À 18h21, les logs synthétiques horodatés à H+20 sortent de la fenêtre; les crédits tombent à 6/6 et le plan redevient admissible. **21 min n'est pas un seuil de récupération**, juste le résultat du temps exact des enregistrements fictifs de cette fixture. Pas de diagnostic de fatigue, date garantie ni modification du calendrier.

En gardant les jours et l'heure et sans avancer un créneau bloqué, les deux calendriers demandent 19, 39, 59 visites pour achever 16, 32, 48 séances, soit 5, 10 et 15 semaines calendaires pour les programmes affichés de 4/8/12. La cause de l'écart est une fenêtre horaire et une densité de séance à 90 min, pas une obligation de « repos d'un jour ». Les séances 30/45/60 ne montrent pas ce phénomène dans les mêmes profils. Un algorithme ne doit pas déplacer la séance, relever un plafond, ou proposer une progression non méritée pour faire rentrer le calendrier prévu.

Chromium mobile émulé, distribution r237 exacte sous son vrai service worker : à H+0 et H+20 l'aperçu « Séance 5 · 90 min choisies » mélange le motif volume/durée; Démarrer propose 10 min de récupération (séance du programme explicitement encore à réaliser) ou la variante limitée si la personne se sent bien, sans mutation. À H+21 : aperçu ≈88 min, séance Upper A démarrée et terminée, 28 lignes Journal, créneau 4→5. Contrôles fictifs, réseau extérieur bloqué, aucun téléphone physique.

## Usage

```sh
TZ=UTC node four-day-matrix.cjs CONTROL/index.html CONTROL baseline
TZ=UTC node ninety-minute-calendar.cjs CONTROL/index.html CONTROL baseline
STRIDE_CHROMIUM=/path/to/chromium node ninety-minute-native.cjs CONTROL ninety-minute-native-fixtures.json
```

Décision : pas d'intégration ni de publication. Le banc révèle un défaut de transparence de cadence à l'expiration (pas une nécessité de forcer le volume). Une amélioration suivante peut expliquer clairement que le volume récent bloque l'allocation **maintenant** et que le créneau reste à faire, distinguer volume de temps quand prouvable, offrir une réévaluation facultative sans changer la date, et tester les frontières DST/fenêtre, inventaire, feedback et douleurs. Une indication de disponibilité future reste conditionnelle. Les gardes de sécurité et la neutralité des séances de récupération restent impératives.
