# Diagnostic du banc Coach historique — r236

Archive de tests, non intégrée à la CI. Aucun changement de comportement ni d’attente. Toutes les données d’essai sont fictives.

- Source : `b2b2bea11e7b53020045bdaf9f65fb7cd10964c4`, `demo2/index.html`, SHA256 `7c7d1fc1cf2bb2154f0dcaba8a65affa164cb07671ca403f8b0c14b70b39bd58`.
- Pages Démo : `BUILD_REVISION=r236`, corps HTML SHA256 `316746d85371d7402c496e94766d5f23858485e3d2ee6134058dd3ab9939643f`. Archiver le corps et ses scripts voisins de la révision testée ; l’URL publique courante ne certifie pas r236.

## Reproduction du défaut initial

Depuis la source r236, `node demo2/tests/coach-regression.cjs` produit `SyntaxError: Unexpected token '<'` avant toute assertion : l’extraction inclut une frontière `</script><script>`. Limiter l’extraction au premier bloc inline permet de compiler, mais le montage de fragments historiques reste incomplet : `window` puis `strideJunior` ne sont pas définis dans ce montage. Il ne faut donc pas conclure de cet échec de harnais que le Coach a changé.

## Reproduction du diagnostic comportemental

1. Servir en local le dossier `demo2` complet de la source, ou le miroir Pages r236 avec ses scripts. Ouvrir la page normale dans une instance Chromium au profil neuf. Autoriser uniquement les accès au serveur local, désactiver l’enregistrement du service worker, n’ouvrir aucun profil réel.
2. Exécuter le **corps historique intact** de `coach-regression.cjs` depuis `const h=harness(),now=...` jusqu’au `return {syntax:...}`, en remplaçant seulement le préambule : créer `h` en utilisant les fonctions réellement chargées par la page (la liste des noms à exporter figure après `gyms.test.absent=abs},` dans le banc historique), puis conserver `const now=...`. L’initialiseur de profil du harnais peut être installé dans la même fermeture, avant le corps :
   ```js
   window.OneStrideAccount = {queue(){}};
   window.confirm = () => true;
   window.alert = () => {};
   function setFixture(x, absent = []) {
     d = {
       name:'Profil fictif', history:[], programHistory:[], health:[], photos:[],
       settings:{}, active:null, coachScreen:'none', gym:'test',
       birthDate:'1988-01-01', strideGymConfirmed:true, strideGoalsConfirmed:true,
       ...x
     };
     gyms.test = {present:[], absent};
     profiles.items = {fixture:{name:d.name,data:d}};
     profiles.current = 'fixture';
   }
   // Dans h : set: setFixture ; toutes les autres fonctions sont celles de la page.
   ```
3. Le banc strict sous navigateur réussit les 22 premiers contrôles puis s’arrête sur `modality progression`. Pour **mesurer**, pas pour faire passer la suite, effectuer une seconde exécution diagnostique : collecter les messages d’échec de `ok` au lieu de lever immédiatement, puis rendre les compteurs avant la lecture de `blocked.alternative.plan`. Ne pas remplacer les attentes ni installer ce mode en CI.

## Résultat source et Pages

Même résultat : **99 assertions explicites évaluées, 90 réussies, 9 écarts**. La grille adaptative précédente de 62 208 combinaisons se termine sans défaut relevé lors du diagnostic. La lecture de `blocked.alternative.plan` ne peut pas se faire ; les quatre sites d’assertion à partir de cette lecture et la grille suivante de 80 640 combinaisons n’ont pas été évalués.

Messages d’écart, dans l’ordre :

1. `modality progression`
2. `recovery excluded`
3. `reduce difficult`
4. `partial ignored`
5. `readiness reduces volume`
6. `cardio across cycles`
7. `two distinct easy days can increase beginner sets`
8. `poor readiness preserves reduced dose`
9. `real fatigue produces explicit recovery alternative`

Dans le scénario 9, le programme observé est valide, type `upperA`, mouvements `bike, press, row, shoulder, lat, pec, curl`, sans avertissement ni alternative. Il s’agit d’un constat sur une fixture historique (ancienne forme des journaux, horodatage fixe), pas d’un verdict sur la règle produit cible. Réconcilier d’abord les contrats actuels de progression cardio, récupération et preuve de séances distinctes avant de décider si l’application ou la fixture doit changer. Aucun écart n’a été neutralisé dans le banc strict.

Le Journal est réparé séparément sur `dev/journal-fixture-r236` : 15/15 source et Pages ; ne pas le rendre dépendant de ce chantier.
