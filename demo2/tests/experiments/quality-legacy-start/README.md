# Anciennes sauvegardes : démarrage sans bilan enregistré
À la racine du projet, exécuter `TZ=UTC node start-browser.cjs chemin/vers/la/copie-Démo`
avec le binaire Chromium attendu sous local-browser. Le banc bloque les
requêtes hors boucle locale. Il restaure un profil fictif et 420 séances
depuis le sélecteur d'import natif, puis vérifie le bouton Démarrer depuis
l'accueil, la correspondance avec Parcours, les deux témoins de repli des
séries et le maintien de la protection. Les anciens journaux ne sont pas
réécrits et aucun bilan n'est inventé. Sur la base r228 avant correctif,
`EXPECT_LEGACY_START_FAILURE=1` reproduit les deux erreurs au lancement.
