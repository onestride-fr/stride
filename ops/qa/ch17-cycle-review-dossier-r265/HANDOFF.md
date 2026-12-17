# CH17 — quand les performances restent stables à la fin d’un cycle

**Candidat QA autonome.** Source exacte `8871cd8e…` ([assemblage CH17](https://github.com/onestride-fr/stride/blob/31a652038f5fe95934000d97b5fe4fbb37cd3ae5/ops/qa/ch17-composed-review-r265/HANDOFF.md)); HTML composé après changement `c130dd2c2186d6229194b3a2f830bab3979ed8499dcd12f824c1e4cbeac9c382`. Aucun lecteur, service worker, module de calcul de séance, Journal, éditorial ou publication modifié. Ne pas recopier le HTML assemblé.

## Défaut observé

Le Bilan natif résumait la progression par la meilleure série. Sur les trois profils, il pouvait appeler « Performances stables » des séances où une autre série gagnait une répétition, où le même volume devenait plus facile, où la charge n’était pas renseignée, où la récupération était déclarée insuffisante, où le repos avait changé ou les données étaient anciennes. Inversement, les quatre derniers entraînements d’une personne qui vient deux fois par semaine pouvaient couvrir moins de deux semaines et masquer une tendance réellement stable sur le mois. Le Bilan ne disait pas que le Coach ignorait si l’utilisateur avait essayé de progresser.

## Comportement candidat

Dans le Bilan d’un cycle Salle de 8 à 12 semaines, sur les postes repères retenus pour Force, hypertrophie ciblée ou perte de masse grasse accompagnée d’une priorité musculaire explicite :

1. Comparer les tentatives enregistrées sur 28 jours : au moins quatre sur 21 jours ou davantage, sans trou de plus de dix jours, même programme, lieu, appareil, repos, charge renseignée, série ordonnée et effort constaté. Le signal est écarté pour fatigue, progression d’une autre série ou baisse de l’effort, interruption, contexte de matériel différent, tentative non enregistrée ou exercices ajoutés ne prouvant pas la réalisation programmée.
2. Présenter le constat factuel, sans inférer une intention ou diagnostiquer un plateau physiologique. Deux choix facultatifs : « J’ai essayé de progresser », qui explique comment reprendre le même repère contrôlé et réévaluer après deux nouveaux passages documentés sans imposer de hausse ; « Je voulais garder mon repère », qui ne change rien. Lire ou ignorer le conseil n’enregistre aucune modification.
3. La confirmation ordinaire des objectifs et du cycle suivant reste la même et protège l’objectif principal et les préférences. Ni le plan, ni l’exercice, ni la charge d’une séance active ne sont changés par ce Bilan. Si le lieu change, le conseil de cet appareil n’est pas transféré.

## Preuves

- [A/B Chromium 3/3](https://github.com/onestride-fr/stride/actions/runs/49967004737), **45 comparaisons**. Force avancé 8 sem. (Chest Press, stratégie à 3 séances hors pilote Force alterné), hypertrophie fessiers avancé 12 sem. (Hip Thrust), recomposition Régulier 8 sem. (perte de masse grasse + pectoraux). Six activations légitimes (4 puis 7 relevés comparables) ; 39 témoins non éligibles, notamment absence de charge, manque de relevé, contexte modifié, ancien cycle, objectif maintien, effort en progrès. Les historiques d’évidence sont préparés et le vrai écran Bilan, les deux choix et leurs effets sur le profil et l’accès à l’action normale sont comparés. REC-001, RESET-001, BONUS-001 et Safety passent des deux côtés.
- [Trajectoire native complète 1/1](https://github.com/onestride-fr/stride/actions/runs/49966718332), 48 clôtures fictives dans Chromium (2 × 8 sem. recomposition). Bilan après 24 clôtures, deux conseils essayés et aucune écriture liée aux choix ; sortie par préparation habituelle du cycle suivant, objectifs conservés, ancien Journal restauré à l’identique, et aucune charge transférée dans la nouvelle salle. Aucune hausse numérotée ajoutée sur les deux cycles aux répétitions consignées strictement stables.
- Les premières tentatives de test du renouvellement avec un historique préparé incomplet n’ont pas atteint le bouton attendu. La recette finale sépare donc honnêtement le Bilan sur historiques préparés du parcours longitudinal avec toutes les clôtures authentiquement produites par l’interface.

## Reproduire et limites

```sh
bash ops/qa/ch17-composed-recomp-interruption-r265/stage.sh
cp -a /tmp/ch17-compose-q/joint /tmp/ch17-plateau-qa
python3 ops/qa/ch17-cycle-reviewed-plateau-r265/stage-plateau.py /tmp/ch17-plateau-qa/index.html
diff -u --label a/demo2/index.html --label b/demo2/index.html /tmp/ch17-compose-q/joint/index.html /tmp/ch17-plateau-qa/index.html
```

Pas de verdict sur les mouvements alternés de Force, les charges d’assistance, appareils substitués ou autres familles hors des postes testés. Pas d’appareil physique ni de nouvelle transition PWA pour ce HTML ; le paquet précédent dispose de sa propre recette PWA, non transposable en tant que preuve exacte. La valeur de cette lecture facultative n’est pas une preuve physiologique ni une adaptation automatique sur des profils réels.
