# Expérience locale : progression entre deux expositions de même rôle
Référence Démo 1.0.168 r221, Coach 0.3.117, commit 8b602d40dbf6383bcea032cf3fee3a703b2884ae.
Sur la Démo, le point de décision renvoie un repère de référence pour une
prescription Force/technique spécifique. L'expérience ajoute un conseil
facultatif de répétition, sans hausse de charge, sans réécriture de la
prescription ni journal. Exige quatre passages alternés admissibles, deux
par rôle sur le même appareil et dans le même cycle. Contrôles de même dose,
jour unique, résultat observé, remplacement, douleur et fatigue (aussi sur
l'autre rôle), changement de lieu, progression/stagnation/régression.
La valeur n'est jamais rajoutée aux paramètres du lecteur.

Reproduire : télécharger index.html de r221 depuis le commit de référence,
fournir son chemin dans STRIDE_DEMO_HTML, puis
`node --test public-baseline.test.cjs`. Le test compare la vraie fonction
extraite de l'HTML épinglé à la règle candidate, avec environnement simulé.
33 cas du helper et un comparatif sur six paires rôle/cycle, rejouées avec
fatigue ; ce ne sont ni des séances humaines ni des parcours d'interface.

Prototype non intégré. Prochaine étape : essayer un branchement en lecture
seule à l'écran de préparation comme suggestion, après les gardes de
sécurité, de disponibilité, d'effort et de phase. Ne pas déclencher sur une
séance active. Rejouer choix Salle, prescription, tenue de l'historique et
aller-retour orientation/rechargement avec l'interface native et des profils
fictifs. Ne pas élargir l'admission des rôles à d'autres utilisateurs ni
modifier le lot Officielle. Aucun état de validation réel modifié.
