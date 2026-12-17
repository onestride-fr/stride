# CH23 Salle — De l’aperçu au bon inventaire, puis au bon poste

**Prototype testé, pas intégré.** Commit produit `8d7bc4241db9faca4c3f397d91d35324f55630cb`, parent r265 `e6a379c4593c5d20365b9171e067dd21e4151b86`, seul `demo2/index.html`, SHA-256 `ef8094d104b37fddf550b307fd61faf1381ffe346d457fd08ce4eba4f493a0a8`. [CI définitive 50090653307](https://github.com/onestride-fr/stride/actions/runs/50090653307/job/154435616020), harnais `7c04ab2de3d80f816bbde62f17e2ac407bd3492e`. Ne pas fusionner la branche QA. Aucun changement à main, r84, Démo, Lab, Officielle ou au lecteur commun.

### Ce qui est corrigé

Stock présentait un avertissement générique sur les équipements non confirmés. Un programme Dos pouvait montrer une séance remplie d’autres mouvements sans expliquer l’absence de tirage, puis revenir à un tirage de remplacement quand le matériel était corrigé sans signaler le poste réellement retenu. Le candidat renseigne **les exercices concernés** par le matériel présumé, propose le chemin vers les réglages natifs du lieu et de son inventaire, indique si le créneau Dos ne couvre pas le travail direct du dos et précise l’origine matérielle seulement quand tous les tirages du catalogue actif sont indisponibles selon l’inventaire. La note d’équivalence est limitée à un mouvement effectivement retenu dans la prescription, confirmé et compatible ; elle ne propose pas un faux remplacement. Le Guide consulté depuis cet aperçu distingue « présumé » et « confirmé », sans changer le parcours d’exécution.

Le bouton ferme l’ancien aperçu puis ouvre le gestionnaire existant. L’utilisateur revient dans Parcours et rouvre l’aperçu, recalculé avec le lieu/inventaire courant. Pas d’écriture propre au prototype, ni de changement de règles sportives, d’équipement, de budget ou de stockage. Aucun nouveau choix automatique du Coach. La suite réemploie les conventions du banc Salle CH15, sans reprendre son candidat composé ni ses scénarios de variété.

### Recette réelle en Chromium

Profil avancé fictif, programme Dos déjà commencé, deux salles fictives. Même séquence en portrait et paysage, et dans chaque variante stock/candidat : quatre parcours, pas quatre profils indépendants.

1. Parcours → aperçu Salle A. Tirage confirmé visible dans le Guide. Le Pec Deck prévu mais non confirmé est nommé comme **présumé** dans l’aperçu candidat et dans son Guide.
2. Réglages natifs, choix Salle B dont l’inventaire interdit tous les tirages directs. Retour à Parcours → réouverture. Stock et candidat prescrivent le même plan sans tirage; le candidat précise que le dos n’est pas travaillé directement et ne prétend à aucune variante.
3. Vrai écran « Équipements du club », confirmation de la **Poulie haute**, la barre latérale étant déjà confirmée dans la fixture. Réouverture : le tirage vertical à la poulie remplace réellement le tirage machine déclaré absent. Statut et rôle réel visibles aussi dans le Guide ; la priorité Dos redevient couverte.
4. Vrai « C’est parti » Salle B, même liste et mêmes doses que l’aperçu. Parcours jusqu’à l’écran de série de la poulie. Champ de charge **0 kg** dans les deux éditions : les **37 kg fictifs** du tirage fixe ne sont pas transférés, les **31 kg fictifs** du même type de poulie en A ne sont qu’un rappel « Autre salle … Charge non reprise ». Programme, Journal et profil voisin vérifiés inchangés à chaque étape ; ces parcours ne clôturent pas la séance.

Le comparateur exige l’égalité exacte des plans/doses et de l’état d’affichage de charge avant/après. Les contrôles sécurité, REC/RESET/BONUS sont verts sur les deux éditions. Toute requête hors origine locale est interceptée et bloquée dans le test; ni inventaire réel ni backend touchés. Le premier harnais utilisait un sélecteur incorrect de réglage d’inventaire; une tentative suivante a échoué à la syntaxe de la fixture. Le pointeur final utilise le vrai libellé « Poulies · Poulie haute », sans modification produit pour le test.

### HOLD et limites

Pas de garantie de remplacement en exercice, machine occupée, changement en cours de séance, station physiquement différente possédant le même identifiant dans une seule salle, ou ancien onglet écrivain. Les changements si nécessaires à ces parcours relèvent du lecteur partagé, non modifié. Pas de PWA de migration ni téléphone physique testé sur ce lot. Pas de preuve multiappareil. L’intitulé de couverture cible le Dos dans les créneaux où on l’attend ; les autres objectifs, séances ponctuelles, profils mineurs et Maison ne sont pas généralisés. Pas de publication.
