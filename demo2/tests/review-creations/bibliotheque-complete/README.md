# Chapitre 8 · Mes créations

Branche `codex/personalisation-bibliotheque-complete` du dépôt `onestride-fr/stride`. Le commit [40e340f](https://github.com/onestride-fr/stride/commit/40e340f2c3b7cd04a8ad43e76ff9c74c5d43aaeb) contient le code et les bancs. Son parent direct est la revue Programmes `ecb4e52ac05e75fb7e0e812cd189366395ae2cee`. Le commit de ce dossier ajoute les preuves. Aucun déploiement.

## Utilisation

Dans Objectifs → Mes créations, choisis Mes séances ou Mes programmes, combine le lieu, les favoris et les copies reçues. La recherche ignore les accents et combine les mots du titre, des exercices, du lieu, de l’objectif et des phases. Le tri français garde l’ordre initial des homonymes. Le numéro affiché distingue les fiches dans la liste actuelle. Pour un programme mixte, les deux lieux correspondent.

Ouvre Structure ou Voir les semaines et les exercices. Pour partir d’une séance, utilise Créer un programme avec cette séance. Une modification reprend l’éditeur existant. Le premier retour quitte le brouillon, le suivant ferme la bibliothèque. Une nouvelle création réinitialise les filtres. Un programme lancé se retrouve dans Parcours. Les définitions incluses restent utilisables après le retrait de la séance source.

- **Exporter une copie sans charges** utilise le contrat local v1. Le fichier contient les exercices, les tours, les séries prescrites sans charge, les repos, le type de lieu et les semaines par index. Noms, calendrier, performances réalisées, historique, santé et identifiants sont exclus. L’import crée de nouveaux identifiants. Le seul indice de provenance ajouté est un booléen local. Les imports anciens non marqués restent sans provenance.
- **Sauvegarde privée** contient les données sensibles du seul profil courant. Conserve ce fichier en lieu sûr. Le format existant `stride-profiles-backup-v1` avec une entrée permet une restauration depuis l’accueil vierge. Dans la bibliothèque, une restauration ajoute de nouveaux profils, même pour l’ancien fichier individuel. Les verrous sont à recréer. L’inventaire réel du lieu doit rester compatible au lancement.

## Revue technique

[Module métier](../../../onestride-creations.js) · [cache](../../../sw.js) · [scénario du chapitre](../../bibliotheque-scenario.cjs) · [serveur local et retour arrière](../../creations-offline.cjs) · [retour navigateur](../../creations-browser.cjs) · [programme précédent](../programmes-complets/README.md)

La bibliothèque garde les indices de la source après filtrage. La duplication d’un programme réattribue les identifiants des modèles et occurrences une fois par modèle et conserve les références répétées. La suppression exige confirmation et vérifie le profil et le registre sous Web Locks. Un programme lié au Journal est protégé. Une activité en cours bloque l’accès en écriture. Au premier retrait d’une séance stockée à part, le profil reçoit le registre portable et les favoris corrigés en une seule écriture. L’ancienne clé locale est retirée après succès. En cas d’échec de ce nettoyage, la copie intégrée reste prioritaire et une alerte est affichée.

Aucun changement dans index.html, le lecteur du chapitre 16, les fonctions communes de sauvegarde, le contrat d’échange, le Coach, l’aperçu 804deeb3 ou le partage ponctuel. Le seul changement de sw.js est la clé `coach-demo2-v1.0.211-r264-personalisation-bibliotheque-1`. À coordonner lors d’une intégration ultérieure. Aucun service distant.

## Reproduction et preuves

Depuis la racine du candidat, avec les objets Git f2beffa, a1317de5, ecb4e52 et b4fd79ef disponibles, Node 24.22.3, Playwright 1.62.1 et Chromium 156.0.8078.79 utilisés ici.

```bash
CHROME_BIN=/usr/bin/chromium bash demo2/tests/review-creations/bibliotheque-complete/verify.sh
git diff --check ecb4e52..40e340f
git diff --stat ecb4e52..40e340f
```

[Journal cumulatif](verification.log) · [Portrait 390 × 844](bibliotheque.png) · [Paysage 844 × 390](structure.png) · [Empreintes](SHA256SUMS)

| Contrôle | Résultat observé |
|---|---|
| Objectifs et éditeur | Vide, zéro résultat, homonymes à 23 et 31 kg, sélection de la deuxième fiche, retour, favoris et provenance combinés |
| Programme et Parcours | Deux semaines sur le même modèle, duplication indépendante, retrait de la source, lancement à 23 kg et clôture native, historique protégé |
| Écritures | Annulation, quota simulé, ancien onglet refusé, deux écritures concurrentes avec un seul succès, 13e séance refusée et nouvel ajout après suppression |
| Sauvegarde | Restauration additive, ancien profil et ancien registre, échec sans écrasement, accueil vierge dans un autre contexte Chromium hors ligne, rechargement du favori, du programme, du Journal et de la mesure fictive |
| Copies locales | Double import indépendant des deux types, refus des charges ou de la santé injectées. Partage ponctuel testé séparément |
| Régressions | REC-001 141 contrôles et 5 raccordements, RESET-001 45 contrôles, BONUS-001, aperçu partagé, récupération et programmes |
| Retour r265 | Référence Git b4fd79ef2191c9304ab13336d4a409980a84f8b2, activation r265 → candidat → r265, serveur local arrêté, réseau Chromium coupé, deux onglets et réouverture, stockage identique octet par octet. SHA-256 du HTML et des deux scripts spécifiques vérifiés |

Le scénario local sert les fichiers exécutables différant pour r265 depuis Git sur 127.0.0.1. Le test vérifie la conservation au retour. Il ne valide pas l’édition de la bibliothèque dans r265. Les alertes de refus figurant dans le journal sont provoquées par les tests. Pendant la mise au point, l’ancien banc attendait la fermeture immédiate au premier retour et un contrôle attendait une variante du texte de conflit. Les assertions finales vérifient les deux niveaux de retour et le refus effectif.

## Limites

Profils fictifs uniquement. Aucune mesure sur téléphone physique. Limites existantes de 12 séances et 12 programmes, registre des séances de 64 Kio. Les brouillons non enregistrés ne survivent pas à la fermeture. La sérialisation des commandes de la bibliothèque exige Web Locks et ne couvre pas un ancien client qui écrit hors de ce mécanisme. Les fichiers privés sont en clair. Aucune invitation distante. Étape suivante recommandée pour la revue indépendante, refaire le parcours de restauration privée et le retour de cache avant toute décision d’intégration.
