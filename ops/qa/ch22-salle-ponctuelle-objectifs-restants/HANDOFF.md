# CH22 — Couverture explicite : Bras, Tronc et Corps entier

**Candidat QA :** `8792516bfeb562ff455a0051de82460e8d4b1a6b`, blob HTML `2156c15bafe4561cf77f116e842c9f0b92f54347`, build `4216875815131f29ef14aec44d46cbbc099e6a895bc42f5fd24581abb694f344`. Branche `qa/ch22-salle-ponctuelle-objectifs-restants`, base exacte `d00634abaa621227105dfad0456cd33e29dbc3c0`. Revoir le [delta de génération](https://github.com/onestride-fr/stride/compare/d00634abaa621227105dfad0456cd33e29dbc3c0...8792516bfeb562ff455a0051de82460e8d4b1a6b), limité à `demo2/index.html`.

| Cas | Avant | Après |
|---|---|---|
| Bras, matériel biceps/triceps confirmé, sans sauts | Curl et extension triceps, 2 séries chacun | Prêt sans alerte inutile ; prescriptions inchangées |
| Bras, aucun poste direct | Pectoraux/dos lancés comme séance Bras sans avis | Absence de travail direct visible en Parcours et au départ ; choix explicite ou annulation sans écriture |
| Bras, seul poste biceps | Le libellé Bras masque l’absence de triceps | Même séance, précise « biceps seulement » ; l’utilisateur décide |
| Corps entier, salle sans bas confirmé, sans sauts | Haut seul court ; goblet squat non confirmé dès 30 min | Pas de kettlebell supposé ; couverture incomplète affichée ; démarrage seulement sur choix explicite |
| Tronc sans appui ni charge sur les bras | Aucune séance valide, message générique invitant à vérifier « les options du programme » | Restriction nommée, pas de bouton de démarrage pour cette cible. Choisir volontairement Cardio actualise le vrai aperçu dans Parcours ; même restriction et niveau ; vrai lancement et clôture sans programme modifié |
| Corps entier sans appui ni charge sur les bras | Même refus générique | Même distinction entre cible impossible et changement volontaire ; pas de contournement de restriction |
| Tronc matériel confirmé et Maison | Séances valides | Détails exactement identiques aux témoins (dead bug + Pallof pour le tronc Salle) |

[Diagnostic natif initial 8/8](https://github.com/onestride-fr/stride/actions/runs/49969604249) ; [A/B final 8/8](https://github.com/onestride-fr/stride/actions/runs/49969887858), workflow `2c4b74a67187e27f3e31ef30dcd88260beef3fb4`. Huit durées (20, 30, 35, 45, 60, 75, 90, 120 min) par scénario. Profil fictif Régulier, novice en musculation et deux activités sportives par semaine, choisit Débutant pour la ponctuelle : deux séries au plus par exercice de renforcement observé, niveau Régulier et programme initial conservés. Parcours → lancement → clôture natifs Chromium. Le Journal historique et le programme restent octet pour octet identiques, seule la nouvelle ponctuelle réellement clôturée apparaît. Aucun compte ou stockage cloud, aucun appareil physique.

**Périmètre :** générateur local des adultes, salle confirmée, Bras, Abdos/gainage et Corps entier. N’invente pas de matériel ni d’autorisation liée à une restriction ; les exercices sans station déjà compatibles restent possibles. Aucun changement des mécanismes de partage, sauvegarde, récupération et lecteur, des éditions ou des profils réels. Pas de nouvelle recette PWA sur ce delta. Le [HOLD lecteur 35 kg × 5 face à 8–12](https://github.com/onestride-fr/stride/blob/4bfb7d1019659b31a1d28d5ff8036598fa511b05/ops/qa/salle-ch22-ponctuelle-normal-long/HANDOFF.md) reste distinct et non corrigé. Aucune intégration, publication ni décision sur les pourcentages.
