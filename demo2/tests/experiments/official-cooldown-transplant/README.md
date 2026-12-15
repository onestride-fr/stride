# Retour au calme facultatif — répétition Officielle r76
Expérience isolée, non publiée. Préserver r76 et n'appliquer ce lot qu'à une nouvelle copie de répétition. Aucun changement de version n'est effectué ici. Aucun profil réel ni service distant.
- `node unit.cjs /chemin/vers/r76-rehearsal/index.html` : 14 groupes exécutés sur fonctions natives extraites de r76 et du candidat (VM, interfaces de stockage simulées).
- `node stage.cjs /chemin/vers/r76-rehearsal/index.html /chemin/vers/nouveau-candidat/index.html` : produit une nouvelle copie HTML, refuse tout écrasement.
- `node native.cjs /chemin/vers/r76-rehearsal` : test Chromium/CDP sur profils fictifs et serveur local, préparé mais pas exécuté dans le poste en lecture seule.
Correctif limité au retour au calme. Il ne rend pas les exercices principaux ni l'échauffement facultatifs, ne change pas les règles de risque existantes, préserve le temps chronométré réel et la progression n'avance pas si le travail principal reste incomplet. `Passer (facultatif)` affiche le résultat dans le journal.
