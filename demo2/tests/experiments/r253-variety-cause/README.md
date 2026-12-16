# Variété Salle — r253, diagnostic J5/J11

Source produit exacte `83cf5fa25f8ee17d2749db8a1d8ac7fcc85d311f`. Établi avec le banc loopback et le workflow branché QA `384f2c924a5e8c87b0e3f43ebead562eaf03b12b`, run [49717141392](https://github.com/onestride-fr/stride/actions/runs/49717141392), job `153151538219`. SHA HTML instrumenté `a7ce297953992b08241f12e488269738f9e6adfe912d840d128e8a450632a5ab`, SW `d6e5eeee91242ea9d986694ab5bad3fd411855ebe1f3c65b41a8399bec9a31ae`. Les deux essais servent le même HTML, l’opt-in est absent au contrôle. 30 clôtures natives (2 trajectoires de cinq semaines), véritables Objectifs/Accepter, aperçu Parcours, démarrage, séries/repos et fin/Journal. Pas un téléphone physique ni une preuve d’effet physiologique.

Fiction Salle 75 min fessiers + haut, 3 séances/semaine. Les trois rappels suivants avaient facteur 1, aucune fatigue dure et aucun événement.

| Séance | Somme temporelle des mouvements | Pecs/Dos avant | Après stock | Variation |
|---|---:|---:|---:|---|
| J5 | 36 min | 6/6 | 8/8 | Aucun Pec Deck/incliné ni tirage vertical à remplacer |
| J8 | 66 min | 2/2 | 7/7 | Pec Deck → écarté poulie, 2×10–15, 75 s, 6 min |
| J11 | 36 min | 5/5 | 7/7 | Aucun Pec Deck/incliné ni tirage vertical à remplacer |

Somme = minutes de dose, pas durée observée en salle. Sur ce programme, le lissage de `strideGymTargetWeeklyCounts` ne peut ajuster que les fessiers (objectif direct), pas les muscles du rappel haut. Les crédits Pecs/Dos sont saturés J5, à 1 sous plafond J11. La première affectation de `strideSeriesBudget` requiert jusqu'à 2 séries pour un accessoire courant et ses compléments optionnels requièrent au moins 2 ; cela rend le J11 naturellement trop serré pour ajouter un accessoire pectoral/dos de ce type même avec du temps libre. Ne pas lire « 36 / 75 min » comme une limite liée à une réduction de récupération. Le test initial ne démontre pas encore quel filtre exclut chaque accessoire pris individuellement (pool/dose/temps), ni de réadaptation volontaire après début. Le candidat historique ne peut pas faire tourner un exercice dont la dose n'existe pas. Aucun changement produit.

Trace brute, issue du vrai clic de départ avant création de l'actif :

```json
[
 {
  "traceSession": 5,
  "trace": {
   "n": 5,
   "mins": 75,
   "date": "2026-01-14T18:00:00.000Z",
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
     "intensity": "Technique d’abord : choisis une charge facile à contrôler. Arrête la série si le geste se dégrade.",
     "techniqueGuidance": true
    },
    "row": {
     "sets": 2,
     "rest": 90,
     "reps": "8–12",
     "minutes": 6,
     "intensity": "Technique d’abord : garde la poitrine stable et ramène les coudes le long du corps, sans élan.",
     "techniqueGuidance": true
    },
    "shoulder": {
     "sets": 2,
     "rest": 90,
     "reps": "8–12",
     "minutes": 6,
     "intensity": "Technique d’abord : choisis une charge facile à contrôler. Arrête la série si le geste se dégrade.",
     "techniqueGuidance": true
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
    "chest": 6,
    "triceps": 5,
    "shoulders": 4.5,
    "back": 6,
    "biceps": 4,
    "core": 6,
    "glutes": 7,
    "quads": 4,
    "adductors": 4,
    "hamstrings": 4,
    "calves": 4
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
 },
 {
  "traceSession": 8,
  "trace": {
   "n": 8,
   "mins": 75,
   "date": "2026-01-21T18:00:00.000Z",
   "kind": "upperA",
   "plan": [
    "bike",
    "press",
    "row",
    "shoulder",
    "lat",
    "pec",
    "curl",
    "tri",
    "pal",
    "dead"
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
     "sets": 3,
     "rest": 90,
     "reps": "8–12",
     "minutes": 9,
     "intensity": "Garde 2–3 répétitions en réserve, sans dégrader la technique."
    },
    "row": {
     "sets": 3,
     "rest": 90,
     "reps": "8–12",
     "minutes": 9,
     "intensity": "Garde 2–3 répétitions en réserve, sans dégrader la technique."
    },
    "shoulder": {
     "sets": 2,
     "rest": 90,
     "reps": "8–12",
     "minutes": 6,
     "intensity": "Garde 2–3 répétitions en réserve, sans dégrader la technique."
    },
    "lat": {
     "sets": 2,
     "rest": 90,
     "reps": "8–12",
     "minutes": 6,
     "intensity": "Technique d’abord : ramène les coudes vers les côtes, puis laisse la barre remonter sous contrôle.",
     "techniqueGuidance": true
    },
    "pec": {
     "sets": 2,
     "rest": 75,
     "reps": "10–15",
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
    "tri": {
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
    },
    "dead": {
     "sets": 2,
     "rest": 75,
     "reps": "6–8 par côté",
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
    "chest": 2,
    "triceps": 2,
    "shoulders": 3.5,
    "back": 2,
    "biceps": 3,
    "core": 4,
    "glutes": 8,
    "quads": 8,
    "adductors": 4,
    "hamstrings": 4,
    "calves": 4
   },
   "credits": {
    "chest": 5,
    "triceps": 4.5,
    "shoulders": 4.25,
    "back": 5,
    "biceps": 4.5,
    "core": 4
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
 },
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
```
