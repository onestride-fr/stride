# Séance personnalisée native · revue José / GPT

Base f2beffaeba611729aacae76fcdf5a8acbc2a9d12, commit 1eefb517821227d60e03f3cf51936f07d2f5619b. Branche de travail uniquement. Pas de fusion. [Résultats](results.log) et [référence Actions](https://github.com/onestride-fr/stride/actions/runs/49902223253). Le job chrome 153792131897 a été consulté en lecture seule. La preuve locale porte sur l’application elle-même.

## Parcours et résultats

Objectifs → Mes créations → Créer une séance. Régler les tours, les séries, la charge ou la durée, le repos entre séries et après le mouvement. Répéter un mouvement pour lui donner une autre prescription. Enregistrer, lancer et reprendre depuis le Journal. Le menu de sauvegarde locale exporte le profil. Restaurer un fichier contenant des créations ajoute un profil indépendant.

Les neuf bancs ciblés passent. Le serveur HTTP de boucle locale a été arrêté, le contexte mis hors ligne et une requête hors cache refusée. Le test attend explicitement le contrôleur et le worker actifs, sans installation en cours. Après deux passages, il ferme l’onglet et en ouvre un neuf. Les six mesures sont comparées dans l’ordre, par tour, y compris 0 kg, 17,5 kg et 12 kg, avec 9, 8 et 6 répétitions et zéro repos. Les erreurs de quota à la série, au bilan et à la restauration conservent les valeurs précédentes. Après restauration, le propriétaire de la copie change. Le Journal, la mesure de santé fictive, l’autre profil et le programme sont contrôlés. Retour au cache f2beffa, nouvelle coupure et comparaison du stockage des profils octet par octet. L’ancienne interface ne sait pas exécuter les nouveaux circuits.

Depuis demo2 avec Node 24, Chromium 156, Playwright et l’historique Git local, définir CHROME_BIN vers Chromium. Pour OLD, exporter index.html et sw.js de f2beffa dans un répertoire temporaire. HEADLESS désigne un lanceur Chromium avec --headless.

```bash
for t in coach-recovery-advisory coach-reset-options coach-end-bonus-advisory coach-shared-preview quality-profile-restore local-sharing-smoke creations-browser creations-offline; do
  node tests/$t.cjs || exit 1
done
node tests/quality-restore-cache.cjs . "$OLD" "$HEADLESS"
```

Deux contrôles du banc de restauration échouaient également sur f2beffa, faute d’extraire les filtres RESET. Le banc extrait maintenant les fonctions existantes. L’attente initiale asynchrone du nouveau banc pouvait rendre la main avant activation. La boucle vérifie désormais le résultat de chaque lecture dans Chromium.

## Interfaces à coordonner avec le chapitre 16

Pour isoler les modifications communes, utiliser `git diff f2beffa 1eefb51 -- demo2/index.html demo2/sw.js`. Ne pas reprendre ces fichiers en bloc. L’adaptateur est dans onestride-creations.js. Aucune modification des modules Coach ni des pilotes distants.

- stridePrefillWorkSet et strideWorkSetRepDefault lisent les cibles de l’occurrence active sans réécriture des champs. log, strideCommitLoggedWorkSet, cardio et strideFinishExerciseRest transmettent les mesures et la transition à l’adaptateur. manualSteps conserve la dose de chaque passage, le couple occurrence et round et l’index de série. Les repos sont des secondes entières positives ou nulles dans la plage Date, sans seuil Coach. strideQuickActions conserve le passage volontaire et l’arrêt pour douleur sans recomposition automatique.
- commitFeedback travaille sur une copie pour les séances manuelles. L’écriture du bilan et la suppression de l’actif sont atomiques. journalExercises projette une ligne par passage. La reprise concerne une séance encore active. Un bilan archivé reste historique.
- backup, strideBackupAll, restore et strideRestoreAll incluent les modèles, valident la copie et réaffectent son propriétaire. Les registres historiques restent lisibles. Un profil restauré garde ses créations dans le même enregistrement canonique. Le cache et l’URL du module sont versionnés ensemble.

Limites vérifiées ou à revoir avant rapprochement avec Codex 1. Pas de matériel physique, de validation cloud ou de publication. Les séries d’une occurrence sont identiques, les variantes se décrivent en répétant le mouvement. Chrono de planche, 20 tours et 24 mouvements maximum. Les parcours médicaux, les ajustements de séries en plein circuit, les conflits simultanés entre onglets et la reprise d’une ancienne séance sur une version antérieure ne sont pas certifiés. Les sauvegardes locales complètes sont privées et ne servent pas au partage.
