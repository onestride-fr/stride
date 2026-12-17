# CH17 — après la Force alternée, ne pas recopier la charge d’un autre rôle

**Branche QA indépendante, aucune édition ni publication.** Base revue CH17 `8871cd8e…` et Bilan exact `c130dd2c2186d6229194b3a2f830bab3979ed8499dcd12f824c1e4cbeac9c382`. HTML candidat retour Force `68e8327d500a989cd9c573072e54ebfb6ca78d9dd86e133643a2c8d83ad7cd91`.

## Avant / après dans le vrai Parcours

Les deux rôles réellement codés sont **Force 5–7** et **Technique 8–10**, pas 8–12 dans ce pilote. Avec des archives préparées qui distinguent les charges Force/Technique, le rôle Technique encore admissible retrouve correctement 20 kg et ses répétitions. Le Bilan n’appelle pas plateau la juxtaposition de ces rôles.

Après la disparition de l’alternance (pause de 18 jours, ou reprise d’un cycle standard), la vraie prescription est ordinaire 6–8. Pourtant le champ de la prochaine série reprenait **24 kg** du dernier rôle Force 5–7 sur le même poste. La règle générique gardait un relevé local jusqu’à 42 jours et ne distinguait pas le rôle source.

Le candidat demande seulement de reposer la charge du jour. Il vérifie **quel relevé exact le lecteur ordinaire allait reprendre**, puis réutilise le marqueur existant de non-reprise sur cette prescription si ce relevé vient d’un rôle alterné. Aucun changement de lecteur, d’exercice, de séries, de repos, d’intensité ou d’ordre. Pas de charge alternative estimée ; le champ reste au zéro de départ, l’archive reste intacte, le bouton d’entraînement reste utilisable. Le Parcours explique la différence avant l’ouverture et le Guide conserve l’explication. Un vrai relevé ordinaire plus récent reprend son rôle normal. Le même poste dans une autre salle était déjà séparé.

## Preuves

- [Avant natif, reprise 18 j](https://github.com/onestride-fr/stride/actions/runs/49974731530/job/154041268193), vérification réelle du champ et des bornes ; [A/B exact 2/2](https://github.com/onestride-fr/stride/actions/runs/49975344011), 22 comparaisons appariées (8 / 12 semaines, 2 / 3 / 4 jours, niveau régulier et avancé, changement de salle ou poste, poids/répétitions contradictoires, pause 14 / 18 / 21 jours, nouveau cycle). 24→0 à l’écran, 6–8 et 6 répétitions intactes ; aucun faux plateau au Bilan. Deux rechargements réellement hors ligne, HTML exact et séance active inchangée, 43 requêtes bloquées dans chaque copie; les informations du Journal sont conservées. REC-001/RESET-001/BONUS-001 et Safety verts dans les deux jobs.
- Renouvellement par scénario préparé pour le banc 12 sem. ; ne pas le compter comme douze semaines réellement jouées. [Renouvellement natif Objectifs 1/1](https://github.com/onestride-fr/stride/actions/runs/49975817617) : Journal précédent de huit semaines préparé de forme complète, puis vraie confirmation de l’objectif Force dans le navigateur et création du cycle suivant. Même objectif et ancien Journal intact, repère 6–8 avec 24 kg en référence et charge non reprise sur le candidat, reprise hors ligne vérifiée. Un premier survol de ce banc avait laissé Playwright refuser la confirmation native par défaut : la recette finale l’accepte explicitement, sans changement produit.

## Blocage distinct : les bilans natifs n’utilisent pas le vocabulaire du filtre Force

Dans le run A/B 8 sem., une séance avec trois séries comparables a réellement été clôturée dans l’interface. Le sélecteur de fatigue propose `medium/low/high`, sauvegarde `medium`, et `forcePilot.historyEvidence` rejette la preuve. Rejouée **uniquement en mémoire de test** en changeant le champ par `normal`, la même trace devient admissible. Le filtre Force et son admission réelle ne sont pas modifiés par ce lot : ce serait changer la politique du pilote, pas seulement supprimer une recopie. Les témoins alternés reposent donc sur des archives préparées explicitement; aucune revendication de génération native complète des rôles sur ces nouveaux bilans.

## Reproduction et limites

```sh
bash ops/qa/ch17-composed-recomp-interruption-r265/stage.sh
python3 ops/qa/ch17-cycle-reviewed-plateau-r265/stage-plateau.py /tmp/ch17-compose-q/joint/index.html
cp -a /tmp/ch17-compose-q/joint /tmp/ch17-force-return-review
python3 ops/qa/ch17-force-alternance-renewal-r265/force-return.py /tmp/ch17-force-return-review/index.html
diff -u --label a/demo2/index.html --label b/demo2/index.html /tmp/ch17-compose-q/joint/index.html /tmp/ch17-force-return-review/index.html
```

Nouveau HTML testé à froid, pas de migration de cache exacte r265↔ce dernier candidat. Appareil physique, simultanéité multiappareils et revue externe non réalisés.
