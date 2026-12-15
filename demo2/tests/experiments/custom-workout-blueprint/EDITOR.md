# Première version expérimentale de l’éditeur

Prototype local r226, réservé au profil fictif et à 127.0.0.1. Ouvrir Objectifs
et « Préparer une séance personnalisée » : changer de salle (ou choisir Maison),
rechercher et filtrer le catalogue natif, distinguer poids du corps, matériel
confirmé et présumé. L’illustration et les zones musculaires viennent de
l’application. À un changement de lieu, conserver un brouillon non compatible
et l’indiquer plutôt que supprimer ou remplacer silencieusement le mouvement.
Les salles archivées et équipements absents sont exclus du sélecteur. Aucun
nouvel inventaire, compte ou stockage n’est requis.

Chaque occurrence garde son propre ensemble de séries (répétitions ou secondes,
charge facultative, repos de série et repos inter-exercice). Déplacement
par boutons, duplicata indépendant et suppression explicite. La durée est une
estimation de l’effort et des repos entrés, hors installation. Le brouillon
est en mémoire : « Vérifier le brouillon » contrôle seulement sa forme et
son inventaire, ne sauvegarde rien et ne lance pas. Aucun programme Coach,
profil, Journal ni séance active n’est écrit.

Rejouer les sept tests Node avec node --test. Le script stage.py prépare une
copie du build public r226 (SHA épinglé), à laquelle on copie les ressources
de la Démo avant test. Lancer native-browser.cjs sur cette copie dans
Chromium, avec profil synthétique et requêtes hors boucle locale bloquées.
Le test part de la vraie fenêtre Objectifs, confirme deux changements
de lieu, le matériel, l’illustration, le doublon et ses doses propres,
un exercice Maison de 42 s, ainsi que l’absence d’écriture du profil et
du programme. Pas de téléphone réel testé.

Ne pas publier cette fixture. Il reste à enregistrer des modèles séparés,
puis raccorder les occurrences et les séries individuelles au lecteur et au
Journal, en vérifiant les interruptions, la reprise et les durées. Le partage,
les circuits, les programmes mixtes et le binôme ne sont pas inclus.
