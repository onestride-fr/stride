# QA indépendante des visuels d’exercice — r242
Exécuter dans un navigateur Chromium local, sur une copie exacte du dossier Démo **assemblé** par Pages, pas le HTML source. HTML servi pour cette reproduction : prototype Salle isolé sur socle Démo r242 (pas le HTML public), SHA256 06f4a675909e1bee4a8585c428d11a151932815d56f7d56c18ccf6c8547a1124, SW du paquet r242 c749ce0ede4f9e6d96baf2dcbcb9b2b2af17a4725ef5165fa07c5012d29fd76f.
Les bancs ne mutent pas le paquet, ne naviguent que sur 127.0.0.1, coupent le DNS public et utilisent des contextes jetables. Aucun compte ni profil réel.
```sh
node demo2/tests/experiments/r242-exercise-media/render-r242.cjs /path/to/assembled/demo2 /path/to/chromium
node demo2/tests/experiments/r242-exercise-media/cache-stock-r242.cjs /path/to/assembled/demo2 /path/to/chromium
```
Le rendu des médias est celui du socle r242; le prototype Salle ne participe pas aux fixtures. Le premier banc documente la signature avant correction, pas un comportement à préserver :
* Vélo Viren : 1 phase, 404 ; Développé assis Sylva : 2 phases, HTTP 200 image/webp indécodable ; Dead Bug Vespera : 4 vues sur deux fichiers, seul côté B 404. En liste/aperçu SVG sans erreur textuelle; la galerie annonce l’échec et revient à une phase visible.
* Mobilité épaules Azura : 3 phases (atlas 2172 × 724), rendu natif valide en cache chaud (1 requête), total 4 cas portrait/paysage.
Le second distingue MEDIA et le cache shell, force `Cache-Control: no-store` pour isoler CacheStorage du cache HTTP et compare le contrôle sans service worker. Les réponses mauvaises HTTP 200 text/html ET image/webp invalide persistent dans MEDIA (1 requête même après retour du vrai réseau). HTTP 404 non persistée ; WebP sain 1 requête cache chaud. Supprimer uniquement l’entrée du test, dans le contexte jetable, rend le WebP 720 × 720 au prochain chargement. La preuve ne couvre pas WebKit/Safari ni l’iPhone qui a signalé le défaut réel.

Les deux bancs ont ensuite repassé les neuf cas sur une reconstruction séparée du commit Démo e9dcc47a38d5a3d21c04c167baa88b5d2041290e. HTML source SHA256 4fe7ad810821be765b939a72ad712467f0c35712dbbb7acd6c5a7d02f173ab9f → HTML monté par constructeur Catalogue f2f893a7a21b184adea1484fe9c2ddcb955b3e145309f0036726fdeed47db184. SW source 2868cc3c5f1cdfc754fd7e6390378659d3a2013d78869b299712f239f28b9dcf → c749ce0ede4f9e6d96baf2dcbcb9b2b2af17a4725ef5165fa07c5012d29fd76f après constructeur et substitution de namespace Pages. Vérification locale des surfaces Démo concernées, sans publication ni lecture de données publiques changeantes.
