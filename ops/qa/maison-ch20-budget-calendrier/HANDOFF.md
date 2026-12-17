# CH20 Maison — plafonds 60/90 min et jours choisis, quatre semaines

## Candidat et périmètre

Base exacte `c6c95b46a60475909b9ff2abc142d0eba7a81ff2`, build `5304d856526490574879ee2486a5a9dcc031299873c21b4d87628623448de9f9`. Candidat produit `72bf374acbd056e1759bf4caff77722fd52222f7`, HTML brut `e35c05ff3e7fa51cd1f9c86e0d239c429f422c0f`, build `5af7c4333f28871a57ecac07f96e5e0e4f2a091a4e79c9d612bc29554a20d8a9`. Branche `qa/ch20-maison-budget-calendrier`. La seule modification produit du [delta](https://github.com/onestride-fr/stride/compare/c6c95b46a60475909b9ff2abc142d0eba7a81ff2...72bf374acbd056e1759bf4caff77722fd52222f7) aligne le plafond d’éligibilité à la progression déjà existante sur la durée maximale Maison adulte, 90 min, au lieu de 60. Ne change ni la dose par défaut, ni la règle de preuves de réussite, ni la prise en compte de la fatigue, ni les horaires communs.

Le nombre historique « 16 paires » ne possède pas de matrice ni de lien reproductible fourni. **Ce dossier apporte huit paires explicites**, dont sept Maison et un témoin Salle : même profil fictif aux deux durées, quatre semaines à chaque durée et par bras. Le [diagnostic initial](https://github.com/onestride-fr/stride/actions/runs/49971870271) est lié à la base exacte ; les sorties JSON sont archivées dans `baseline-c6c95b46.json`. Le [contrôle candidat](https://github.com/onestride-fr/stride/actions/runs/49972115954) rejoue les mêmes parcours natifs et vérifie les portions de dose inchangées contre ces sorties : **8/8 dans chaque campagne, 192 clôtures par bras de comparaison**, 60 et 90 minutes réunies. Le compteur ne comprend pas les contrôles ponctuels de fatigue, ouverts mais non clôturés.

## Matrice et disponibilités

| Profil | Matériel | Jours effectivement choisis dans Objectifs |
|---|---|---|
| Pecs puis rappel Dos, Régulier, novice muscu | Tapis, haltères, banc, kettlebell | Lundi, jeudi |
| Jambes puis rappel Haut, Débutant, novice muscu | Aucun | Lundi, jeudi |
| Fessiers puis rappel Haut, Régulier, novice muscu | Tapis | Lundi, mardi, vendredi |
| Haut puis rappel Fessiers, Débutant, novice muscu | Tapis, haltères, banc, kettlebell | Lundi, mardi, vendredi |
| Dos puis rappel Pecs, Régulier, reprise muscu | Tapis, élastiques | Lundi, mardi, vendredi |
| Pecs puis rappel Dos, Débutant, novice muscu | Tapis, haltères, banc, kettlebell | Lundi, mardi, jeudi, samedi |
| Jambes puis Fessiers, Régulier, novice muscu | Aucun | Lundi, mardi, jeudi, samedi |
| Témoin Salle, Régulier, novice muscu | Parc fictif de machines confirmées | Lundi, mardi, vendredi |

Deux activités sportives habituelles déclarées, sans inventer une séance externe ou un état médical. Le vrai écran Objectifs interprète la disponibilité, demande un choix et enregistre les jours retenus. Les slots sont lancés ces jours-là et les quatre prochaines dates Maison vérifiées depuis le Parcours à chaque étape (calendrier simulé, UI et sauvegardes réelles dans Chromium). Pour le témoin Salle, jours sauvegardés dans le même formulaire, moteur et doses comparés sans lui attribuer la projection Maison. Pas de test de déplacement de créneau ni de test de terrain.

## Cause et résultat fonctionnel

- **Pecs/rappel Dos 2 j :** même base et mêmes expositions au développé haltères. En référence à 90 min, S5–S8 gardaient le 8–10 et 47 min prévues ; après correction, 9–12 à 48 min, comme à 60. Séries et repos identiques ; essais fictifs à 5 kg. Tirage conservé.
- **Fessiers/rappel Haut 3 j, tapis :** mêmes séances principales/rappel. À 90 min, trois passages de pont améliorés et trois fentes arrière complémentaires réapparaissent aux mêmes slots qu’à 60. Les fentes gardent 2 × 6–8 par côté ; le squat reste ailleurs dans la semaine. L’estimation peut passer de 27 min à 26 ou 28, jamais à 90 par remplissage.
- **Dos/rappel Pecs 3 j, tapis/élastiques :** seuls les deux créneaux Bas qualifiés font évoluer les répétitions du squat. La couverture Dos reste explicitement absente faute de tirage pris en charge ; aucun ancrage ni autre équipement supposé.
- **Autres témoins :** corps sans matériel, profil Débutant, quatre jours et Salle gardent leurs prescriptions de référence à leurs deux durées. Disponibilités, rôles, échauffement, compléments et comportement de récupération restent stables. Dans le cas fatigue déclaré, l’utilisateur peut maintenir sa séance ou choisir une récupération ; aucune hausse liée aux preuves anciennes ne se glisse dans cette option. Les suites REC-001 (141 + 5), RESET-001 (45), BONUS-001 et trois suites Maison existantes réussissent sur l’exact. Pas de remplissage artificiel, la durée demandée reste un plafond, et les notes de sous-temps existantes restent visibles selon la couverture.

Aucune édition, lecteur commun, sauvegarde, profil réel ou service externe modifié. Pas de nouvelle recette PWA ni de prétention de bénéfice sportif mesuré chez des participants. Aucune fusion ou publication.
