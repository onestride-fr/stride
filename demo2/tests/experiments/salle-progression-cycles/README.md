# Progression Salle par série

La suite de revue et les preuves CDP figurent dans [la vérification du cache et des phases](REVUE.md). Les résultats ci-dessous décrivent les deux premiers commits.

Branche de développement locale issue de r240, Démo 1.0.187 et Coach 0.3.127. Le changement applicatif est dans le commit `6a1bb342b0aa84ffbc032480cd770a4080e3c364`. Les tests utilisent des profils fictifs. Le registre de publication reste sous la responsabilité de José.

## Prescription

Le candidat intervient après `weekKinds`, `sessionTemplate`, `resolveGymTemplate`, `plannedSets` et `strideSeriesBudget`. Il reçoit le mouvement, le nombre de séries, la plage, le repos et le budget effectivement retenus par `coachPrescription`. Parcours passe par `strideRouteProgramAt` et `strideRouteOrdered`. Les modules force, consolidation, expérience de musculation, initiation, sécurité, calendrier et aérobie de r240 continuent à fournir leurs décisions. Le Guide moderne consulte `strideProgressionDecision`. Le chemin ancien conserve `progressionAdvice`. Qwen ne participe à aucun de ces calculs.

Pour sept mouvements sur matériel confirmé (presse horizontale, tirage horizontal, presse à cuisses, tirage vertical, leg curl, presse épaules, hip thrust), le Coach calcule un champ optionnel `cycleTarget` sur la prescription de la prochaine séance. Les objectifs admissibles sont force, muscle et priorités musculaires listées dans `strideCycleTargetForRow`. Le candidat reprend les phases de r240, calculées selon la position dans le programme. En première et dernière semaine, il propose de prendre ou de consolider son repère. Entre les deux, un changement dépend de ce que le journal permet de comparer. Les aperçus de semaines futures ne projettent pas une réussite.

Le noyau recherche deux passages sur des jours distincts. Il vérifie les bornes de séance et les dates des séries, le programme, l’objectif courant, le mouvement, la salle, la prescription d’origine, les séries numérotées, le ressenti et la charge. La clôture doit porter la preuve `finished`. Une séance ponctuelle intercalée peut corroborer les deux passages du programme si ses séries concordent. Une donnée contradictoire suspend la hausse. Elle ne fournit aucun des deux passages requis. Les échantillons partagés, incomplets ou ambigus restent impropres à une hausse.

- Au milieu de la plage, une seule série facile parmi les moins avancées peut recevoir une répétition supplémentaire. La plage d’origine reste la base de comparaison pour la prochaine séance. Le champ répétitions est éditable.
- Au plafond, deux passages faciles au même poids peuvent ouvrir un conseil d’essai du plus petit cran sur le même appareil. Le logiciel ne connaît pas le poids de ce cran. Il ne saisit aucune nouvelle charge. Le rapprochement utilise la clé du mouvement confirmé dans la salle. Le journal ne certifie pas le numéro de série physique d’une machine.
- Pour une baisse ciblée, le noyau demande une difficulté répétée sur la même série, deux bilans difficiles ou de fatigue élevée, et une régression à charge égale. Il peut proposer une répétition de moins dans la plage. C’est une adaptation locale. Un deload global exige d’autres preuves.
- Au lancement et dans la séance, la cible est relue avec la sécurité et l’historique courants. Douleur, difficulté sur le mouvement, diminution de charge par l’utilisateur ou changement de salle empêchent de reprendre une hausse. Le remplacement supprime la cible attachée à l’ancien mouvement.
- Le Guide technique, les blocs Force spécialisés, les appareils à assistance, les mineurs et les séances Maison conservent leurs parcours spécialisés. Les changements de niveau, de sexe ou de pratique sportive générale ne constituent aucune preuve pour ce nouveau noyau. Les règles stock de budget, dont certaines dépendent du niveau, restent en place.

La prescription enregistrée au lancement est celle que le Journal conserve. Les calculs de lecture ne réécrivent aucune séance historique ou active. Sur un programme neuf ou déjà commencé, la prescription est reconstruite à la demande pour le prochain créneau. Une migration persistante du calendrier, des identifiants et de la stratégie n’est pas activée.

## Ce que les essais ont mesuré

| Semaines | Séances clôturées par édition | Lignes de journal par édition, cardio inclus | Cibles de répétition sur le candidat |
|---|---:|---:|---:|
| 4 | 12 | 208 | 6 |
| 8 | 24 | 420 | 20 |
| 12 | 36 | 632 | 34 |

Les 72 séances par édition concernent un adulte Régulier, familiarisé avec la musculation, objectif Haut du corps, trois jours par semaine. Chromium 156 passe par le vrai dialogue de création, l’aperçu Parcours, le bouton de lancement, la saisie et la validation de chaque série, le repos, le bilan puis le Journal. Le banc compare plan et prescription complets entre aperçu et lancement à chaque passage. Les deux éditions reçoivent les mêmes saisies (20 kg, 10 répétitions, facile) même si le champ propose une autre valeur. La série ciblée est contrôlée avant la saisie. Les comparaisons portent sur le comportement logiciel.

Exemple à la quatrième séance du cycle de quatre semaines : pour le tirage horizontal, le candidat prescrit 11 répétitions sur la première série à la charge observée de 20 kg. Le test lit effectivement 11 dans le champ. À la même position, r240 utilise son rappel de série et ne porte pas de cible numérotée dans la prescription. Dans les deux journaux, la valeur réellement saisie est 10. Le nombre de séries, le type de séance et l’avancement sont identiques pour les 72 paires. Un autre cycle natif de quatre semaines couvre Force sur le candidat (12 clôtures).

La matrice archivée a calculé **1 152 cohortes et 17 280 positions par édition**. Les exercices, plages, séries, budgets, durées, priorités représentées dans la sortie, avertissements et phases comparés sont identiques. Ce contrôle englobe débutants, réguliers, avancés, expérience nouvelle ou familière et plusieurs inventaires et durées. Il contrôle les allocations de la matrice, qui ne prétend pas simuler toutes les blessures ou toutes les variantes. Les seuils de temps et de sécurité de son générateur sont exécutés à l’identique. Le témoin archivé de perte de priorité Fessiers explique le choix de calculer les cibles après l’allocation.

Les simulations isolées, indépendantes du scénario Chromium à dix répétitions constantes, exécutent la règle par série sur 4/8/12 semaines. En acceptant chaque proposition depuis 8/8/8, elles terminent respectivement à 10/9/9, 12/12/12 et 12/12/12. Sur douze semaines, le conseil de cran peut se répéter tant que la charge observée est la même. Les entrées de ces simulations fixent le signal de décision amont. Elles ne constituent pas un essai chez des pratiquants. Les 29 veto unitaires couvrent notamment stagnation, régression, fatigue, séance manquée ou partielle, reprise, flux ponctuel, assistance et changement de dose, lieu ou objectif. Les vérifications de contexte actif contrôlent aussi la douleur et une réduction de charge volontaire.

## Intégration, échecs et limites

- Les deux montages Pages passent localement les contrôles du manifeste, du catalogue, de l’intégrité des 41 animations et les huit commandes Coach du workflow. Les répertoires de montage sont temporaires. Le test historique de reprise vérifie la réouverture dans le Journal avec 420 antécédents, trois validations supplémentaires, une clôture unique, cinq séries finales, puis le rechargement du profil.
- Le banc historique `quality-legacy-start/start-browser.cjs` échoue sur les deux éditions au cas `missing-completed` (420 séances restaurées, lancement refusé). Les quatre anciens bancs autonomes `busy-regression`, `coach-regression`, `journal-regression` et `goal-intent` échouent aussi sur les deux éditions. Les trois premiers interprètent un fragment HTML comme du JavaScript. Le dernier accède à `window` dans Node. Le smoke test de partage échoue sur les deux éditions en recherchant le bouton « Partager avec un utilisateur ». Les tests Salle du journal à froid, de résolution à froid, des consignes, des paires, de remplacement et de restauration de profil passent.
- En installation locale neuve, chaque édition redémarre hors ligne deux fois en conservant le programme et sa prescription suivante. Sur une même origine en ligne, le passage de r240 au candidat, le retour à r240 puis la nouvelle bascule conservent le programme et l’actif fictif créé par r240. **La mise à jour du cache hors ligne depuis r240 reste un point bloquant pour une publication**. Le worker et sa clé sont identiques entre les deux versions. Après une installation initiale r240, un retour hors ligne peut donc servir l’ancien moteur. Le banc `quality-restore-cache.cjs` échoue à l’attente d’une nouvelle clé. La révision de cache et le contrôle d’admission d’une publication appartiennent à José.
- Aucun test sur appareil physique. Les données de machine distinguent le mouvement et la salle quand ils sont attestés. Deux appareils identiques au même endroit restent indistinguables sans information supplémentaire. Le rattrapage d’entraînement manqué, une modification automatique de stratégie globale, la migration persistante et l’ondulation généralisée restent hors des mécanismes activés. Les diminutions locales sont vérifiées dans le noyau. Le scénario Chromium à dix répétitions constantes ne démontre pas une décharge complète en séance.

## Sources et interprétation

L’ACSM a synthétisé en 2026 des essais de musculation chez des adultes en bonne santé, sur 6 à 52 semaines. La synthèse soutient la progression et relève que l’effet de la périodisation sur les résultats n’est pas constant. Les deux passages, la fenêtre de comparaison, le choix d’une seule série et les seuils du logiciel sont des règles de produit vérifiables. L’essai logiciel de quatre semaines est en dehors de la durée minimale de cette synthèse. [Position ACSM 2026](https://pubmed.ncbi.nlm.nih.gov/41843416/)

La méta-analyse de Moesgaard et coll. compare des programmes à volume équivalent et distingue force maximale et hypertrophie. Le candidat conserve les rôles Force/technique de r240 lorsqu’ils s’appliquent. Une alternance systématique pour tous les profils demanderait des preuves propres à ces prescriptions. Les cinq exemples TrainSweatEat ont servi de repères de conception décrits dans le mandat. Aucune capture ni semaine non observée n’a été utilisée comme donnée. [Moesgaard et coll., 2022](https://pubmed.ncbi.nlm.nih.gov/35044672/)

## Rejouer

Depuis la racine du dépôt, sur Linux avec Node 24, Python avec PyYAML et Playwright, et un Chromium installé. Les commandes suivantes créent les montages dans un nouveau répertoire temporaire.

```bash
qa=$(mktemp -d)
bench=demo2/tests/experiments/salle-progression-cycles
base=078c83c813df43d396d6bcfd073520912c6c78e9
git worktree add --detach "$qa/base" "$base"
git fetch --no-tags --depth=1 --filter=blob:none origin ff66af5c8bb39b599e4d46623792a4fa38e6720e
python "$bench/verify-pages.py" "$qa/base" "$qa/stock"
python "$bench/verify-pages.py" "$PWD" "$qa/new"
stock="$qa/stock/site/demo2"
new="$qa/new/site/demo2"
node "$bench/decisions.cjs" "$new"
node "$bench/live-targets.cjs" "$new"
TZ=UTC node "$bench/compare-allocation.cjs" "$stock" "$new"
export STRIDE_CHROMIUM=/usr/bin/chromium
for weeks in 4 8 12; do
  python "$bench/native-cycle.py" "$stock" upper 0 "$weeks"
  python "$bench/native-cycle.py" "$new" upper 1 "$weeks"
done
python "$bench/native-cycle.py" "$new" strength 1 4
python "$bench/offline.py" "$stock"
python "$bench/offline.py" "$new"
python "$bench/offline.py" "$stock" "$new"
```

Les bancs CDP historiques de démarrage et de reprise cherchent le navigateur sous un chemin relatif. Pour les rejouer depuis la racine du dépôt avec Chromium Debian :

```bash
runner="$qa/runner"
mkdir -p "$runner/local-browser/chrome-headless-shell-linux64"
printf '%s\n' '#!/bin/sh' 'exec /usr/bin/chromium --headless --disable-background-networking "$@"' > "$runner/local-browser/chrome-headless-shell-linux64/chrome-headless-shell"
chmod +x "$runner/local-browser/chrome-headless-shell-linux64/chrome-headless-shell"
tests="$PWD/demo2/tests"
for site in "$stock" "$new"; do
  (cd "$runner" && node "$tests/experiments/quality-legacy-closure/resume-browser.cjs" "$site")
  (cd "$runner" && node "$tests/experiments/quality-legacy-start/start-browser.cjs" "$site")
done
```

Les résultats détaillés des parcours et les empreintes des deux HTML figurent dans `results.json` et dans les journaux livrés avec le patch. L’archive de double progression `f890f27c` a également été exécutée séparément (trois tests). Aucune branche d’archive n’a été fusionnée.
