# Vérifier le retour arrière du Coach Salle (r269)

Ce contrôle ne publie rien. Prendre le **paquet de retour arrière généré par Pages**, pas les fichiers avant compilation. Le harnais a utilisé la Démo r269 (1.0.216) : HTML c1847c59c, SW 29d5de5a, base source be390d5e. Il complète la recette Chromium précédente (séance ouverte, clôture unique).

1. `python preflight.py RESTORE_DIST https://onestride-fr.github.io/stride/demo2/ --phase assets` vérifie les octets de chaque ressource obligatoire du worker à restaurer sans supposer que le worker ou l'HTML rollback sont déjà servis : 35 ressources dans ce paquet. Ne pas tenter le retour tant qu'une ressource manque ou diffère. L'ancien module de variété est requis même si le candidat l'incorpore au HTML.
2. Après un changement autorisé seulement, reprendre avec `--phase complete` pour contrôler aussi l'URL de navigation, index.html et sw.js : 38 ressources au total. Un HTTP 200 ne valide jamais le mauvais contenu octet pour octet.
3. Relancer la recette réelle de bascule/reprise hors connexion. Le check HTTP ne prouve ni l'activation d'un worker sur un appareil, ni la migration, ni l'absence de course après ce contrôle.

`python check.py RESTORE_DIST` lance les tests HTTP isolés sur le paquet exact : 404, contenu HTML de secours sous le chemin JS, redirection et ancien shell non restauré sont refusés ; contrôles corrects réussis. Aucun compte, navigateur physique ou déploiement.
