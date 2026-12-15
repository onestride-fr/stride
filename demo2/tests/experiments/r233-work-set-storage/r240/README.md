# Série de travail ordinaire — preuve QA r240 uniquement
Base Démo Pages exacte `078c83c813df43d396d6bcfd073520912c6c78e9`. Réutilise sans changement transactionnel la transformation du kit r238, `3909c3f9b9ee0b4b988018efd042d3021516c547`. Copie physique indépendante du paquet existant ; seuls l’HTML et le nom du cache SW QA diffèrent, sans changement applicatif dans cette branche. Aucune publication.

## Deux pannes distinctes
- Injection de refus **sur l’écriture canonique seule**, pendant l’action native « Valider la série » : r240 stock lance le repos avec 1 log en mémoire et 0 durable, puis la série disparaît au rechargement. Le brouillon conserve 27,5 kg/9 reps et l’écran d’exercice, 0 log et aucun effet auxiliaire ; après libération puis double appui, une seule série persiste.
- **Saturation Chromium réelle**, sans surcharge de `Storage.prototype`, environ 5 230 309 caractères de remplissage : un octet de croissance synthétique du profil est refusé avec `QuotaExceededError`. Sur le vrai menu d’exercice ajouté, choisit Hip, calendrier lun/mer/ven, un Journal antérieur. En stock, 2 logs mémoire/1 durable et une exception d’inventaire sans déclenchement de repos ; retour à 1 après recharge. En brouillon 1/1, aucun repos ni erreur JS, alerte explicite, saisies conservées ; après reprise à double appui, 2 séries durables. Plan/supplément, Journal antérieur, calendrier et profil témoin préservés.
- Parité native sur 7 flux classiques ; trois refus de clés auxiliaires ne font pas croire à l’échec d’une série déjà persistée. Vrai SW Chromium : installation/empreintes cache, utilisation hors ligne, puis retour au stock et état identique. Un bilan réussi **sans panne de clôture** : quatre séries, un Journal, +1 au programme.

## Rejeu
Prendre le dossier original `demo2/tests/experiments/r233-work-set-storage/r238` à la référence indiquée. Utiliser Node moderne, Playwright accessible par `NODE_PATH` si nécessaire, et le binaire Chromium local. Aucun build public ni accès compte réel.
```sh
bash replay-r240.sh PAQUET_PAGES_EXACT_R240/demo2 DOSSIER_R238_ARCHIVE CHEMIN_CHROMIUM
```
Le script valide les quatre empreintes HTML/SW, compare les paquets complets et relit les empreintes exactes après les tests. Les preuves synthétiques sont dans `proof.json`.

## Limites / hors lot
Le comportement habituel des chronos, de la douleur, de la pause/reprise et du bilan reste couvert par la parité, **sans protection transactionnelle en cas de panne sur ces chemins**. Aucun correctif Journal→Reprendre mélangé, aucun résultat de protection multi-onglet, synchronisation distante, appareil iPhone physique/Safari, restauration d’import ou panne pendant le bilan. L’alerte et la saisie préservée concernent la validation d’une série ordinaire.
