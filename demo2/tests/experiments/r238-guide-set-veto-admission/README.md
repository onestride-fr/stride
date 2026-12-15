# B seul — répétition d’admission r238, sans publication

Branche de développement basée sur `881ba2cb3bd20ff43bc7a9e39bec30152a099bce`. Aucun fichier produit de cette branche n’est activé : `B-only-local-production-shape.patch` et `B-only-rehearsal-stage.cjs` sont un overlay en archive dans le dossier des tests. L’overlay s’applique proprement à la source exacte (`git apply --check`), a été utilisé **uniquement en répétition locale** sans garde hostname, pour tester le véritable différentiel de production. A n’est ni copié ni modifié. Version publique, main, Lab, Officielle et backend inchangés.

## Portée minimale
Un Guide actif r238 dans la salle et sur le même exercice du même programme peut proposer « essaie une répétition de plus » malgré une série de cet exercice déjà validée comme difficile. B affiche à la place « Pas de hausse aujourd’hui : garde une marge confortable » si, et seulement si, une consigne d’augmentation `reps` ou `load` allait être produite et que le même mouvement a une série complète, numérotée et explicitement dure ou douloureuse dans cet actif et ce lieu. Périmètre testé : adulte salle débutant/régulier déjà sportif, débutant/reprise musculation déclaré, programme 2–3 séances, pas de séance ponctuelle/partagée/supplémentaire ni reprise dans une autre salle. Ne réécrit ni la prescription, ni une charge, ni le journal, ni les conseils des autres mouvements. Le Guide technique d’abord, les substitutions et les gardes santé r238 restent prioritaires. La preuve native cible le conseil `reps` reproduit; ne généralise pas l’activation à tous les niveaux ou à une autre strate.

## Épreuves locales
Stock HTML `7fdcd67d16a8ad262456ff495445fa35fb74fd727c368fb7377f374b7ddfefb8`, SW `13ed672463b2158ea863a39dd135ade997ea35f16a144f8787f287975c28b739`. RAW overlay B `3d6a2003a1a670e32b0f651e630afb337ba19e47f21fcade17d937d45890c7d1`, HTML de répétition `ad49a4ffb566c27d888206b7251910b68ca234b6e50e9ca4d493c3a13dec1d75`, SW local à clé distincte `85cece840ddff346c2262fe4c7b5c0ee47498622aa7b73d3d07b8f111f4cfacb`. Tous les 11 bancs r238 (8 workflow et 3 Guide) ont réussi contre ce build. Aucun bump de version.

Chromium, vraie PWA à même origine : stock exact → B → stock exact, avec un actif fictif. Attendre que le **client change réellement de contrôleur** après `registration.update()`, puis vérifier que le document de navigation hors ligne est servi par SW, avec SHA attendu, clés cache `./` et `./index.html` identiques, marqueur B présent seulement sur B, quatre imports du Coach intacts et anciennes clés core élaguées. Détecter également qu’un endpoint volontairement non caché est bien inaccessible. Les premiers essais sans attente explicite ont parfois servi l’ancienne version transitoire : ne pas en déduire une garantie de bascule instantanée au premier reload.

- Chest Press 30 kg : qualifier une vraie série de « difficile » avec les boutons, stock conseille encore 10 répétitions; B hors ligne retire le conseil. Le même actif, programme et journal sont byte-identiques après upgrade et avant action suivante.
- Tirage horizontal autre mouvement : Guide positif identique en B et après rollback stock, charge rappelée 27,5 kg identique; le ressenti difficile du développé n’efface pas le repère du tirage.
- Après rollback exact et coupure réseau réelle du serveur de test, clôture une seule fois (créneau 2→3, 13 lignes, historique 2→3). Nouveau chargement hors ligne byte-identique, aucun doublon.
- Seconde fixture isolée : Guide technique puis douleur/restriction r238 en B hors ligne, mêmes textes et dose inchangée. La douleur est un état fictif déclenché dans la fixture, pas un test clinique.
- Seule ressource froide absente dans le miroir : quelques illustrations d’accueil v181, hors périmètre de ce test. Aucun test iPhone/Android physique, aucun contrôle réel de synchronisation, aucun profil ni appareil réel.

## Reproduction
```sh
node B-only-rehearsal-stage.cjs RAW/demo2/index.html local-raw.html --rehearsal-only
node B-only-rehearsal-stage.cjs STOCK/index.html STAGE/index.html --rehearsal-only --published
# STAGE : actifs inchangés de r238, SW stock avec deux clés privées pour ce runtime.
sed -i 's/stride-demo-current-v1.0.185-r238/stride-demo-current-v1.0.185-r238-guide-veto-rehearsal/;s/stride-demo-illustrations-v7-1/stride-demo-illustrations-v7-1-guide-veto-rehearsal/' STAGE/sw.js
STRIDE_CHROMIUM=/path/to/chromium node sw-roundtrip.cjs STOCK STAGE
```

**Critères avant admission** : appliquer exactement cet overlay sur la base réellement approuvée; contrôles indépendants, diff de périmètre limité au Guide et révision/cache de livraison vérifiés; préserver le rollback hors ligne ainsi que les garde-fous santé, la technique, le journal et la charge sur les autres mouvements. Aucun déploiement ou publication autorisé par ce rapport.
