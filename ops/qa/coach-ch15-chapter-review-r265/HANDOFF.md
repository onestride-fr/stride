# Coach 2.0 — CH15, dossier unique pour revue GPT

**Un paquet de recette, pas une intégration.** Branche `qa/coach-ch15-chapter-review-r265`, base publique r265 `aa755d1f867e1552e5397082cbdd9b6f91a4ae11`. Aucune modification versionnée dans `demo2/`, ni cache, lecteur, Lab, données réelles, déploiement ou Officielle. Le candidat est assemblé à la volée dans un répertoire de test : HTML Git `a6112d54717a5653c293c0b36b17b9247735a654`, SHA256 `0ecbbf51a5c977abd832b7898a2b35d82a7675e830006c0472da50b7fd51c2ea`, modules r265 inchangés. Ne pas fusionner la branche QA dans le produit.

## Sources et dépendances de revue

| Couche | Source fixe | Condition de compatibilité |
|---|---|---|
| Base r265, catalogue et lecteur en place | `aa755d1f867e1552e5397082cbdd9b6f91a4ae11` | Catalogue réellement actif, garde-fous Safety/REC/RESET/BONUS. |
| Résolveur matériel Salle, High Row | `80c5ef600d199549fba22c099918e8e6783593d3` | Substitution d'une horizontale présumée seulement, verticale confirmée distincte et aucun repère réellement suivi à déplacer. Tirage vertical machine/poulie haute conservé. |
| Charnière kettlebell | `9996f86d350f72709d3649e6baf8e92f5b899c1b`, **diff intégral contre r265** | Après vrai travail jambes A, deux pratiques admises dans la même salle, solde volume/temps. Ne pas cherry-picker le dernier petit correctif seul. |
| Dos et extension d’épaule | `ed4637dfce4286d7e3d17720b496de5af235dc86` | Rowing A réellement fait, même salle. Un Pullover B déjà acquis doit rester distinct d'une simple équivalence horizontale/verticale. |
| TRX Salle en remplacement de presse présumée | `194a83c6031860d8a90a6389c7b7d154ed3b6521` | Préserver la presse déjà pratiquée, ne transférer aucune charge machine. |
| Step-up Salle au lieu de presse présumée | `a3605addc4ac999c18e5a6ca9e7388758f2d257a` | Box exact confirmé, priorité fessiers, durée longue, mêmes séries/crédits, presse déjà suivie intacte. Pas de généralisation aux créneaux courts. |
| Repère pompes au mur Maison | `fd2eabc01222f2e23d6c354853bf8438a0d46f5c` | Après allocation, mêmes doses. Un deuxième haut choisit le TRX seulement si cette variante y a ses preuves; ne jamais déduire sa maîtrise à partir du mur. |

Construction testée dans `prepare.sh` : r265 → [patch fixe des quatre couches Salle](https://github.com/onestride-fr/stride/blob/2316dc2e949e76172d2bd129a4b9d8f63600e560/ops/qa/salle-r265-ch15-combined-native/composed.patch), vérifié par son blob `9af2f6c7478ddb8a9291bcac324874b202ab7495` → mur/TRX → High Row. L'ordre de construction est reproductible, sans dépendance de schéma. Logiquement, le résolveur matériel s'exécute avant l'allocation et les compléments Salle ; la décision mur/TRX intervient après allocation dans le chemin Maison seulement. La branche externe GPT `d0f4d997580efefc77729410f699080b1b9c9299` n'est **pas** incorporée. Elle remplace la section `rankedAccessory` aux lignes r265 4598–4603 qu'utilise aussi le delta Dos (dernier hunk 4601–4608). Reproducteur textuel : exporter `demo2/index.html` de `d0f4d997`, tenter `patch --dry-run --fuzz=0 -p1` avec le patch des quatre couches. Ne pas résoudre par écrasement ou par fuzz ; GPT doit préserver d'un côté la sélection/explication vérifiée des accessoires de `d0f4d997`, et de l'autre l'appel Dos sur le jeu de prescriptions final compatible. Rejouer les deux cas avant tout montage de publication. Ce recouvrement externe n'invalide pas le composé exact ci-dessus.

## Preuve à rejouer

| Banc en ligne sur paquet exact | Résultat comparé au stock |
|---|---|
| Salle 2 jours, 8 semaines | 16 TRX confirmés au lieu de presses présumées ; mêmes répétitions/repos sur 64 emplacements restants. |
| Salle 3 jours, Dos + jambes, 8 semaines | 8 extensions d'épaule B, rowing A repère conservé, travail direct/doses inchangés. |
| Salle 3 jours, fessiers + haut, 8 semaines | 12 step-ups au lieu d'une presse présumée, 202 autres prescriptions strictement inchangées. |
| Salle 3 jours, horizontale + poulie haute, 8 semaines | 16 High Rows confirmés au lieu d'un rowing présumé; la verticale reste distincte, 144 doses voisines strictement identiques. |
| Salle 4 jours, 8 semaines | Charnière complémentaire à la séance 4, 49→55 min; doses préexistantes et flexion de genou maintenues, 32 clôtures par bras. |
| Maison 2/3 jours, Débutant/Régulier | 3 repères mur débutant, 6 repères mur + 6 TRX B avec preuve de pratique, 12 repères mur lorsque l'expérience TRX est incomplète. Pas de hausse de séries ni changement de dose. |
| Salle 4, 5 et 6 créneaux, deux semaines | Respectivement 8 clôtures, 6 clôtures + 4 récupérations passées, 6 clôtures + 6 récupérations passées; 18 / 8 / 8 occurrences de travail jambes strictement inchangées, quatre substitutions valides dans chacun des cas. |


- [Matrice jour, 49937412882](https://github.com/onestride-fr/stride/actions/runs/49937412882) ; [preuve PWA corrigée, 49937587344](https://github.com/onestride-fr/stride/actions/runs/49937587344) ; [repères existants, 49937678574](https://github.com/onestride-fr/stride/actions/runs/49937678574) (presse, rowing, jambes 16 créneaux exacts) ; [ancien programme avec changement de confirmation inventaire, 49938115847](https://github.com/onestride-fr/stride/actions/runs/49938115847) (remonte et compare r265 puis composé uniquement après l'ancienne semaine, à la différence du premier montage non comparable).
- PWA : deux sessions installées dans de vrais contextes Chromium, r265 → paquet CH15 → r265. Preuve des octets HTML servis par le véritable worker, statuts CDP `activated/redundant` et rejet par transport direct et navigateur du probe hors cache. Reprise de la séance active sans mutation, travail/rest, validation et Journal, lancement suivant hors ligne puis retour r265 avec active et Journal inchangés. Un programme 4 jours a une fixture v1 historique explicitement reconstruite et un créneau récupération passé sans écrire le Journal. Le premier test v1 rouge créait en réalité un calendrier v2 ; correction **de la fixture seulement** et les deux parcours sont verts. Seules les clés de cache temporaires des deux paquets ont des noms de test. Les six décisions ne sont pas chacune testées dans un parcours PWA offline distinct.
- Créneaux : deux à six, programme, aperçus Parcours, première séance, reprises après rechargement, clôture et Journal ; 5/6 sont des **témoins** de compatibilité, pas une déclaration de soutien de nouvelles répartitions CH13. Les fixtures de matériel sont injectées dans des profils synthétiques, pas éditées tap par tap.
- Safety / REC-001 / RESET-001 / BONUS-001 réexécutés sur les arbres stock/composé. Les logiciels de séance, tableaux publics et journaux réels ne sont pas modifiés.

## Reste pour fermer vraiment le chapitre

**Priorité non couverte, cas natif confirmé.** [49937963026](https://github.com/onestride-fr/stride/actions/runs/49937963026) montre sur stock **et** composé qu'un programme Dos + jambes peut conserver ses séances haut lorsque l'inventaire retire tout exercice Dos, y compris la poulie unilatérale. Sur les quatre séances haut des deux semaines, le Coach propose pectoraux/épaules/bras, sans nommer le manque de Dos. Pas de régression de cette composition, mais le chapitre ne doit pas être considéré clos. Le parcours devrait annoncer « pas de tirage compatible », proposer l'alternative compatible et signaler que le Dos n'est pas couvert, sans blocage arbitraire ni faux exercice. L’ancienne première fixture ne retirait pas `cableone`; le témoin de ce dossier l'exclut explicitement.



- **Catalogue non actif** vérifié sur r265 : pompes sol, genoux, banc incliné et RDL barre. Des références RDL ne constituent pas une fiche active. Il faut fiches, format/variantes, mouvements distincts et visuels vérifiés par personnage avant activation. Ne pas compter mur/TRX, presse inclinée ou kettlebell comme équivalents de ces entrées absentes.
- Les familles connues dans les bancs sont échantillonnées (poussées/tirages, quadriceps, flexion genou/charnière, fessiers, accessoires). Reste à inventorier toutes les entrées actives, et cartographier réellement matériel confirmé/présumé/absent avec cycles, catalogue Maison et Salle, niveau, temps, restrictions et variété pertinente. Ne pas considérer un identifiant non atteint en test comme jamais sélectionné; ne pas pousser les substitutions aléatoires pour augmenter un taux.
- Revue croisée avec les autres chapitres, notamment variant guide/CH17, changement de lieu, et techniques avancées (Codex CH16) **non incluse**. Restaurations interappareils, appareils physiques, panne pendant élargissement du catalogue et anciennes configurations non représentées restent à tester. Aucun résultat simulé ne démontre la progression réelle d'un athlète.
