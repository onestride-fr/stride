# CH15 — composition de chapitre : couverture, variété et tronc

**Paquet QA, non publiable en l’état.** Aucun fichier de `demo2/` ni du Lab modifié dans Git. Les sources produit restent figées sur leurs branches, aucune fusion, donnée réelle ou publication. Le montage reconstruit dans `/tmp` l’HTML Git `bd40c0c12a5899f5b3aa63d58238ab3ef16df3ce`, SHA256 `5edaea997b4057842f3e74ff248edef304a7407c7105842ee47ecc147d12b026`. Les scripts de production, le lecteur et les modules de r265 ne sont pas réécrits.

| Ordre de construction | Provenance et portée |
|---|---|
| 0 | r265 `aa755d1f867e1552e5397082cbdd9b6f91a4ae11`, HTML `c0946665f3904760cc4aaa23e335083954ecc64b`. |
| 1 | [Composé inférieur `5adee395`](https://github.com/onestride-fr/stride/blob/5adee395945572517722bdc9101fd00e12014388/ops/qa/ch15-lower-compose-r265/HANDOFF.md), HTML `91dc6584fa07f6dfd8e7624beafe6416d97006ef`. Il contient déjà les six deltas du dossier `bf10aef1` (charnière, Dos, TRX Salle, box, mur/TRX Maison, High Row) et l’alternance squat. Ne pas les ajouter une deuxième fois. |
| 2 | Classement confirmé pectoraux/épaules [`c0c65047`](https://github.com/onestride-fr/stride/blob/99862893cd1d2ab706cff8234ffcca1d01af9211/ops/qa/ch15-fundamental-reachability-r265/HANDOFF.md), product blob `366f151b1a1a61a4e89c4e8f341aed1916c5049d). Insérer le helper et son appel de secours avant le complément Dos préexistant, sans supprimer sélection et repères déjà résolus. |
| 3 | Tronc [`821ce29d`](https://github.com/onestride-fr/stride/blob/940f259fefd76270602e125726d8d5864f0a95af/ops/qa/ch15-trunk-families-r265/HANDOFF.md), product blob `8afe9b604d0a7c1a68682b761ba2094c88058d6a`. Trois blocs (helper, clôture de l’allocation Salle, ajout Maison avant retour au calme) ; conservés littéralement. |

Les entrées se vérifient par blob avant application et la sortie est contrôlée par double empreinte. Aucun patch avec contexte flou. L’ordre fonctionnel sélection complète → complément Dos → tronc/cycle conserve la construction initiale ; en Maison, l’exercice ajouté ne remplace ni le squat, ni la poussée, ni le pont de départ. Tests de r265, du premier paquet et du composé final réutilisent Safety, REC-001, RESET-001 et BONUS-001.

## Frontière de composition GPT

`d0f4d997580efefc77729410f699080b1b9c9299` est **lu seulement**. L’essai strict `patch --dry-run --fuzz=0` du c0 échoue sur le hunk 2, autour de la ligne 4630 côté GPT ; il recoupe le choix `rankedAccessory`. Le même bloc sert aussi l’extension Dos du paquet inférieur. La recette inclut le reproducer et sort tout fichier temporaire du dépôt. Les comportements sont documentés séparément par la [recette GPT d0](https://github.com/onestride-fr/stride/actions/runs/49888043253) et les comparaisons de ce dossier ; **pas** d’affirmation qu’ils s’additionnent sur le même HTML.

Pour l’arbitrage par GPT : garder d’abord la référence haltères déjà démontrée par d0 (`referenceChoice`), puis la variation existante et son cas triceps au-dessus de la tête, ensuite seulement vérifier le secours confirmé du c0 sur les doses **après** la référence. Le complément Dos doit opérer sur la liste finale et la carte complète des substitutions, pas sur une seule paire (référence et accessoire peuvent tous deux changer). Préserver le comportement d’aperçu affirmé par d0 : cette proposition ne remplace ni sa recette native ni sa validation hors ligne. Rejouer notamment press→haltères éprouvés + accessoire confirmé et tirage vertical/extension maintenus. Le code de conseil CH17 présent dans le commit GPT n’est pas repris ici.

Les deltas CH15 poulie unilatérale `3ab66bd0` et transparence équipement `131372ab` restent indépendants et **non incorporés** : respectivement même composition Dos et même retour de prescription; ne pas les empiler par hypothèse. Aucun ajout de fiche ou illustration. Le latéral `sideplank` reste HOLD : visuel présent, mouvement inactif. Pompes classiques/genoux/inclinées, RDL barre, fentes et Smith restent en dehors de ce test quand leur fiche n’est pas active. Équipement rare et tous les personnages, reprise multiappareil et téléphone réel non couverts.

## Résultats sur les octets exacts

[Comparaison native 49944995841 : 19/19 jobs verts](https://github.com/onestride-fr/stride/actions/runs/49944995841). Longitudinal, profils fictifs, vrai parcours Objectifs/Parcours, lancement, reprise/rechargement, clôture et Journal. Les durées de 4 et 8 semaines dans ce tableau sont des périodes simulées, pas des résultats chez des sportifs. Les témoins 5 et 6 créneaux ne démontrent pas des stratégies nouvelles.

| Axe | Mesure sur le montage final |
|---|---|
| Classement Pecs et Épaules | Deux profils indépendants, 24 clôtures par bras chacun sur 8 semaines. **8 écartés poulie** et **8 élévations haltères** confirmés au lieu des postes présumés, **152 autres doses exactes par profil**. Témoin matériel source confirmé et restriction inchangés contre le composé inférieur. |
| Tronc Salle | 16 clôtures par bras, 4 substitutions B après antirotation réellement faite, 32 autres doses exactes ; ancien programme et charge d'une autre salle restent strictement inchangés. |
| Tronc Maison | 16 clôtures par bras, 4 ajouts de gainage 2×25 s et 20 autres doses exactes, reste de la routine inchangé. Le profil déjà centré sur le tronc ne change pas. |
| Jambes A/B + charnière | Deux trajectoires de 32 clôtures par bras. Test multi-équipements : 8 Hack B et 272 doses exactes, repère presse maintenu. Test couplé : 8 Hack B, 1 coexistence vraie avec la charnière et 193 doses voisines exactes. |
| Box, TRX, dos | 12 step-up avec 202 autres doses exactes ; 16 TRX Salle ; extension d’épaule B et repère Row conservés ; High Row horizontal avec verticale distincte. Maison mur/TRX : aucun retrait du repère, admission de la seconde variante seulement avec expérience prouvée. |
| Fréquences | 2 et 3 séances sur cycles complets, 4 sur trajectoires distinctes, 5 et 6 comme témoins : 6 clôtures par bras chacun et respectivement 4 et 6 récupérations sautées sans création artificielle de Journal. |

### PWA : 3 parcours Chromium, pas d’iPhone physique

- [Job PWA ordinaire et calendrier historique v1](https://github.com/onestride-fr/stride/actions/runs/49944995841/job/153942383669) : installation puis r265 → composé → r265. Transport direct coupé et fetch navigateur uncaché refusé, service worker actif identifié par CDP, ancien worker devenu redondant. Le SHA256 du HTML réellement servi par le worker est celui ci-dessus. Séance active conservée, reprise, fin, Journal puis séance suivante hors ligne ; rollback exact.
- [Job additionnel gainage Maison](https://github.com/onestride-fr/stride/actions/runs/49945091239/job/153942690476) : programme déjà créé en stock, montée exacte du worker, départ de séance à 45 minutes hors ligne sur le composé, présence de la dose 2×25 s, rechargement de l’actif, deux chronos réellement validés et retrouvés au Journal. Séance suivante lancée hors ligne ; rollback r265 conservant ses données **et** les deux séries horodatées du gainage. Les seules modifications du worker sont des noms de cache **dans les arbres temporaires**.

Conclusion de revue : ces neuf couches s’additionnent dans le paquet exact. **Ne pas déclarer le chapitre entièrement terminé** ni utiliser cette branche comme cible de fusion ; d0, le tirage unilatéral et la transparence matériel restent à arbitrer/rejouer, et le latéral reste inactif. Le futur lot CH13 Pallof Bas B n’a pas été mélangé à ce paquet : sa preuve d’unicité sur le cas sport raquette relève de la recette croisée CH13.
