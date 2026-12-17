# r84 : provenance des 24 clôtures et nouveau témoin minimal
Base : [dossier 49446313](https://github.com/onestride-fr/stride/blob/4944631300c1c7ab75b276c6742d432bb3046e2f/ops/qa/officielle-r84-phase-continuite/REVIEW.md). Ne pas ajouter les essais de RESET ou « jamais commencé » aux 24. Aucun changement du candidat ni de l'admission Officielle. Le [HOLD écrivain](../officielle-r84-admission-reset-onglet/HANDOFF.md) reste absolu.

## Deux empreintes valides, même code
Le `native.py` du dossier est le blob Git `3df0b550fe14715c8ecc02df4de055777a2da16a`, SHA-256 `ac259554006cea81c94d9093010ab79fd59cdaf4a23f7693f9b02fb4726e5dc2`. L'exécution historique locale a écrit ce texte dans `final-native.py` par ici-document ; le texte se terminait déjà par LF, et la ligne de séparation avant le délimiteur a ajouté un octet final `0a`. Le SHA-256 obtenu après ce seul ajout est **`6a2e48e516eb0ea30b1f36897e86bc2a4e18c5678488a6cdbcc5afb53a4fad5c`**, le SHA relevé dans le terminal au moment de l'exécution. Pas de différence dans les scénarios, exécutions ou assertions.

```sh
git show 4944631300c1c7ab75b276c6742d432bb3046e2f:ops/qa/officielle-r84-phase-continuite/native.py > /tmp/r84-provenance-native.py
sha256sum /tmp/r84-provenance-native.py
{ cat /tmp/r84-provenance-native.py; printf '\n'; } | sha256sum
```

## Rapport historique : étendue de la preuve
Les 24 clôtures étaient la **recette locale**, pas un workflow GitHub. Le [relevé des sorties terminal](./historical-console-excerpt.txt) conserve les lignes réellement vues : `DONE chest 0`, `DONE glutes 0`, `PHASE_QA_SUMMARY chest [9, 11] 257 []`, `PHASE_QA_SUMMARY glutes [9] 257 []`, trois variantes et empreintes. Le harnais historique teste le changement de contrôleur et les octets servis via SW après coupure ; il ne crée pas de capture CDP. Ses fichiers bruts de sortie n’ont pas survécu à la disparition de l’environnement temporaire. Les extraits ne sont donc ni les logs intégraux ni des CDP historiques. **24 clôtures rapportées dans la recette locale, non réattestables par journaux bruts** ; le chiffre ne doit pas être compté comme preuve indépendante complète.

## Nouveau témoin séparé : deux clôtures, journaux bruts archivés
[Nouvelle recette GitHub 50111971018](https://github.com/onestride-fr/stride/actions/runs/50111971018/job/154511059594), **1/1**, sorties Pecs et Fessiers **0 et 0**. [Archive complète](https://github.com/onestride-fr/stride/actions/runs/50111971018/artifacts/17143392356), SHA-256 `d52461e9c0a83ad0468e5c8ca51f4ba9c4db49a00b5f177a99a74d9c3c6f7e39` (rétention 20 jours) ; [lignes brutes pérennisées](./minimal-ci-worker-exits.log), y compris `CDP_WORKER` et `SW_NAVIGATION`. Le script ancien a été vérifié sous ses deux empreintes, mais ses 24 clôtures n'ont **pas** été refaites. Le nouveau harnais utilise quatre entrées d'historique fictives préalables **par profil**, puis une seule vraie clôture par profil via Objectifs/Parcours/lecteur/Bilan.

Montée r84 → candidat exact `adf38089…` et retour r84 exact `fc20a7d6…` avec coupure d'origine et contrôle du SW/CDP. Variante effectivement lancée et reprise sur un actif après retour, dose et repères identiques au témoin même instant, proposition de charge locale 7 kg et non 31 kg de la machine remplacée, ancienne tranche du Journal et progression exactes, **64 requêtes refusées par profil**. Aucun téléphone physique, aucun écrivain concurrent ni nouvelle validation du transfert. Rejouer en consultant [le workflow QA](../../../.github/workflows/qa-r84-provenance.yml). Rien publié.
