# CH13 — Shell candidat partiel et remise en ligne PWA

[Recette exacte 1/1](https://github.com/onestride-fr/stride/actions/runs/49956664527/job/153981439689) : harnais seul `fd36f036b557c832289acc7f62869d1ed2c2cec2`, issu de `faebb11d29f280bdefeee47fc85e462becfba263`. Programme candidat `d0f4d997580efefc77729410f699080b1b9c9299` face au stock `aa755d1f867e1552e5397082cbdd9b6f91a4ae11`. Les deux HTML et les deux modules variation sont servis octet pour octet ; SW candidat exact sauf nom de cache distinct **uniquement dans la fixture**. Les autres réponses sont simulées, l’origine est vraiment coupée au niveau socket, Chromium uniquement.

| Phase | Preuve |
|---|---|
| Partielle | Nouvel onglet reçoit exact HTML candidat sous le contrôleur stock #0, requête variation v2 HTTP 404. Installation #1 redundant, cache distinct sans entrée, stock intact. Un worker network-first ne protège pas ce chargement incomplet. |
| Première coupure | Le rechargement retourne l’ancien HTML stock (SHA `2b5ecd98…`) et le module v1, sans prétendre que le candidat est disponible. |
| Rétablissement | Le worker #2 entre en installation. Ne recouper qu’après nouveau contrôleur revendiqué, #0 redundant et 61 URLs dans le cache distinct. Les routes / et /index.html ont SHA `c95142d2adc7a2f092d1b2424cb37ec19f9ce3a0f0632db3680b1663f2a3df64`, variation v2 `6d240de75d436c081db61f6fd496a34f57c140b73cabb196d8c90cecd7dbd9b1`. |
| Seconde coupure | Rechargement de l’onglet initial et onglet neuf dans le même contexte renvoient le vrai HTML candidat et variation v2 disponibles, sans réseau. |

Le [rouge initial](https://github.com/onestride-fr/stride/actions/runs/49955657716/job/153978052215) recoupait avant la fin d’installation. Le [rouge instrumenté](https://github.com/onestride-fr/stride/actions/runs/49956542654/job/153981026142) l’isole indépendamment : CDP montre encore #2 `installing` au moment de la lecture vide, avec 61 entrées stock et 0 côté candidat ; aucune procédure de nettoyage automatique dans les deux HTML exacts. Remplacement **du banc seul** : boucler côté Node sur le vrai booléen résolu de `page.evaluate`, puis contrôler identité du contrôleur et SHA des entrées plutôt qu’un nom de cache.

Le **premier incident reste établi** : le candidat peut arriver en ligne depuis un serveur encore incomplet (v2 404) et l'ancien worker transmet cette incohérence. Le SW candidat source utilise par ailleurs le nom stock, contrairement à la fixture. La recette ne prouve ni distribution cohérente au CDN, ni compatibilité avec tous les onglets, ni aptitude à publier, ni recette mobile physique. GPT garde la revue/intégration ; aucune édition ni jalon A/B modifiés.
