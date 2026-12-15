# Biset composé : pause, poste occupé, remplacement, bilan et reprise

Cette branche contient exclusivement un banc expérimental. Aucune modification du prototype compilé, du lecteur classique validé sur r241, ni de la Démo, du Lab ou de l’Officielle.

**Déjà prouvé, non répété :** `ff24569d` valide A→B→repos, arrêt et chronos, remplacement A à partir de A1+B1 vers séries classiques et clôture directe, ainsi que l’interruption/restauration dans des témoins séparés. `42f188a` prouve le lecteur classique à blanc en r241, sa reprise hors ligne de dossier marqué, le Bilan→Retour sans faux signal et trois bascules multisalle.

**Nouveau passage exécuté :** Node sur les modules de base exacts `af16be87`, quatre modules chargés en mémoire. La série A 22 kg × 10 survit à la recréation du contrôleur en pause. B 18 kg × 9 par côté clôt le premier tour. A suivante est déclarée occupée, la reprise séparée sans remplacement est refusée, et une presse confirmée reprend uniquement les deux séries A restantes. B conserve son compteur 1. Le journal groupé garde deux séries distinctes et 28 répétitions comptant les deux côtés de B. Le rejeu du remplacement avec son ancien ticket est refusé. Ce passage **n’est pas** une preuve de l’application intégrée ni de son journal réel.

**Nouveau témoin navigateur préparé, non exécuté :** étend le même enchaînement à deux relances hors ligne, l’échange de poste, le vrai SW de repli classique isolé, une série sur la presse, un Bilan interrompu réel, ouverture du vrai Journal, reprise et clôture. Il doit vérifier trois séries B avec 18 kg, deux séries presse à 14 kg, l’unique série A à 22 kg, la conservation de l’identité et le total de 958 selon la convention de volume de r240 dans ce témoin. Les scripts Python et JS passent l’analyse de syntaxe. Le paquet r240 et Chromium étaient disponibles ; les sources des branches archivées n’étaient pas présentes dans le checkout/tar local, et le transfert volumineux par console a été refusé. **HOLD du témoin navigateur**, ne pas assimiler le test Node à un essai d’intégration.

## Reprendre depuis Git

Précharger dans un checkout autorisé les quatre commits référencés dans `kit-r240-dependencies.json` avant la commande (le script ne télécharge rien). L’assembleur exige les octets Git de 48 fichiers exacts, dont les patchs d’admission et la base du vrai lanceur r240. Aucun fichier productif n’est écrit.

```sh
python3 assemble-compound-kit.py CHECKOUT DOSSIER_NEUF
cp compound-controller.test.cjs DOSSIER_NEUF/
node DOSSIER_NEUF/compound-controller.test.cjs
python3 r240-compound-replay.py DOSSIER_NEUF SITE240/demo2 CHROMIUM \
 ../classic-health-review/classic-health-review-scoped-r240.py compound-witness.txt
```

Le dernier runner recompose les mêmes trois fichiers de candidat biset que `ff24569d` et compare les deux fichiers de repli aux empreintes de `50851f9` avant de lancer Chromium. Stock et repli restent sur localhost, données strictement fictives. Si le montage passe, diagnostiquer toute erreur de réouverture avant d’élargir aux variantes de matériel ou au report de créneau. Aucun biset ne peut être publié sans lecteur classique effectivement disponible et vérifié.
