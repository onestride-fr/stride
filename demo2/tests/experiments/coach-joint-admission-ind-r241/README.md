# Revue indépendante de l’opt-in semaine conjointe (r241)

**HOLD avant une UX produit et une version déployable.** Aucun fichier du candidat auteur n’est modifié par cette branche de QA. Candidat exact `53a2a860fd3a078ea0996c1ca1527c78611a59ac3b530ce30694dd6486fe3634` au commit source de l’expérience `a3d5988629189b72697b01b747251aa155b4abca`. Chromium 143.0.7499.0, serveur local et profils neufs fictifs, réseau externe refusé, SW désactivé. Les six clôtures par profil sont des clics et validations natifs ; pas une preuve d’entraînement humain.

## Poursuite de semaine, durée et objectifs

- 5 profils × 6 fermetures = **30**. Global opt-in : J4 passe de vélo/épaules/triceps/hip à vélo/épaules/hip/presse à cuisses. Les séances J5 et J6 ont les mêmes exercices **et prescriptions par exercice** que le témoin Global sans opt-in. Chaque relance J4–J6 garde l’état actif identique et aucune lecture ou reprise ne réécrit l’ancien Journal. 26 séries directes en semaine 2 au lieu de 27 : quads 3→5, triceps 3→0, dos, pectoraux, épaules et fessiers inchangés. Le mouvement de poussée n’est pas absent, mais les séries directes sont bien différentes.
- Bras secondaire fait revenir à la prescription stock dès l’aperçu et donne six séries directes de biceps et six de triceps sur la semaine 2. Pecs avec **Force comme objectif secondaire** n’est pas admis par le filtre (ne pas promettre une variante Force) : aperçu et lancement ordinaires, neuf séries pectoraux en semaine 2.
- Cas expiration : proposition réellement affichée J4, puis **5,623 s** réellement attendues dans le navigateur jusqu’à la minute suivante, **aucune avance manuelle de l’horloge entre les deux clics**. Lancement revenu au stock. Tous les exercices, doses et la semaine réelle correspondent au témoin stock dans ce cas. Cela confirme un délai au changement de minute, pas une durée de vie garantie de 60 s ; une ouverture en fin de minute peut durer beaucoup moins.
- Temps muraux **clic d’aperçu → dialogue ouvert**, non mesures CPU et non statistiques représentatives : 214,097 ms (accepté), 273,404 ms (expiré), 171,347 ms (stock), avec cinq cas concurrents. Un autre passage sans concurrence sur le même navigateur a relevé 107,346 ms sur l’ouverture J4 du cas ci-dessous. Pas de garantie pour téléphone réel.

## Veto UX indépendant : navigation future, pas changement de date

Sixième profil fictif distinct, **quatre fermetures** de plus. En J4, ouvrir l’aperçu courant Global avec variante. Sans changer le jour, l’heure-minute, la durée ou la salle, fermer cet aperçu puis ouvrir par le **vrai bouton J5** l’aperçu futur ordinaire (vélo, presse pectoraux, tirage horizontal, presse à cuisses). Fermer et cliquer « C’est parti » avant la fin de la minute. La variante alternative **de J4** encore mémorisée se lance sans nouveau rappel ni acceptation spécifique (vélo, épaules, hip thrust, presse à cuisses). C’est un risque de produit, non un changement de jour ou une réécriture : le prototype est en opt-in instrumenté, sans interface d’acceptation réelle. La présentation de J5 se distingue visuellement du prochain départ ; elle ne doit pas servir de consentement implicite à la variante précédemment consultée. Contrat à valider avant produit : **présenter et faire choisir explicitement la prescription courante au point de départ**, ou annuler le ticket après changement de vue / indiquer son expiration sans surprise. Garder l’alternative ordinaire disponible. Pas d’annonce de déploiement.

## Rejouer

Préparer le candidat avec les commandes de `coach-joint-admission-r241/RESULTS.md`; le test exige l’empreinte ci-dessus et ne modifie pas le paquet. Les cinq longs témoins peuvent tourner indépendamment; la mesure sans concurrence vient du dernier témoin.

```sh
STRIDE_CHROMIUM=/chemin/chromium python3 -B independent-week-two.py CANDIDAT/demo2 balanced accept
STRIDE_CHROMIUM=/chemin/chromium python3 -B independent-week-two.py CANDIDAT/demo2 balanced expired
STRIDE_CHROMIUM=/chemin/chromium python3 -B independent-week-two.py CANDIDAT/demo2 balanced stock
STRIDE_CHROMIUM=/chemin/chromium python3 -B independent-week-two.py CANDIDAT/demo2 balanced arms
STRIDE_CHROMIUM=/chemin/chromium python3 -B independent-week-two.py CANDIDAT/demo2 chest force
STRIDE_CHROMIUM=/chemin/chromium python3 -B independent-future-peek.py CANDIDAT/demo2 balanced future-peek
```

Pas de restauration PWA, pas de test Safari ni téléphone physique, et pas de test de publication. Les six profils de cette revue sont distincts des 5 profils de l’archive auteur ; aucune combinaison du produit n’a été élargie.
