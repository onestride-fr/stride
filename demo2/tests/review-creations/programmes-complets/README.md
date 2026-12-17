# Programmes personnalisés · dossier de revue GPT

**Candidat isolé** dans `onestride-fr/stride`, branche `codex/personalisation-programmes-complets`. [Diff fonctionnel depuis a1317de5](https://github.com/onestride-fr/stride/compare/a1317de5ded70044dfcc203eb1b72c56417c126c...5352d1c9e66b4fda5fdbe1bc2f89aab2b1e06604). La branche de départ reste intacte. Aucune fusion, publication, action distante métier ou utilisation de profil réel.

| SHA | Contenu à revoir |
| --- | --- |
| [24b85c3](https://github.com/onestride-fr/stride/commit/24b85c3b00f53fc78480cba6e87bd6d5818aea8d) | Éditeur commun, calendrier, groupes de semaines, versions, lieu, adaptation ponctuelle et concurrence |
| [e90cce7](https://github.com/onestride-fr/stride/commit/e90cce73c2ce208baaea808e2d7137c9b28b61f2) | Parcours personnalisé, interruption archivée et reprise des séries restantes |
| [5352d1c](https://github.com/onestride-fr/stride/commit/5352d1c9e66b4fda5fdbe1bc2f89aab2b1e06604) | Dernier code produit, restauration active, migration du cache et preuves du retour arrière |
| [b9f0c16](https://github.com/onestride-fr/stride/commit/b9f0c16b20648e027da42240daef0502ef7822b4) | Contrôles supplémentaires des copies, sans modification du produit |

## Utilisation

1. Dans Objectifs → Mes créations → Créer un programme, saisir le nom, les objectifs, la date de départ et la durée. Appliquer la durée. Une bibliothèque vide permet de démarrer avec Créer ici.
2. Choisir le jour, les minutes et le lieu par séance. Réutiliser une création ou ouvrir le même éditeur de séances. Valider dans le programme laisse la création d’origine intacte.
3. Dupliquer une semaine en fin de programme puis adapter ses séances. Dans Phases, affecter un nom à une plage de semaines. Les semaines consécutives du même nom forment une phase. Les dates guident l’ordre et ne bloquent pas un entraînement décalé.
4. Enregistrer et lancer depuis Parcours ou Mes créations. Pour s’entraîner ailleurs, utiliser Adapter pour cette fois. Valider chaque substitution et vérifier la charge remise à zéro. L’étape planifiée ne change pas.
5. Le Journal conserve l’activité. Modifier la suite fige les étapes commencées et terminées. Une nouvelle version archive la définition précédente. Dupliquer le programme crée une progression vierge.
6. Après une interruption ordinaire enregistrée, Parcours propose les séries restantes lorsque le préfixe réalisé est vérifiable. Une activité encore ouverte reprend à sa série courante. L’export du profil est une sauvegarde privée. Le restaurer ajoute un profil indépendant.

## Preuves et résultats

[Scénario métier](prog.log) · [Régressions](reg-program.log) · [Copies](copies.log) · [Script de vérification](verify.sh)

[Création portrait 390 × 844](programme-portrait.png) · [Modification paysage 844 × 390](programme-paysage.png) · [Parcours après interruption](parcours.png)

- Chromium a créé le cycle sans modèle, dupliqué la semaine, refusé un enregistrement sous quota et conservé le brouillon. Une fois la semaine 1 terminée à 16 kg, la prescription suivante est passée de 22 à 25 kg. La version antérieure et le premier bilan ont été vérifiés.
- La semaine 2 a été interrompue dans le lecteur après une série sur trois. Après clôture du bilan et réouverture hors ligne, Parcours indiquait encore 1/3. Deux séries restaient. Une nouvelle fermeture après la première a préservé la dernière. Le bilan initial reste inchangé. Le compteur passe à 2/3 uniquement après validation complète.
- L’adaptation de la semaine 3 a été annulée puis confirmée. Le modèle a été comparé avant et après. Une sauvegarde de séance ouverte a été restaurée hors ligne dans un profil neuf. La dernière série y a été réalisée. Programme Coach, mesures fictives et deuxième profil ont été comparés.
- Un onglet périmé n’a pas pu écraser la nouvelle version. Un autre lecteur a été refusé. Deux enregistrements concurrents sur la même version ont produit une écriture et un conflit visible, avec conservation du brouillon perdant.
- Le serveur local a été arrêté après activation du service worker. Chromium était aussi en mode hors ligne. Une requête non cachée a échoué. Le serveur a ensuite servi les fichiers Git de la version précédente, son worker a été réactivé et le serveur arrêté de nouveau. Les SHA-256 du HTML et du module ont été comparés à Git et le stockage des profils comparé octet par octet. Ce retour arrière est local et ne déplace aucune référence Git.
- REC-001, RESET-001, BONUS-001, aperçu partagé, partage ponctuel local, restauration, cache et anciens parcours de création sont inclus dans la suite.

## Reproduction et coordination chapitre 16

Depuis la racine d’une copie Git contenant les objets a1317de5 et f2beffa, avec Node 24, Playwright et Chromium (essais sous Chromium 156, Linux), lancer la commande suivante. Les tests utilisent des ports de boucle locale et des profils jetables.

```bash
CHROME_BIN=/usr/bin/chromium bash demo2/tests/review-creations/programmes-complets/verify.sh
```

[Scénario Chromium](../../programmes-scenario.cjs) · [Serveur de test et retour arrière](../../creations-offline.cjs) · [Module métier](../../../onestride-creations.js)

Le code du lecteur et les fonctions communes de sauvegarde sont inchangés depuis a1317de5. Les deux points partagés à rapprocher avec José/GPT sont le rendu natif de journeyMarkup dans index.html et la clé de sw.js, `coach-demo2-v1.0.211-r264-personalisation-programmes-2`. Vérifier avec `git diff a1317de5 5352d1c -- demo2/index.html demo2/sw.js`. Les cartes sont rendues par Parcours, sans observation ni réécriture de l’écran du lecteur.

## Limites et partage

Les jours sont des décalages de 0 à 6 depuis le début de chaque semaine du programme. Limites de 52 semaines, 7 séances par semaine et 12 programmes. La restauration suppose un inventaire local compatible. Les anciennes versions occupent du stockage. Le verrouillage utilise Web Locks en contexte sécurisé sur la même origine. Il ne couvre ni un autre appareil ni un ancien client qui ignore ce protocole. Les éditions non enregistrées ne sont pas sauvegardées après fermeture. Aucun essai physique.

La reprise d’un bilan interrompu exige un motif temps ou autre, un historique cohérent, aucune série sautée et aucun signal médical. Ce parcours n’autorise pas à reprendre après douleur. L’ancien lecteur retrouvé par retour arrière n’est pas certifié pour éditer les nouveaux calendriers.

Le contrôle séparé réutilise le format local de copie v1. Les semaines, mouvements et doses hors charges sont exportés. Les dates, objectifs, libellés de phase, noms, identifiants, données de santé, historiques et charges restent privés. Le destinataire définit son calendrier. Le même fichier importé deux fois crée deux jeux d’identifiants. Aucune invitation, infrastructure ou transmission automatique.
