# Réserve de tirage vertical : échec d'admission par perte future

Source Démo r253 83cf5fa25f8ee17d2749db8a1d8ac7fcc85d311f. Prototype loopback non publié `e816f12e3ab79c71cb4b5721124384085c423ad3`. [Run 49729756938](https://github.com/onestride-fr/stride/actions/runs/49729756938), job `153192805302`, HTML `c7a269e87697ad9004b3c9c176d836950606a90484f9ef151c033c62ead823b6`, SW `d6e5eeee91242ea9d986694ab5bad3fd411855ebe1f3c65b41a8399bec9a31ae`. Fixture fictive, Débutant canonique asserté via `d.level`, fessiers + rappel Haut, Salle 75 min à trois créneaux. Deux trajectoires comparables de 15 clôtures, 4 vrais reload puis clic Reprendre à J5/J11 programme/Journal/actif intacts. Aperçu et doses natives concordent avant les 30 clôtures.

J5 : aucun changement, Dos à 8/8. J11 : réserve positive de 1×8–12 Tirage vertical, 90 s, 4 min de dose, crédits après proposition Dos 8/8 et Biceps 8/8, autres prescriptions intactes. J14 : stock conserve pull-over 2×10–15, 75 s ; le candidat le fait disparaître et n'augmente aucun autre mouvement. Au cumul J11/J14, Dos direct passe de 2+6=8 à 3+4=7 ; famille pull-over perdue. Les deux fenêtres sont à sept jours à heure planifiée, mais les dates de séries suivent l'heure de départ ; ne pas présumer que le tirage de réserve a expiré. Ce n'est pas une nouvelle équivalence, ni une preuve de progression, ni une hausse recommandée de charge.

VETO : la vérification restante instantanée ne suffit pas. Ne pas intégrer ni élargir. Une vraie stratégie doit réserver des crédits pour le prochain rappel confirmé/simuler son exécution dans le cas défavorable où le crédit supplémentaire n'a pas expiré, et conserver couverture et dose par rapport au témoin. Ne pas remplacer une prévision non vérifiable par une date déduite, modifier les limites, ni déplacer une séance. Aller au-delà demanderait moteur de planification qui respecte heure réelle, contraintes et générations de profils et un témoin positif indépendant. Aucun changement produit ni demande de publication.

Run 49729510474 : 30 clôtures / 0 différence, mais le HARNAIS n’avait pas transformé le « new » non canonique. Ne pas compter comme preuve Débutant ; corrigé et asserté dans le build ci-dessus.

Données exactes (stock J11/J14 puis candidat J11/J14, trace brute pré-départ J11) :

```json
{
 "short": [
  {
   "n": 11,
   "plan": [
    "bike",
    "press",
    "row",
    "shoulder",
    "curl",
    "pal"
   ],
   "setRepsRest": {
    "bike": [
     1,
     "",
     0
    ],
    "press": [
     2,
     "8–12",
     90
    ],
    "row": [
     2,
     "8–12",
     90
    ],
    "shoulder": [
     2,
     "8–12",
     90
    ],
    "curl": [
     2,
     "10–15",
     75
    ],
    "pal": [
     2,
     "8 par côté",
     75
    ]
   },
   "samePrescription": true,
   "muscles": {
    "bike": null,
    "press": "chest",
    "row": "back",
    "shoulder": "shoulders",
    "curl": "biceps",
    "pal": "core"
   }
  },
  {
   "n": 14,
   "plan": [
    "bike",
    "press",
    "pec",
    "incline",
    "row",
    "lat",
    "pullover",
    "shoulder",
    "curl",
    "tri",
    "pal"
   ],
   "setRepsRest": {
    "bike": [
     1,
     "",
     0
    ],
    "press": [
     2,
     "8–12",
     90
    ],
    "row": [
     2,
     "8–12",
     90
    ],
    "shoulder": [
     2,
     "8–12",
     90
    ],
    "lat": [
     2,
     "8–12",
     90
    ],
    "pec": [
     2,
     "10–15",
     75
    ],
    "curl": [
     2,
     "10–15",
     75
    ],
    "tri": [
     2,
     "10–15",
     75
    ],
    "pal": [
     2,
     "8 par côté",
     75
    ],
    "incline": [
     2,
     "8–12",
     90
    ],
    "pullover": [
     2,
     "10–15",
     75
    ]
   },
   "samePrescription": true,
   "muscles": {
    "bike": null,
    "press": "chest",
    "pec": "chest",
    "incline": "chest",
    "row": "back",
    "lat": "back",
    "pullover": "back",
    "shoulder": "shoulders",
    "curl": "biceps",
    "tri": "triceps",
    "pal": "core"
   }
  },
  {
   "n": 11,
   "plan": [
    "bike",
    "press",
    "row",
    "lat",
    "shoulder",
    "curl",
    "pal"
   ],
   "setRepsRest": {
    "bike": [
     1,
     "",
     0
    ],
    "press": [
     2,
     "8–12",
     90
    ],
    "row": [
     2,
     "8–12",
     90
    ],
    "shoulder": [
     2,
     "8–12",
     90
    ],
    "curl": [
     2,
     "10–15",
     75
    ],
    "pal": [
     2,
     "8 par côté",
     75
    ],
    "lat": [
     1,
     "8–12",
     90
    ]
   },
   "samePrescription": true,
   "muscles": {
    "bike": null,
    "press": "chest",
    "row": "back",
    "lat": "back",
    "shoulder": "shoulders",
    "curl": "biceps",
    "pal": "core"
   }
  },
  {
   "n": 14,
   "plan": [
    "bike",
    "press",
    "pec",
    "incline",
    "row",
    "lat",
    "shoulder",
    "curl",
    "tri",
    "pal"
   ],
   "setRepsRest": {
    "bike": [
     1,
     "",
     0
    ],
    "press": [
     2,
     "8–12",
     90
    ],
    "row": [
     2,
     "8–12",
     90
    ],
    "shoulder": [
     2,
     "8–12",
     90
    ],
    "lat": [
     2,
     "8–12",
     90
    ],
    "pec": [
     2,
     "10–15",
     75
    ],
    "curl": [
     2,
     "10–15",
     75
    ],
    "tri": [
     2,
     "10–15",
     75
    ],
    "pal": [
     2,
     "8 par côté",
     75
    ],
    "incline": [
     2,
     "8–12",
     90
    ]
   },
   "samePrescription": true,
   "muscles": {
    "bike": null,
    "press": "chest",
    "pec": "chest",
    "incline": "chest",
    "row": "back",
    "lat": "back",
    "shoulder": "shoulders",
    "curl": "biceps",
    "tri": "triceps",
    "pal": "core"
   }
  }
 ],
 "trace": [
  {
   "traceSession": 11,
   "trace": {
    "n": 11,
    "mins": 75,
    "date": "2026-01-28T18:00:00.000Z",
    "kind": "upperA",
    "plan": [
     "bike",
     "press",
     "row",
     "shoulder",
     "curl",
     "pal"
    ],
    "doses": {
     "bike": {
      "sets": 1,
      "rest": 0,
      "reps": "",
      "minutes": 6,
      "intensity": "Allure facile, respiration confortable."
     },
     "press": {
      "sets": 2,
      "rest": 90,
      "reps": "8–12",
      "minutes": 6,
      "intensity": "Garde 2–3 répétitions en réserve, sans dégrader la technique."
     },
     "row": {
      "sets": 2,
      "rest": 90,
      "reps": "8–12",
      "minutes": 6,
      "intensity": "Garde 2–3 répétitions en réserve, sans dégrader la technique."
     },
     "shoulder": {
      "sets": 2,
      "rest": 90,
      "reps": "8–12",
      "minutes": 6,
      "intensity": "Garde 2–3 répétitions en réserve, sans dégrader la technique."
     },
     "curl": {
      "sets": 2,
      "rest": 75,
      "reps": "10–15",
      "minutes": 6,
      "intensity": "Garde 2–3 répétitions en réserve, sans dégrader la technique."
     },
     "pal": {
      "sets": 2,
      "rest": 75,
      "reps": "8 par côté",
      "minutes": 6,
      "intensity": "Garde 2–3 répétitions en réserve, sans dégrader la technique."
     }
    },
    "duration": null,
    "supplemental": false,
    "factor": 1,
    "fatigue": false,
    "stage": "none",
    "raw": {
     "chest": 5,
     "triceps": 4.5,
     "shoulders": 4.25,
     "back": 5,
     "biceps": 4.5,
     "core": 6,
     "glutes": 7,
     "hamstrings": 4,
     "calves": 4,
     "adductors": 4,
     "quads": 4
    },
    "credits": {
     "chest": 2,
     "triceps": 2,
     "shoulders": 3.5,
     "back": 2,
     "biceps": 3,
     "core": 2
    },
    "limits": {
     "chest": 8,
     "triceps": 8,
     "shoulders": 8,
     "back": 8,
     "biceps": 8,
     "core": 8
    },
    "future": false,
    "eventMismatch": false
   }
  }
 ]
}
```
