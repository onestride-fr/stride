# Coach Salle CH17 · Mollets et adducteurs : ne pas laisser une progression locale toujours de côté

**QA seulement, revue GPT à faire.** Branche `qa/coach-r269-ch17-lower-accessories`. Base Démo r269 `be390d5e9b5de5eb9afde8d5d1847ebf3c4be8bf`. Premier delta [29d6ffe et son dossier](https://github.com/onestride-fr/stride/blob/6bd00f05728a434af8354f2662da0a15e4c5b27a/ops/qa/ch17-r269-progression-portfolio/HANDOFF.md), puis `ops/qa/ch17-r269-lower-accessories/rotate.py` exact `6346ef4adc0af3f6bae5b8852ec50ece2ad9c4cb`. Appliquer uniquement la seconde capsule si le premier delta est déjà présent ; les deux sur r269 stock. Aucun remplacement d’HTML entier, fichier produit ou modification de version dans la branche.

| Artefact | SHA-256 |
|---|---|
| HTML build du premier candidat (témoin A) | `1674c5fa1392dc7a7cbea3d91b9398ae179e827750610d5f92a61e4628ee7313` |
| HTML source du candidat cumulatif | `48080aad31644bbf2079ac12a37c15ea904eb8de1bf84403ab5b6390f83df0b2` |
| HTML build du candidat cumulatif (témoin B) | `7142d6be5af478ec6162ccd4df7dae29d03b6549238e6ff2bf9326db0a627c29` |

## Modification

Le premier candidat pouvait juger une progression mollets ou adducteurs recevable, mais les mouvements prioritaires occupaient toujours la place disponible. En phase progression uniquement, ces deux accessoires déjà prescrits peuvent recevoir le même créneau facultatif après deux passages comparables où la suggestion avait été explicitement différée. On ne crée pas une seconde suggestion en changeant le premier élu ; pas de rotation devant une proposition de charge ou de récupération, et pas de déplacement d’un exercice. C’est un conseil de répétition à charge identique, ni changement de prescription ni insertion de mouvement.

Lorsqu’une ligne ultérieure annonçait un de ces exercices mais que les séries ont été enregistrées pour un autre sans événement de remplacement (ancien Journal), le Coach ne passe désormais plus par-dessus cette trace pour reprendre deux occurrences plus anciennes. La demande porte sur le type de machine confirmé dans cette salle, pas sur l’identité physique du poste, inconnue dans le schéma.

## Recette native et résultats

[GitHub 50188144729, job 154778207907](https://github.com/onestride-fr/stride/actions/runs/50188144729/job/154778207907). Réemploi du banc natif multipériodes, témoins fictifs. L’inventaire et le programme normal prescrivent naturellement les deux exercices (sans ajouter d’exercice ni injecter d’historique). Même profil équilibré, 75 min / 4 jours, réparti sur 8 semaines ; deux bras de 24 séances réellement clôturées via les commandes de série et le bilan. Exercices dans le même ordre, doses, charges et séries enregistrées exactement égales entre les bras ; le Journal précédent reste octet pour octet inchangé lors de chaque clôture. À chaque fois, le prochain aperçu est ouvert via **Parcours → semaine → séance → Consignes**, et les deux nouveautés sont rendues dans le **Guide en séance** :

| Séance | Depuis le premier candidat | Candidat cumulatif |
|---|---|---|
| 18 | Hip Thrust : 10 rép. ciblées | Mollets debout : 12 rép. facultatives |
| 20 | Presse : 10 rép. ciblées | Adducteurs : 12 rép. facultatives |

Pas de hausse imposée ni amorce de nouvelles charges. Une reprise réelle hors-ligne par bras avec service worker contrôlant le document, programme/Journal/actif inchangés. Au retour après longue interruption, pas de suggestion positive héritée sur ces deux exercices. Contre-épreuves distinctes injectées **dans une copie temporaire des véritables lignes locales** pour les mollets : partiel et BONUS → maintien ; autre exercice/machine enregistrée à la place, ancien cycle ou derniers relevés hors de la fenêtre (dates décalées de 25 jours) → aucune recommandation positive. Le test du remplacement sans événement échouait sur la première capsule de rotation (récupérait un repère plus ancien), et réussit avec le second garde.

Safety, REC‑001 (141 + 5), RESET‑001 (45), BONUS‑001 verts dans les deux bras. Exécuter la recette avant intégration si GPT assemble d’autres lots : pas de fusion, ni Lab, Démo, Officielle, CH16, lecteur/écrivain modifiés. Pas d'appareil physique, validation sportive transversale ni chapitre terminé revendiqués.