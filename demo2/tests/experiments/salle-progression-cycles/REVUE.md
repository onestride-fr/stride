# Revue du cache et des phases

La première livraison est conservée aux commits `6a1bb342b0aa84ffbc032480cd770a4080e3c364` et `a247b4242d855e30ac848f90fec8499fc0a46b25`. Les évolutions du moteur et de la construction du cache sont respectivement `e4f4acd7818b2cc9f164399c2c711dc9d413be32` et `95b91d9297f6404d049321addb4dca5426072c1b`. Le critère de passage à deux repères a été ajusté au commit `5ba7eae93d0c442843ec06550f94ba93b1b2c308` après un premier parcours de huit semaines qui ne le déclenchait jamais. Toutes les épreuves utilisent une origine locale et des profils fictifs.

## Ce qui change dans une séance

La première version calculait la cible de chaque mouvement indépendamment. Le candidat ajoute une décision au niveau de la séance. Les exercices retenus et leurs priorités restent ceux du programme. Le premier repère admissible suit l’ordre alloué. Les champs de charge restent éditables. Aucune charge nouvelle n’est calculée.

| Cycle | Prendre ses repères | Construire | Progresser selon les résultats | Consolider |
|---|---|---|---|---|
| 4 semaines | S1 | S2 | S3 | S4 |
| 8 semaines | S1 | S2–4 | S5–7 | S8 |
| 12 semaines | S1 | S2–6 | S7–11 | S12 |

En construction, même lorsque plusieurs mouvements ont individuellement mérité une hausse, la séance concentre cette hausse sur un seul repère. Les autres conservent charge et plage. Dans la phase suivante, un deuxième repère peut progresser si les deux mouvements sont individuellement admissibles et si la dernière série ciblée de l’un des deux a été effectivement réalisée au même poste et à la même charge, avec une prescription comparable, dans les quatorze jours. Accepter une séance ou changer de semaine ne suffit pas. Une indication de diminution ciblée écarte les hausses simultanées sur les autres repères. La dernière semaine privilégie la répétition de la dose connue pour le bilan. Elle ne déclenche pas de réduction automatique des séries.

L’aperçu affiche l’intention à côté de la dose des repères concernés. Le Guide explique un maintien quand une autre hausse a déjà été retenue. Cette règle agit après l’allocation, au calcul des séances à venir. Les données manquantes, la technique ou l’assistance conservent leurs traitements antérieurs. Une reprise de séance active relit sa prescription enregistrée. La répartition sur le calendrier est celle de r240. Les bornes, la limite de deux mouvements et le délai de quatorze jours sont des choix de produit. Ils ne quantifient pas l’adaptation physiologique du pratiquant.

## Preuve de mise à niveau et retour arrière

Le premier essai de la revue confirme que le montage Pages réécrivait la clé définie dans le worker. Le changement du seul fichier source ne produisait aucun nouveau worker installé. Le constructeur de la Démo intègre désormais dans la clé de cache les seize premiers caractères du SHA-256 du HTML de la Démo préparée. Les deux HTML comparés ici sont ceux du montage Pages. Le worker du stock reste celui de r240.

`worker-roundtrip.py` interroge les événements CDP `ServiceWorker.workerVersionUpdated`, attend la version activée et en cours d’exécution, puis s’attache à son `targetId`. Il lit la constante lexicale `C` avec `Runtime.evaluate`. À chaque transition, la version précédente doit être `redundant`. Le serveur coupe ensuite les réponses réseau. Chaque navigation utilise une URL encore jamais visitée. La réponse doit provenir du service worker et son SHA-256 doit correspondre au fichier attendu. Le journal `worker-roundtrip.jsonl` contient les trois identifiants de cible, les versions, les clés effectivement lues, les URL et les empreintes complètes.

- r240 initial et restauré : `908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed`.
- Candidat : `84f1a774d618187460ad882712d838843097400df8409e73ea7a10f78103b5ef`.

Ce test concerne cet aller-retour dans Chromium sur ces deux montages. Le remplacement du worker peut être asynchrone. La disponibilité d’une nouvelle version dès la première navigation n’est pas un critère de réussite de ce test.

## Reproduction

Depuis la racine d’une copie possédant la base et les arbres Pages stock et candidat préparés selon le premier rapport :

```sh
bench=demo2/tests/experiments/salle-progression-cycles
export STRIDE_CHROMIUM=/usr/bin/chromium
python "$bench/worker-roundtrip.py" "$stock" "$new"
node "$bench/session-strategy.cjs" "$new"
for weeks in 4 8 12; do
  python "$bench/native-cycle.py" "$new" upper 1 "$weeks"
done
python "$bench/native-cycle.py" "$new" upper 1 8 --follow
```

Le scénario standard saisit dix répétitions, même lorsque le champ en propose onze. Le scénario `--follow` accepte les propositions sur les séries visées. Les contrôles vérifient le texte visible dans Parcours, la concordance de la prescription au lancement, la valeur du champ avant validation, puis les lignes du Journal. Les mesures de la première livraison demeurent dans `results.json`. L’archive remise avec cette revue contient les journaux de la nouvelle passe.

## Six échecs historiques communs au stock et à la première livraison

1. `quality-legacy-start/start-browser.cjs` échoue au cas de restauration `missing-completed`.
2. `busy-regression.cjs` tente de lire un fragment HTML comme du JavaScript.
3. `coach-regression.cjs` rencontre la même erreur de syntaxe.
4. `journal-regression.cjs` rencontre la même erreur de syntaxe.
5. `goal-intent.cjs` accède à `window` dans Node.
6. `local-sharing-smoke.cjs` ne trouve pas le bouton de partage attendu.

L’admission du cache est suivie séparément. Les essais CDP utilisent Chromium local et aucune séance ni donnée d’un utilisateur réel.

Le parcours CDP démarre une vraie séance fictive avec r240 avant la première navigation hors ligne. Les trois documents servis ont relu à l’identique le programme, l’actif et le journal. Le banc séparé `quality-restore-cache.cjs` a également validé la restauration, l’échec d’import conservatif, l’isolation du profil et le retour arrière. L’ancien test `offline.py`, qui peut naviguer avant la fin de l’activation, a encore observé r240 sur un retour hors ligne immédiat. Le test CDP identifie explicitement la fin de transition avant de comparer les octets.

Sur les saisies fixes à dix répétitions, les cycles de 4, 8 et 12 semaines ont produit respectivement 4, 12 et 20 propositions de répétition sur 12, 24 et 36 séances. La stratégie a maintenu respectivement 2, 8 et 14 autres propositions individuellement admissibles. Chaque paire stock/candidat a conservé son type de séance et son nombre de lignes validées dans le Journal.

Sur huit semaines, quand le profil fictif accepte les répétitions proposées et conserve les répétitions déjà acquises sur les autres séries, la séance 14 affiche « Progression sur deux repères ». La cible de la presse passe à 11 répétitions sur la série 3, celle du leg curl à 11 sur la série 1, et le hip thrust reste en consolidation. Avec une saisie systématique de dix répétitions, la même séance garde un seul mouvement en progression. Ces contrôles ont été faits dans le navigateur avec la même programmation.
