# C1 · revue de la bascule du Journal · HOLD

**Ne pas activer le nouvel écrivain.** Le document r272 peut écraser une clôture et une modification voisine avant la première capture. La source amputée satisfait ensuite le garde d'initialisation du candidat e71721e. Une égalité entre capture et source ne suffit donc pas à prouver l'intégrité de l'historique.

[Décision et options pour GPT](DECISION.md) · [Chronologie](orders.jsonl) · [Repli négatif](fallback.jsonl)

## Rejouer

Dans ce répertoire, avec le dépôt contenant les objets indiqués dans les [prérequis de la recette P0](../reconcile/README.md), Python 3, Playwright, /usr/bin/chromium, Git et tar. Aucune installation externe ni accès au service de données. Laisser CASES non défini pour exécuter toute la matrice.

```sh
python3 run.py
python3 fallback.py
```

Les traces livrées viennent de contextes séparés, lancés avec CASES=before, during, after puis existing et empty. Les en-têtes identiques sont conservés une fois par fichier. Les UUID changent entre exécutions. Le banc exécute la préparation du [candidat figé](../atomic/run.py) avec les mêmes octets. Il reprend le vrai sélecteur de durée, les contrôles de série et le bilan. Les points de synchronisation imposés sont décrits dans la décision. Aucun fichier des recettes précédentes ni du produit n'est remplacé.

## Ce que le repli garantit dans les scénarios exercés

Le banc installe un worker d'examen sur l'origine locale de recette. Il ne sert que la page de refus et son lecteur. Les anciennes URL frame.html et index.html mènent au refus visible. La requête pour bridge.js échoue. Aucun mécanisme d'activation, d'import ou de restauration n'est livré. Le worker met seulement en cache le shell d'examen. La fonction de lecture n'ouvre pas de magasin applicatif en écriture et refuse la création d'une base absente.

| Observation | Qualification |
|---|---|
| Première capture interrompue par doublon de clé après écriture de la tête | Abandon IndexedDB réel. Zéro clé, source identique après rechargement. Le repli indique « Aucune capture confirmée ». |
| Ancienne source inchangée au premier examen | Refus visible même sans divergence. Pas de preuve d'exclusion. |
| Changement de durée depuis l'ancien onglet après l'installation du repli | Divergence détectée. La source ne voit qu'une séance, la copie isolée en conserve deux. Le worker ne retire pas le JavaScript déjà chargé. |
| Fermeture des pages puis réouverture hors ligne | Réseau du navigateur coupé et serveur en refus. Navigation contrôlée par le worker. Les deux versions sont relues séparément. Même tête, mêmes clés et mêmes octets historiques après la dernière écriture. |
| Collision de reçu | Rejeu exact sans nouvelle entrée, puis refus CONTENT_CONFLICT pour une charge différente dans le test after. Le repli vérifie le reçu et sa version parente. Six altérations en mémoire sont refusées, sans corrompre la base. |
| Profil voisin | La perte historique est reproduite avant capture. Le contrôle du voisin isolé est comparé au parent et à sa capture. Aucune donnée voisine dans les deux vues de profil. |

La trace modes vient d'une instrumentation de la transaction déclenchée par « Relire ». La lecture de la tête, de sa version, du dernier reçu et de son parent partage une transaction readonly. Les comparaisons portent sur les versions observées, sans authentification cryptographique ni garantie d'intégrité des versions jamais reçues. Le lecteur accepte la première capture ou une tête de clôture compatible. Les autres formes restent refusées. Le test ne prouve ni l'absence de clients futurs, ni l'intégrité d'une autre origine, ni l'absence d'une écriture entre deux observations.

## Périmètre

Chromium Linux piloté, documents stock r272 et copie r276 QA. Reprise d'un onglet gelé, puis test distinct de fermeture et réouverture des pages. Aucun arrêt matériel, téléphone physique, serveur de synchronisation ou déploiement. Les [preuves de crash et d'atomicité](../atomic/README.md) et les [invariants précédents](../reconcile/invariants.jsonl) restent inchangés. Le repli est un banc de décision pour GPT. Il ne constitue ni un protocole de migration ni une autorisation d'intégration. La contre-recette 2.0 n'est pas ouverte.
