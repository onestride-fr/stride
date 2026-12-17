# CH17 — assemblage final et récupération au choix

**Branche QA, aucune livraison.** À remettre à GPT pour revue indépendante. Pas de modification des profils réels, du lecteur, de REC/RESET/BONUS, de main, de la Démo, du Lab ou de l’Officielle.

## Fabriquer le même candidat, sans recopier les deltas

`bash ops/qa/ch17-adaptive-cycle-r265/stage.sh` reconstruit localement et sans fuzz les sources épinglées :

1. r265 `aa755d1f` → continuité multi-cycles `f16bf7c6` ;
2. Force `4f909e09` + consolidation `7899eda5` → [composition `3805f786`](https://github.com/onestride-fr/stride/blob/3e04ae9c5a0d9bee89266bf9aff35eede7b9dd64/ops/qa/ch17-unified-r265/HANDOFF.md) ;
3. [progression facultative par série `97228692`](https://github.com/onestride-fr/stride/blob/90c7fcf514d29285501a3bca8afec1be0be5db28/ops/qa/ch17-slot-r265/HANDOFF.md) → HTML fonctionnel final blob `4f4a9ce9774639d704356724694c4cd2a301ed44`, SHA-256 `edb4d427c6a1c9eda8165fc4d2c055f400be94d0b78351f02f9ae9bb0a6c74d5`. Aucun changement supplémentaire au produit dans cette étape.

Les preuves par lot restent des dossiers liés, jamais fusionnés par cette branche. Le script de composition contrôle aussi qu’aucun fichier d’édition n’a été modifié dans le dépôt.

## Fatigue, allègement volontaire et interruptions : preuves natives

[CI de l’assemblage exact `49949674947`, 5/5](https://github.com/onestride-fr/stride/actions/runs/49949674947). Saisie réelle des bilans de fatigue à l’écran, progression via les commandes de séance et fermeture réelle dans le Journal, mais profils et entraînements fictifs.

| Parcours | Clôtures | Séances plus courtes choisies à l’écran |
|---|---:|---|
| Pectoraux Régulier, 8 semaines, maintien | 24 | 0 |
| Pectoraux Régulier, 8 semaines, option courte | 24 | 2 : 18→6 et 15→9 séries |
| Fessiers Expérimenté, 12 semaines, maintien | 36 | 0 |
| Fessiers Expérimenté, 12 semaines, option courte | 36 | 1 : 15→6 séries |

Dans les quatre parcours, le réglage de programme est conservé. Un arrêt de **21 jours entre deux séances**, puis **18 jours avec la séance ouverte**, n’a réécrit ni séance, ni réglages, ni Journal. Aucune cible de hausse reconstruite à partir de vieux relevés. Les versions courtes sont **des choix séance par séance** ; ceci ne prouve pas une décharge planifiée pour toute la semaine. Aucun calcul de nouvelle charge automatique.

La même CI rejoue r265 → candidat → r265 à deux onglets : ancienne session reprise, une clôture hors ligne et prochaine séance ouverte, ordre et Journal préservés au retour. Pour ce scénario seulement, une clé de cache distincte et l’URL Force v4 ont été appliquées aux copies éphémères. Pas de téléphone, de synchronisation réelle ni d’écriture simultanée par les deux onglets.

## Écart observé : annonce trop affirmative après fatigue

« Prochaine séance allégée : moins de séries » apparaît dans l’avis programme alors que le maintien reste possible. Quand les deux variantes sont réellement éligibles, le prochain créneau peut maintenant en montrer les volumes et durées avant lancement, sans déclarer un changement appliqué. Le texte précise que le programme est conservé en cas de maintien. Aucun nouveau choix de semaine, aucune nouvelle étape de confirmation. `recovery-preview.py` est une transformation **d’affichage seule** du paquet vérifié ; elle ne remplace ni `commitFeedback`, ni `start`, ni le Journal. Les historiques existants gardent leur formulation enregistrée.

[Recette de l’affichage seul `49951650269`](https://github.com/onestride-fr/stride/actions/runs/49951650269) **3/3**. Sur 60 paires de clôtures Chromium (24 en allégé huit semaines, 36 en maintien douze semaines) : six libellés de fatigue corrigés, cinq comparaisons des seules alternatives réellement affichées, aucun nouveau bandeau sur les créneaux futurs. Plans, prescriptions, choix, titres ailleurs et Journal inchangés. Les deux séances courtes effectivement choisies restent affichées à l’identique dans le Journal. Le script ne modifie que la présentation Salle ; REC-001, RESET-001, BONUS-001 et Safety restent verts. SHA-256 HTML affichage-seul `6905967e0a297076c6e944c6e66209167cb5d60324ba5091326c0679ba9d1a40`.

La variante d’affichage passe également la transition réelle Chromium à deux onglets : r265 → candidat → r265, fermeture hors ligne et prochaine séance active, Journal inchangé. Le SHA-256 HTML de cette **copie avec métadonnées de test** est `240c86c5f4a36a533db8177fc56e77c574a46da5bbf24609359bfa61f3571eec`, distinct de l’index fonctionnel.

Pour revoir précisément le delta, copier l’index assemblé ainsi qu’un témoin, appliquer `python3 ops/qa/ch17-adaptive-cycle-r265/recovery-preview.py INDEX_COPIE` puis comparer les deux (`diff -u --label a/demo2/index.html --label b/demo2/index.html INDEX_TEMOIN INDEX_COPIE`). Le script ne s’applique qu’au SHA exact publié dans ce dossier. Ne pas recopier une version assemblée entière sur une autre base.

## Reste avant clôture

 GPT doit relire les collisions de contexte sur la vraie base de publication et recetter la montée de version avec une clé de cache neuve ; ne pas publier les paquets de recette. L’intégration n’est pas effectuée. Recette sur appareil réel à faire. La décharge globale et volontaire planifiée sur plusieurs séances, les autres familles et niveaux, et la progression des mouvements non comparables ne sont pas couvertes par cet assemblage.
