# Coach Salle r269 — admissibilité hors ligne de la composition CH14/15/17

Candidat de revue [1654aa85](https://github.com/onestride-fr/stride/tree/1654aa8536278b25c15038fc1575dc8f6a8d177c/ops/qa/r269-level-variety-cycle-admission) comparé aux octets de la Démo r269 (HTML c1847c59…, service worker 29d5de5…). Aucun code produit changé. Deux profils fictifs dans deux navigateurs Chromium indépendants : séance commencée sur r269, puis essai séparé de séance commencée sur le candidat. Réorganisation via Parcours et clavier, première série de rowing 20 kg × 10, reprise réelle via Parcours, avec cache actif et serveur local coupé. Forcer l'indisponibilité du fichier variété fait refuser le retour au stock et conserver la page du candidat hors ligne. Une fois la ressource rétablie, le retour récupère exactement la version r269 ; l'ordre, les données actives et le Journal restent inchangés jusqu'à la clôture. Exactement une séance clôturée hors réseau par parcours, une progression, première série consignée. 336 connexions locales coupées, 4 réponses 404 injectées. 15 exécutions de non-régression sur trois versions (sécurité, REC-001, RESET-001, BONUS-001, séries).

Reproduire le build de revue de 1654aa85, puis sur ce répertoire :
```sh
CHROME_BIN=/chemin/chromium node rollback.cjs "$BUILD"
START_CANDIDATE=1 CHROME_BIN=/chemin/chromium node rollback.cjs "$BUILD"
```
Dépendances : Playwright Node et Chromium 158. Navigateur automatisé local ; rien ne démontre ici la sauvegarde multiappareil, un onglet concurrent, les profils réels ou un iPhone physique. Aucune intégration ni publication.
