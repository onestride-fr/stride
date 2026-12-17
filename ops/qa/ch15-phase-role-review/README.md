# CH15 Salle — Compléments de phase, revue cumulative Dos / Jambes

**Candidat QA uniquement.** Aucun changement aux éditions, aucune PR/fusion/publication, aucune donnée réelle ou lecteur commun touché. La base de revue est [CH15 composé 7b9ef974](https://github.com/onestride-fr/stride/blob/7b9ef974d01ebb6edaaea59589495ee067216ab7/ops/qa/ch15-release-index-r265/HANDOFF.md), puis [variations Pecs/Fessiers et PWA exacte 544a0ced](https://github.com/onestride-fr/stride/blob/544a0ced6d4c654d7352ba3da6eaa86789b89b29/ops/qa/ch15-phase-review/README.md). [CH27 50655640](https://github.com/onestride-fr/stride/blob/5065564023ea39ee121da0aee87a47f66f5d4c08/ops/qa/ch27-review/README.md) mesurait aucune baisse de la répétition à froid.

### Empreintes et reconstruction

Dans un bac vierge, depuis `b8b2303cc9a5ff5fd506ed59372baac11267efdd`, suivre exactement [.github/workflows/qa-ch15-phase-role-extension.yml](https://github.com/onestride-fr/stride/blob/b8b2303cc9a5ff5fd506ed59372baac11267efdd/.github/workflows/qa-ch15-phase-role-extension.yml) : préparation CH15 avec références donneuses, copie, delta de phase Pecs/Fessiers, seconde copie, puis `ops/qa/ch15-phase-role-extension/delta.py`. Le comparateur est **Pecs/Fessiers déjà composé**, pas r265 seul. Blobs de sortie : HTML `e6f57d5c15694168b01f67cf25a46fc3fbc2735b`, module `688e6d9fcf473121bce0aa026ab18be119740846`, SW de copie `b7f898b68244aa6067f7961138d6011a87c3191f`. Seul le module ajoute deux règles; HTML/SW pointent sur le module version v4. La PWA v3 précédente ne qualifie pas automatiquement v4.

### Les deux rôles ajoutés

- **Dos** : Reverse Fly → Face Pull à la poulie, accessoires arrière d’épaule de même rôle et mêmes crédits dans ce moteur, mais trajectoire de tirage vers le visage plutôt qu’ouverture sur la machine. Il faut un vrai tirage principal confirmé et prévu avant cet accessoire ; aucun remplacement d’un repère dos.
- **Jambes** : mollets debout → assis, genoux fléchis, même rôle et format de prescription. Il faut un exercice de jambes principal confirmé avant le complément. Aucune substitution de la presse, de la flexion de genou ou d’un mouvement de hanche.

Conserve la règle de passage en phase et la preuve de séances comparables au même créneau, deux passages de pratique locale, matériel confirmé (ancien, nouveau et repère), illustration existante, aucune duplication, crédits et doses exacts. Le choix est écarté si une seule de ces preuves manque. Aucun nouveau mécanisme de charge ni de progression forcée. Pecs/Fessiers inchangés dans le code.

### Recettes reproductibles, pas une note sportive

| Preuve | Résultat |
|---|---|
| [Dos natif 3j, Salle A](https://github.com/onestride-fr/stride/actions/runs/49984012282/job/154071664864) | 4 départs/clôtures par bras à travers S4→S5. Au créneau index 14 (séance 15) : Reverse Fly seul → Face Pull, garde tirages horizontal/vertical, autres doses et budget strictement identiques à historique identique. |
| [Jambes natif 4j, Salle B](https://github.com/onestride-fr/stride/actions/runs/49984012282/job/154071665334) | 5 départs/clôtures par bras à travers S4→S5. Au créneau index 18 (séance 19) : mollets debout seuls → mollets assis, presse, leg curl et charnière/extension de hanche non réécrits. |
| [Matrice 144 à froid, six semaines](https://github.com/onestride-fr/stride/actions/runs/49984012282/job/154071665260) | Dos / Jambes / Épaules / Force × 3 niveaux × 2/3/4j × 45/75 min × deux inventaires. 2 592 créneaux joints valides par bras, zéro nouvelle liste ou dose ; répétition entière 2 160/2 160 et compléments 2 000/2 000 dans les deux variantes. |
| [Panneau chaud exact](https://github.com/onestride-fr/stride/actions/runs/49983799674/job/154070941745) | Mêmes 144 combinaisons de départ. Recalcul de l’aperçu du créneau S5 avec archives fictives comparables lorsqu’un ancien complément pertinent est trouvé. 0→40 admissions, 16 Dos et 24 Jambes. Seulement Régulier/Expérimenté, 3/4j, dans les deux budgets ; aucune à 2j, Débutant, Épaules ou Force. Pas une simulation de clôtures. |

Deux lieux **fictifs indépendants**, pas une démonstration du transfert de programme entre salles. Dans les deux chaînes : reprise réelle du lancement au passage en S5, ancien Journal inchangé, une progression à chaque clôture, aperçu et doses de lancement exacts; si on retire temporairement le matériel de la variante, le nouveau choix est absent et le programme/Journal reste intact. Première série affichée à 0 kg, et valeur 7 kg choisie dans la variante enregistrée dans sa seule entrée. Ni l’ancienne charge de 33 kg ni nouvelle cible de charge imposée. Les journaux plus anciens nécessaires à l’essai sont synthétiques; les départs, séries et nouvelles clôtures sont natifs. Sécurité, REC (141 + 5 branchements), RESET et BONUS passent sur les mêmes octets. Pas d’iPhone/Android, de PWA v4, de concurrence multiappareil, ni de preuve physiologique.

**À revoir avant intégration** : packaging et recette PWA/cache v4, et confirmation GPT. Ces résultats valident une variété de phase locale, y compris deux rôles non prioritaires au sens du repère, pas une variété obligatoire ni une diminution du taux à froid.
