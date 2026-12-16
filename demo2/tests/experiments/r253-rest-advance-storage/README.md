# r253 — Passage à la série suivante sous conflit de stockage

Exécuter `node demo2/tests/experiments/r253-rest-advance-storage/witness.cjs demo2/index.html` sur le parent exact. Le test extrait les deux fonctions réelles du lecteur. Un stockage de test simule la sauvegarde plus récente d'un autre onglet et un refus de sauvegarde. Aucun compte, réseau, profil réel ou moteur de progression n'est utilisé.

La variante testée déplace la mutation du repos dans le helper atomique et compare l'état durable sans le choix de série éphémère. Le test couvre reprise standard, série supplémentaire, choix bloqué par la règle existante et perte de la persistance. Le retour booléen ne suffit pas pour l'interface : avant intégration, traiter le message de rechargement, l'expiration automatique et éviter tout autre appel à `save()` sur un état périmé. Aucun déploiement candidat. La comparaison locale n'est pas un verrou entre onglets ni une correction de synchronisation.
