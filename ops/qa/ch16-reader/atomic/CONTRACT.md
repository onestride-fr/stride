# C1 · contrat candidat de persistance · HOLD

Base 27b5f69440f2e190d6eefa15b733855a8fef957f. Arbre demo2 de 5ca831b2055d0953eb13bc29f06a7fbd5582b4b3 identique à 38c84b6c4e43c64630a71598d5ab84562d2daf62. Le [contre-test](../reconcile/p0.jsonl) a perdu 15 lignes lors du refus du reçu après sauvegarde. Le reçu doit donc faire partie du commit qui rend la clôture visible.

## Propriétés exigées

- Une seule autorité de lecture et d'écriture par génération. Profil fictif ciblé, lignée non réutilisée, révision attendue et tentative courante. La transaction compare la tête sous verrou IndexedDB et conserve la version précédente. Aucune écriture produit en miroir.
- Un départ identifie la séance au sein du profil et de la lignée. Un identifiant de tentative aléatoire change après RESET. Un reçu identifie la tentative clôturée et lie la proposition complète au parent. Un rejeu exact retrouve le reçu sans écriture. Même identité et contenu distinct, propriétaire différent ou révision périmée impliquent un refus.
- Le bilan ne peut modifier ni les anciennes entrées, ni les séries, ni les voisins. La Ponctuelle complète ou interrompue doit archiver une seule entrée et conserver le programme. Une clôture programmée complète avance d'une unité. Les variantes non démontrées restent fermées.
- Dans la même transaction stricte, ajouter reçu, version et tête contenant Journal, séance, statut et programme. Attendre oncomplete avant d'annoncer le succès. Si le commit échoue, retirer le lecteur spéculatif et reprendre depuis la dernière version confirmée. Si la page disparaît après commit, la relecture doit retrouver le bilan unique.
- La migration automatique est interdite. En recette, une injection contrôlée initialise uniquement le profil fictif. L'ancien localStorage reste indépendant. Un onglet non coopérant peut encore modifier cette source. La divergence doit suspendre toute nouvelle écriture et laisser les deux branches consultables séparément. Aucun choix arbitraire de branche.
- Le déploiement sûr requiert un protocole commun à tous les lecteurs, restaurations, RESET, producteurs et synchronisations. Le passage d'autorité depuis les vieux clients reste non résolu. Repli autorisé en lecture de la génération isolée seulement. Une page historique ne peut faire preuve de la présence ou de l'absence d'une clôture de la nouvelle génération.
