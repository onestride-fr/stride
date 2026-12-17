# CH15 — Conserver un repère de poussée avec sa dose réellement connue

Expérience isolée QA. Le paquet CH15 lieu/sélecteur `01c1ca6dcfd0caa2a5fe2635a7d2be44b30a5eb0` ne contient pas cette modification et reste inchangé. Cette branche ne versionne pas `demo2/`, ni un nouveau fichier produit. `prepare.sh` du paquet précédent reconstruit ce point de départ ; le prototype précédent et `candidate.py` ne s’appliquent qu’à une copie temporaire.

## Cause vérifiée, choix du contrat

Le développement précédent préférait une presse présumée dès que toute réallocation de la poulie n’était pas identique. Le [traçage natif avant correction](https://github.com/onestride-fr/stride/actions/runs/49950391934) confirme dès S2 : la poulie déjà connue a bien deux jours comparables avec trois séries, mais l’allocateur demande quatre séries à la poulie **en supprimant la quatrième série de hip thrust**. Ce n’est pas une raison de perdre le mouvement ni de prendre la série à l’exercice voisin.

1. **Admission** : la double poulie horizontale ne devient un repère qu’en Muscle expérimenté, pièce et poignées confirmées, adulte avancé/familiarisé et déjà deux bonnes exécutions locales réellement enregistrées, pas de restriction, douleur, fatigue ou matériel absent. Impossible de déplacer une presse réellement travaillée récemment dans cette salle, et une seule salle/prescription ne justifie ni charge ni hausse. Aucun élargissement à la barre libre : les sécurités ne sont pas vérifiables.
2. **Conservation** : quand la poulie est le mouvement à la fois prévu et réellement terminé dans le même rôle du programme au même lieu, son identité n’est pas remise en cause parce que la presse est ensuite confirmée. Un poste effectivement travaillé plus récemment, un changement de salle sans preuve, la disparition du matériel ou un arrêt de sécurité empêchent de reconduire ce repère.
3. **Dose normale d’abord** : seul l’allocateur normal calcule une hausse potentielle. L’unique preuve de hausse est le garde CH14 exact `strideDosePlannedEvidence` de `07f20b44` déjà utilisé dans la projection précédente : deux vrais jours comparables, même lieu, reps/repos et séries originales, sans BONUS ni substitution. Aucun second moteur d’admission du volume.
4. **Conservation sans hausse ensuite** : si la réallocation modifierait un voisin, reprendre la **dernière dose originale complète** connue de la poulie dans ce rôle, seulement si le nombre de séries reste à l’intérieur de la ligne déjà réservée, dans le même format reps/repos, durée exacte calculée et crédits musculaires identiques. Les voisins restent strictement inchangés pour l’historique courant. Aucun transfert entre machines, ni imposer quatre, ni réduire/augmenter un repos, ni reclassement arbitraire. Si les garde-fous ne permettent pas une dose sûre, le Coach n’impose pas le repère.

## Comment les preuves isolent l’effet

Le banc fait 4 semaines via la vraie création Objectifs, aperçu, lancement, récupération simulée, clôture et Journal. Il distingue deux comparaisons : stock vs candidat avec deux historiques qui peuvent naturellement diverger ; et **sur le même profil avec exactement le même historique**, comparaison de lecture seule en neutralisant la seule décision de poulie, puis remise en place avant le lancement. Une adaptation capte légitimement le travail effectivement fait, donc les différences de deux trajectoires ne signifient pas que l’exercice a volé des séries. Les exercices voisins restent évalués dans la seconde comparaison, ainsi que tout écart constaté dans la première.

Le banc négatif CH14 rejette notamment BONUS, autre exercice, autre programme, autre salle, repos non comparable, assistance, fatigue, substitution et séance incomplète. Le moteur de séance, le stockage, l’application de la règle CH14 ailleurs et l’Officielle ne changent pas.

## Résultat exact

Projection QA de sortie : blob Git `826f94021d600cd7dea43852286c2f4840e9e8a6`, SHA256 `a6b72b1c90370e1a5df52a8f9ede03c2c1b998d84d17f887c1892b8f7f0ce83f`. Le composé livré `01c1ca6d` reste la référence sans ce prototype. Rejouer le workflow en gardant le clone temporaire et extraire le diff par rapport au composé, pas un remplacement complet de `demo2/index.html`.

[49951541722 : 12/12 jobs natifs verts](https://github.com/onestride-fr/stride/actions/runs/49951541722), **140 clôtures par bras** sur des profils et charges fictifs. **47 substitutions** et **321 doses voisines strictement identiques avec le même historique**. Les six témoins (autre objectif Pectoraux/Force, salle étrangère, matériel incomplet, restriction, presse déjà entraînée sur place) n’admettent aucune substitution forcée.

| Parcours | Effet réellement vérifié |
|---|---|
| 3×75, quatre semaines Muscle | **12/12** poussées double poulie, contre 12/12 presses dans le contrôle. **84** doses voisines identiques avec le même historique. Aux séances 4, 7 et 10, la poulie reste à 3 quand la réallocation plus forte aurait redistribué le volume. Aux séances 6, 9 et 12, 4 au lieu de 3 uniquement avec la preuve CH14 et sans altérer les voisins. Première charge propre de 37 retrouvée, pas de charge transférée. |
| 2×60, quatre semaines | **8/8** poussées double poulie, **48** doses voisines identiques, aucune série supplémentaire attribuée au changement. |
| Presse confirmée après S1, sans la pratiquer | **12/12** poulie maintenue ; une mise à jour d’inventaire ne remplace pas le vrai repère. **84** doses voisines identiques. |
| S1 salle d’origine, S2 autre salle, S3–4 retour | **9** séances poulie, **63** doses voisines exactes, presse au lieu provisoire et charge à son premier passage non importée. Au retour, charge locale de **20 kg** rappelée et non les **11 kg** fictifs renseignés ailleurs, pas de mutation du programme ou du Journal au changement de salle. |
| Perte réelle de matériel en S2 | Poulie **3/3 seulement en S1** puis **0/9**, sans redémarrer le programme. Après le retour du matériel, la presse vraiment travaillée dans ce même lieu est le repère plus récent : la poulie ne la remplace pas silencieusement. **21** doses voisines à historique identique. |
| Douleur simulée après acquisition | Poulie **3/3 en S1** puis **0/9** une fois l’exercice signalé. L’état de sécurité est ajouté au profil fictif, sans réécrire le programme ni le Journal ; vérification d’une décision du logiciel, pas d’une douleur réelle ni d’un diagnostic. **21** doses voisines à historique identique. |

Les trajectoires indépendantes à même objectif, mais travail réellement effectué différent, ont alterné 3/4 séries au hip thrust sur certains jours à partir de S2. Ces écarts sont listés (pas de seuil masqué) ; au même historique, l’activation de la poulie ne modifie aucun de ces hip thrust. Les seuls écarts tolérés sont un set sur ce même hip thrust, ou sur la presse dans les témoins où elle est reprise après perte matérielle. Aucune nouvelle règle pour le hip thrust.

Le code à examiner est le delta entre `826f9402…` et `01c1ca6d…` reconstruit dans l’ordre du workflow : helper CH14 **exact** lu depuis la source mais pas l’ensemble du chapitre, projection d’admission poulie, puis séparation de la conservation. La projection conserve sa qualification **QA uniquement**, sans mise en production, sans réécriture du lecteur ou des programmes existants. Pas de nouveau passage PWA physique sur ce delta, ni de modification Codex. Le paquet prêt reste séparé.

Le commit de la recette complète qui reconstruit les octets ci-dessus est `687eb70a38a6ff0192b3788b3a0ef01160d029f7`. Les termes de la note affichée dans Parcours ont été alignés sur les résultats : « La dose suit tes passages sur ce poste » plutôt que « même dose », puisque la quatrième série peut être méritée sur ce même poste. Aucune branche GPT n’a été modifiée.
