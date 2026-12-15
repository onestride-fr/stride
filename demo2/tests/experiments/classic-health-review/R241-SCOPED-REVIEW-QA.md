# Lecteur classique seul : admission QA sur r241 exact

Démo publique r241 / 1.0.188, paquet issu de `4d0027cbf51b46f5b28989e5eebe2af0dd8474e7`. Base de travail relue `4670074eef8314cf13684169efb1d7b56af903d1`. Le lot est une **preuve locale** ; aucun fichier de l’application, du Lab ou de l’Officielle n’a été modifié sur une branche publique de production.

La recette applique le lecteur déjà validé sur r240 sur les deux vues r241, source et paquet Pages. Emprunte les actifs et modules stock sans les réécrire. Changements runtime : **deux fichiers**, HTML (lecture bornée du marqueur, blocage de reprise du dossier marqué, Retour de Bilan intact) et service worker (clé de cache isolée). Changements tests : **deux fichiers** en surcouche QA. L’extracteur vérifie la présence conjointe des deux auxiliaires, puis les inclut réellement ; cinq témoins bornés/détachés s’exécutent sous le contrôle de sécurité exact. Aucun module, activation, producteur ni écriture de marqueur dans le paquet runtime.

## Résultats effectivement rejoués

- Les **8 commandes exactes** du workflow sont passées sur les deux vues attendues. Les empreintes des huit tests directs et de trois dépendances liées ont été comparées à Git avant staging. Le témoin explicite « 5 cas marqueur » est obligatoire pour valider la commande sécurité. Aucun test attendu retiré.
- Chromium 143.0.7499.0 : vrai passage du SW r241 au lecteur candidat, activate vérifié par CDP, navigation cache-storage hors ligne et empreinte HTML exacte. Profil fictif marqué : **22 kg × 10** préservés, pas de reprise à J+2, bilan/Journal lisibles, +1 série et +0 programme. Marqueur futur d’un dossier indépendant : aucune contamination des conseils, vrai bouton Retour du Bilan sans écriture.
- Seconde preuve native : changement vers une salle jumelle avec équipement confirmé, acceptation après un refus sans mutation, origine et Journal conservés. Une fois la séance normale reprise, les trois bascules r241→candidat→r241→candidat passent hors ligne avec les bonnes empreintes/cache, les quatre champs affichent **0 kg**, sauvegarde active identique, séries existantes conservées, clôture unique dans la salle jumelle. Aucune régression observée sur ce scénario multisalle non marqué.

## Rejouer

```sh
python3 -B r241-scoped-classic-gate.py SITE241/demo2 SOURCE_HEAD/demo2 classic-health-review-scoped-r240.py r241-history-source-overlay.cjs r241-history-health-overlay.cjs SORTIE
python3 -B native-scoped-classic-r241.py SITE241/demo2 CHROMIUM classic-health-review-scoped-r240.py
STRIDE_SCOPE_STOCK=SITE241/demo2 STRIDE_CHROMIUM=CHROMIUM \
 STRIDE_SCOPE_HASHES=c395c8aabe7e6139b02611c1abca04d910521c8bd1986c3c31e61329eff06e32:9286b4f9c5ffa4a54cb0136ba82553c00097ae0d96c8f12d9edb3cfb8a894fbb \
 python3 -B native-scoped-classic-r241-multisalle.py SORTIE/site/demo2 upper same
```

Utiliser un dossier temporaire vide comme répertoire courant du dernier banc : il y produit deux exports fictifs uniquement. Copie r241 exacte, Chromium et Playwright non inclus. Les hashes du lecteur **local** ne sont pas ceux d’une future version v1.0.189.

## Limites / décision

Admissible comme **lecteur seul** sur cette copie r241 ; autorité de déploiement à la racine. Avant une publication Démo éventuelle, mettre à jour le numéro et le cache de la version cible, ne prendre que les deux modifications runtime et deux tests, puis revalider ce build exact et les ressources publiques. Aucune activation biset, aucune Officielle, aucun coût. Pas de téléphone réel, de synchronisation distante, ni de compatibilité garantie avec un ancien lecteur incapable de faire respecter un arrêt produit par le futur biset. La politique de repli avant activation reste dans `SCOPED-ADMISSION-GATE.md`.
