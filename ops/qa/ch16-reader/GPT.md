# Décision architecturale attendue · HOLD

Base de comparaison [aa6dc3ba](../ch16-pwa/README.md). Le prototype de recette n’importe aucun module produit dans les pages du lecteur isolé. Il ne change aucun fichier de Codex 2. Les éléments suivants sont une proposition de contrat à discuter avant tout raccordement.

## Frontière du stockage

| Interface de la maquette | Propriété vérifiée | Delta à arbitrer avec Codex 2 |
|---|---|---|
| QA.readLegacy, QA.inspect | Lecture seule des deux clés de profils et des sauvegardes. Les formats incomplets restent consultables. | Inventorier les autres clés, champs personnalisés, versions, journaux et éventuelles pièces jointes. Aucun import implicite après éviction. |
| QA.importOnce(build) | Capture des chaînes sources, empreinte SHA-256, taille UTF-8, nombre de profils. Création atomique de l’original, de la révision 1 et de la tête. | Exiger une sélection d’identité, une validation par schéma et une preuve de complétude par module avant activation. Tout module manquant bloque l’opération. |
| QA.read() | Retourne la copie de la tête h et le droit d’écriture f. | Exposer des vues par propriétaire et par domaine. Un écran Personnalisation ne renvoie jamais le profil entier. |
| QA.commit(token, commande) | Vérifie version, époque, révision et divergence héritée dans la transaction locale. Conserve chaque révision. | Ajouter identifiant de profil, de tentative et d’opération, révision attendue et commande typée. Définir les champs de Personnalisation sous forme de changements limités. Refuser toute mise à jour concurrente d’un Journal, d’un programme ou d’une séance par ce canal. |
| QA.backup, QA.inspect | Export complet avec empreinte et relecture sans application. | Versionner séparément enveloppe, schéma et niveau minimal du lecteur. Ne jamais envoyer au lecteur ancien un contenu qu’il peut réécrire partiellement. |

La maquette accepte les commandes B1, EXTRA, RESET, CLOSE et KEEP. KEEP valide le choix explicite de conserver le nouvel espace après affichage des deux copies. Il ne fusionne aucune série et ne réimporte rien. L’interface de production devra aussi permettre l’export des deux variantes et une résolution humaine des divergences. Les erreurs CONFLICT, STALE_JS, LEGACY_CONFLICT, SOURCE_CHANGED et REVIEW ne déclenchent aucune relance automatique.

## Séquence proposée

1. Déployer d’abord le lecteur compatible, capacités CH16 désactivées. Conserver toutes les preuves d’import. Ne pas retirer l’ancien cache tant que le lecteur compatible n’a pas prouvé sa disponibilité hors ligne.
2. Migrer chaque écrivain local, y compris les actions de repos, BONUS, RESET, clôture, synchronisation et personnalisation. Interdire les remplacements de profils complets. Vérifier les transitions pendant une transaction, pas seulement après activation.
3. N’autoriser l’activation qu’après validation par GPT du partage des commandes et des frontières avec Codex 2. Augmenter l’époque lors de tout changement de capacités. Un repli installe une nouvelle époque avec le lecteur compatible et les techniques désactivées.
4. Avant mise en service, vérifier une récupération après éviction, une purge sûre des révisions, la conservation interprofils, les contraintes de santé et les six méthodes complètes. Les numéros de versions de recette ne sont pas des numéros de diffusion.

## Limites du modèle local

Les écritures dans IndexedDB sont sérialisées au niveau du magasin. Les clés localStorage n’entrent pas dans cette transaction. Une modification ancienne qui arrive après la comparaison peut n’être signalée qu’à la lecture ou à la commande suivante. Aucun écrivain r265 testé ne sait adresser la base QA. Ce cloisonnement logique ne protège pas contre un script hostile de même origine, une suppression globale, une réinitialisation du navigateur ou une absence de stockage durable. Le contrôle par empreinte détecte une modification accidentelle et ne fournit pas de signature. L’historique intégral par révision est volontairement coûteux et ne doit pas être repris tel quel.

## Cloud non validé

Aucun compte, sauvegarde distante ou serveur de synchronisation n’a été utilisé. Un ancien onglet pourrait toujours publier une ancienne révision vers un backend partagé. Avant raccordement, exiger côté serveur une génération de stockage distincte, des écritures conditionnelles avec refus de version ancienne, des identifiants idempotents et des marqueurs de clôture et de redémarrage conservés. Prouver le refus d’une requête en attente envoyée après reconnexion, les conflits multiappareils et la récupération après panne. Une protection exclusivement locale ne lève pas le HOLD.
