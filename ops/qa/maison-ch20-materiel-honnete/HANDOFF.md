# CH20 Maison — matériel réellement déclaré et couverture honnête

**Pour la revue GPT, pas une publication.** Base du produit : `53a06f5cb117394ce17c745d2cd2c6491c88f894` (lot progression Maison déjà vérifié). Candidat cumulé `c6c95b46a60475909b9ff2abc142d0eba7a81ff2`, blob `38daf3c6073631e60d2446edb293e854bb2a237c`, HTML construit `5304d856526490574879ee2486a5a9dcc031299873c21b4d87628623448de9f9`. Pour transporter le **produit**, comparer seulement `demo2/index.html` aux deux révisions. Le banc est volontairement séparé des éditions.

## Défauts et solution

1. **Nouveaux programmes Pecs/Dos (dans les deux ordres) sur 5 jours**, tapis/élastiques : le moteur précédent lançait cinq séances de poussée avec des répétitions de tronc et de jambes, sans tirage en pratique et sans le signaler. Le candidat organise deux créneaux haut et deux compléments bas, plus une récupération facultative qu’on peut passer (progression de l’étape, zéro séance fantôme au Journal). Une séance Haut montre la couverture manquante si l’inventaire l’impose. Une nouvelle marque de création est limitée au nouveau cycle 5j ; un ancien 5j sans cette marque reste strictement tel quel.
2. **Tirage annoncé sans confusion.** Un haltère sans banc ne débloque pas le tirage haltère illustré actuel. Parcours l’explique et ouvre un inventaire ordinaire ; cocher et annuler n’écrit rien. Seul l’enregistrement volontaire d’un banc déjà possédé rend le tirage disponible à la prochaine prescription. Ni retrait d’une restriction ni nouvel équipement par défaut. Garder la séance ou faire le dos dans un lieu déjà équipé restent des choix.
3. **Séance ponctuelle Dos** avec tapis/élastiques : même sélection sûre et même historique qu’avant, mais l’aperçu indique explicitement que la séance proposée ne travaille pas directement le dos. Rien n’avance dans le programme Coach. Le témoin ponctuel Dos équipé ne montre pas de faux avertissement. Partage/lecteur inchangés.

## Catalogue observé

- `dbrow` (tirage horizontal) : **haltères et banc**, tous deux déclarés.
- `trxrow` (tirage horizontal) : **sangles de suspension déclarées**. L’application n’atteste pas leur installation et le candidat n’en suggère aucune.
- `row`, `highrow`, `lowrow`, `cableone`, `lat`, `assistpull`, `cablelatbar`, `pullover` et `straightpull` : présents dans le catalogue actif mais non disponibles pour les inventaires Maison testés.
- Tapis + bandes, minibandes ou tubes : **aucun tirage illustré déclaré compatible dans ce moteur**. Pour combler le manque, il faut d’abord un exercice réellement adapté à un type d’élastique, avec ses contraintes de matériel explicites (ne jamais supposer d’ancrage), consignes, visuels validés, équivalences correctes et vérifications des restrictions. Aucune activation ni création média dans ce lot.

## Recette

[Actions 49965403264 : huit scénarios natifs A/B réussis](https://github.com/onestride-fr/stride/actions/runs/49965403264), workflow `78ba2401b9be3581753629d39d52853c90800f89). Couvre 2 à 5 jours, les deux priorités inversées à 5 jours, un témoin 5 jours existant isolé, Fessiers/rappel Haut 5 jours (dos signalé mais autres prescriptions inchangées), sangles 3j et haltères+banc 4j en témoins, ponctuelles et consentement matériel. 25 séances fictives clôturées en référence, 23 avec le candidat (deux récupérations facultatives réellement passées, pas de séance inventée). Les 5 clôtures du témoin historique et l’ouverture supplémentaire après choix de matériel sont exclues de ce total. Parcours, lecteur et Journal natifs en Chromium, boucle locale et faux profils uniquement, worker désactivé. REC-001 (141 + 5), RESET-001 (45), BONUS-001 et trois suites Maison ressortent verts.

Aucun nouvel exercice ou visuel, aucune modification du lecteur, du format de profil, de Codex ou d’une édition publiée. Pas de test physique, ni couverture multi-cycles de ce nouveau marqueur 5j, ni retour arrière PWA de ce **dernier** delta : à qualifier avant intégration éventuelle. La preuve PWA du lot précédent demeure distincte.
