# Candidat Salle : annoncer un biset sans bousculer une séance

Prototype isolé, non chargé par OneStride public. L’aperçu peut relever un
enchaînement développé haltères + rowing unilatéral déjà adjacent dans le plan.
Il ne s’agit pas de choisir arbitrairement un autre mouvement, d’accoler deux
muscles en changeant leur dose ni de gagner du temps au détriment de la sécurité.

- Un bloc possible seulement, sans nouvelle série, répétition, charge, ordre
  ou mouvement ; historique de deux séances comparables, même salle et cycle.
- Périmètre pilote : adulte avancé, séance Salle valide, créneau pour lequel
  l’intérêt de la densité est fourni explicitement, récupération normale,
  aucun signal d’alerte, pas de début ou reprise déclaré, pas d’objectif
  concurrent force, endurance, mobilité ou préparation sportive.
- L’inventaire peut attester le matériel, mais pas qu’un banc est libre.
  L’offre est conditionnelle, liée à l’ID du cycle, au numéro de séance, au
  lieu, au temps et aux doses examinés. L’estimateur est le même qu’au
  lancement réel du prototype, sans prétendre mesurer un gain sur le terrain.
- Le passage à l’exécution exige toujours une confirmation fraîche et choisie
  du même poste, les restrictions courantes, les secondes restantes et le
  même instantané de séance. Refuser laisse les séries séparées, sans perte.
- Le prototype d’aperçu ne crée ni séance active ni métadonnées de journal.

La synthèse [Zhang et coll., Sports Medicine, 2025](https://doi.org/10.1007/s40279-025-02176-8)
regroupe 19 études, 313 participants : des séries alternées peuvent faire
gagner du temps, mais sont perçues comme plus difficiles ; les résultats
varient selon le type de paire et les études. Le choix du poste unique
et le niveau du pilote sont des garde-fous du produit, pas des seuils
physiologiques dérivés de cette étude. Rien ici ne prouve de gain individuel.

## Rejouer

- `node --test pair-plan.test.cjs` et `node pair-admission.test.cjs`.
- Les trois scripts `census.cjs`, `census-inventory.cjs` et
  `pair-plan-browser.cjs` prennent le dossier du build public démo r225, en
  boucle locale avec profil fictif et blocage de toutes les requêtes distantes
  dans Chromium. L’inventaire et les charges des tests sont fictifs.
- Démo publique 1.0.172 r225 / Coach 0.3.121, source
  `28f556c46c6b29cfc518fc5eb17a7e20fd5b1a7c`. Index SHA-256
  `f57c57fad117f54cbd6b2d935d08b5101206517976356bae446f90e33fc79650`,
  service worker `45fed269c0acd657e27649b1692a5d1eb32c3dd7d93a91aabed884fa845fff1b`.
- Pas de protocole de synchronisation réelle ni validation des téléphones
  physiques ; ne pas déployer cette branche ni en charger les scripts sur la Démo.

## Résultat expérimental

Sur 243 cycles fictifs (6 912 appels de prescription) du banc Salle
standard, ce duo n’apparaît jamais ensemble. La raison de ne pas l’activer
universellement est concrète : bien équipé, le moteur choisit souvent presse
et tirage machine, que ce prototype ne doit pas remplacer pour afficher
un biset. Un second banc ciblé, 420 cycles (6 720 créneaux) : dans la salle
limitée aux haltères et à un banc, 384 créneaux contiennent les deux mouvements,
368 adjacents dans la prescription brute ; sans cette configuration, aucune
occurrence du duo dans ces scénarios. Ce n'est pas une statistique utilisateur.

Banc longitudinal sous Chromium : 240 cycles de quatre semaines,
3 840 créneaux, 1 323 avec le duo adjacent après l'ordre de Parcours.
103 offres conditionnelles après vérification de l'historique et du budget, et
aucune admission en présence d'une douleur simulée, après perte de la station
ou chez les profils ayant déclaré débuter. Une prescription témoin a été
comparée au démarrage natif complet sur ce même build : les exercices et
leurs doses correspondent à l'aperçu et le lancement reste classique.
L’étape suivante est de relier cet aperçu à la fixture complète et de
comparer des paires admissibles avec du matériel différent, pas de déployer
une offre inaccessible dans la majorité des programmes.
