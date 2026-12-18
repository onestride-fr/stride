# CH16 · lecteur compatible r265 · HOLD

Delta de recette au-dessus de a937f820e40fa582a717a949ceec66ffc25965ce. Seul ce dossier est livré. GPT doit arbitrer le contrat avec Codex 2 avant tout raccordement produit. Aucune activation avancée.

## Reproduction locale

Depuis ce dossier, avec Git et les objets 9f7057f4f6597e81bb0106a994381f3a43bf727c et 121894ca7ab66c1a539ff76697113ebc8abd8d5a, Python 3, tar, Node 24, Playwright et /usr/bin/chromium.

```sh
node run.cjs
node baseline.cjs
```

La première commande écrit du JSONL et utilise un serveur éphémère sur 127.0.0.1. Un scénario individuel peut être passé en argument. La seconde commande reproduit deux échecs connus sur la base seule et sort en erreur. Les empreintes des exports changent avec les horodatages et les UUID. Voir [preuves Chromium](chromium.jsonl) et [témoins r265](baseline.jsonl).

## Ce qui tourne

- A. Ancien onglet r265 exact après génération du catalogue et préfixe de cache de la Démo. HTML SHA-256 545a5745e07eddf6997c84c11f811e6539e9d48b200bea4330adfcf77ab5b9fe. La fixture provient du banc biset, avec données entièrement fictives.
- B. Même source r265 instrumentée en mémoire dans une iframe. [Génération](build.cjs) vérifie les douze écritures de profil, injecte un stockage privé avant amorçage, distingue le chemin RESET et délègue le worker à la page parente. Les fonctions de séance restent celles de r265. Le banc emprunte des boutons réels et appelle aussi directement les fonctions r265 pour préparer, interrompre, relancer et ajouter un bonus. Pas de remplacement des fichiers produit.
- Le vrai service worker passe de r265 à 7, puis à 8 et à 9. Chaque installation change le cache et l'époque. Le repli 9 réutilise le même lecteur compatible, avec version croissante. Il vérifie la survie de l'état lors d'une nouvelle installation, sans réinstaller r265 ni essayer une migration inverse de schéma. Mise à jour en ligne, navigation contrôlée hors ligne, réseau Chromium coupé et serveur inaccessible. Les quatre valeurs offlineShell donnent version affichée, version en base, réseau disponible et succès d'une ressource absente du cache.
- Le navigateur est Chromium Linux natif piloté avec un viewport tactile. Aucune installation sur écran d'accueil, recette sur téléphone, validation cloud ou synchronisation distante. La portée est limitée au profil Test et au scénario local de confiance. Le pont de même origine ne constitue pas une frontière contre du code malveillant.

## Contrat proposé à GPT et Codex 2

1. L'import explicite fige les octets des deux clés historiques et les modèles annexes. Une divergence entre les clés empêche le choix automatique. L'original reste en base avec le nombre de profils et l'empreinte de la source principale. La projection de séance ne contient que Test. Les autres profils ne sont jamais reconstruits par le lecteur.
2. La page détient un ticket de version, époque, propriétaire, révision et tentative. Les écritures de profil modifiées passent en série par QA.save. Une transaction IndexedDB stricte relit barrière et tête, compare, ajoute une révision et remplace la tête atomiquement. Le lecteur est masqué et inerte pendant cette période. Seul oncomplete confirme. Sur abandon, la page retire l'iframe et demande une relecture. Une fermeture du navigateur avant confirmation peut perdre l'opération en attente. La mémoire synchrone de r265 reste spéculative jusque-là.
3. Une série préserve le préfixe des séries précédentes. Un RESET explicite conserve les anciennes révisions. La clôture exige une seule entrée supplémentaire avec le même départ, programme et séries, sans réécrire le Journal préexistant. Une seconde proposition avec l'ancien ticket échoue. Les séances avancées ou non reconnues sont à examiner en lecture seule. Aucun indice n'est déduit. La reconnaissance stricte démontrée couvre un déplacement simple A1, avec cinq variantes invalides de movedFrom.
4. Codex 2 peut examiner QA.favorite(ticket,{operation,id,selected}). La commande vérifie le propriétaire et l'unicité du modèle et persiste son reçu avec la révision. Un rejeu identique retrouve le reçu. L'appelant doit relire la tête avant une nouvelle commande. Les modèles et plans, la synchronisation et les écritures multi-profils restent à contractualiser. Aucun module de Codex 2 n'est modifié.
5. La sauvegarde QA unit Test, le registre de salles fictif, la lignée et la révision sous SHA-256. Cette somme détecte une altération accidentelle, sans authentification. La confirmation conserve le ticket de prévisualisation. Seuls un espace vide ou une répétition identique sont admis. Le test du favori concurrent et celui du Journal voisin modifié dans l'ancien espace vérifient le refus visible. C'est un contre-test isolé inspiré de 14f352fb1befd51023ac7800b7e86b8a643109f3. Le format produit, les clés annexes et l'ajout d'une copie dans une collection occupée ne sont pas couverts par cet export.
6. Le vieux client écrit toujours ses propres clés. La nouvelle génération reste indépendante. Toute divergence détectée bloque l'écriture. Comparer puis conserver la copie isolée est explicite et refuse les divergences de Journal, bibliothèque ou voisin. Les lectures localStorage et IndexedDB ne partagent pas de verrou. Une modification de l'ancien espace entre comparaison et commit reste possible. Ne jamais revenir à r265 comme écrivain après adoption.

## Décision et preuves antérieures

**HOLD.** Les trois scénarios de perte historiques restent documentés dans [le dossier PWA](../../ch16-pwa/README.md). Ici le témoin r265 réécrit son espace après RESET, après clôture et sur une association synthétique déplacée. La preuve de conservation porte sur la tête isolée. Le témoin chargé avant injection de la paire réécrit son instantané antérieur. Ce test ne valide aucune exécution B1 avec les techniques désactivées.

[Les 27 parcours de 121894ca](../../coach-16-r264/PARCOURS.md) et [les traces](../../coach-16-r264/natural.jsonl) couvrent 24 combinaisons éligibles des six techniques en Salle et Maison, programmées et ponctuelles, deux remplacements et un témoin sans biset. Les huit essais en paire incluent une reprise. Arbre demo2 identique à la livraison, 2266a5e3c54f6795d2816b64aee32e7d83453523. Aucun rejeu de ces parcours. Ces résultats ne valident pas leur raccordement au nouveau stockage.

Les contrôles REC-001, RESET et BONUS-001 sont exécutés sur la base r265. Les scénarios Chromium complètent ces contrôles sur le pont. Les bancs recovery-session-actions et rest-complements omettent tous deux strideRestInsertSlots. Même en l'extrayant dans des copies temporaires, ils échouent sur l'insertion en repos et le nombre de choix. Réconcilier les attentes avec le comportement r265 avant admission. L'ajout natif réussi dans un cas ne tranche pas ces écarts.

Avant activation, il reste à valider la migration de tous les formats produit, les changements de profil et de salle, la politique de rétention des révisions, l'éviction du stockage, les clients anciens simultanés avant import, la synchronisation cloud, les téléphones physiques et le contrat commun. Conserver le lecteur compatible comme seul repli. Ne pas intégrer ce banc de recette à la Démo.

### Référence du banc exécuté

Code b04b3c8fe2b910e19fb52ed16c49e92327f32673. Les résultats sont concaténés dans l'ordre suivant, avec une instance locale indépendante par scénario.

```sh
for scenario in rest bonus pair insert
do
  node run.cjs "$scenario" || exit 1
done
```

Dans rest, l'abandon est provoqué en substituant un ajout à une mise à jour de clé existante. IndexedDB rejette réellement la transaction pour doublon. Ce test ne simule pas un disque plein. Le champ kg des lignes name décrit la dernière entrée du Journal, y compris l'historique témoin après RESET. La ligne beforeStop donne les charges de la séance interrompue.
