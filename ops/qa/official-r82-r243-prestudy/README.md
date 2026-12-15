# Officielle 1.2.22 r82 : étude isolée des repos et des atlas
**Aucun déploiement.** Aucune ref du dépôt `onestride-fr/onestride-officiel` n’a été modifiée. Ce dossier garde uniquement des scripts et des tests QA dans le dépôt miroir `onestride-fr/stride`, pas une autorisation de publier.

Base : artefact canonique 1.2.22 r82, dépôt `onestride-fr/onestride-officiel` commit `5fbb140a09ef3d900cdef9c0df7763f28c17cb58`, Pages `49613998696`, artefact `16914018894`. Il faut télécharger l’artefact et extraire `artifact.tar` dans une **copie locale**. L’ancien pointeur du miroir dans l’autre dépôt n’est pas cette base. Les générateurs refusent les hashes non reconnus.

## Volet média indépendant (testé)
`node prepare-r82-atlas-only-study.cjs <copie locale exacte du r82>`. Ce volet ne reprend ni menu, ni ordre de repos, ni stratégie Coach des démos. Le module officiel conserve ses tables, les racines `approved-r80` et `approved-r81` et le rendu historique hors atlas. Le chemin HTML natif est utilisé pour les poses de l’atlas ; chaque image conserve sa source et ses dimensions. Sur cache empoisonné, seule la ressource WebP de ces deux familles, à la racine du site, peut entraîner une tentative de réparation bornée. Cache sain inchangé, nom du cache média conservé, aucune réécriture des packs ni du journal.

Le `diff -qr` entre r82 et cette copie média donne quatre chemins :
```
ddf5d56d8e7078246402e09487923681fa07ae528a903f0123f4b1e654db06c0  index.html
791e176119b5027e20030c58fae38db3d36c6b783f583f1d3c6226c7068c1f71  stride-session-ui.css
4248e1f2428c9e816a2216d5f1b271c25e721ae13788929050bc46de5cd4629a  sw.js
b7329bdb7c8c0cce0771d2d6252272a0124ec4fcdf89c9eac7b40d5b009e506c stride-session-ui.b7329bdb7c8c.js (nouveau)
```
Tout autre fichier, dont l’ancien module fingerprinté, le SDK de compte, les métadonnées et tous les packs, reste strictement le même.

`CHROME_BIN=<Chromium> node official-r82-atlas-browser.cjs <copie média> <copie r82 stock>` : **PASS sur Chromium 143.0.7499.0 en boucle locale et profils fictifs**. Vélo Viren (1), Développé poitrine Sylva (2), Mobilité épaules Azura (3), Dead Bug Vespera (4, plusieurs fichiers), Planche Viren cadre 2:1, portrait et paysage, galerie et défilement, ancien chemin mannequin et panne 404 avec pictogramme entier. Le retour au calme facultatif existant reste utilisable. Pendant une mise à jour chaude, vérification que l’ancien worker est retiré et que le nouveau contrôle la page ; séance active identique, 1 seul appel à l’origine pour rétablir la ressource corrompue, SHA validés pour la clé réparée et une clé saine, mêmes octets après rechargement origine coupée. Pas de test physique iPhone, pas d’accès à un compte r82 en production.

## Volet UX séparé (pré-rebase, pas une proposition de layout final)
Faire d’abord `node ../official-rest-ux-r82/prepare-official-ux-candidate.cjs <copie du r82>` en adaptant les chemins des scripts au dossier courant. Ce premier port historique est r82 + état QA `c2b8d7d9`. Puis :
```
node prepare-r82-rest-r243-study.cjs <copie du premier port> ux
# ou, sur une AUTRE copie identique du premier port pour l'étude technique :
node prepare-r82-rest-r243-study.cjs <autre copie du premier port> combined
```
Le premier port a de nouveau obtenu ses 36 assertions ; le sélecteur r243 dans la variante UX a obtenu ses 18 assertions (fessiers, matériel, familles et budget, aperçu, insertion et minuteur). Les adaptateurs r82 de sauvegarde (dont OneStrideAccount), disponibilité et signaux douleur restent en place, reprise automatique à échéance incluse. Le pré-rebase ne reproduit **pas** la nouvelle demande d’inversion sur la Démo r244. Les copies UX et combinée sont techniques et provisoires, sans nouveau gate complet de parcours pour cet ordre appelé à évoluer.

Un éventuel accord ultérieur doit préciser le lot exact. Recontrôler alors le HEAD officiel, l’ordre UX effectivement validé si applicable, et l’ensemble du pipeline et des intégrités d’images. La version, la révision et le cache de publication devront être attribués à ce moment, et non dans cette étude.
