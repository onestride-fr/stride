# Revue GPT — Chapitre 13 : conserver une première vraie séance Salle à 4 jours

**Statut :** modification applicative prête pour revue, testée en branche. Ni fusion, ni publication. Le cas prioritaire est le programme Salle 4 jours (Fessiers + Haut) ; le même garde-fou traite la distribution des jours de renforcement à 5 et 6 créneaux. C'est un correctif de placement, pas une nouvelle stratégie PPL ni une recommandation de récupération physiologique.

## Un seul delta à appliquer, dans cet ordre

1. Reconstituer le candidat quatre lots de `11fd6991aefb70413aa9d6644b540c88a49e8b34` à partir de la recette GPT existante : composition `73a19b671c10c96f36548e01aab30aae6b22f84f` (blob Git HTML), **puis** correctif de frontière `cbe88f4daa6c1a7b86317aac86f8997614b97e1b` via `apply-cbe88f4.py`. Après cette étape, le blob Git HTML doit être `8ffb6b42525dbdc2fa9f5d243bd134d76f5cd6d1`.
2. Prendre **seulement** [`apply-review.py` au commit testé `24ca8ef8`](https://github.com/onestride-fr/stride/blob/24ca8ef83ccce0cc838c15d9fdf78b656b4c3d93/ops/qa/salle-strategy-4to6-r264/apply-review.py) (blob du script `7c68fbffd5d965aec471e9795d627343dd74ffb8`). Lancer depuis un checkout de revue, pas sur la branche GPT partagée :
   ```sh
   # Utiliser un fichier de travail séparé, déjà reconstruit avec le correctif cbe88f4.
   test "$(git hash-object demo2/index.html)" = 8ffb6b42525dbdc2fa9f5d243bd134d76f5cd6d1
   cp demo2/index.html /tmp/onestride-ch13-before.html
   python3 /chemin/vers/apply-review.py demo2/index.html
   test "$(git hash-object demo2/index.html)" = 93c101c498bf62a19e2231552707a9d65dbcb867
   git diff --no-index /tmp/onestride-ch13-before.html demo2/index.html
   # git diff --no-index renvoie normalement 1 quand il y a un delta.
   ```
3. Relire le diff, qui ne doit concerner que le bloc `stridePriorityCalendar*` dans `demo2/index.html`. Le script remplace une seule occurrence littérale : il échoue si le bloc attendu n'existe pas, a changé ou a déjà été corrigé. Ne pas remplacer un fichier HTML complet lorsque le candidat GPT a divergé. Relire/rebaser le seul bloc dans ce cas. Le produit attendu a pour SHA-256 `00a2f125d534c838ca44c06635a5165d14f88cd956b39d3181bb7f6fae68157f` sur la composition exacte. Ne pas absorber la branche QA ni modifier le SW pour importer ce seul delta ; toute validation de cache ou publication est une décision de GPT séparée.

## Points d'entrée et protections

- `strideProgramDraft → strideDraftPriorityCalendar` : seulement les **nouveaux** programmes admissibles stockent `scheduleVersion:2`. Une proposition doit mieux espacer les deux rôles de la priorité, sans diminuer l'écart de la région opposée, convertir le premier créneau de travail en récupération, ni ajouter des paires calendaires de renforcement consécutives. Aucun rôle, nombre de créneaux, ordre A/B, série ou charge n'est ajouté par ce code. La durée cible et les règles sportives/équipement existantes restent en aval.
- `weekKinds → strideReadPriorityCalendar` : absence de version = algorithme v1 ; **aucune migration des calendriers existants**. Format inconnu, empreinte ou ordre incohérent, programme non admissible ou aucun gain : répartition stock. Un split effectif est prioritaire ; le changement demandé mais différé (y compris son annulation) ne fait plus rebattre la semaine commencée grâce à `cbe88f4`. Pas d'écriture sur séance active ou Journal, lecteur/exécution ni CH16. REC-001 / RESET-001 / BONUS-001 restent inchangés.
- À 4 jours : pas de récupération déplacée en tête ; à 5/6 jours : protéger aussi les journées de renforcement contre une concentration supplémentaire. Les témoins natifs Haut/Bas 4 et PPL choisi à 3 restent stables. Aucun nouveau choix PPL à 4–6 ni texte d'incompatibilité dans ce correctif.

## Preuves déjà obtenues et examen restant

[Recette Chromium 49862781123 / job 153651787733](https://github.com/onestride-fr/stride/actions/runs/49862781123/job/153651787733) : 41 séances clôturées, 13 récupérations facultatives passées sans entrée de Journal, 10 reprises actives. Profils fictifs Objectifs → Parcours → lancement → reprise → Journal ; quatre jours : récupération → séance Haut A au premier créneau, 12→12 séries directes fessiers. À cinq et six jours : 1→0 paire de journées contiguës, 12→12 séries directes et rappel haut maintenu. Haut/Bas 4 et PPL choisi à 3 : prescriptions identiques en semaine 1. La recette de reconstruction et les six suites existantes de sécurité, récupération, redémarrage, ajouts et prescriptions ont terminé vert. Le [cas frontière/annulation](https://github.com/onestride-fr/stride/actions/runs/49857835721) était vert séparément avant ce sous-lot ; les vérifications VM de lecture v1 et de frontière restent valides avec v2 (six contrôles). Cette preuve ne couvre ni appareil réel, ni service worker hors ligne, ni tous les profils. Ne pas comptabiliser comme livré dans la Démo ou l'Officielle.

Si la composition a changé, contrôler au minimum le diff à l'import, la reprise d'un calendrier v1 et le vrai premier créneau d'un planning 4 jours. Rejouer le parcours ciblé si un hunk de ce bloc change. Aucun besoin de relancer automatiquement la recette lourde sur un fichier dont les empreintes exactes correspondent déjà aux preuves.
