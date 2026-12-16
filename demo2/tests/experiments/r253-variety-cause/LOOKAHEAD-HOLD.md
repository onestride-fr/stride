# Prévision des crédits à J+7 — r253, branche non déployée

Source r253 `83cf5fa25f8ee17d2749db8a1d8ac7fcc85d311f`. Code QA `91234c46a843dc5eb5703e054c3a79bd02973e72`, run [49733742046](https://github.com/onestride-fr/stride/actions/runs/49733742046), job 153205741562, HTML `14714bb01b8120f3fb14fb0a9dff6448aaee81f59b1625981c94e9a2a4b22726`, SW `d6e5eeee91242ea9d986694ab5bad3fd411855ebe1f3c65b41a8399bec9a31ae`. Débutant canonique, Fessiers + Haut, 3 × 75 sur lun/mer/ven. Deux paramètres d'inventaire, chacun comparé avant/après sur 5 semaines. 60 clôtures Chromium, 8 véritables reprises reload puis bouton d'accueil, état actif/Journal/programme préservé jusqu'au clic. 30 prescriptions appariées strictement inchangées.

Ancien candidat `9cd17b7` ajoutait une série de tirage vertical à J11 et faisait perdre deux séries de Pull-over à J14 (gain local, perte nette). Nouvelle décision QA réutilise le vrai allocateur à J+7−4h / exact / +4h avec deux mêmes contextes, ajoutant les crédits du jour stock aux deux comme réserve prudente et y ajoutant seulement la dose optionnelle côté candidat. Plan, détails et temps restants doivent être identiques, sinon aucune application. Aucune réécriture ou migration ; identité [programme, actif, historique] contrôlée. Ce n'est pas une machine à prévoir ce que fera un utilisateur avec un planning évolutif : les créneaux et réserves projetés sont hypothétiques, le test fait ensuite réellement les entraînements simulés.

- Inventaire normal : trois veto indépendants pour disparition de Pull-over dans les projections, préservation dans le vrai J14 et J11 stock.
- Pull-over déclaré absent : le vrai stock J14 a Tirage bras tendus, même famille. Trois veto pour sa disparition projetée, vrai J14 préservé. Aucun gain local promu dans ces deux contextes.
- Les prédictions pessimistes font entrer Dead Bug quand le tirage est perdu, alors que le contre-exemple réel ne l'insérait pas : on valide un **discriminateur de risque**, pas un simulateur exact indépendant de l'historique futur.
- Pas de mouvement ajouté depuis le seul fait que du temps reste disponible ; plafonds, santé, dose, charge et repères inchangés. Pas de tests d'appareil réel ni service de synchronisation, pas de preuve physiologique.

```json
[
 {
  "track": 0,
  "meta": {
   "focus": "glutes",
   "gear": "stock",
   "virtualDevice": "Chromium143",
   "naturalClosures": 15,
   "sha": "14714bb01b8120f3fb14fb0a9dff6448aaee81f59b1625981c94e9a2a4b22726"
  },
  "changes": [],
  "j11": [
   "bike",
   "press",
   "row",
   "shoulder",
   "curl",
   "pal"
  ],
  "j14": [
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
  "resumes": [
   5,
   11
  ]
 },
 {
  "track": 1,
  "meta": {
   "focus": "glutes",
   "gear": "neutral",
   "virtualDevice": "Chromium143",
   "naturalClosures": 15,
   "sha": "14714bb01b8120f3fb14fb0a9dff6448aaee81f59b1625981c94e9a2a4b22726"
  },
  "changes": [],
  "j11": [
   "bike",
   "press",
   "row",
   "shoulder",
   "curl",
   "pal"
  ],
  "j14": [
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
  "forecasts": [
   {
    "n": 11,
    "state": "veto",
    "diffs": [
     {
      "when": 1770213600000,
      "valid": true,
      "stable": false,
      "removed": [
       "pullover"
      ],
      "added": [
       "dead"
      ]
     },
     {
      "when": 1770228000000,
      "valid": true,
      "stable": false,
      "removed": [
       "pullover"
      ],
      "added": [
       "dead"
      ]
     },
     {
      "when": 1770242400000,
      "valid": true,
      "stable": false,
      "removed": [
       "pullover"
      ],
      "added": [
       "dead"
      ]
     }
    ]
   }
  ],
  "resumes": [
   5,
   11
  ]
 },
 {
  "track": 2,
  "meta": {
   "focus": "glutes",
   "gear": "stock",
   "virtualDevice": "Chromium143",
   "naturalClosures": 15,
   "sha": "14714bb01b8120f3fb14fb0a9dff6448aaee81f59b1625981c94e9a2a4b22726"
  },
  "changes": [],
  "j11": [
   "bike",
   "press",
   "row",
   "shoulder",
   "curl",
   "pal"
  ],
  "j14": [
   "bike",
   "press",
   "pec",
   "incline",
   "row",
   "lat",
   "straightpull",
   "shoulder",
   "curl",
   "tri",
   "pal"
  ],
  "resumes": [
   5,
   11
  ]
 },
 {
  "track": 3,
  "meta": {
   "focus": "glutes",
   "gear": "neutral",
   "virtualDevice": "Chromium143",
   "naturalClosures": 15,
   "sha": "14714bb01b8120f3fb14fb0a9dff6448aaee81f59b1625981c94e9a2a4b22726"
  },
  "changes": [],
  "j11": [
   "bike",
   "press",
   "row",
   "shoulder",
   "curl",
   "pal"
  ],
  "j14": [
   "bike",
   "press",
   "pec",
   "incline",
   "row",
   "lat",
   "straightpull",
   "shoulder",
   "curl",
   "tri",
   "pal"
  ],
  "forecasts": [
   {
    "n": 11,
    "state": "veto",
    "diffs": [
     {
      "when": 1770213600000,
      "valid": true,
      "stable": false,
      "removed": [
       "straightpull"
      ],
      "added": [
       "dead"
      ]
     },
     {
      "when": 1770228000000,
      "valid": true,
      "stable": false,
      "removed": [
       "straightpull"
      ],
      "added": [
       "dead"
      ]
     },
     {
      "when": 1770242400000,
      "valid": true,
      "stable": false,
      "removed": [
       "straightpull"
      ],
      "added": [
       "dead"
      ]
     }
    ]
   }
  ],
  "resumes": [
   5,
   11
  ]
 }
]
```
