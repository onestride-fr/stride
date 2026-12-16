# Mes créations · bibliothèque personnelle

Base eec8d32, commit 7368744897c6512c1583d6af742cec018f20fbee. [Résultats](results.log). Depuis demo2, lancer `node tests/creations-library.cjs` avec Chromium, Node et Playwright.

Depuis Objectifs → Mes créations, rechercher dans les cartes ou filtrer par favoris. Dupliquer une séance ouvre le brouillon à modifier et enregistrer. Dupliquer un programme crée une nouvelle progression sans recopier les bilans. Les identifiants de favoris restent dans le profil. Aucune suppression de modèle.

Le banc Chromium mobile a vérifié la persistance du favori après rechargement, la recherche, la distinction des identifiants d’occurrences, les doses de la séance initiale et de la copie (10 et 15 répétitions) et le démarrage à zéro de la copie du programme. Le test attend la fin du retour navigateur avant rechargement. Pas de test physique ni de synchronisation distante. Les copies de programmes reprennent le contenu initial et ne proposent pas de réédition du calendrier.
