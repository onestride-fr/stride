# CH17 — ensemble progression, recomposition et retour de fatigue

**QA seulement.** Sur la base r265 et le paquet exact de revue `d9ab652b1ff97a3b4724d2fa82ad817c4ab75f2e`, déjà composé de `f16bf7c6` (continuité), `4f909e09` (Force), `7899eda5` (consolidation) et `97228692` (essai facultatif sur une série). Les deux nouveaux deltas isolés sont [recomposition `5c03027`](https://github.com/onestride-fr/stride/blob/5c0302719c71effd8543909380b8ef3bb45c1c10/ops/qa/ch17-recomposition-r265/HANDOFF.md) et [interruption `ea1346a`](https://github.com/onestride-fr/stride/blob/ea1346a32a23561c1b79ad7b163587815b823734/ops/qa/ch17-interrupted-evidence-r265/HANDOFF.md). Le rendu comparatif récupération, variante séparée du dossier d’origine, n’est pas intégré ici.

## Arbitrage minimal

Repartir du HTML de recomposition déjà vérifié (`418ce2ff…`), puis reprendre la règle d’interruption vérifiée (`5ee8cbea…`) sans recopier l’index. Le seul arbitrage commun : présenter la mise en attente fatigue **si et seulement si** un vrai conseil de hausse allait être présenté. Cette décision a lieu après calcul du conseil de recomposition, donc les états négatifs habituels restent identiques. Une priorité musculaire secondaire obtenant une hausse légitime ne contourne plus un arrêt pour fatigue ; deux nouvelles séances suffisamment comparables la rendent à nouveau possible. Rien ne change dans les exercices, temps, charge saisie, prescriptions ou possibilité de poursuivre. Pas de nouvelle règle pour Force, ni de modification du lecteur.

## Reproduire et obtenir le delta minimal

```sh
bash ops/qa/ch17-composed-recomp-interruption-r265/stage.sh
diff -u --label a/demo2/index.html --label b/demo2/index.html \
  /tmp/ch17-compose-q/mixed/index.html /tmp/ch17-compose-q/joint/index.html
```

Le script importe les transformateurs exacts par commit, vérifie les SHA des deux bases, leurs ancres, et l’identité octet par octet du module Force et du service worker. SHA-256 du HTML composé : `8871cd8ecdf074a71c6bc9ed610622ad1ce512923888e43d693ee113129e19d4`. Pas d’éditions copiées ou écrasées, ni de fusion. Lors de l’intégration réelle GPT, reprendre ce delta fonctionnel, versionner le vrai cache et recetter la montée de version.

## Preuves ciblées, sans rejouer les anciennes batteries

- [Clôtures natives sur le HTML exact 49955628118](https://github.com/onestride-fr/stride/actions/runs/49955628118) : **2/2 trajectoires terminées** (84 paires de clôtures natives, plus deux paires d’arrêts partiels) : Régulier perte de masse grasse + pectoraux, 2 × 8 semaines et 48 clôtures par bras ; Expérimenté fessiers, 2 × 6 semaines et 36 clôtures par bras, avec vélo réellement lancé, arrêt explicite pour fatigue avant le repère, nouvelle visite à J+3, et séances clôturées après retour. Les deux profils passent de conseil 11 reps/20 kg sur la série 2 à simple maintien à J+3, puis retrouvent ce conseil après **deux nouvelles clôtures natives comparables**, aux séances 16 et 13 respectivement. Ordre, série/reps, charges notées, Journal, pause et aucun report de charge d’une salle à l’autre vérifiés en A/B. Le job technique initial a supposé à tort que le module navigateur exposait des exports Node directs, sans incidence sur l’identité des fichiers ; corrigé dans le contrôle séparé.
- [Force et identité du service worker, contrôle corrigé 49955760283](https://github.com/onestride-fr/stride/actions/runs/49955760283) : byte-identité et cinq décisions Force identiques (progression réelle, stagnation, arrêt fatigue, changement de venue, longue pause). REC-001, RESET-001, BONUS-001 et Safety tournent sur les deux paquets dans la recette native.
- Deux rechargements hors ligne exacts du candidat fatigue seul et cinq rechargements froids du candidat recomposition demeurent liés par leurs dossiers d’origine. Ce dossier ne prétend pas refaire un essai hors ligne sur le nouveau HTML : les fichiers Force/SW n’ont pas changé. Pas de téléphone, de migration cache réelle sur la Démo ni de revue indépendante GPT à ce stade.
