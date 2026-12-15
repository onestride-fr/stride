# Coach Salle : rythme de découverte à cinq ou six disponibilités

Expérience isolée à partir de la Démo 1.0.173 r226, Coach 0.3.121.
L’ensemble n’est ni installé dans l’application publique, ni actif sur les
programmes réels. Le banc n’utilise aucun compte ou service de données.

Un adulte peut pratiquer régulièrement d’autres sports mais débuter en
musculation. Le prototype propose, sur cinq ou six créneaux, trois séances
de musculation et une récupération facultative pour les créneaux restants.
Il utilise une préférence explicitement déclarée, deux objectifs simples sans
sport concurrent ni split explicite, et des familles de matériel confirmées.
La récupération facile n’est ni une obligation, ni une séance fictive inscrite
au Journal. L’historique, les restrictions, la séance en cours et les anciens
cycles ne sont pas réécrits. Pour la semaine, trois zones sont travaillées ;
un créneau court n’est pas faussement présenté comme complet isolément.

Les jours choisis servent à favoriser l’espacement des trois séances, avec
premier créneau dédié au renforcement et traitement du retour en début de
semaine. L’application montre un ordre de séances et non une réservation à date
fixe. Cette règle de produit ne remplace pas l’écoute de la fatigue, de la
récupération ou les conditions médicales.

Une première version diminuait le nombre de séances mais augmentait le nombre
de séries sur 48 semaines fictives, jusqu’à 24 séries de plus sur un cas
de 90 minutes. Elle a été refusée. Le candidat ne remplit pas systématiquement
les créneaux longs : il plafonne l’allocation automatique du travail principal
à 60 minutes pour ce pilote, sans changer l’option de durée choisie ni réduire
par un coefficient toutes les séries. Il protège aussi une priorité bas du
corps lors du troisième créneau très court pour ne pas enchaîner des séances
uniquement haut du corps. Le seuil 60 n’est pas un seuil clinique ni une
recommandation valide pour tous.

[Schoenfeld et coll., 2019](https://pubmed.ncbi.nlm.nih.gov/30558493/) :
à volume égal, la fréquence seule n’était pas un déterminant significatif
de l’hypertrophie dans les données analysées. Cela ne dispense pas de contrôler
le volume hebdomadaire ni de valider la pertinence pour le profil ciblé.

## Rejouer

- Fournir une copie de la Démo publique r226 et de ses modules. Le hash de
  l’index est épinglé par le script de préparation.
- Node : lancer intro-week.test.cjs avec node --test : 196 jours de
  départ/combinaisons et conditions d’admission, dont sport concurrent,
  restriction et Maison.
- Copier les modules de la Démo dans les dossiers RUN_INITIAL et RUN_CAPPED,
  puis lancer stage.py avec les arguments SOURCES et RUN_INITIAL en définissant
  INTRO_PRELIMINARY=1, puis stage.py SOURCES RUN_CAPPED sans cette variable.
- Lancer intro-engine-browser.cjs sur SOURCES puis sur les deux copies. Poser
  INTRO_TEST_LIMITS=1 pour la famille des durées 15/20/25/120 ;
  INTRO_TEST_PORT permet des tests concurrents en Chromium isolé.
- Lancer intro-native.cjs sur RUN_CAPPED : vrais boutons aperçu,
  lancement sans reconstruction d’un créneau entamé et passage de récupération
  sans nouvelle écriture dans le Journal. Le scénario de récupération est une
  personne fictive avec une séance précédente fournie comme état de départ.
- Assembler les six preuves via compare.cjs. Les cycles du grand banc
  génèrent des créneaux et leurs prescriptions, pas des séances réelles ni
  des performances observées. Les contrôles d’unité ne sont pas des essais
  cliniques. Publier seulement lorsqu’une vraie exécution suffisamment
  représentative sera également vérifiée et la règle pourra être expliquée.
