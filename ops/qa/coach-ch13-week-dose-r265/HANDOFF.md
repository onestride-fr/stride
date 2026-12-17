# Coach 2.0 CH13 — Créneaux disponibles, musculation souhaitée, récupération libre

**Candidat d’explication et de comparaison, pas un nouveau moteur.** L’ancien aperçu A disait « fréquence » et listait les séances et récupérations, mais pas le nombre de jours contenant vraiment de la musculation. Ce défaut est constaté dans la [recette précédente](https://github.com/onestride-fr/stride/blob/1a2810f92da6e03e04a21a2058d44389c5b8c566/ops/qa/coach-ch13-tight-schedule-r265/HANDOFF.md) et dans le bras avant de la recette actuelle. La source commune ne change pas : le delta strict est `delta.json`, appliqué au seul HTML temporaire d’A. Revue indépendante GPT avant toute intégration.

- **Objectifs.** Le nombre de créneaux à disposition ne s’intitule plus « fréquence souhaitée » pour Salle. L’aperçu détaillé décompte les prescriptions actuelles : musculation avec au moins un mouvement de résistance dosé, récupération facultative conformément au programme, autres séances, et absence de proposition compatible. Un vélo seul ne compte pas comme musculation. Le comptage ne promet pas que tous les groupes cibles sont couverts : les avertissements existants sur les priorités restent visibles.
- **Comparer un souhait.** Sur une semaine complète de 5 créneaux et plus, on peut comparer le nombre de séances de musculation qu’on aimerait faire. Le résultat explique un écart et invite à vérifier une répartition différente lorsqu’elle est proposée, ou à garder des jours libres. C’est une comparaison temporaire en lecture seule : ni objectif, ni programme, ni stockage n’est écrit. Lorsque la semaine est déjà engagée, les comptes ne concernent que les créneaux restants et aucune comparaison avec un souhait de semaine entière n’est proposée.
- **Aide/FAQ et Parcours.** L’aide explique quoi faire si un jour saute. Le détail du prochain créneau indique sa nature, notamment « récupération facultative ». La passer utilise le mécanisme historique, sans entrée Journal. Les vrais plans ne changent pas, même en présence d’un sport déclaré. Pas de nouvelle logique médicale, de fatigue, de sport, de moteur d’exécution, de migration ou de format.

| Témoin | Pleine semaine affichée : musculation / récupération |
|---|---:|
| Fessiers et Pectoraux, 3 créneaux | 3 / 0 |
| Fessiers, 4 créneaux | 3 / 1 |
| Fessiers + rappel Haut / Force + Jambes, 5 créneaux | 3 / 2 |
| Fessiers 5 créneaux, plusieurs postes de jambes déclarés absents | 3 / 2 ; ne prouve pas une dose suffisante de jambes |
| Fessiers, 6 créneaux | 3 / 3 |
| Haut avancé, 6 créneaux | 4 / 2 |

[Recette exacte 3/3](https://github.com/onestride-fr/stride/actions/runs/49966602882), `c005362b89e6aa60bc641bf037b2b1a39c643a4f`, SHA HTML `b26c7fcd9f5e2170a53ee589509646eba148502e74a1ad6f13a159de88530ad4`. 8 profils fictifs en Objectifs et Aide/FAQ, dont un témoin matériel d’aperçu seul. Les 7 autres parcourent deux semaines par bras avant/après, **44 séances clôturées, 20 récupérations facultatives passées sans Journal, 14 reprises** par bras. Passage de 55 à 45 min en semaine engagée, rôles, jours, progression intacts ; exercices et doses (séries, répétitions, repos) exacts comparés séance par séance. Premier [essai rouge](https://github.com/onestride-fr/stride/actions/runs/49966367722/job/154013655015) : le comparateur déclenchait une réinitialisation générale d’Objectifs. Corrigé en isolant ses interactions locales, sans changer l’éditeur pour le reste.

Chromium uniquement, pas de test PWA/réseau demandé ni effectué, pas de vraie recette iOS. Le souhait n’est ni enregistré ni utilisé pour déclencher un nouveau moteur : cela nécessiterait un lot de programmation validé indépendamment. Le producteur B reste isolé et bloqué, aucun changement des jalons A/B, Codex, Lab, Démo ou Officielle.
