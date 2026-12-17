# CH17 — arrêt explicite pour fatigue avant le repère

**QA seulement.** Aucune intégration ni publication. Le lecteur, les profils réels, la base, le Lab, la Démo et l’Officielle ne sont pas modifiés.

## Défaut reproduit

Dans l’assemblage CH17 épinglé, le calcul parcourait les relevés du mouvement et ignorait une séance partielle plus récente si le mouvement prévu n’avait pas encore été atteint. Sur deux profils adultes fictifs Salle (Pectoraux Régulier, 8 semaines ; Fessiers Expérimenté, 12 semaines), le prochain Parcours proposait encore 11 répétitions à 20 kg sur la deuxième série alors que la dernière séance, même salle et même dose prévue, avait été arrêtée pour fatigue après le vélo. Le défaut ne concerne pas un simple imprévu : n’utiliser que des faits explicitement déclarés. La rotation Force vérifie déjà les tentatives planifiées, même sans série ; aucun changement de ce pilote.

## Delta restreint

Le conseil d’augmentation cède temporairement la place à un retour au repère confortable si le dernier couple de preuves traverse une séance incomplète **explicitement arrêtée pour fatigue**, archivée après une étape réellement effectuée, avec **le même repère, la même dose et le même lieu** prévus dans le programme. Une preuve nouvelle seule ne suffit pas à laisser l’arrêt derrière soi : deux passages rapprochés et comparables après l’arrêt peuvent rouvrir l’augmentation, si leur progression l’autorise. Aucun changement de programme, charge, ordre, séries, journal ou possibilité de démarrer. Aucune causalité attribuée au mouvement non effectué. Pas d’effet pour « manque de temps », arrêt sans travail enregistré, séance hors programme, autre mouvement/salle/dose, ou démarrage annulé.

## Preuves

- [Référence reproductible, 2/2](https://github.com/onestride-fr/stride/actions/runs/49954251023) : banc Parcours avec historiques fictifs préparés.
- [Comparaison exacte, 2/2](https://github.com/onestride-fr/stride/actions/runs/49955175691) : 44 scénarios appariés, 4 signaux trop optimistes remplacés, 40 témoins inchangés. Pour chacun des deux profils, l’interruption réelle dans Chromium a été créée par l’utilisateur fictif à l’écran : vélo chronométré → Terminer → motif Fatigue → enregistrement → revenir trois jours plus tard dans Parcours. Avant : série 2 facultative à 11 répétitions/20 kg. Après : garder un repère confortable, sans blocage. L’enregistrement de cette séance reste partiel, fidèle, et n’avance pas le programme; les lectures de la suite n’altèrent pas le Journal. Les historiques d’évidence précédant ce parcours ont été préparés pour isoler le défaut.
- Autres témoins : hausse réellement méritée, stagnation, mêmes mouvements dans un autre cycle, séance dont le repos change, répétitions manquantes/doublonnées, et diminution d’une autre série. Deux véritables rechargements hors ligne sous Chromium (41 requêtes refusées dans chacun), puis fatigue clôturée hors réseau. Les bancs REC-001, RESET-001, BONUS-001 et Safety passent des deux côtés. Le premier workflow A/B a échoué avant validation (le scénario redémarrait avec l’horloge réelle après réouverture) ; la finale fixe la datation et utilise « Reprendre » depuis l’accueil.

## Revue reproductible

```sh
bash ops/qa/ch17-adaptive-cycle-r265/stage.sh
cp -a /tmp/ch17-unified/final/demo2 /tmp/ch17-interrupted
python3 ops/qa/ch17-composition-only/fatigue-after-proof.py /tmp/ch17-interrupted/index.html
diff -u --label a/demo2/index.html --label b/demo2/index.html /tmp/ch17-unified/final/demo2/index.html /tmp/ch17-interrupted/index.html
```

SHA-256 HTML exact : `5ee8cbea6f840353fec5be3cbbc75395d084957078ba7d65bee9ee7b2e6c7b4b`. Pour GPT : le script refuse toute autre base ; revoir la composition avant intégration, notamment le lot recomposition qui touche aussi `strideCycleWorkTarget`. Ni cette coexistence, ni une migration de cache avec vraie clé de release, ni un appareil physique ne sont validés ici. Ne pas recopier le fichier HTML assemblé.
