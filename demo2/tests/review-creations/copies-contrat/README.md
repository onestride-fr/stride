# Copies locales et sauvegardes · dossier de revue

Branche `codex/personalisation-copies-contrat-local`. Base bibliothèque `85aa2fe46ebbdffc6c917dc9341e5af04d97208f`. [Code et tests c0262c4](https://github.com/onestride-fr/stride/commit/c0262c4f82cf4194f7887b780218dd42ad449d9e). [Journal cumulatif](verification.log) · [Banc de contrat](../../copies-contrat.cjs) · [Revue précédente](../bibliotheque-complete/README.md).

## Parcours

1. Dans Objectifs → Mes créations, exporter une copie sans charges. Le contrat local `onestride-copy` v1 ne transporte que les lieux génériques, exercices, tours, séries prescrites, repos et indices des semaines. La bibliothèque exclut de l’export les modèles sans référence. Un import qui en contient est refusé pour éviter un contenu invisible.
2. Sur un autre profil fictif, importer ce fichier. Lorsqu’il faut choisir une salle, sélectionner la salle locale puis vérifier la copie. Le lieu actif est conservé. Une séance ouvre l’éditeur habituel. Pour un programme, examiner l’ordre des semaines et les structures, puis saisir les charges locales.
3. Enregistrer directement ou choisir **Adapter le calendrier et les séances**. Un créneau peut être modifié indépendamment même si la source est répétée. En présence de matériel incompatible, ouvrir la séance et confirmer une alternative. Le calendrier du brouillon est local. Le partage ne contient aucune date privée. Le retour sans sauvegarde abandonne le brouillon.
4. Utiliser **Sauvegarde privée** uniquement pour le transfert personnel. Le fichier contient les données sensibles en clair. Le restaurer ajoute un nouveau profil. Ne jamais le transmettre comme copie de séance.

## Contrat à rejouer avec Codex 1

Le banc exerce les écrans du candidat actuel. La validation croisée sur la future couche de Codex 1 reste à faire. Aucune modification du stockage commun, de index.html, du lecteur, du format privé, du partage ponctuel ni du backend. Le changement de sw.js se limite à la clé de cache `coach-demo2-v1.0.211-r264-personalisation-copies-locales-1`.

| Cas | Observation attendue |
|---|---|
| Fichier privé présenté au flux public ou copie présentée au flux privé | Refus sans ajout |
| Ancienne lecture de fichier terminée après une deuxième sélection | Aucun éditeur tardif, aucun enregistrement |
| Double import et titre identique | Identifiants indépendants, conservation des originaux |
| Modèle répété, deuxième séance adaptée | 12,5 et 19 kg localement, aucune charge au réexport |
| Sauvegarde privée du destinataire | Une seule entrée avec les séances et programmes reçus |
| Deux entrées privées dont la seconde est invalide | Aucun ajout partiel, état persistant inchangé |
| Restauration valide | Un profil ajouté, propriétaire réaffecté dans les registres, profil courant, Journal et Coach conservés |
| Onglet périmé, quota, réouverture hors ligne, retour r265 | Couverture cumulative par les scénarios Bibliothèque et Programmes |

Pour une future intégration, conserver les assertions métier et adapter les lectures de contrôle si le support de stockage change. Les contrôles de concurrence actuels couvrent les clients utilisant les mêmes verrous. Une écriture extérieure à ces verrous pendant une confirmation native relève du contrat commun. Aucun test sur appareil physique, aucune invitation distante, aucun déploiement.

## Reproduction depuis la racine

Node, Playwright et Chromium local sont requis avec les objets Git des bancs précédents, dont r265 `b4fd79ef2191c9304ab13336d4a409980a84f8b2`.

```bash
cd demo2
CHROME_BIN=/usr/bin/chromium node tests/creations-library.cjs --contrat
CHROME_BIN=/usr/bin/chromium bash tests/review-creations/copies-contrat/verify.sh
git diff --exit-code 85aa2fe c0262c4 -- index.html onestride-local-sharing.js
```

Le premier banc utilise Chromium hors ligne avec fichiers locaux fournis par Playwright. Le banc cumulatif utilise aussi un vrai serveur de boucle locale, attend l’activation du service worker, arrête le serveur et coupe le réseau du contexte. Les alertes attendues sont journalisées. Les données sont fictives.
