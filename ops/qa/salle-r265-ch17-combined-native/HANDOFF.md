# CH17 — recette Chromium native de la composition Salle r265, sans publication

[Recette 49929934143 : **5/5 réussis**](https://github.com/onestride-fr/stride/actions/runs/49929934143), commit QA `fde195e59d1d687d5e2789ea1a0413d44b1c5ce2`. Empreinte du blob HTML candidat : `f16bf7c6aeb6fd07dd034cb9d4f65b60598ab18c`. Reconstitution verrouillée, sans fusion : r265 `aa755d1f…` → patch composé `32453286…` (blob `bc978e36258ada016afa4a46495558edc1ded88e`) → patch kettlebell rebasé `e76d4533…`. Le module de variété et le worker sont les objets de la recette composée d'origine ; aucun changement produit ni version ni édition publique.

## Témoins isolés

- Kettlebell A/B : HTML `bc978e36…` comparé au candidat strict `f16bf7c6…`. Les accessoires fixes restent actifs dans les deux bras.
- Accessoires A/B : même candidat `f16bf7c6…`, comparé à ce même fichier où **seul** le jeu d'éligibilité Curl/Reverse Fly est neutralisé dans le témoin (`d66adb3f0d52983d37dd02faa914b33d01a7e1e6`). Kettlebell et tous les autres développements restent identiques dans les deux bras.

| Cas | Clôtures par bras | Cibles de répétition, cycle 1 / cycle 2, témoin → composé | Autres clés changées |
|---|---:|---|---|
| Biceps Curl, changement de salle entre cycles | 24 | 0 / 0 → 4 / 4 | Aucune |
| Reverse Fly, changement de salle entre cycles | 24 | 0 / 0 → 1 / 1 | Aucune |
| Élévations latérales, hors extension | 24 | 0 / 0 → 0 / 0 | Aucune |
| Soulevé de terre kettlebell, changement de salle | 16 | 0 / 0 → 1 / 1 | Aucune |
| Goblet Squat, dose longue comparable | 16 | 0 / 0 → 4 / 4 | Aucune |

**104 paires** de séances (208 clôtures fictives) ont les mêmes plans, séries, répétitions prescrites et repos ; les journaux accessoires appariés sont identiques. Conseils ailleurs inchangés dans les cinq essais. Les relances à l'ouverture d'un autre cycle ou lieu n'empruntent pas de conseil à l'ancien. Parcours effectivement traversés : aperçu, lancement, premières séries guidées, vraie reprise après actualisation, clôture et Journal. Pour les accessoires, 8 contre-épreuves d'historique par mouvement écartent les situations non comparables ; pour le kettlebell, 4 contre-épreuves via reprise réelle écartent variante/base erronée, autre lieu, conflit de douleur et matériel manquant. Safety, REC-001, RESET-001 et BONUS-001 réussis sur les trois paquets de chaque job.

Chromium, profils fictifs, horloge accélérée et service workers bloqués ; **pas** un test PWA/hors ligne, mobile physique ou déploiement. La preuve PWA est gérée séparément. Aucun artefact de production ou profil réel modifié.
