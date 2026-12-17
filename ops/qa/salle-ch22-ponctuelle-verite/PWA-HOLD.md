# CH22 — Recette PWA et proposition de contrat lecteur (HOLD)

**Aucun changement produit dans cette branche QA.** La recette vérifie les lecteurs et les sauvegardes réels sur une origine locale. La coupure TCP est mesurée par sentinelle, Chromium est aussi placé hors ligne et le SHA-256 de la réponse du service worker est comparé aux octets du build. Les deux travailleurs de staging portent des clés de cache isolées. Les programmes, salles et performances sont fictifs. L’onglet r265 secondaire ne réalise aucune action susceptible d’écrire ; il n’y a qu’un écrivain, et ce n’est pas un test de concurrence d’écritures.

- Stock r265 : `aa755d1f867e1552e5397082cbdd9b6f91a4ae11`, build `545a5745e07eddf6997c84c11f811e6539e9d48b200bea4330adfcf77ab5b9fe`.
- Candidat selection CH22 : `860dc2dd0e6b24523140a1bbd0df3a1c99dbf1d0`, build `8be59b95f4da4096f11582a6ccd87693e880f3d198f21951bfd04765b15444f7`.
- Avec poulie confirmée : séance ponctuelle Dos, première série de tirage vertical à 0 kg (aucun report sans historique comparable).
- Sans tirage confirmé : avis de couverture manquante. Annuler le changement d’objectif ne modifie rien. Après modification synthétique d’inventaire durant la fenêtre, l’ancien accord est refusé sans démarrer de séance ; la nouvelle proposition affiche Seated Row puis exige un choix explicite. L’utilisateur garde la possibilité de prendre cette autre sélection ou de revoir l’objectif.
- Attendu sur les deux : programme à 1 séance terminée avant, pendant et après la ponctuelle ; passage à 2 seulement après reprise et vraie clôture de la partielle de programme. Aucun doublon du Journal. Stock sait lire et clôturer l’état actif déjà construit ; cela ne signifie pas que stock sait régénérer les recommandations CH22.

## Résultat : 2/2 sous Chromium

[Recette GitHub 49968016052](https://github.com/onestride-fr/stride/actions/runs/49968016052), workflow `099f800c45bdd87cd5f6dc7e5491012f0f462962`. Les deux jobs attestent `CH22_PWA_OK`, compteurs de progression `[1,1,1,2]`, conservation de la séance active et clôture en stock. Les deux travailleurs précédents deviennent successivement `redundant`, les octets et le cache unique de chaque édition correspondent. Test navigateur, pas de recette physique ni de test multi-écrivains.

## HOLD lecteur commun (non résolu)

Le lecteur stock comme candidat peut afficher **35 kg × 5** tiré de l’historique alors que la prescription courante demande **8–12 répétitions**. En passant à une autre salle, le même identifiant de machine n’hérite pas automatiquement du 35 kg et démarre à 0 kg × 8 : garder ce comportement. Voir le [banc A/B natif](https://github.com/onestride-fr/stride/actions/runs/49967318781) et le [témoin du choix volontaire avec Chest Press](https://github.com/onestride-fr/stride/actions/runs/49967458570). Une preuve PWA verte ne rend pas ce scénario acceptable.

### Contrat minimal à faire valider par GPT/Codex avant modification

| Information | Comportement attendu |
|---|---|
| Répétitions prescrites | La cible active (ex. 8–12) prime sur les répétitions d’une ancienne série. Pour une nouvelle série sans saisie, initialiser à la borne basse ou à la cible explicite existante ; ne jamais déduire une nouvelle prescription de l’historique de saisie. Préserver les unités et libellés, notamment « par côté » et les durées. |
| Charge historique | Une dernière charge comparable est une **référence**, pas une recommandation pour la nouvelle plage. Montrer séparément « Dernière performance : 35 kg × 5 » seulement pour un mouvement, poste, lieu, unité et type de résistance comparables ; ne pas auto-appliquer cette charge quand la plage/dose a changé sans validation de la politique de progression. Aucune conversion charge/assistance ni report d’une machine ou salle différente par simple nom. |
| Saisie volontaire | Une valeur modifiée volontairement reste possible et journalisée telle quelle (ex. 5 répétitions effectivement réalisées). Ne pas la présenter comme prescription, l’écraser lors d’un rerendu ou la reporter à un autre mouvement. Si elle est déjà sauvegardée dans une série ou une séance active assumée, la préserver sur reprise ; une valeur historique n’est pas une saisie volontaire. Le Journal reflète l’effort réalisé, pas la valeur cible. |

Critères à ajouter côté lecteur avant intégration : 35×5 contre 8–12 sur le même poste ; autre salle et autre poste ; assistance ; zéro historique ; saisie manuelle inférieure/excédentaire, sauvegarde/reprise hors ligne ; série existante et Journal inchangés ; REC-001/RESET-001/BONUS-001, séries chronométrées et techniques du chapitre 16. Ne pas modifier le lecteur dans ce lot CH22, ni contourner le problème en désactivant le choix ou en cachant sa portée.
