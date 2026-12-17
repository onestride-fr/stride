# Dossier GPT — chevauchement Parcours CH19/CH23

**Revue statique de sources exactes, pas de fusion, aucun déploiement, aucun nouveau test produit.** Base moteur Démo r265 `aa755d1f`. Installer les deltas produit après vérification sur la vraie tête ; ne pas fusionner globalement les arbres QA ou interpréter leur cache comme un nouveau build déployé.

## Chevauchement confirmé, à traiter explicitement

- `cce0763368f272a3ee916d36ecb37e4d13f70c49` (CH19, après `c9edab1b`) remplace une ligne du HTML Parcours contenant à la fois le message de fatigue externe et l’appel `strideEquipmentPreviewNote(spec)`. Son delta conditionne le message « effort externe / région » à `!future` et ajoute un encart contextuel dans la même fonction de vue ; les activités futures ne sont pas interprétées comme réalisées.
- Le [delta CH23 latéral](https://github.com/onestride-fr/stride/blob/f079b087793506262bb10e2aa6de0831f9430bac/ops/qa/ch23-lateral-venue-r265/delta.py) sur composition `45ab9312` exige l'appel plus riche `strideEquipmentPreviewNote(spec,p,future,equipmentPreviewTrace)`. Son contexte de calcul porte la trace en lecture seule jusqu'au même rendu. Réappliquer la ligne entière du CH19 par-dessus peut éliminer ces arguments ; ne pas déclarer les patchs de rendu indépendants.
- Garder **les deux comportements**, puis tester les deux en même temps sur le même build exact : créneau futur avec sport planifié sans faux effort, et aperçu d'une salle provisoire avec poste déclaré absent et alternative unilatérale confirmée (ou aucune alternative), retour vers salle d'origine et usage réel de la mention. Faux positif antécédent machine occupée à rejouer. Arbitrer l'ordre des notes plutôt que modifier le plan ; comparer matériel, série, charge locale, programme et Journal avant/après, puis PWA si candidat à intégration.

## Ce qui ne doit pas suivre par accident

La comparaison de l’arbre de `cce07633` contre la base Démo `aa755d1f` contient aussi `animation-lab/index.html` et `animation-lab/project-coach/progress.json` hérités de sa base chronologique. Les commits produit isolés CH19 sont deux modifications de `demo2/index.html`, pas une demande de déplacer ces fichiers Lab. Les comparaisons CH22 contiennent des workflows de recette ; garder ces harnais distincts de la décision de publication. Les six parcours PWA des trois versions CH22 ne lèvent pas le HOLD lecteur 35 × 5 contre 8–12.

Aucune assertion de compatibilité interversion ou de résolution automatique du conflit : ce dossier relie les diff exacts et le scénario à tester par GPT. Aucune modification du lecteur, du Lab, de la Démo ou de l’Officielle.
