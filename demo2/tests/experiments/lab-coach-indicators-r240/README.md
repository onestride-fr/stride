# Projet Coach – trois indicateurs (QA, non publié)

Base vérifiée : `f096cbb03b2b712231265ebf7eacab75754ae7fc` (vue Projet Coach sur Démo r240), moteur cité dans la copie publique : 1.0.187 r240 / Coach 0.3.127. Le blob d'origine du renderer est `bee7dbc33d15ed96db82164de4ce3417a511cfe2`, celui de la copie `progress.r240.json` est `6c567524e89d225e419c4763fa38f94c3df1a54d`.

Le patch modifie seulement `animation-lab/project-coach/workshop.js`. Aucun paquet public, aucun profil, aucune approbation et aucune base distants ne changent. La seule jauge est la moyenne historique inchangée des 37 chapitres (68 % dans la référence), pas un indicateur des nouveaux travaux. Les deux autres cartes valent **Non mesuré** sans donnée justifiée. Elles peuvent afficher texte et/ou compteur exact, mais ne calculent pas un pourcentage. Le JSON chargé reste le même.

### Contrat facultatif

Sous `indicators.coachDevelopments` et `indicators.prioritySports` : `{text?, count?, total?, evidence?, milestones?}`. Le résumé/compteur exige une preuve non vide. `count` est un entier sûr ≥ 0 (zéro est une mesure), `total` facultatif est strictement positif et ≥ `count`. Un jalon est `{label,status,evidence}`, avec libellé et preuve non vides. Les six états, sans rang ni agrégation, sont :

| Code | Libellé |
|---|---|
| planned | À développer |
| developing | En développement |
| prototype | Prototype fonctionnel |
| validated | Testé et validé |
| demo | Publié sur la Démo |
| official | Disponible sur l’Officielle |

Un état inconnu ou sans preuve est omis ; chaque preuve est rendue en texte. Les jalons ne transforment pas l'absence de mesure globale en pourcentage. Un statut ponctuel ne vaut pas validation ni mise en ligne. `indicators.fixture.json` sert uniquement à l'aperçu ; la couverture sportive reste rédigée « 4 familles partiellement couvertes sur 5 ; 1 au stade du prototype » et non « 4 terminées ». Le registre depuis r101 ne se voit attribuer aucun %.

### Rejouer

Dans ce dossier, avec Node 20+ :
```sh
node dom-check.mjs
node preview.cjs --smoke
node preview.cjs  # 127.0.0.1 uniquement, port 24877 par défaut ; Ctrl+C
```

Le vrai module du panneau et sa CSS existante sont servis dans `preview.html`. Ouvrir `http://127.0.0.1:24877/` (JSON réel) puis `http://127.0.0.1:24877/?proof=1` (données d'audit uniquement). Le micro-banc UI vérifie les trois cartes, droits de lecture, filtres 37/11, clic de disclosure et géométrie des titres/cartes sur 320/390/960 px plafonnés à la fenêtre. Pour couvrir la vraie media query, vérifier aussi à 320 et 390 px en mode responsive. Résultats obtenus ici : 282 assertions DOM simulé et 6 contrôles HTTP. Le Chromium de l'environnement n'a pas démarré (binaire absent ; navigateur de contrôle ne rejoint pas le serveur local), donc le contrôle de géométrie réel reste à jouer. Aucun screenshot incorporé.

### Points de version pour une intégration autorisée

1. Vérifier le blob de base/marquages puis appliquer `workshop.patch` sur l'édition de travail. Ne pas écraser le JSON actuel. Aucun changement de styles requis.
2. Dans `animation-lab/lab-shell.js`, entrée `projet-coach`, remplacer `./project-coach/workshop.js?v=3` par `v=4`.
3. Dans `animation-lab/index.html`, à partir du vrai numéro Lab courant, planifier une micro-version : meta `application-version`, titre, `#labVersion`, requête `lab-shell.js?v=…`, dernière note d'historique selon les conventions. Ne pas modifier les anciennes notes, la version Animations, les revues ni les pointeurs Officielle. 
4. `animation-lab/sw.js` ne garde que l'écran hors-ligne : pas de nouvelle entrée de cache pour le module. `project-coach/style.css` reste inchangé, donc pas de bump CSS nécessaire.
5. Contrôler le navigateur étroit + source/déploiement et conserver les chapitres inchangés. Cette branche d'expérience ne déclenche pas la publication Pages (limitée à `main`).
