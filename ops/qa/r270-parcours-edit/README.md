# Parcours / Ajuster et ajouter un exercice

Candidat de développement à revoir, construit sur le commit Démo r270 `6fba6f897a6498d217fecacc809635409f7e7235`. Aucun changement dans les éditions publiques depuis ce dossier QA. Ne pas déployer ces scripts.

- Ajuster ouvre le formulaire directement depuis Parcours et Mon programme. Le bouton au bas de l’agenda utilise l’icône des réglages et garde la même position pour les semaines à trois ou sept séances sur quatre formats Chromium. Durée totale, rythme et résumé actualisé. Sur un programme non commencé, le rythme peut changer après confirmation ; sur un programme entamé, le réglage de durée est possible mais le rythme n’est pas encore modifiable sans une migration préservant la semaine en cours et les indices historiques. Une séance ouverte, le journal et les autres profils restent intacts. Le stockage plein et un changement concurrent font échouer sans annoncer un succès.
- Fiche d’une séance à venir : pied fixe « + Ajouter un exercice ». Filtre musculaire et matériel admissible, sans plafond arbitraire, sans doublon. Vignette agrandissable indépendamment ; carte vers la fiche native (illustration, silhouettes, guide), confirmation distincte. Ordre existant conservé avant les extras. Ajout valable sur cette séance et sur cet appareil : l’intégration à la sauvegarde et la recette entre appareils restent à faire.
- Récupération non bloquante et Journal préservés. Les deux tests ont été rejoués sur la même composition. Pas de test iPhone physique.
- Ne pas confondre avec le déplacement d’une séance dans la semaine, chantier distinct non activé.

## Rejouer

Préparer playwright et un exécutable Chromium (`CHROME`). À la racine d’une copie du dépôt :
1. Archiver le répertoire `demo2` du commit r270 sous `editor/site` et placer une copie de son `index.html` dans `editor/base.html`. Utiliser le build standard du catalogue pour obtenir les ressources absentes du dépôt. Garder un paquet stock séparé.
2. Exécuter `python editor/build.py` puis `python extras/stage.py editor/site/demo2` (dans cet ordre). Puis `python editor/test.py`.
3. Lier `editor/candidate` vers `editor/site` et `editor/stock` vers le paquet stock (contenant le sous-répertoire `demo2`), puis `python extras/native.py editor`.

## Progression Accueil / Parcours

L’Accueil comptait le rang atteint, Parcours uniquement les séances validées. Le candidat affiche le même nombre d’étapes (et le même pourcentage) dans les deux écrans. Les séances partielles conservent leur état ; les clôtures, données et scores Coach ne changent pas. Avant : 29 % contre 0 % sur 7 séances partielles avancées sur 24. Après : 29 % et 7 / 24 aux deux endroits. Retest : 5 cas × 3 formats dans Chromium, ancien journal incomplet compris.
   
Indépendant des écritures de planning : `python progress/apply.py <demo2/index.html>` sur stock ou sur la composition, avant la création du cache. Rejouer avec `python progress/test.py <demo2>` et, pour le stock, ajouter `baseline`.
