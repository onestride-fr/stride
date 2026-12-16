# Salle r265 · contrat hors ligne du candidat composé

QA isolée : aucun fichier produit de cette branche ne doit être fusionné. Les lots restent en revue indépendante. Pas de nouvelle version publiée.

Dans un clone qui possède les deux révisions, lancer depuis la racine :
`node --test ops/qa/salle-r265-compose-cache/cache-contract.cjs`
Le test prend l'index de revue d0f4d997 par défaut. Pour vérifier le HTML réellement composé, définir ONESTRIDE_COMPOSED_HTML sur ce fichier avant le lancement.

Le 16/12 à 23 h 17, 5/5 dans le harnais Node avec le HTML composé (blob bc978e36258ada016afa4a46495558edc1ded88e). Les deux workers et les deux modules JavaScript correspondent aux blobs uniques du dépôt. Le navigateur n'est pas simulé comme une recette physique : Request/CacheStorage/installation sont doublés, ressources hors périmètre fictives.

- Prendre seulement le HTML laisse le module de variété v2 indisponible hors ligne avec le worker r265.
- Prendre le worker de revue seul met v2 dans la liste obligatoire mais réutilise la même famille **et la même clé exacte**. Le modèle établit que son installation écrit dans le cache du worker encore actif.
- Bump de clé distinct, cohérent avec la version de livraison, et module v2 dans le cache obligatoire : l'installation n'écrase plus le shell r265 avant activation. Si v2 manque lors de l'installation, r265 reste disponible dans le modèle.
- Pour la vraie recette de consolidation : repartir de r265 avec une séance fictive active puis vérifier en Chromium activation (pas seulement controllerchange), rechargement, coupure réseau, reprise/clôture, Journal, deux onglets puis retour arrière avec restauration du module et des données. Rejouer aussi les garanties du cycle en cours et les règles REC-001 / RESET-001 / BONUS-001. La recette hors ligne d'un lot isolé ne vaut pas pour le paquet composé. Ne pas promouvoir le composé sur cette preuve seule ; la recette mobile reste séparée.
