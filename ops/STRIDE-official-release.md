# STRIDE officiel — publication et isolation

- `/app/` est l’adresse à partager pour démarrer un vrai programme. La Démo reste à `/demo2/`. Le Lab reste indépendant.
- Le fichier `ops/stride-official-source.txt` fige le commit source : une nouvelle Démo ne modifie pas l’officielle. Pour promouvoir une nouvelle version, épingler le commit de la Démo validée. À la promotion, mettre également à jour `ops/stride-official-version.txt`. Si un correctif reste dans la même version publique, incrémenter la révision du cache et compléter les notes de version sans modifier la Démo.
- Les profils, le journal, les inventaires, les sauvegardes et les caches sont séparés. Aucune reprise automatique de la Démo. Le catalogue officiel utilise `stride_v1_gyms` et `stride_v1_equipment` et ne copie pas les salles de test. L’accueil propose Maison, les salles communes ou la création locale d’une salle. Pour rendre une salle commune, utiliser Mes salles → Partager cette salle au catalogue.
- Dans la V1.0, la lecture est libre et la contribution se fait sans compte ni code. Une installation garde un identifiant technique privé, enregistré sous forme hachée et limité en fréquence. Le premier signalement donne « À vérifier » ; un second signalement confirme l’absence, y compris par la même installation lors d’une autre séance. Deux envois dans la même séance ne comptent pas deux fois. Le catalogue ne reçoit ni profil ni historique. Les tests à deux contributeurs peuvent être exécutés en transaction avec annulation.
- Avant promotion : régressions coach, durée, Occupé, journal, historique, profils, première ouverture, reprise en ligne/hors connexion, et lecture anonyme des catalogues dédiés. Vérifier `VERSION`, `BUILD.txt`, manifest/écran d’accueil et la page installée. Les parcours critiques ont été exercés dans un navigateur mobile simulé ; l’installation et la reprise sur iPhone physique restent à confirmer.

## Parité du catalogue avant promotion

- GitHub Pages génère le même comportement pour les deux éditions via `ops/stride_catalogue_build.py` et le même client catalogue. Seuls les points d’accès et l’identifiant local changent ; le déploiement s’arrête si les deux variantes divergent.
- Le SQL Démo se génère avec `python3 ops/build-stride-demo-catalogue.py --sql`. Il applique la même règle à `demo_gyms` et `demo_equipment` et isole les signalements dans un schéma privé dédié. Rien n’est copié entre les deux environnements.

- Convention d’affichage : la Démo conserve le numéro, Actualiser et son état à l’accueil ; l’officielle les affiche uniquement dans « À propos ». Le script de publication applique la convention à chaque nouvelle version.

## Numérotation indépendante
- La Démo suit les essais ; l’Officielle suit les sorties. Le commit source exact reste épinglé, sans recopier les données. Les notes officielles décrivent uniquement les changements livrés et indiquent la Démo source.
- 1.1.0 utilise l’édition `mannequins` : les interactions, silhouettes, correctifs de rotation et séances ponctuelles viennent de la Démo ; les photos du Lab, les huit exercices qui en dépendent et les prénoms des avatars attendent la sortie visuelle.
- Pour la future 1.2.0, attendre les images validées puis préparer l’édition complète à partir d’un instantané précis de la Démo ; vérifier la parité et l’isolation avant de changer le pointeur. Le niveau d’édition doit être explicite : ne pas faire pointer 1.1.0 sur une Démo ultérieure par défaut.
