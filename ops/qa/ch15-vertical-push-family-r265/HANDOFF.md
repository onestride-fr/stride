# CH15 — Développé épaules : variantes actives et repère pratiqué

QA-only, sur la composition exacte précédente `826f94021d600cd7dea43852286c2f4840e9e8a6`. Aucun changement lecteur, persistance, calendrier, bibliothèque active/illustrations ni CH16. Aucune intégration ou publication.

## Défaut retrouvé avant toute correction

[Trajectoires stock et composition précédente](https://github.com/onestride-fr/stride/actions/runs/49952947550). Deux mouvements actifs de la même famille `pushV`, deux poses vérifiées sur 5 packs, mais dans les deux profils avancés (Épaules + Jambes 3×75 et Muscle 4×75), le développé haltères local confirmé, avec deux séances historiques fictives injectées comme point de départ, était choisi **0/4** sur les seuls créneaux où la famille apparaissait. La machine supposée disponible était choisie **4/4**. Si on déclare la machine absente, le Coach proposait déjà le développé haltères **4/4**. Ce n’est ni un défaut d’activation, ni un motif pour faire deux mouvements verticaux le même jour, ni une progression automatique machine→haltères.

Le témoin débutant conserve l’option prévue (conditions entraînement et choix volontaire non inférés). Si le banc est effectivement déclaré absent, l’identifiant d’exercice peut apparaître dans l’inventaire mais `safeAvailable` renvoie faux : la présence de la fiche n’est pas une preuve d’éligibilité. Avec restriction de poussée, les deux mouvements restent exclus et des mouvements complémentaires compatibles existent.

## Portée proposée

`delta.py` applique uniquement le choix du mouvement et une explication d’aperçu. Autorisation étroite : même famille et crédits, profil adulte avancé familiarisé, deux journées vraiment terminées sur les haltères au même lieu, banc et haltères tous deux confirmés, machine seulement présumée et aucun repère local machine. Ni charge équivalente, ni ajout de série, ni nouveau niveau déclaré. La réallocation doit reproduire exactement les lignes attendues à identité près, sinon le stock est conservé. Une prévision lointaine ne garantit aucun matériel (variante seulement vérifiée au prochain lancement). 

## Résultats et reprise GPT

[Recette finale 9/9](https://github.com/onestride-fr/stride/actions/runs/49953730728), tête testée `103bf8677997028c2bd3e64bc96bffc5bc8397d5`. **124 clôtures réelles dans Chromium par bras** (deux bras), depuis Objectifs, aperçu Parcours, lancement, reprise et Journal, avec profils et charges fictifs. Les tests d’aperçu immédiat et de lancement vérifient les exercices plutôt que les titres. Les contrôles sécurité, REC, RESET, BONUS ont été rejoués par job.

| Cas | Projection précédente → candidat | Voisins exacts, à historique identique |
|---|---|---:|
| Épaules + Jambes 3×75 min, cycle complet 8 semaines | 8 Shoulder Press présumées → 8 développés haltères locaux | 64 |
| Muscle 4×75 min, 4 semaines | 4 → 4 sur Haut A | 28 |
| Épaules + Jambes 3×45 min, 4 semaines | 4 → 4 sur Haut A | 16 |
| Six contrôles | Aucun changement : débutant, machine confirmée, repère machine local, banc absent, restriction de poussée, machine réellement absente | Doses et liste strictement égales à la projection précédente |

Premier mouvement admissible : stock ne reprend aucune charge de la machine (0), candidat retrouve **uniquement** la charge fictive locale de 37 kg enregistrée pour ce mouvement. Le témoin inverse de machine déjà pratiquée garde ses propres 37 kg, sans sélection du développé haltères. Ni passage forcé à l’haltère ni exercice additionnel.

Reconstruction : partir du [rebuild composition CH15](https://github.com/onestride-fr/stride/blob/21105e747aeb3a287067aa76a21dc4d948d0dc2a/ops/qa/ch15-venue-reference-union-r265/HANDOFF.md), copier `/tmp/ch15-reference-union` pour travailler isolément, puis appliquer `python3 ops/qa/ch15-vertical-push-family-r265/delta.py <copie>/index.html`. Blob exact `d73d007511a8f5cf62d0e536a636f4f8d6b8f76d`, SHA256 `7e29bfba1c373332217610ce1364d824c0496cde52b6146ebf9b95ba08a57234`. Module de sélection inchangé. Premier essai de recette [49953257962](https://github.com/onestride-fr/stride/actions/runs/49953257962) rouge par faute de casse dans le banc Python, corrigée sans changement du blob produit.

La preuve PWA de la composition précédente ne valide pas cet ajout : pas de nouvel essai PWA de mise à jour ni téléphone physique, pas de programme réel, pas d’épreuve exhaustive avec archives corrompues. Les variantes inactives et leurs illustrations restent hors périmètre. Relire le point de greffe à l’allocation si assemblage avec un autre chapitre : aucune récupération de charge, aucune copie d’un bloc CH13/14/17 supplémentaire.
