# OneStride · livraison native à revoir avec José / GPT

Branche `codex/personalisation-partage-r264` du dépôt `onestride-fr/stride`. Reprise à f2beffaeba611729aacae76fcdf5a8acbc2a9d12. Dernier commit fonctionnel testé 3149abea18aabaed0ac06bc98ec3ebe3b8aa0345. Aucune fusion ou mise en ligne. L’ancienne revue f2beffa est conservée en fin de page, y compris ses limites et ses captures historiques.

| Ensemble | Commit initial du lot | Revue |
| --- | --- | --- |
| Séance native et sauvegardes | 1eefb51 | [Contrats et preuves](native/README.md) |
| Programmes multi-semaines | 8cc633a | [Maison et salle](programmes/README.md) |
| Mes créations | 7368744 | [Bibliothèque](bibliotheque/README.md) |
| Copie locale | 1161fce | [Format et confidentialité](partage/README.md) |
| Reprise et cache communs | 3149abe | [Résultats finaux des dix bancs](validation-finale.log) |

## Coordination chapitre 16

José / GPT, rapprocher les adaptations du lecteur, du Journal et de la sauvegarde avant toute intégration. Le code de la branche n’a pas été rapproché de celui de Codex 1. Comparer les fonctions individuellement avec `git diff f2beffa 3149abe -- demo2/index.html demo2/sw.js`. Les changements communs sont concentrés dans 1eefb51 et 3149abe, avec un prédicat supplémentaire de restauration dans 8cc633a. Préserver les contrôles de santé et les règles REC-001, RESET-001 et BONUS-001.

Le contrôle de reprise est maintenant dans show, resumeStopped, log et strideCardioPrimary. Aucune observation du DOM pour réécrire les charges et répétitions. La validation d’une série passe par strideCommitLoggedWorkSet et l’écriture canonique du profil. La transition est projetée par occurrence et tour. Les modifications de séries en cours d’exercice ne sont pas un mécanisme de création de circuit. Les sauvegardes locales contenant du manuel sont ajoutées comme copies avec réattribution du propriétaire. Ne pas confondre ce JSON privé avec la copie filtrée partageable.

Le cache final est `coach-demo2-v1.0.211-r264-personalisation-native-2` et le module utilise `?v=manual-native-2`. Pour tout rapprochement avec un autre worker, réviser ensemble ces clés et la liste des fichiers puis rejouer les contrôles d’activation et de retour arrière. Le test ajoute au scénario de la [preuve isolée](https://github.com/onestride-fr/stride/actions/runs/49902223253) des données métier réelles du lecteur sur profils fictifs. Il attend les états activés, arrête le serveur, désactive le réseau du contexte, vérifie une requête non cachée et ferme l’onglet. La restauration d’un actif dans un profil neuf reprend au troisième mouvement. Lors du retour à f2beffa, un deuxième onglet reste ouvert. Le test compare les données sérialisées après rechargement puis réouverture.

## Reproduction finale

Depuis la racine d’une copie Git contenant f2beffa, avec Node 24, Playwright et Chromium 156. Aucun appel à un service de partage, aucune donnée réelle. Les bancs nécessitent des ports locaux libres.

```bash
set -e
export CHROME_BIN=/usr/bin/chromium
old=$(mktemp -d)
git show f2beffa:demo2/index.html > "$old/index.html"
git show f2beffa:demo2/sw.js > "$old/sw.js"
cd demo2
node --check onestride-creations.js
node --check sw.js
for t in coach-recovery-advisory coach-reset-options coach-end-bonus-advisory coach-shared-preview quality-profile-restore local-sharing-smoke creations-browser creations-library creations-offline; do
  node tests/$t.cjs
done
node tests/quality-restore-cache.cjs . "$old" "$CHROME_BIN"
```

Dix sorties zéro. Le scénario Maison inclut désormais la validation de la planche, la mesure de durée réelle et le bilan mixte. Les tests de quota vérifient les opérations ciblées, sans garantie transactionnelle globale sur toutes les commandes historiques. Les essais portent sur Chromium mobile émulé et le stockage local. Aucun appareil physique, aucune synchronisation distante, aucun essai de concurrence d’écriture simultanée et aucune certification de la suite Coach exhaustive. Le retour arrière préserve les données, sans garantir qu’un ancien lecteur puisse interpréter un nouveau circuit actif. Les séances clôturées restent historiques. Le partage de programme associe Maison et une seule salle locale de destination.

---

## Archive de la livraison f2beffa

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
