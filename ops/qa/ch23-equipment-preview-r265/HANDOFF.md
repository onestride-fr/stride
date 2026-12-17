# Coach 2.0 — Chapitre 23, lecture de l’inventaire en Salle

**QA seulement.** Le delta est limité à `strideEquipmentPreviewNote` dans l’aperçu Parcours et à une fonction de lecture d’inventaire utilisée seulement par cette vue. Il ne modifie ni la sélection des exercices, ni l’inventaire, ni le lecteur commun, ni les charges, ni le stockage, ni le programme. Aucun mouvement ou visuel ajouté et aucune édition modifiée.

## Défaut reproduit

[Stock r265](https://github.com/onestride-fr/stride/actions/runs/49966525086) : six parcours Chromium avec profils fictifs. Une fiche « développé épaules haltères » déclarée présente avec haltères, mais sans confirmation du banc, pouvait être prescrite sans avertissement. Un passage en salle provisoire pouvait retirer une Leg Press réellement pratiquée et déclarée absente ici, pour un Hack Squat déjà calculé par le moteur, mais ne montrait pas du tout le changement de matériel dans l’aperçu.

## Nouvel affichage

- Si une pièce nécessaire n’est pas confirmée, le nom de l’exercice et la pièce sont listés sous « Présumé disponible » ; confirmer le banc fait disparaître cette réserve. On distingue l’identité de la fiche et l’inventaire de ses pièces, sans modifier le contrat communal `exercisePresent`.
- « Déclaré absent » ne s’appuie que sur l’inventaire explicite du lieu actuel et l’exercice réellement pratiqué lors d’une séance précédente comparable du même programme. Les séances futures, simplement prévues ou partielles ne créent pas de faux repère. Le Hack Squat n’est nommé que s’il figure déjà dans la prescription et est confirmé, de même famille et de mêmes crédits ; on ne le présente pas comme une charge transférable.
- En l’absence de journal antérieur, aucun message ne prétend dire quel repère vient d’être remplacé. Cela couvre le cas de perte du banc avant le premier lancement : l’exercice incompatible disparaît de l’aperçu comme avant, aucun faux statut confirmé ni écriture sur le programme. Une disponibilité présumée ne bloque pas la séance. La vue Maison reste inchangée.

## Résultats, provenance et reprise

[7/7 sur la recette finale](https://github.com/onestride-fr/stride/actions/runs/49966751454), à `f17e2b02ada41ae8e202acb0fafc8c8c4f4b1ea0` : 63 parcours terminés par bras sur stock + 12 par bras sur la composition CH15. Plans, doses, estimations, familles, choix de salle strictement identiques avant/après. Les gels JSON confirment que l’aperçu n’a pas touché au programme, au Journal, à la séance active ou aux inventaires. Lancement, reprise native, clôture et annulation d’édition ont été rejoués. REC, RESET, BONUS et sécurité verts.

| Cas testé | Résultat visible |
|---|---|
| Banc seulement présumé puis témoin confirmé | Les trois Haut A nomment « Banc réglable » comme non confirmé. Quand confirmé, le développé reste planifié mais n’est plus étiqueté présumé. |
| Banc déclaré absent entre création et consultation suivante | Développé d’abord calculé, puis écarté comme sur le stock sans réécrire ni le plan enregistré ni le Journal. |
| Salle temporaire, 60 ou 35 min | Les créneaux 6 et 8 nomment la Leg Press absente et le Hack confirmé déjà prescrit. Au retour, la réserve sur la Leg Press disparaît. |
| Maison tapis | Les douze prescriptions et l’absence de ce bloc sont identiques. |
| CH15 exact | La même correction s’applique à l’HTML `6192f148` sans modifier la sélection existante. |

Reconstruction : depuis r265 commit `aa755d1f867e1552e5397082cbdd9b6f91a4ae11` (HTML `c0946665f3904760cc4aaa23e335083954ecc64b`), copier `demo2`, puis `python3 ops/qa/ch23-equipment-preview-r265/delta.py <copie>/index.html`. Résultat Git blob `50665542cdbe734e9e71d0cf8ef0e703c1f24515`, SHA256 `e8c29e92d966bfed8f8369f01518ae1d44229fceb9729b4044f3479840172ae5`. Sur la composition CH15 exacte `6192f148f4a65776516cc2a5c566c8ebf9f20591`, résultat Git blob `45ab93124b78b6093424e603d959bbf0e77e71a8`, SHA256 `23f1cb65d1b1cec3ee7710893e8b6a806fd6863bd985c08c6240d53d3ee2eb8b`. Le workflow répète cette greffe et vérifie les octets sources.

Limites : pas de test téléphone physique, paysage, PWA de ce delta ou matériel réel ; aucune promesse de disponibilité physique ou de poste libre. Rien n’est annoncé sur des variantes non inscrites dans le catalogue. Le remplacement pendant une séance commencée relève d’un autre lot ; le lecteur commun reste intact.
