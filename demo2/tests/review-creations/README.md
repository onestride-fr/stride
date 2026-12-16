# OneStride · séances personnalisées et Mes créations

Revue indépendante du premier lot sur `onestride-fr/stride`, branche `codex/personalisation-partage-r264`. Le commit fonctionnel est `141b2428e19ceea6064e610c4611d165ea9e38b0`. Le commit suivant ajoute ce rapport. Base Démo 1.0.211 r264 `2ceaec81371b31f7b72d1723ccc8402298e7d180`. Lors du contrôle de main, seul 069fcac venait ensuite et concernait le Lab. Aucun changement dans le Lab, le Coach, les fonctions du moteur, le partage applicatif ou les services. Aucun déploiement.

## Rejouer

Dans une copie isolée de la Démo, avec un profil fictif adulte, choisir le lieu et confirmer le matériel. Ouvrir Objectifs → Mes créations → Créer une séance. Ajouter des exercices, régler les séries, enregistrer, puis modifier ou lancer depuis la liste. Changer de lieu depuis l’accueil et confirmer l’adaptation dans Modifier. Une séance active se reprend dans le Journal. Terminer la séance et enregistrer le bilan pour consulter la fiche hors programme.

Les tests utilisent Node 24.22.3, Playwright installé dans le runtime et Chromium 156.0.8078.79. Depuis la racine, en Bash, sans compte distant ni secret, les commandes suivantes reproduisent les contrôles. CAPTURES est facultatif et peut cibler un répertoire temporaire existant pour préserver les témoins.

```bash
git status -sb
git log -3 --oneline -- demo2
cd demo2
export CHROME_BIN=/usr/bin/chromium
node --check onestride-creations.js
for t in coach-recovery-advisory coach-reset-options coach-end-bonus-advisory coach-shared-preview local-sharing-smoke creations-browser; do
  node "tests/$t.cjs" || exit 1
done
```

[Journal des tests](results.log) · [Éditeur](editeur.png) · [Lecteur](lecteur.png) · [Journal](journal.png). Captures Chromium 390 × 844 avec profils synthétiques.

## Origine et périmètre

Le relevé progress-v2.json des 19 chapitres a été lu. Les chapitres 3, 4, 5 et 8 sont concernés, avec un test local préparatoire pour le 9. Le chapitre 16 reste réservé.

- 54783b32d156923850e88e7269d81b657469397d fournit la validation du brouillon, la recherche et la logique de catalogue natif. Le lieu courant évite de permuter le profil en mémoire.
- 9b7c94322c0dfadffbd3427530e67e052a8548a0 apporte le registre local versionné par propriétaire, 12 modèles, 64 Kio, contrôle de révision et écriture unique. Le modèle garde ses identifiants de séance et d’occurrences pour une future bibliothèque ou des semaines mixtes.
- af235cff65c4ede24b1a5302103b99d21fe26baf apporte l’admission stricte. Les 14 tests Node des sources expérimentales extraites ont réussi avec node --test *.test.cjs. Cette preuve concerne le prototype.
- 4f8aa3af9d375826f5f4d80fe9d43558c9e204ce précise la prescription et les règles. Les substitutions de code du banc r241 sont écartées. L’adaptateur onestride-creations.js remplit les champs à chaque nouveau formulaire du lecteur et contrôle les actions visibles. Une copie de la séance devient active en une écriture du profil canonique, avec programId nul et origine manual.
- index.html raccorde Objectifs et les libellés, groupes et reprise du Journal. sw.js ajoute le script au précache. independentCopy reconstruit uniquement les exercices et dosages sans kilogrammes, avec de nouvelles occurrences. Aucun envoi ni import.

## Résultats et points de revue

**Vert** sur les six bancs ciblés. Création réelle sans modèle préchargé, réordonnancement, modification, annulation et retour navigateur, double clic, deux profils, recharge en cours de repos, reprise depuis le Journal, bilan et programme inchangé par comparaison JSON. Deux séries de 7 à 12,5 kg, repos 135 s. Maison avec tapis retiré puis rétabli, chrono planche 5 s démarré. Refus au lancement pour données illisibles, autre lieu, matériel absent, activité en cours et stockage bloqué. Le test instrumente setItem ou simule son échec avant écriture. REC-001, RESET-001, BONUS-001, aperçu partagé et invitations locales passent.

**Rouge initial résolu** sur le banc de partage. La r264 intacte cherchait encore « Partager avec un utilisateur ». Le banc suit désormais le choix multiple, le bouton accessible de la bonne ligne après balayage et « C’est parti ». Chromium fonctionne sans écran, avec résolution distante bloquée et nouvelles tentatives de nettoyage du profil jetable. Aucun changement dans onestride-local-sharing.js.

**Limites à revoir avant intégration**

- Séries homogènes, charge par pas de 0,5 kg, même repos de 120 à 600 s entre séries et mouvements. strideCoachRestAfterSet peut porter une valeur inférieure à 120 s en cas d’effort difficile. Chrono réservé à la planche, au moins un mouvement en répétitions requis par commitFeedback. Pas de circuits, doublons, assistance dédiée ou techniques avancées.
- La reprise porte sur la séance encore active. Une interruption déjà archivée nécessite un contrat hors programme dans reopenSession. Les opérations du moteur après lancement, notamment la clôture en cas de panne de stockage, restent celles de r264. La garantie atomique ajoutée concerne la sauvegarde du modèle et le départ. Aucun verrou inter-onglets.
- Le lecteur n’expose pas de point de préremplissage manuel prioritaire. Pour supprimer la dépendance au DOM, prévoir une lecture de manualRules avant la mémoire dans stridePrefillWorkSet et strideWorkSetRepDefault, et un contrôle commun de réadmission sur chaque chemin de reprise. Vérifier également les substitutions et ajouts volontaires pendant une séance manuelle. Les tests ne couvrent pas tous ces chemins.
- Le test hors ligne bloque le réseau et sert les fichiers locaux via Playwright, avec service worker désactivé. Le précache après mise à jour, les appareils physiques, la clôture d’une séance mixte avec chrono, la panne au bilan et la suite Coach exhaustive restent à vérifier.
- Les modèles restent locaux, hors sauvegarde de profil. Programmes, favoris, duplication dans l’interface et partage de créations attendent la revue. Étape suivante recommandée pour GPT, contrôler les limites du lecteur et les chemins de reprise avant de valider ce lot.
