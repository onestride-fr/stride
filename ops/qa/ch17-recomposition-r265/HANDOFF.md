# CH17 — progression facultative Salle sur objectifs combinés

**QA seulement.** Aucun fichier produit dans les commits de cette branche. La branche candidate est une recette de composition vers un dossier temporaire, sans changement du lecteur, du Journal, de l’historique, des doses de départ ou des éditions publiées. Pour revue indépendante GPT, pas pour livraison.

## Écart et périmètre

Le paquet CH17 épinglé à `edb4d427c6a1c9eda8165fc4d2c055f400be94d0b78351f02f9ae9bb0a6c74d5` prenait en compte la progression facultative d’une série quand la priorité principale était musculaire, mais pas lorsque « perte de masse grasse » précédait une priorité musculaire explicite. Le programme continue de donner priorité à l’objectif principal et la règle ne touche ni sa structure ni les charges : seuls les candidats de progression sur des **postes repères confirmés**, directement associés au sous-objectif, deviennent éligibles.

- **Ouverture précise :** Salle, adulte, expérimenté/régulier et expérience en musculation déclarée familière, phase de progression, priorité secondaire musculaire explicite du poste (press pour pectoraux ou haut, tirage horizontal pour dos ou haut, presse jambes pour jambes, hip thrust pour fessiers, les quatre pour développement global). Les objectifs perte de masse grasse seul, maintien musculaire seul et autres priorités concurrentes n’entrent pas dans ce comportement.
- **Preuves nécessaires :** deux séances du nouveau programme, sur le même appareil à même salle, dose et repos, même charge, récente et comparable ; progression déjà réellement observée sur la série, pas de régression d’une autre, pas de fatigue ou d’effort contradictoire. L’essai d’une répétition sur la seule série déjà en progrès reste sous la plage prescrite et facultatif. Aucune hausse de charge ni préremplissage, aucun changement de séance active ou historique. Le Coach ne déduit rien d’une date seule, d’un changement de cycle ou d’une salle sans données comparables.
- Si l’essai facultatif n’est pas justifié, **aucun nouveau message du CH17 mixte** : l’affichage habituel reste inchangé. Le produit QA ne réutilise ni ne change les critères de maîtrise et la dose initiale CH14.

## Preuves

- [Référence native seule, 49952780111](https://github.com/onestride-fr/stride/actions/runs/49952780111), 5/5 : perte de masse grasse principale + pectoraux Régulier sur 8 semaines et + fessiers Expérimenté sur 12 semaines, pas de conseil facultatif au repère. Même principe déjà présent pour Fessiers principal + perte de masse grasse. Témoins : objectif poids seul, niveau général Régulier mais expérience musculation débutant.
- [Comparaison native stricte 49953186549](https://github.com/onestride-fr/stride/actions/runs/49953186549) **5/5, 60 comparaisons**. Quatre nouveaux conseils (gain vérifié et nouvelle preuve dans le cycle pour les deux objectifs mixtes), les 56 autres comparaisons rendent exactement le même conseil ou la même absence de conseil. Vrai Parcours/aperçu/lancement, historiques fictifs préparés (ne pas les compter comme des séances clôturées), données du cycle précédent isolées, dose changée, autre salle, fatigue, pause et aucun progrès. Vérification du Journal, des doses et de l’absence de préremplissage; réouverture sur worker local avec requêtes réellement refusées. Identité SHA-256 exacte du HTML candidat `418ce2ff3cf8004776a1f196a806569da4f2801521b4c3560fed3f4d4ff98a02`. REC-001, RESET-001, BONUS-001 et Safety joués sur la base et la copie.
- [Premier essai longitudinal 49953151794](https://github.com/onestride-fr/stride/actions/runs/49953151794) : aucun conseil avant/après, stimulus au plafond trop tôt et aucune nouvelle amélioration au passage à la phase de progression. Échec de l’attendu positif, pas une preuve de gain. [Nouvelle recette 49953733161](https://github.com/onestride-fr/stride/actions/runs/49953733161) avec gain situé à cette transition, deux cycles de 4 ou 6 semaines, changement de salle au renouvellement et interruption. **2/2**, 60 paires de clôtures Chromium réelles par parcours fictif. Pectoraux Régulier : 24 clôtures par bras, conseils par cycle 0/0 → 1/1. Fessiers Expérimenté : 36 par bras, 0/0 → 2/2. Les prescriptions hors conseil et les écritures du Journal sont identiques, et les charges de l’ancienne salle ne sont pas reprises. Saisie et clôture natives, reprise d’une séance enregistrée, et pause de 18 jours ajoutée au calendrier tard dans chacun des deux cycles : aucune cible héritée. Le test différentiel du même stade de progression isole séparément le caractère périmé des deux tentatives. Simulations fictives, aucune conclusion de performance physiologique.

## Reproduire / intégrer uniquement après revue

```sh
bash ops/qa/ch17-adaptive-cycle-r265/stage.sh
cp -a /tmp/ch17-unified/final/demo2 /tmp/ch17-chapter17-mixed
python3 ops/qa/ch17-composition-only/recomposition.py /tmp/ch17-chapter17-mixed/index.html
diff -u --label a/demo2/index.html --label b/demo2/index.html /tmp/ch17-unified/final/demo2/index.html /tmp/ch17-chapter17-mixed/index.html
```

Le script vérifie le SHA du HTML exact et les ancres textuelles uniques. Ne pas recopier le HTML composé sur une autre version. Le cache PWA froid exact ne vaut pas une montée de version : renouveler la clé du vrai paquet, réévaluer les collisions, reprendre la recette sur base intégrée et téléphone réel. Aucune activation côté Démo/Lab/Officielle.
