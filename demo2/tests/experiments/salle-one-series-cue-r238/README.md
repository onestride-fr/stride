# Rebase r238 du Guide Salle (A, B, AB) — développement uniquement

Source Démo 1.0.185 r238 `881ba2cb3bd20ff43bc7a9e39bec30152a099bce`, RAW `318bbfed9c9ee220833b204bc2a6cf45546d33786657d50bb54ea96472d78dd2`, blob `d21e21493fa1273ad11099950cc4ee616a836f5f`. Le BUILD public au contrôle était `d18ab6a027e14fcafa633cd6b42a4a685e21f312` (seul suivi Lab changé); source Demo et artefact de publication restent r238. Notre build catalogue local stock correspond **octet pour octet** à l'HTML public `7fdcd67d16a8ad262456ff495445fa35fb74fd727c368fb7377f374b7ddfefb8` et SW stock `13ed672463b2158ea863a39dd135ade997ea35f16a144f8787f287975c28b739`. Aucun changement à ces actifs, au Lab ou à l'Officielle; les prototypes exigent tous loopback.

- **A** cible une seule série avec au plus une répétition en plus, même charge. Préconditions : profil adulte salle, sport déclaré, débutant/régulier avec choix explicite de reprise/début en musculation; 2–3 créneaux, hors première semaine/bilan, deux séances terminées, récentes et tolérées au même poste et dans le même programme depuis création/dernière modification. Prescriptions, horaires de repos, charge, originalPlan, salle d'origine, identifiants de séries et statut doivent concorder. Pas de format per-side ni remplacement, douleur, interruption récente ou ambiguïté. La logique double-progression r238 doit proposer elle-même une répétition. A ne touche pas les autres séries, le programme ni la charge.
- **B** retiendrait le conseil positif de répétitions ou de charge **dans le vrai Guide actif** après que la personne a enregistré une série du même mouvement comme difficile. Amélioration plus stricte que r237 : nécessite série terminée numérotée et salle explicite de l'actif, connu même programme et même mouvement, pas de transfert ou mode partagé. Ne retire aucune recommandation d'un autre mouvement. A et B préservent la priorité du Guide technique r238, refusent un marquage d'introduction ou de remplacement et laissent les alertes de santé stock. A seul n'élargit pas le veto de B.
- **AB** compose les deux sans recopie d'une ancienne fonction. Allures/récupérations, dose calculée, charges enregistrées, ordre, actives et progression inchangés.

## Validation
- Quatre matrices r238 identiques en entrées, 108 trajectoires / 2 172 créneaux chacune : zéro différence de prescription, ordre, durée ou validité. A/AB donnent 359 conseils ciblés, aucun dans les 84 fenêtres adverses; B stock en prévision. Simulation fictive 4/8/12 semaines, 2 et 3 séances; ni épreuve physiologique ni véritable entraînement.
- 19 parcours dans Chromium pour chacun des quatre builds (76), Parcours → Démarrer → Guide. Six cas concernés par le ciblage dans A/AB. B/AB font taire le conseil positif après un vrai clic dans la série « difficile », alors que stock/A le conservent. Un log synthétique pour un *autre* exercice difficile n'efface pas le conseil. Six cas remontent la consigne « Technique d’abord » sur les quatre builds et la douleur ajoutée après ouverture guide déclenche « Douleur ou restriction… » sans toucher la dose active. Reprise après coupure, changement de salle, originalGym/originalPlan/numéro de série incomplets, not_found entrant, Force 4 jours expérimenté et déclaration familiar ne déclenchent pas A. Aucun changement comparé de liste d'exercices, nombre de séries, plage, repos ni charge préremplie.
- 11 suites r238 complètes sur **chacun** de A, B et AB : huit suites de livraison plus les trois d'expérience/Guide/substitution. Chromium en émulation mobile, pas de téléphone réel; SW désactivé pour ce banc de DOM, donc pas de preuve PWA/cache du prototype.

| Variante | SHA-256 RAW | SHA-256 HTML témoin local |
|---|---|---|
| A | `6c755e6b2a5e85236b324538de86e1cdc7c6ad34fb2e5617ac263ba8e4b3fda4` | `5ef11d4536be79a50f97f7b97cc1ed9e9dd3ab92e720313ad9c9c417bf9207f4` |
| B | `d66e94229c66519235a6971e9770cd8525bb281ddef4055273eb2d5c6a60ffe8` | `81d9084e7c0782c57f5d214267bfb7a4a0909281f85ff83150aac900a3075ea3` |
| AB | `96a636b526c0ef6d9d7736a0ade3ca8578cb1d3ed9e23c0f486f83054d37f431` | `a7da1bbf6a7832696b6d6291c9adb74e9d7e9b6863a75c8d77bc98644c22f740` |

```sh
node stage.cjs RAW/demo2/index.html stage-raw.html B
# Après construction de la distribution stock exacte, dupliquer les actifs dans un sandbox.
node stage.cjs STOCK/index.html VARIANTE/index.html B --published
STRIDE_CASE=B STRIDE_CHROMIUM=/path/to/chromium node native.cjs VARIANTE
node matrix.cjs VARIANTE/index.html VARIANTE candidate
```
`STRIDE_CASE` vaut stock, A, B, AB. Priorité éventuelle à **B seul** : c'est la correction reproduite, moins large que le nouveau conseil A. Aucun lancement automatique vers une vraie version, ni changement de charge.
