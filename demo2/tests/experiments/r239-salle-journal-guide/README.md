# Démo r239 / 1.0.186 — QA seulement, en attente

**Ne pas publier.** Commit produit candidat `a1aba846b0241902a112b303e305152b8bb85192` sur `coach/demo-r239-salle-journal-guide-qa`, un seul commit après main `d18ab6a027e14fcafa633cd6b42a4a685e21f312`. Seuls huit chemins `demo2/` : HTML, quatre métadonnées/notes, SW et deux suites du Journal. Aucun changement à A (séries ciblées), niveaux, techniques avancées, Corps entier ou Pec Deck. Pas de mise à jour main, de données, de Lab, de production ou de serveur. L'ancien artefact gelé `/stride/app` et l’Officielle indépendante ne reçoivent aucun changement produit.

## Périmètre exact

1. B seul, overlay `676817fee9db20e8c9dbcdfbc3592681f45da437` : Guide qui retire l'encouragement à augmenter après une série terminée explicitement difficile du même mouvement, sur certains programmes de 2–3 séances d'adultes déjà actifs qui débutent ou reprennent la musculation. Aucune modification de prescription, charge, séance ou historique.
2. Ancien format, patches exacts `3cfdde147620ad5db030ffd94f91463fdcbb3d1c` puis `5b475b09b501fcbe1467551143aedb2f003fd0cf` publiés en **archive** `4ab383091e03caf1aca17dc7d6f50ef58bb16042`. Résolution Parcours/lancement en lecture seule et garde lorsque le journal est illisible au lancement, à la reprise ou à la clôture. Pas de coercition, création de faux passé ni effacement.

Versions proposées r239/1.0.186 isolées, aucune autre branche ni commit correspondant n'a été trouvé lors de la préparation. Branche main et dernier succès Pages alors `49581098900` sur `d18ab6a…`. Vérifier à nouveau HEAD et l'occupation du numéro avant toute éventuelle admission. Moteur 0.3.127 inchangé. La requête HTTP de fraîcheur de cette intervention a temporisé ; le contrôle public r238 exact réutilise les octets déjà pris de la Démo et confirmés avant cette intervention.

## Preuves

RAW HTML `3b9f83c791ffda1a22db5eed79220b4a0f7fb066239b52e00c555655e5e2535f`; blob `7c85122d520e21586a88be04e78e5080156a04e6`. Le pack Pages complet exact local utilise catalogue, bridge, art et artefact historique reconstruits par les scripts du dépôt. Les deux références Git gelées (Lab approuvé `7c7d6c89…`, app historique `51b90a3c…`) ont été récupérées et vérifiées. 20 cartes / 232 WebP conformes, validation workflow statique de 41 candidats et manifests. HTML/SW Démo `145b354700f119224093b556b0ae3417de9a8f831362260c71b0c4efe4c376db` / `e5f1a9c97e2cfc17ec06c086d0676f94937c0e093d1f419f066a963cb90bc6d0`. App gelée et worker Lab strictement identiques au stock. Le pont Lab généré change la version lue dans la nouvelle Démo, et remplacer 1.0.186→1.0.185 donne exactement la SHA publique r238. Aucune modification source Lab. 13 suites rejouées et réussies : 8 workflow, 3 Guide, 2 legacy.

**Chromium, même origine avec vrai Service Worker et réseau coupé** :
- Guide B : r238→r239→r238, mêmes actif, historique et données après chaque bascule. Chest Press difficile retire seul le conseil ; tirage horizontal et rappel 27,5 kg intacts ; Guide technique et douleur identiques au stock. Clôture hors ligne unique, 13 lignes, créneau 2→3, reload hors ligne stable. Cache de document `./`/`index.html`, quatre imports et changement de contrôleur vérifiés avant la navigation.
- Legacy : r238→r239→r238→r239, reprise de l'ancien actif à l'identique, même ancien historique et aucune création de listes à l'ouverture. Première clôture valide une seule fois, 13 lignes et trace précédente conservée. 14 cas d'admission supplémentaires : anciennes listes valides/date seule acceptées, conteneurs illisibles refusés sans écrire; ouverture réelle de Sauvegarde et restauration sans import automatique; reprise Journal partielle conservant 37 kg × 10; fermeture invalide garde l'actif et les séries au lieu de les perdre.
- Pas d'appareil réel, Safari ni service distant utilisés. Le premier miroir de test ne contenait pas quelques images d'accueil; le build Pages complet les reconstitue, sans promesse de cache à froid.

## Attente : programme avancé sans preuve d'historique

10 relectures natives stock/candidat, 5 formes chacune : à compteur `completed=1` et listes présentes vides, les deux versions démarrent le créneau 2 si le Journal est vide **ou s'il ne contient qu'un autre programme**. L'aperçu n'écrit rien et le lancement ne réécrit ni compteur ni passé dans ces tests. C'est un comportement préexistant, pas une régression du commit; il reste une ouverture dans le périmètre de la garde (`strideGymJournalIssue` vérifie présence/type, pas la preuve pour ce compteur). R238 normal ajoute au moins p.sessions lors d'une clôture, ou p.changes pour un passage partiel choisi; la suppression ordinaire ne vise que les séances ponctuelles sans avance. L’export/récupération `backup-core.js` peut néanmoins préserver `completed` et produire des listes vides par normalisation, donc ne pas présenter cet état comme fraude ou inventer des séances.

Les contre-exemples valides sont documentés : une trace du même programme dans le journal, p.sessions avec date seulement, ou un passage partiel effectivement documenté. Ne pas exiger une ligne complète par créneau ni bloquer ces profils par analogie avec un autre cycle. Décision produit nécessaire avant toute admission. Aucun changement de garde ajouté sur cette base.

## Rejouer

```sh
STRIDE_CHROMIUM=/path/to/chromium node guide-sw.cjs STOCK/demo2 STAGE/demo2
python -u legacy-replay.py STOCK STAGE /path/to/chromium
python -u legacy-empty-witness.py STOCK STAGE /path/to/chromium
```
Les trois runners font des fixtures fictives. Le staging doit servir les versions/Caches ci-dessus; ne jamais pointer un vrai utilisateur sur la branche QA.
