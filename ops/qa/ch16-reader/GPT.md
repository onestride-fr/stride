# Lecteur compatible avant activation · HOLD

Base de comparaison [aa6dc3ba](../ch16-pwa/README.md). Le prototype de recette n’importe aucun module produit dans les pages du lecteur isolé. Il ne change aucun fichier de Codex 2. L’ordre lecteur compatible puis activation a été retenu. Le contrat ci-dessous reste isolé en QA en attendant la revue du raccordement.

## Frontière du stockage

| Interface de la maquette | Propriété vérifiée | Delta à arbitrer avec Codex 2 |
|---|---|---|
| QA.readLegacy, QA.inspect | Lecture seule des deux clés de profils et des sauvegardes. Les formats incomplets restent consultables. | Inventorier les autres clés, champs personnalisés, versions, journaux et éventuelles pièces jointes. Aucun import implicite après éviction. |
| QA.importOnce(build) | Capture des chaînes sources, empreinte SHA-256, taille UTF-8, nombre de profils. Création atomique de l’original, de la révision 1 et de la tête. | Exiger une sélection d’identité, une validation par schéma et une preuve de complétude par module avant activation. Tout module manquant bloque l’opération. |
| QA.read() | Retourne la copie de la tête h et le droit d’écriture f. | Exposer des vues par propriétaire et par domaine. Un écran Personnalisation ne renvoie jamais le profil entier. |
| QA.commit(token, commande) | Vérifie version, époque, propriétaire, tentative, révision et divergence héritée dans la transaction locale. Conserve chaque révision. | Remplacer la date de démarrage de la tentative par un identifiant durable. Étendre les reçus idempotents aux commandes de séance. Définir les champs de Personnalisation sous forme de changements limités. Refuser toute mise à jour concurrente d’un Journal, d’un programme ou d’une séance par ce canal. |
| QA.backup, QA.inspect | Export complet avec empreinte et relecture sans application. | Versionner séparément enveloppe, schéma et niveau minimal du lecteur. Ne jamais envoyer au lecteur ancien un contenu qu’il peut réécrire partiellement. |

La maquette accepte les commandes B1, EXTRA, RESET, CLOSE et KEEP. KEEP valide le choix explicite de conserver le nouvel espace après affichage des deux copies. Il ne fusionne aucune série et ne réimporte rien. L’interface de production devra aussi permettre l’export des deux variantes et une résolution humaine des divergences. Les erreurs CONFLICT, STALE_JS, LEGACY_CONFLICT, SOURCE_CHANGED et REVIEW ne déclenchent aucune relance automatique.

## Contrat exécutable de favori

Le [module CH8/CH9](https://github.com/onestride-fr/stride/blob/f3d5c67078747ceb110912ec2d200b033b0566e5/demo2/onestride-creations.js) utilise manualLibrary, manualFavorites et, pour d’anciens profils, le registre onestride.manual.templates.v1: suivi du propriétaire. La recette vérifie son décodeur dans Chromium, SHA-256 2fd5324eb83bd8bdd92c9d13bce1c4c0bfb9e3e26de8b013bfc92ea5fcef5495. Aucun appel de persistance du module produit n’est redirigé.

```js
const snapshot = await QA.read()
const token = QA.ticket(snapshot, BUILD)
const receipt = await QA.favorite(token, {
  operation: crypto.randomUUID(),
  id: 'qa-model',
  selected: true
})
```

- Le jeton est issu de la vue qui a servi à la décision. Il lie l’époque du worker, la version du document, le propriétaire, la tentative et la révision. La commande fixe un état désiré. Elle refuse les charges utiles contenant un profil, une séance, un Journal ou des champs supplémentaires.
- La commande ne cible qu’un modèle existant et non ambigu dans le registre du propriétaire. Le lecteur ne prend en charge ici ni les favoris de programme ni la conversion d’un registre externe. Le changement de ce dernier bloque la décision locale KEEP.
- La tête, la révision et le reçu sont écrits dans une seule transaction. Une répétition exacte avec le jeton initial rend le reçu précédent, même après une nouvelle révision. Elle ne relance pas l’opération. Un autre contenu sous le même identifiant produit OPERATION_REUSED. Une action distincte ayant perdu la course reçoit CONFLICT et exige une relecture avant décision. Aucun traitement automatique d’une fusion.
- KEEP est refusé pour JOURNAL_DIVERGED, OWNER_DIVERGED ou LIBRARY_DIVERGED. Le prototype laisse ces divergences en attente. Il ne propose aucune résolution destructive. Un changement entre la consultation et la validation donne SOURCE_CHANGED.
- Le stockage partagé reste un prototype monoposte pour le propriétaire fictif test. Le profil voisin est un témoin de conservation. Le jeton local est un contrôle de cohérence et ne remplace pas une autorisation serveur. Les reçus ne sont pas inclus dans la sauvegarde de la tête. Leur reprise et leur expiration restent à spécifier.

## Séquence proposée

1. Déployer d’abord le lecteur compatible, capacités CH16 désactivées. Conserver toutes les preuves d’import. Ne pas retirer l’ancien cache tant que le lecteur compatible n’a pas prouvé sa disponibilité hors ligne.
2. Migrer chaque écrivain local, y compris les actions de repos, BONUS, RESET, clôture, synchronisation et personnalisation. Interdire les remplacements de profils complets. Vérifier les transitions pendant une transaction, pas seulement après activation.
3. N’autoriser l’activation qu’après validation par GPT du partage des commandes et des frontières avec Codex 2. Augmenter l’époque lors de tout changement de capacités. Un repli installe une nouvelle époque avec le lecteur compatible et les techniques désactivées.
4. Avant mise en service, vérifier une récupération après éviction, une purge sûre des révisions, la conservation interprofils, les contraintes de santé et les six méthodes complètes. Les numéros de versions de recette ne sont pas des numéros de diffusion.

## Limites du modèle local

Les écritures dans IndexedDB sont sérialisées au niveau du magasin. Les clés localStorage n’entrent pas dans cette transaction. Une modification ancienne qui arrive après la comparaison peut n’être signalée qu’à la lecture ou à la commande suivante. Aucun écrivain r265 testé ne sait adresser la base QA. Ce cloisonnement logique ne protège pas contre un script hostile de même origine, une suppression globale, une réinitialisation du navigateur ou une absence de stockage durable. Le contrôle par empreinte détecte une modification accidentelle et ne fournit pas de signature. L’historique intégral par révision est volontairement coûteux et ne doit pas être repris tel quel.

## Cloud non validé

Aucun compte, sauvegarde distante ou serveur de synchronisation n’a été utilisé. Un ancien onglet pourrait toujours publier une ancienne révision vers un backend partagé. Avant raccordement, exiger côté serveur une génération de stockage distincte, des écritures conditionnelles avec refus de version ancienne, des identifiants idempotents et des marqueurs de clôture et de redémarrage conservés. Prouver le refus d’une requête en attente envoyée après reconnexion, les conflits multiappareils et la récupération après panne. Une protection exclusivement locale ne lève pas le HOLD.
