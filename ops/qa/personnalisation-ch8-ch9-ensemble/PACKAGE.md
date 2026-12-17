# CH8 / CH9 : mise à jour du vrai paquet Démo

## Décision pour la revue GPT

Le correctif est isolé dans `ops/build-stride-demo-catalogue.py`, commit `ca92d555e3cdbc979756b4ed65a6f3e165fcadc2`, sur la composition CH8 + CH9 `8fa6a76b6075b78a49018e81407c2aca0edbb78c`. Aucun changement du générateur partagé, du constructeur Officielle, du SW source, ni du lecteur, de la sauvegarde ou des objets créés. Aucun déploiement.

Le builder propre à la Démo prend le SHA-256 des octets de `onestride-creations.js` et applique la même URL complète à l’unique balise de chargement HTML et à l’unique entrée de précache. La réécriture se fait **avant** le calcul de la clé du shell. Les anciens arbres sans ce module restent constructibles ; si ses octets ou un des deux branchements manquent, le build refuse le paquet. On ne confond pas ce versionnement d’asset/SW avec une hausse des versions fonctionnelles r264/1.0.211.

## Résultat confirmé

[GitHub Actions 49986201949, job 154078754207](https://github.com/onestride-fr/stride/actions/runs/49986201949/job/154078754207), workflow `558addfd2cabfc53a37d400c65f5be4b5576b67a`, vert. `PACK_BUILD_CONTRACT_OK` et `PAGES_CREATIONS_WARM_ROLLBACK_OK` en sortie. Les deux tentatives préalables n’ont pas atteint le produit : le garde du banc incluait des pièces de test que Pages enlève ; il est maintenant aligné avec la liste des fichiers publiables.

| Mesure | Bibliothèque existante | Bibliothèque + aperçu + paquet versionné |
|---|---|---|
| URL module | `?v=manual-native-2` | `?v=2fd5324eb83bd8bdd92c9d13bce1c4c0bfb9e3e26de8b013bfc92ea5fcef5495` |
| Clé shell réelle (suffixe) | `e1bdfa869b151812` | `7f6c31d3d6bb473e` |
| SW compilé SHA-256 | `ea54727d7ad0632c50e50d11c43a08966305610bdb0507e9b48e7a7af6aab9d5` | `900f839d677995ffca6f5d16966b66f584bd76d6b7b39a6fdf136d5f322a94b0` |

Mise à jour en ligne, deux changements réels de contrôleurs, neuf lectures hors ligne authentiques avec le bon HTML/module, absence d’ancienne URL en CacheStorage sur la nouvelle version, retour inverse exact. Journal, programme Coach et séance active stables à l’octet au changement ; bibliothèque, programme personnalisé et import/refus testés avec le même parcours qu’en contre-recette. 

### Frontière de la preuve

Le banc prend la bibliothèque fonctionnelle `40e340f2c3b7cd04a8ad43e76ff9c74c5d43aaeb` et le candidat exact ci-dessus, sans greffe au runtime ni suffixe QA injecté. Les étapes source de Pages qui forment le paquet Démo sont appliquées, dont suppression des tests, builder catalogue, renommage de clé `stride-demo-current-`. Le job ne publie aucun artifact Pages, ne construit pas la sortie Officielle ni ne lance les jobs Lab (qui n’écrivent pas le trio HTML/SW/JS testé). Sous localhost avec vraies mises à jour Chromium, l’ancien SW passe `redundant` et l’unique espace shell actif correspond aux octets attendus. Origine réellement stoppée, puis profil relu. Un onglet écrivain ; l’autre observe sans écrire. Pas d’appareil physique, de mise à jour CDN réelle, de multiappareil ou d’ancien écrivain concurrent.

### Consignes d’intégration

Appliquer le correctif dans la branche de consolidation de GPT, pas sur Codex 1/2. Rejouer le banc sur les futurs SHAs exacts avant publication si l’intégration combine d’autres changements à r265+ ; le présent résultat ne couvre pas cette future composition. Ne pas reporter le pourcentage d’avancement, fusionner, déployer ni transférer sur l’Officielle à partir de ce dossier.
