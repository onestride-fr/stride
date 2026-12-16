# Chapitre 16 · Candidat local

Base 03a5e253e60f89e00e20ae01db5a5dcc4879682f. Node 24.22.3, Chromium Linux 156.0.8078.79, profils fictifs. Seul point commun avec Personnalisation à revoir lors de l’intégration, la fonction methodLog de demo2/backup-core.js traite les séries actives et le Journal. Aucun changement de lecteur, de garde BONUS ou de cache.

## Régression et reprise

Le nouveau cas du banc biset échouait avec « lost move » après snapshot, JSON, restore et unpackWorkout. Il passe avec les indices 2 et 0. Le plan choisi curl, tri, lateral reprend sur tri B1 après curl A1. Le redémarrage rétablit curl, lateral, tri sans série. Les deux indices sont filtrés ensemble sur A avec partenaire et positions entières compatibles avec la limite de 80 exercices. Le lecteur vérifie ensuite les identités dans le plan.

Les 59 cas Chromium passent, dont charges, pauses, asymétries, interruptions, poste occupé, remplacements, ajouts, relance et Journal. Le lancement direct file:// est bloqué par Chromium Cloud. Le HTML du banc a été servi sur boucle locale avec Playwright. Les suites Node recovery-advisory (141 + 5), recovery-pass, recovery-session-actions (34), reset-options (45), end-bonus-advisory, extra-series, rest-reference et rest-complements passent.

## Reproduction du second banc

Depuis la racine, avec Playwright disponible et CHROME_BIN défini, utiliser un dossier temporaire neuf.

```sh
tmp=$(mktemp -d)
base=03a5e253e60f89e00e20ae01db5a5dcc4879682f
git show "$base:demo2/index.html" > "$tmp/index.html"
git show "$base:demo2/backup-core.js" > "$tmp/backup-core.js"
node demo2/tests/coach-techniques-r264-browser.cjs demo2 "$tmp/index.html" "$tmp/backup-core.js"
```

Le fichier CLOUD.log contient la sortie. Quatre parcours utilisent le générateur et les fonctions de démarrage et de clôture de la Démo, avec neuf séries tempo chacun. Les 48 autres imposent après démarrage une prescription et deux historiques comparables pour tester les six méthodes acceptées et refusées dans les quatre contextes. Ils vérifient la clôture, le nombre de séries et de séances, les segments et la progression (+1 en programme, 0 en ponctuel). Certaines commandes sont appelées depuis la page et les temps sont accélérés. La génération spontanée de toutes les méthodes depuis les écrans de création reste à vérifier.

La reprise hors ligne A1 vers B1 utilise le service worker. Le HTML de base est identique au candidat. Le changement de module de sauvegarde est simulé séparément hors ligne par injection locale. L’ancien lecteur conserve le plan courant, le rang et la charge mais supprime les indices. Garder la copie candidate intacte avant retour arrière. Une copie déjà amputée ne récupère pas ces champs. Aucun déploiement, changement réel de version installée, téléphone, application native, verrouillage physique ou synchronisation réelle entre appareils n’a été testé.

Le run GitHub 49919940607 valide le comportement attendu des deux variantes. Le banc QA r265 exige de reproduire une perte sur la version stock. Son garde expérimental ne démontre pas une exclusion mutuelle. Le risque BONUS à deux onglets reste à traiter séparément. Les deux contextes du présent banc simulent un conflit de révision avec un service fictif.
