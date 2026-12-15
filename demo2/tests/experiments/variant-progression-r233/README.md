# Variante d’exercice : prototype de règle, hors application

Rejouer avec `node policy.test.cjs /chemin/vers/index-r233.html`. Le test vérifie l’empreinte r233. Aucun import de ce module depuis l’application et aucun exercice ajouté, activé ou illustré. Les références et les conditions qualitatives d’un vrai changement sont indépendantes des balises de niveau.

## Pourquoi un prototype séparé

- `equivalents` / `strideEquivalentFormat` de r233 cherchent un remplacement de même format et motif, principalement opportuniste (matériel, restrictions/occupation). Même motif musculaire ne signifie pas que le changement constitue un cran plus facile/difficile ; ex. un leg curl assis et couché, une barre et une machine.
- `performanceHistory` résume le travail par jour, charge, répétitions, séries, fatigue et ressenti ; il ne certifie ni la technique, ni l’amplitude, ni le tempo, ni les répétitions en réserve ou la hauteur d’appui. Il ne faut pas inventer ces observations à partir de « facile », « Débutant/Régulier/Expérimenté » ou du nombre de semaines. Les événements synthétiques plus riches de ce banc ne sont pas déjà collectés.
- Le niveau aide le Coach à choisir le plan de départ et à expliquer le mouvement, pas à déduire une compétence. En attendant de vraies observations, conserver le repère s’il est faisable ou appliquer le remplacement de sécurité déjà existant ; ce dernier n’est pas une progression.
- Une future proposition doit être ponctuelle et explicable, jamais automatique. Pas de modification d’une séance ouverte, aucun nouveau chrono, exercice, charge, séries, ni import du passé. Pas d’ajout de popups à la salle : si utile, étudier un choix facultatif dans l’aperçu d’une séance future.

## Données requises et graduations

- L’identité de la variante doit distinguer mouvement, objectif technique, matériel/réglage, unité, lieu confirmé, visuel à jour et restrictions. Déclarer explicitement chaque arête vérifiée ; une étude générale n’établit pas à elle seule une arête, un matériel similaire ne suffit pas.
- Deux dates locales distinctes avec le même exercice/réglage, prescription et objectif, travail principal terminé, sans adaptation, douleur ni hausse inhabituelle, réserve perçue et contrôle technique explicitement renseignés. Les deux dates, le plafond interne de 42 jours et la plage de réserve sont des gardes de prototype, **pas** des seuils cliniques ou une preuve de compétence. La date locale devra être calculée au moment de la saisie.
- Garder le travail futur classique si preuve, contexte, visuel ou équipement manque. La proposition ne transmet ni charge ni dose à une nouvelle variante. Maintenir les repères sans choix explicite. S’il y a deux propositions possibles non évaluées l’une contre l’autre, ne pas trancher arbitrairement.
- Pompes : des appuis mains sur box (30,48 ou 60,96 cm dans l’étude) et la variante à genoux produisaient moins de force verticale qu’au sol ; cela ne justifie pas une seule échelle « mur → banc → genoux → sol ». Les appuis dépendent de la hauteur et de la stabilité. Pas de passage forcé ; un rack/barre sur support doit être physiquement vérifié si envisagé. Étude force instantanée, 23 personnes récréativement entraînées, pas de suivi de blessure, de maîtrise ou d’efficacité long terme.
- Charnière / RDL : conserver le geste précis. Ne pas traiter une extension lombaire, un soulevé kettlebell du sol et un soulevé de terre roumain chargé comme des marches successives : matériel, amplitude, tonicité, consigne et contraintes changent. Étudier une consigne technique distincte et un visuel validé avant toute nouvelle proposition ; pas d’arête chargée activée.
- Familles couvertes structurellement par le banc (23 motifs trouvés dans r233) : poussées/tirages, charnière/extension, dominante genou, isolations bras/épaules, gainage/rotation, etc. Les bonnes arêtes doivent être étudiées famille par famille (p. ex. assistance traction : ne jamais transférer la charge en kg comme si c'était du lest ; le sac tenu d'un côté ou une posture unilatérale n'est pas automatiquement la progression d'un exercice bilatéral). Les exercices chronométrés, de mobilité ou cardio nécessitent un modèle de dose séparé. Le banc n'affirme pas avoir validé des transitions sportives réelles pour ces 23 motifs.

## Sources primaires et recommandations

- [ACSM 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/) : revue de revues sur des adultes en bonne santé, bénéfice possible sans progression perpétuelle, individualisation du stimulus et spécificité. Ne permet pas d'estimer la maîtrise technique individuelle ni de prescrire une séquence de variantes.
- [Ebben et al., 2011](https://pubmed.ncbi.nlm.nih.gov/21873902/) : étude comparative des forces verticales entre variantes ; limites plus haut.
- [IUSCA 2021](https://www.iusca.org/post/training-for-hypertrophy-position-stand-of-the-iusca-schoenfeld-et-al) : position pour sportifs sur l'hypertrophie, pas un protocole d'apprentissage des débutants. Diversifier avec un but, pas en substituant chaque repère au hasard.

Preuve Node (fictive, aucun navigateur, aucune charge réelle et aucune publication) :

```json
{
  "sha": "64ece3a462dbc27b19d5561b80fe63d16c7920780745e65ff4bd871aeed85023",
  "patterns": [
    "abduct",
    "adduct",
    "antiRotate",
    "calf",
    "core",
    "crunch",
    "curl",
    "fly",
    "hinge",
    "hipExt",
    "incline",
    "kick",
    "kneeExt",
    "kneeFlex",
    "lateral",
    "pullH",
    "pullV",
    "pullover",
    "pushH",
    "pushV",
    "rear",
    "squat",
    "tri"
  ],
  "patternCount": 23,
  "scopes": [
    "Salle",
    "Maison"
  ],
  "levelsRepresented": [
    "Débutant",
    "Régulier",
    "Expérimenté"
  ],
  "syntheticOffers": 138,
  "guardCases": 5244,
  "pushupFixtures": 6,
  "clinicalOutcomesTested": 0,
  "activation": false
}
```
