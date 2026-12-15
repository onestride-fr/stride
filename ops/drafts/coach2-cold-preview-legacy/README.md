# Salle — aperçu et lancement d’un programme jamais démarré
Source de départ : GitHub 881ba2cb3bd20ff43bc7a9e39bec30152a099bce, Démo r238. Le successeur d18ab6a ne change que le Lab. Candidate en branche locale draft/coach2-cold-preview-legacy ; aucun déploiement.

## Témoin natif
Chromium, données fictives, aucune requête externe. Parcours → Voir et organiser les exercices → Accueil → C’est parti. Avant le correctif, Débutant (7 exercices, 2 séries de musculation) et Régulier (5 exercices, 3 séries) concordent. Un ancien profil Régulier, programme pas commencé sans champs sessions/changes/partialSessions, a un aperçu valide de 5 exercices mais le lancement échoue sur « Cannot read properties of undefined (reading 'slice') ». L’ancien journal d’un autre cycle, la configuration matérielle et des champs hérités opaques de profil sont conservés.

Le candidat partage la résolution d’aperçu/lancement à l’étape actuelle pour un programme Salle identifié comme jamais commencé. Aucun changement de stratégie, d’objectif, d’identifiant, de dates, d’historique, de séance active, ni de migration de données. Le début de séance ne crée pas les champs historiques manquants ; seul un vrai bilan enregistré crée son propre élément de séance et sa note de progression. Ne pas réinterpréter un programme déjà entamé ou des structures douteuses (ancien programme en cours sans champs historiques non réparé ici). L’ancienne séance reste identique octet pour octet ; retraitement du même bilan sans effet.

Après : mêmes 7 et 5 exercices, mêmes détails de prescription entre aperçu et lancement, plus 5 exercices et 13 validations enregistrées sur l’ancien profil. Reprendre une séance telle qu’ouverte ne la modifie pas. Le bilan fait avancer de 0 à 1 avec une entrée nouvelle, sans réécriture rétroactive des anciennes entrées.

## Rejeu
Sur un checkout exact de la Démo r238, vérifier le patch avec git apply --check puis l’appliquer sur une branche séparée. Construire Démo avec ops/build-stride-demo-catalogue.py dans deux répertoires de test, témoin et candidat. Lancer python native.py STAGE CHROMIUM CHEMIN_INDEX control sur le témoin et python native.py STAGE CHROMIUM CHEMIN_INDEX fixed sur le candidat. Unitaires : node demo2/tests/coach-cold-gym-resolution.cjs, suites r238 listées dans logs/suites.log. Le fichier bundle suppose que le commit de base est présent.

Limites : conditions d’inventaire et durée stables dans le témoin ; pas de Safari/iPhone, de synchronisation réelle ni de reproduction sur l’Officielle r81. Aucun changement Lab, Officielle, backend, main ou numérotation officielle.
