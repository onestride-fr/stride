# Banc isolé : préférence de séries en salle
Ce code ne constitue pas un déploiement. Partir d'une copie HTML du candidat
gelé, jamais modifier le dossier de référence. Sur racine du projet :
```sh
python stage.py /source/index.html /isolé/candidate/index.html
TZ=Europe/Paris node native.cjs /isolé/candidate
```
Le test utilise Chromium bouclé ; requêtes hors boucle locale bloquées.
Le mode automatique ne change pas la prescription existante. Le mode « trois »
peut allouer une série supplémentaire à un seul mouvement stable et compatible
sans enlever le reste : durée, crédits du groupe, âge, matériel et contexte
de sécurité sont vérifiés. Le mode « deux » ne convertit pas l’économie en
autres exercices. Aucune augmentation automatique de charge, aucune modification
d'une séance lancée ou du programme/historique. Les profils Force restent hors
de la règle. Le banc couvre la préférence locale, pas la synchronisation
multiappareil ni un iPhone physique. Le format de sauvegarde distante est
distinct ; ne pas promettre la persistance de cette nouvelle préférence sur un
autre appareil sans preuve. La mise à jour des programmes non commencés,
la complémentarité et le retour au calme font l’objet de lots distincts.

## Ensemble de répétition (non publiable automatiquement)
1. À partir du HTML figé hors ligne, utiliser foundation-stage.py pour un
   premier fichier sous un dossier séparé candidate/ (autres fichiers d'app
   copiés hors ligne). N'introduit jamais le nouveau marqueur dans un programme
   déjà commencé, ne modifie aucune date, aucun objectif ni aucune séance.
2. Appliquer stage.py au premier fichier vers une deuxième copie
   candidate/. Le choix des séries vient après le calcul du cardio : le
   réglage « deux » ne déclenche pas l'ajout d'un tapis en fin de séance et le
   réglage « trois » ne remplace ni le cardio ni les exercices déjà prévus.
3. Appliquer le stage.cjs du commit séparé
   9f3027920b9668b9608850fa2f39cb51520eab9e au HTML intermédiaire. Les preuves
   Chromium combinées dans ce dossier concernent le résultat exact dont le SHA
   est d680859ace357580d289a145bd5e816e36bc02653540ea2e7b79766150336623.
Pas de changement des fichiers gelés, de la version, des caches ou de la
sauvegarde en ligne. L'effet est limité aux profils éligibles, notamment sans
sport extérieur déclaré dans cette version. Tester séparément l'extension
d'activité habituelle et la persistance des préférences avant inclusion, puis
montée de version/cache, tests physiques si disponibles, et accord explicite.

## Répétition plus large 1.2.17 r77, non publiée
Après foundation-stage.py et avant stage.py, appliquer outside-stage.py dans
un autre dossier candidate. Ce signal est limité à une activité extérieure
déclarée une à deux fois et à un contexte neutre, sans objectif sport/épreuve,
repli si salle, restriction, fatigue ou activité enregistrée incompatible.
L'agrégat d'essai non versionné a pour SHA-256
33a1e98391a13f0064880e4324112fdc19453a648535f896a354a2e3a14cb1e6. Après avoir
copié ses fichiers dans une autre racine rehearsal-r77, utiliser
rehearsal-pack.py pour préparer localement les six ressources. Ne pas publier.
Les preuves exactes sont dans les deux rapports r77. Ni le réel programme
personnel, ni iOS physique, ni la persistance du réglage par la sauvegarde
connectée n'ont été validés. Candidats fessiers, bisets avancés et progression
n'appartiennent pas à cet agrégat. Les changements bénéfiques ne sont pas
universels pour les objectifs prioritaires haut/fessiers.
