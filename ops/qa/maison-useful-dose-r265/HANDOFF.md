# Coach Maison r265 · Travail utile d’un créneau régional

**Branche isolée, rien publié ; revue indépendante GPT puis intégration séparée.**
Base r265 `aa755d1f867e1552e5397082cbdd9b6f91a4ae11`. Code exact `11cd986dcc76ed9f2aafc72179d1901a87f66356`, blob de `demo2/index.html` `5d473c0bdaf0f11d33cb10bb5ce90f783fad2385`. Le delta complet cible [index.html seul, +32/−3](https://github.com/onestride-fr/stride/compare/aa755d1f867e1552e5397082cbdd9b6f91a4ae11...11cd986dcc76ed9f2aafc72179d1901a87f66356). Prendre ce diff complet, jamais le premier commit seul. Aucune modification du lecteur, du stockage, des media, du SW ou des autres éditions.

## Défaut de départ

Avec des profils fictifs handball/course, la représentation des priorités existe dans r265 mais le temps de travail disponible n’est pas utilisé. [Banc stock natif](https://github.com/onestride-fr/stride/actions/runs/49949399301) : neuf trajectoires, 81 clôtures sans double comptage, trois semaines ; 45 ou 60 minutes demandées, deux à quatre créneaux. Haut réellement estimé à sept minutes (une poussée au mur) au poids du corps, avec tapis et avec élastiques ; bas à 14 ou 21 minutes. Avec haltères+banc+kettlebell, 21 min bas et 29 min haut chez Régulier. Avec ce matériel en Débutant, 15–25 min. Ces chiffres sont hors échauffement et retour au calme, et ne sont pas les temps réellement mesurés chez un utilisateur.

Explication : le budget de séries traite la fréquence de tout le programme comme fréquence des muscles du haut. Le complément confirmé d’abduction d’épaule peut donc sortir du budget par séance alors que le rappel haut est le seul créneau qui travaille cette région. Le tapis et les élastiques ne donnent pas accès à un tirage direct classique dans le catalogue actif r265. Augmenter artificiellement la dose ou prétendre qu’un autre mouvement travaille le dos ne résout rien.

## Comportement candidat

Dans un split régional Maison illustré de 45/60 min, un créneau Haut réellement court admet au plus un complément de deux séries d’élévations latérales, seulement si les trois repères (poussée horizontale, tirage et poussée verticale) sont déjà dans la séance, le poids d’haltère est déclaré, la maîtrise visée est début/reprise, le temps et les crédits du muscle le permettent. Les crédits comptent les vraies expositions Haut; le mouvement ne prend la place d’aucun repère et n’est pas un tirage. Fatigue, activité récente, symptômes/restrictions, séances ponctuelles et séquences en cours n’activent pas le complément ; sa dose, la difficulté et les charges n’augmentent pas librement.

Le vrai écran Parcours donne la durée estimée de travail principal et laisse libre de conserver la séance, revoir la durée ou indiquer le matériel réellement possédé. Mention spécifique du dos non travaillé quand il n’y a pas de tirage compatible. Aucun blocage pour le temps, aucune durée garantie, aucun faux matériel, aucun ajout supplétif du tronc et aucun remplissage factice.

## Preuves

- [A/B natif sur quatre semaines](https://github.com/onestride-fr/stride/actions/runs/49950298196), source du harnais `6c7af5b560aaad2bc4132295997e58b2f23caec4`, build Démo du candidat SHA-256 `59b42032e3acf35d37b744ae9b6fd2c48849ec530c60cd6d1424b060e5afb511`.
- [Six bancs existants et attestation des octets](https://github.com/onestride-fr/stride/actions/runs/49950536775/job/153961027978) sur le code exact après build catalogue : cadence/territoires, 17 contrôles d’aperçu Maison, 20 mixtes, 141 REC-001 + 5 raccords, 45 RESET, BONUS-001. Bancs REC/RESET/BONUS de contrats existants, pas test physique.
- Les premiers runs [49949831356](https://github.com/onestride-fr/stride/actions/runs/49949831356) et [49950027687](https://github.com/onestride-fr/stride/actions/runs/49950027687) restent tracés : notice non raccordée au vrai Parcours, puis erreur de portée JS détectée sur Haut sans tirage après ajout du rendu ; les deux corrigées dans le candidat final. Ne pas récupérer ces premiers produits.

- [PWA Chromium exacte, deux sens](https://github.com/onestride-fr/stride/actions/runs/49951044946/job/153962774690), harnais `e4b21f6b` : r265 → candidat → r265, clés staging distinctes par SHA du HTML et anciens workers réellement `redundant`. 208 échecs HTTP volontaires de l’origine et contexte Chromium hors ligne. Première séance terminée stock, puis deuxième séance Maison chargée candidate : aperçu, lecteur, vrai rechargement actif/reprise via Accueil, deux séries latérales, fin et Journal hors ligne. Retour ancien worker : octets de profil, Journal et progression inchangés après réouverture de deux onglets et ouverture de Parcours stock. Pas d’écriture concurrente ni de modification des profils réels.

## Résultat apparié final

11/11 profils, **128 séances clôturées par version** et **600 doses communes strictement identiques**. Dix profils Maison et un témoin Salle (8 séances, 56 doses ; résultats de prescription, aperçu, reprises et Journal exacts). Dans 19 créneaux Haut avec matériel compatible, un seul complément de deux séries (pas de changement aux exercices du bas) : 29→34 min chez les réguliers, 21→26 puis 25→30 min chez les débutants. Sur le profil fatigue, aucun complément le jour du signalement, puis trois créneaux compatibles sur les semaines suivantes. Poids du corps seul, tapis seul et élastiques gardent exactement exercices, doses et progression ; affichage du déficit de tirage et du temps hors phases préparatoires mesuré dans Parcours. Aucune séance fictive groupée avec les tests de contrats.

## Limites

Ne remplit pas systématiquement 45/60 min, ne crée aucune variante de tirage aux élastiques, ne résout pas la diversité sans matériel. Parts des différents groupes et niveaux non exercées ne sont pas déclarées validées. Mise à jour et retour arrière hors ligne validés sur le candidat isolé en Chromium ; à rejouer après composition. Aucun appareil physique iPhone/Android. Les tests simulent le calendrier et les doses réalisées, pas de performance athlète ni de statistique de terrain. Tenir séparé du complément tronc full-body CH15 et des règles Salle. Aucune fusion, publication ni modification des données réelles.
