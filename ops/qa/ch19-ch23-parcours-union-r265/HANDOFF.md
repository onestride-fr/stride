# Recette commune CH19 + CH23 — arbitrage de l’aperçu Parcours

**QA isolée**, suite à [l’incompatibilité de greffe documentée dans db09ec2e](https://github.com/onestride-fr/stride/blob/db09ec2eac0ecbb42001f97465fab123bc6ab51c/ops/qa/coach-parcours-assembly-17dec/HANDOFF.md). Aucune intégration, publication, modification d’une édition, du lecteur ou de l’inventaire réel. Profils fictifs, aucun autre chapitre importé.

## Provenance et arbitre

- Base [CH23 `b6b994cb`](https://github.com/onestride-fr/stride/blob/ff30adc6dea91e9e0f29900c2f8cfb0fe2c3aad9/ops/qa/ch23-direct-target-coverage-r265/HANDOFF.md), après reconstitution et vérification des blobs intermédiaires CH15 et CH23.
- Donneur [CH19 v1 et v2](https://github.com/onestride-fr/stride/blob/11cd0ca7e41196b8f2a1136fb85d9f8eddf77d36/ops/qa/ch19-review/README.md) : seuls les fragments d’HTML des commits `c9edab1b` et `cce07633` sont repris, dont l’empreinte complète de chacun est contrôlée. Ni le Lab ni un arbre entier de donneur ne sont réappliqués.
- Les deux helpers CH19 de provenance et de contexte sont transplantés à l’identique, le garde de fatigue CH19 et le garde `!future` sont rétablis aux points d’origine. Le rendu contient simultanément `strideParcoursRecoveryContext(current,i,spec)` et `strideEquipmentPreviewNote(spec,p,future,equipmentPreviewTrace)`, chacun une fois. Le reste de la ligne et la couverture Pecs CH23 ne changent pas.
- `git apply --check` du patch brut CH19 sur CH23 refuse réellement le hunk. Chaque remplacement naïf de la ligne HTML entière est également testé : CH19 par-dessus CH23 perd le contexte matériel, CH23 par-dessus CH19 perd le garde futur. La recette les rejette avant lancement.

Reconstruction au commit QA `54ef2319b98db8ffc8b3dcb5bf185a6b1594652f` via `ops/qa/ch19-ch23-parcours-union-r265/prepare.sh` et l’arbre QA CH15 épinglé par le workflow. Sortie HTML Git blob **`dfdbbed8309f7401a7cd54386c28988120875502`**, SHA256 `d070b3cac25a16fb61a43b8f2161a5524462a20528a95321455f333383f658d8`. Module de familles inchangé `81c080b893d45f59c0559feb9769d03e8d36cd29`.

## Preuves sur ces mêmes octets

[6 recettes sur 6](https://github.com/onestride-fr/stride/actions/runs/49974909786). Jeux séparés, à ne pas additionner comme couverture statistique.

1. **CH19 présent/futur** : 14 scénarios appariés sur CH23 / composé, vrais aperçus et lancement, descriptions futures/historiques contrôlées, même plan et dose. **CH19 provenance REC** : 16 décisions appariées entre source CH19 seule et composé, décisions identiques. REC-001 : 141 assertions et 5 branchements ; RESET/BONUS et sécurité réussis. Le premier CI s’arrêtait dans un ancien test unitaire qui n’extrayait pas le nouveau helper ; la recette a adapté exclusivement cette copie du banc avec le helper réel et la trace legacy attendue, sans changer un octet d’HTML.
2. **CH23** : trois parcours de quatre semaines, 36 clôtures par bras, avis matériel et plans/doses identiques sur couverture Pecs (direct/absent et variante présumée) et parcours Dos avec remplacement unilatéral. Passage A → B → A.
3. **Nouveau scénario combiné** [job natif](https://github.com/onestride-fr/stride/actions/runs/49974909786/job/154041841923) : le formulaire enregistre deux occurrences de Vélo 55 min difficiles (avant les créneaux 4 et 6, sans avancer la semaine) ; le premier passage en B est fait juste après la première saisie. Maintenant, la note de récupération signale un effort extérieur réel et ne le présente pas comme séance de programme. Dans le même aperçu, le Haut A affiche Pec Deck donc travail direct maintenu et le Haut B explique qu’aucun exercice direct pectoral ne reste. L’aperçu futur dit que les activités déjà enregistrées ne prédisent pas la récupération à cette date, sans message de région ni fausse couverture. Deux vrais choix « Maintenir » par bras, plans et doses égaux à CH23 seul, neuf vraies clôtures par bras et retour A. Aucune réécriture du programme, du Journal ou de l’inventaire par aperçus ou changements de lieu ; progression contrôlée sur les seules clôtures.

Non couvert par ce rapport : pas de nouvelle PWA de la **composition** (les preuves séparées CH19 et CH23 ne l’attestent pas), pas de téléphone, de backend, d’effet sportif, ni de qualification de l’Officielle. Aucun accord de fusion ou de déploiement acquis.
