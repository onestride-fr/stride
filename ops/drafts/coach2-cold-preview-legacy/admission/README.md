# Admission bloquée : garde des listes de journal incomplète
Candidate local source 3cfdde147620ad5db030ffd94f91463fdcbb3d1c, patch exact au dossier parent et pas modifié. Stock public r238 source 881ba2cb. Pas de publication ni de modification d'application dans cette étape de vérification. Données exclusivement fictives et réseau sans backend.

## Ce qui passe
- Vrai Chromium Service Worker, même origine, contrôleur remplacé et anciennes clés nettoyées : r238 public exact → candidat → r238 exact. Chaque navigation hors connexion contrôlée par le Service Worker a vérifié le SHA-256 du HTML renvoyé depuis son cache, et une demande hors cache a échoué.
- Réel bouton Reprendre : instantané complet actif, programme, ancien journal, matériel et champs hérités intact, champs absents toujours absents. Pour représenter une restauration legacy déjà active, le banc crée la séance normalement sur stock et construit **uniquement dans la fixture** la forme persistée sans listes. Le stock ne peut pas naturellement lancer cette ancienne forme, comme démontré séparément.
- Candidat réinstallé : 13 activations via la fonction de validation réelle avec temps simulés, aucun remplissage anticipé du journal du programme, bouton natif de bilan, un nouvel élément/une progression, aucun effet d'une seconde soumission, persisté au rechargement hors ligne.
- Programme avancé sain : lancement possible, programme et historique non réécrits.

## Causes du blocage
| Cas | Stock exact | Candidat |
|---|---|---|
| sessions objet | exception | refus explicite, intact |
| changes chaîne | ouvre | refus explicite, intact |
| partialSessions objet | exception | refus explicite, intact |
| sessions chaîne | exception .map | exception .map, intact |
| partialSessions chaîne | ouvre | ouvre au lieu de refuser, intact au lancement |
| programme avancé sans sessions | exception .slice | même exception, intact |

Les deux chaînes d'un programme froid ont une longueur non nulle, ce qui exclut d'abord le détecteur froid ; la validation de type conditionnée à ce détecteur ne s'exécute donc pas. Pas d'admission avant une garde de forme indépendante de la qualification froid/avancé. Les exceptions ne sont pas un effet nouveau du candidat dans les témoins, mais elles ne sont pas couvertes. Aucun correctif supplémentaire appliqué.

## Rejeu
Générer le stade Demo stock à partir de 881ba2cb avec ops/build-stride-demo-catalogue.py et remplacer le préfixe coach-demo2- par stride-demo-current- dans le sw.js de stage (comme le workflow Pages). Générer candidat de même à partir du patch précédent. Ajouter au nom du cache candidat uniquement le suffixe de répétition 1.0.185-r238-legacy-cold-admission-local avant -catalogue-5. Les contenus exacts attendus sont dans stages.sha256. Dépendances locales : Python Playwright, Chromium 143.

- python admission.py STOCK_ROOT CANDIDATE_ROOT CHROMIUM : preuve SW, reprise, sauvegarde hors connexion et gate de corruption. Le gate doit sortir 2 sur ce candidat.
- python shape-matrix.py STOCK_ROOT CANDIDATE_ROOT CHROMIUM : A/B d’observation informative avec SW désactivé, même UI de lancement, sans écriture sur un vrai profil.

Pas de Safari, d’iPhone physique, de synchro ou de release complète. Le retour stock démontré intervient avant la nouvelle validation ; la nouvelle entrée est vérifiée par un second rechargement hors ligne sous le candidat.
