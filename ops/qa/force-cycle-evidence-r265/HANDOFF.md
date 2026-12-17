# CH17 — Force : comparer le bon repère avant de proposer une répétition

- Base : Démo r265, `aa755d1f867e1552e5397082cbdd9b6f91a4ae11`.
- Seul delta produit à relire : `4f909e09ea1443bec80d32051fbeed1764dd75c6`, `demo2/stride-coach-force.js`. Les autres fichiers de cette branche sont exclusivement de recette.
- Aucun changement des six techniques, de l’éligibilité Force, du lecteur, du stockage, de la dose prescrite ni d’une séance ouverte. Le correctif concerne le texte optionnel d’une répétition de plus déjà affiché par le Coach en Salle sur un rôle Force/Technique réellement prescrit. Il ne rend pas les fréquences ou les niveaux supplémentaires éligibles.

## Cause et correction

Le conseil regardait seulement les tentatives qui avaient produit des séries ou une marque « passé ». Une exposition planifiée puis interrompue sans ces traces pouvait donc disparaître de la fenêtre comparée. Il vérifiait aussi que le dernier repère datait de moins de 14 jours, mais pas la distance entre les deux expositions comparées du même rôle. Cela permettait d’afficher une hausse après une interruption au milieu des preuves, un changement de repos ou un transfert d’appareil non détecté. Le candidat garde les tentatives planifiées dans la fenêtre et revient à un repère non progressif en cas d’incertitude. Les deux expositions doivent rester récentes et rapprochées au sens du seuil existant de 14 jours, sur un même rôle et lieu ; des temps de repos connus différents, un lieu initial différent ou un changement de lieu pendant la reprise invalident la comparaison. Les historiques légitimes et les conseils de stagnation/fatigue restent possibles. Cette limite est un garde-fou logiciel, pas une affirmation physiologique.

## Preuves et séparation

Le module exact a été comparé directement sur sept fixtures synthétiques : progrès conservé (9→10 à charge égale), stagnation et fatigue identiques, et quatre faux « +1 » corrigés (interruption sans séries, 18 jours entre deux expositions pour le même rôle, repos différent, origine autre salle). Le parcours UI est basé sur `coach/force-role-progression` et le banc sur cycles sur `coach/force-calendar-projection`. Les scripts isolent le navigateur, n’envoient aucun appel hors loopback et n’utilisent ni compte ni profil réel. La recette UI part du bouton Parcours avec historique synthétique ; elle ne simule pas chaque série de semaines réelles. Le banc cycles utilise les prescriptions du moteur et construit des Journaux fictifs : ne pas le compter comme des sessions utilisateur clôturées via l’interface.

- Recette historique `49937814276` : première installation du harnais CDP en échec avant test (Chrome n’a pas ouvert de cible). La recette Playwright qui le remplace est traçable séparément.
- Aucun test de téléphone physique, synchronisation multiappareil, mise à niveau PWA ou déploiement. Vérifier la révision du cache de modules lors de l’intégration ; ne pas fusionner le workflow expérimental.
- Remettre à GPT pour revue fonctionnelle et non-régression, sans intégrer cette branche entière ni modifier la Démo/Lab/Officielle.
