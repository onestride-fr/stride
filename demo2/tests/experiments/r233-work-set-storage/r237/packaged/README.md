# Répétition du paquet Qualité Démo r237 — aucune publication

C’est la validation du code de série ordinaire déjà archivé en 0a5676c. L’intégrer seulement avec un prochain lot Démo, sur sa base exacte et après validation. Aucun numéro public réservé.

Depuis un checkout immuable 9aae4f6db6785c8f57342263239c1b55cbe0659f et un dossier vide:
```sh
P="$(mktemp -d)"
bash prepare.sh /chemin/source-r237 "$P"
export CHROME_BIN=/chemin/chromium TZ=Europe/Paris
export NODE_PATH=/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules
node cache-rehearsal.cjs "$P"
```

La recette applique les quatre remplacements du code à la source Git épinglée, et reproduit exactement la portion Démo du workflow Pages (archive Git, retrait des tests, constructeur du catalogue déployé, substitution du cache de shell Pages). Lab et Officielle ne sont ni assemblés ni touchés. Les 878 fichiers de chaque build sont comparés intégralement : seuls index.html et sw.js diffèrent; le diff SW est uniquement le nom de cache shell provisoire. VERSION, BUILD_REVISION et les médias restent inchangés. Stock généré SHA 87300d44… identique à la Démo r237 publiée; candidat SHA 88e22a93… identique au patch HTML testé.

Sur le candidat issu du build, les bancs natifs ordinaire + bascule et classique + écritures secondaires ont été rejoués, SHA bruts a276dc3ec70a122dc927911041c61bd69b33dc384deb0567123052ff16bf196b et 40900b90346dc0084dfdda1c8ed7787c870c996bd425b4ea578edef2b1ae0703 (reproduction identique aux preuves parentes).

Banc SW Chromium, réseau externe interdit, serveur de boucle locale : passage stock → candidat et restauration candidat → stock, empreintes des index dans les caches vérifiées et anciens shells évincés. Chargement hors ligne candidat, séance ordinaire déjà active inchangée; quota simulé avant premier clic, pas de repos/série, charge et répétitions conservées. Deux clics après suppression de la panne donnent une série, restaurée à l’identique après rechargement. Fin via boutons Terminer la séance / Enregistrer mon bilan ; quatre séries, une entrée terminée, programme 0→1. Retour au cache stock + démarrage hors ligne : état du programme, Journal, actif et profil synthétique voisin identiques. Données de fixture uniquement.

Pas de test d’import de sauvegarde, de synchronisation réelle, de téléphone physique, d’hébergement ou de quota lors de la clôture, d’un chrono ou d’un signalement de douleur. Le déploiement ne fait pas partie de cette recette.
