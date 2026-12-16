# Coach Salle • Chapitre 13 — Candidat cumulatif pour revue

Base **Démo 1.0.212 r265 / moteur 0.3.127** `aa755d1f867e1552e5397082cbdd9b6f91a4ae11`. Moteur candidat en branche `coach/salle-strategy-ch13-r265-pectoraux-window`, code final `1bb1fb4edea8aeb6960ef13b841fb9803db3c92f`. HTML Git `80c1e70946145ac7a28b98e4e579df88aebe0c1a`, SHA-256 `a600b6865ab8b51560df931518468fa537818a632913db352c18d0c0a97a4dc9`. Ne pas intégrer l'ancien calendrier français séparément : le candidat contient déjà son portage depuis 7689f267 et les trois négations elliptiques du contre-test GPT.

**Revue indépendante avant fusion.** Trois fichiers produit : `demo2/index.html` (choix Objectifs, priorités, déclaration de jours et durées), `demo2/stride-coach-weekdays.js` (langage contraint), `demo2/sw.js` (clé de précache du parseur v2 uniquement, pas de logique service worker). `delta.json` contient les remplacements exacts cumulés de l’HTML. Les 38 préimages séquentielles de `delta.json` ont été rejouées depuis le r265 exact, toutes uniques, résultat identique à l’HTML candidat. Les fichiers de recette seuls ne sont pas à publier. Ni moteur de séance, ni Guide, ni chapitre 16, ni Lab ou édition publique modifiés. Version r265 conservée volontairement pour recette, publication non faite.

| Critère CH13 | Résultat contrôlé |
|---|---|
| Full Body à 2 et 3 séances | Choix facultatif pour objectifs de renforcement compatibles. À 2, chaque séance des deux semaines travaille pectoraux et jambes en direct ; jours lun/jeu respectés. À 3, une sélection explicite remplace Haut/Bas/Haut par Full A/Full B/Full A. |
| Half Body à 4 | Option Haut/Bas (même famille, pas deux méthodes artificielles) : Haut A, Bas A, Haut B, Bas B pour Régulier/Expérimenté. Le choix automatique reste possible et conserve sa récupération facultative. Le premier profil à 4 avait 27 puis 29 séries jambes directes contre 15 puis 15 en automatique : un choix de stratégie, pas un gain universel. |
| PPL à 3 ou 6 | PPL3 préexistant. PPL6 proposé explicitement à un Expérimenté familier de la musculation, salle et repères confirmés, sans sport/endurance/épreuve/restriction de zone déclarés et à partir de 45 min pour le choix initial. Deux passages Poussées/Tirages/Jambes visibles A/B. Au profil contrôlé, presse gardée avec pecs/épaules/triceps A puis incliné/triceps B; tirage vertical + rowing gardés avec arrière d’épaule/curl A et face pull/preacher B; presse à jambes gardée avec ischios/hip/mollets A et ischios allongés/hip/extension B. Le moteur ne promet pas l'accessoire si non confirmé ou non sûr ; la durée ultérieure ajuste le travail sans réécrire la stratégie. |
| Split priorité à 5–6 | Trois créneaux de la priorité, deux de la zone complémentaire, plus récupération facultative au sixième. À cinq créneaux, l'inévitable paire de séances prioritaires successives A/B est placée sur le plus grand intervalle des jours déclarés, sans inventer les disponibilités. Test fessiers + haut confirme deux semaines à chaque fréquence et du travail ciblé réel. Pas de split expert automatique universel. |
| Budget par séance et objectifs croisés | Dans le témoin initial à 3, le secondaire Jambes reste programmé à 35 min (Débutant 10 séries directes contre 10 ; Expérimenté 9 contre 15). À 15 min, Débutant 4 séries quadriceps/ischios, Expérimenté 3 quadriceps. Au lieu de garantir toute la zone, Accueil et Parcours indiquent les muscles non directement ciblés et proposent de vérifier un créneau plus long, sans l’imposer. |
| Calendrier texte | Plages croissantes inclusives (lundi→vendredi), sans extrapoler les jours ; plages inversées, négations, alternatives et contradictions affichent une clarification. « mercredi pas possible », « mercredi impossible », « pas possible mercredi » clarifient seules et après une disponibilité positive, sans présélection ni écriture. Une proposition positive doit être explicitement sélectionnée puis enregistrée. |
| Programme déjà engagé | Une nouvelle organisation compatible attend la semaine suivante, aucun saut de séance ni mutation du Journal. Si objectif et rythme rendent le format incompatible, l’éditeur conserve le contexte et exige une alternative : le PPL six jours n’est ni remplacé par défaut, ni modifié par l’aperçu. Le scénario realiste aboutit à un nouveau Haut/Bas quatre jours, uniquement après choix explicite, avec l’ancien programme archivé et son Journal intact. |

## Preuves et limites

- [Candidat cumulatif](https://github.com/onestride-fr/stride/actions/runs/49889761239), Chromium isolé, profils fictifs : **42 clôtures**, **6 reprises**, **3 récupérations facultatives passées sans Journal**. Dont 5 clôtures sur le parcours calendrier et 11 phrases refusant toute interprétation automatique, 4 sur Full Body 2, 12 sur PPL6 et 10 chacune sur les spécialisations 5 et 6. Le parcours 6→4 compte une seule clôture (ancien programme), et vérifie à part le refus et la création de l’alternative.
- [Avant : 60 et 35 minutes](https://github.com/onestride-fr/stride/actions/runs/49886905106) et [avant : 15 minutes](https://github.com/onestride-fr/stride/actions/runs/49887212842) ; **36 clôtures** distinctes de celles du candidat.
- [Première tranche Full Body 3/Haut-Bas 4](https://github.com/onestride-fr/stride/actions/runs/49887927918) : **38 clôtures**, 6 reprises, 2 récupérations facultatives passées sans Journal, sur l’ancienne empreinte de cette même branche. Ce sont des preuves complémentaires, pas un total du dernier commit.
- Suites existantes : Safety, REC-001, RESET-001, BONUS-001, ainsi que corpus calendrier historique (18 formulations, 455 dates) et extension (77 assertions : 26 formulations, 49 plages, date et version). Le verbe négatif seul connu a volontairement changé de « non dit » vers « clarification, aucun jour ». Le contrôle de précache suit strictement v2.
- Recettes complémentaires ciblées : [même empreinte cumulée](https://github.com/onestride-fr/stride/actions/runs/49890214520) : **22 clôtures et 3 reprises**, six à la frontière Full Body, six à 15 min, dix en spécialisation Pectoraux à cinq jours (trois séances avec pectoraux et deux avec jambes en direct dans chaque semaine).

À faire en revue avant décision de chapitre : vérifier intégration avec autres lots r265, disponibilité sur navigateur réel et mise à jour de cache, plus prudence si le matériel change ou que l’utilisateur déclare un nouveau sport. Pas de preuve d’efficacité sur personnes réelles, pas de validation téléphone, pas de budget distinct enregistré par jour, pas de transfert automatique de volume ou de split expert générique. Les garde-fous médicaux, techniques et de récupération existants restent prioritaires ; augmenter une fréquence ou un nombre de séries n’est pas par lui-même un signe de meilleure qualité sportive.

### Rejouer

```sh
# Dans le checkout isolé du candidat. La recette de l'action préserve exactement index.html et sw.js
# après génération du catalogue ; les programmes fictifs restent en navigateur local.
node ops/qa/salle-strategy-plages-fr-r265/contract.cjs
for suite in coach-safety coach-recovery-advisory coach-reset-options coach-end-bonus-advisory; do
  node "demo2/tests/$suite.cjs"
done
export STRIDE_CHROMIUM="$(command -v google-chrome)"
python ops/qa/salle-strategy-plages-fr-r265/browser.py demo2 muscle-5 candidate
B=ops/qa/salle-pectoraux-r265/browser.py
python "$B" demo2 regular full2
python "$B" demo2 advanced ppl6
python "$B" demo2 regular split5
python "$B" demo2 advanced split6
python "$B" demo2 advanced conflict
python "$B" demo2 regular full-boundary
python "$B" demo2 beginner minimum
python "$B" demo2 regular split5-upper
```

Les vérifications nécessitent Playwright Python (version de recette 1.51.0), Chromium et le catalogue construit selon le workflow branch-only. La branche est un candidat de revue : aucune publication ni validation hiérarchique n’est sous-entendue.
