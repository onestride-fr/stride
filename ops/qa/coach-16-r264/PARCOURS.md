# Chapitre 16 · Recette depuis les écrans de création

Branche `coach/advanced-techniques-cloud-ch16` issue de `03a5e253e60f89e00e20ae01db5a5dcc4879682f`. Le correctif commun est isolé dans `cc522ec` (filtrage des séries de sauvegarde). Les premiers contrôles sont consignés dans [CLOUD.md](CLOUD.md) et [CLOUD.log](CLOUD.log) au commit `aea4b4e`. Ce complément ne touche que les preuves sous ops/qa.

## Rejouer

Depuis la racine du dépôt avec la base disponible dans Git, Node 24.22.3, Playwright 1.62.1 et Chromium (testé avec Chromium Linux 156.0.8078.79), exécuter la commande suivante.

```sh
CHROME_BIN=/usr/bin/chromium node ops/qa/coach-16-r264/natural.cjs
```

Le [banc](natural.cjs) ouvre un contexte tactile de 390 × 844 par parcours et utilise un serveur local. Il reprend le profil fictif du banc biset. L’adulte a un niveau régulier, une pratique familière, un questionnaire favorable et deux historiques synthétiques à J−23 et J−19. Ces historiques couvrent volontairement un large éventail d’exercices, y compris des appareils absents du matériel Maison actuel. Le lieu, le matériel et l’historique sont fixés avant la création du programme. Le test ne remplace jamais le plan ni la prescription générés.

Les clics Playwright partent de l’accueil, passent par les objectifs, la création, le cas échéant la demande ponctuelle « Haut du corps », puis le lancement. Le banc choisit les options affichées via les commandes DOM du lecteur, accélère les chronos et utilise les fonctions de fin de repos et de validation chronométrée. Il ouvre le bilan, le valide puis consulte la nouvelle fiche du Journal. Il vérifie la présence du libellé de la technique, l’unicité des rangs par exercice pour les séries concernées, une seule nouvelle séance et la progression du programme (+1 en programme, 0 en ponctuel).

## Lecture des résultats

Les 27 séances comprennent 24 essais éligibles, deux remplacements et un témoin sans biset. Les lignes de [résultats bruts](natural.jsonl) donnent le plan généré, le plan après exécution, le partenaire retrouvé après rechargement et le nombre de séries portant la technique. Les deux côtés d’une paire sont comptés. Les segments additionnels ne comptent pas comme une nouvelle série.

| Contexte | Biset | Superset | Drop set | Rest-pause | Pyramide | Tempo |
|---|---:|---:|---:|---:|---:|---:|
| Salle programmée | 6 | 12 | 2 | 2 | 15 | 18 |
| Salle ponctuelle | 6 | 12 | 2 | 2 | 18 | 18 |
| Maison programmée | 6 | 6 | 1 | 1 | 6 | 11 |
| Maison ponctuelle | 6 | 6 | 2 | 2 | 15 | 18 |

Le réglage habituel est « Prise de muscle », trois séances par semaine et une durée de départ de 60 minutes. Pour le biset Salle programmé, quatre séances par semaine font apparaître press puis pec. Pour les méthodes à charge additionnelle en Maison programmée, l’objectif « Bras » donne accès au curl marteau. Pour le biset Maison programmé, « Épaules » avec « Mobilité » en secondaire et 90 minutes fait apparaître dbshoulder puis dblateral. Le témoin noPair garde le plan Maison général dont les mouvements ne forment pas de paire éligible du même groupe. L’absence du biset y est attendue. Ces choix décrivent les profils testés et ne constituent pas des règles générales d’éligibilité.

## Reprise, remplacement et retour arrière

- Les huit parcours en paire suspendent la séance après A1, coupent le réseau du contexte, rechargent via le service worker et vérifient plan, charge, rang et partenaire. Après « Reprendre maintenant », B1 doit suivre directement A1.
- Deux autres séances Salle passent par « Indisponible », « Toujours occupé », puis le remplacement proposé. Le tirage horizontal est remplacé par le tirage TRX. Le Journal conserve A à 8 kg et l’événement de remplacement. La nouvelle série est ordinaire et aucune série du poste indisponible n’est créditée. Les commandes de machine ne sont pas proposées à domicile.
- Le superset Maison ponctuel déplace hammercurl (indice 6) après dbshoulder (indice 4). Le tableau offlineRewrite suit quatre lectures sur copies isolées, dans l’ordre du candidat, de l’ancien module, du candidat après réécriture par l’ancien module, puis du candidat sur l’original intact. Les indices passent de [6,4] à [null,null], restent absents après réécriture et redeviennent [6,4] sur la copie intacte. Le plan courant, le rang en attente et les 8 kg persistent. **Conserver une copie intacte avant retour arrière.** Le candidat ne peut pas déduire les indices supprimés avec certitude.

## Limites

La bascule hors ligne des modules de sauvegarde injecte localement le fichier de la base et celui du candidat. Elle ne réinstalle pas l’application ni son service worker. La validation porte sur Chromium avec des données fictives. Application native, téléphone physique, veille réelle et synchronisation entre deux appareils restent à vérifier. Le risque BONUS à deux onglets documenté dans CLOUD.md reste séparé. Aucun changement de garde ni de logique d’éligibilité.
