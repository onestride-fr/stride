# CH16 · Prototype local de transition · HOLD

Le prototype exécutable est isolé dans ce dossier. Il part du [banc de référence](../ch16-pwa/README.md). Il ne modifie ni le Coach ni la Démo. **Les trois écritures périmées ont modifié leur ancien espace sans modifier la génération active dans les essais.** Les risques hors de ce périmètre restent ouverts. Consulter le [contrat proposé à GPT et Codex 2](GPT.md).

## Essai manuel

Depuis ce dossier, exécuter `node serve.cjs`. Ouvrir l’URL locale affichée dans un profil de navigateur vierge. Le serveur utilise un port aléatoire sur la boucle locale. L’exemple manuel reste entièrement fictif.

1. Préparer A1 et attendre l’installation. Recharger la page si le premier contrôleur vient de changer. Cliquer sur « Importer une fois ». Constater la révision 1 et la désactivation de B1.
2. Entrer 5 dans le terminal du serveur puis recharger la page. Après changement de contrôleur, actualiser à nouveau si le lecteur le demande. Valider B1 à 6 kg et exporter la copie QA.
3. Entrer 6 et recharger de la même façon. La série B reste acquise et la commande B1 est désactivée. Déplier l’ancien espace et relire les octets. Aucun réimport automatique.
4. Arrêter le serveur avec Ctrl+C. Le [test de l’exemple manuel](manual-check.cjs) automatise ce chemin. [Résultat](manual.jsonl).

## Essais automatisés

Depuis ce dossier, utiliser Node 24.22.3, Playwright 1.62.1, Chromium, Git, Python 3 et tar. Les objets Git 9f7057f4f6597e81bb0106a994381f3a43bf727c, 03a5e253e60f89e00e20ae01db5a5dcc4879682f et 121894ca7ab66c1a539ff76697113ebc8abd8d5a ainsi que b78ebd8060009a8d0b4c5883541e8609816643f7 et f3d5c67078747ceb110912ec2d200b033b0566e5 doivent être présents localement. Aucun téléchargement dans le banc.

```sh
CHROME_BIN=/usr/bin/chromium node run.cjs
CHROME_BIN=/usr/bin/chromium node manual-check.cjs
node audit.cjs
```

Le [banc Chromium](run.cjs) reprend les fixtures et les changements de service worker de aa6dc3ba. Il reconstitue r265 avec l’empreinte HTML 545a5745… et le candidat de revue dans des répertoires temporaires. Il utilise les commandes réelles r265 pour les trois écritures concurrentes. Le passage préalable candidat puis r265 du scénario pair sert uniquement à produire A1 et l’ancien onglet sur une copie fictive. Une fois la génération isolée créée, aucun repli ne relance r265.

Le [worker](sw.js) installe les ressources locales, change l’époque d’écriture dans IndexedDB puis réclame les clients. Pour chaque changement de version du prototype, le banc exige controllerchange, coupe le réseau du contexte Chromium et rejette les requêtes du serveur, puis vérifie la navigation depuis le worker. Les lignes offlineShell enregistrent version HTML, version d’écriture, état en ligne, succès de la sonde réseau. Les deux derniers indicateurs sont faux. Les versions 4 et 6 désactivent les techniques. Seule la version 5 permet la commande de test B1. La version 1 du lot b78ebd8 est conservée dans un onglet pendant la migration vers 4. Les URL de store.js et reader.js portent le numéro du paquet dans le HTML et le précache. Chaque changement de code doit recevoir un nouveau numéro.

## Garde commun et Personnalisation

Le [contrat](GPT.md) suit la décision lecteur compatible avant activation. La [trace Chromium](chromium.jsonl) commence par un passage réel du prototype b78ebd8 au lecteur 4 sans réimport. Son ancien onglet reçoit STALE_JS. Les requêtes d’un autre propriétaire ou d’une autre tentative sont refusées. Une action KEEP ne peut plus acquitter une divergence du Journal, du profil voisin ou du registre externe de créations.

Une écriture de favori et une série supplémentaire partent de deux onglets à la révision 1. Le favori passe à la révision 2 et la série reçoit CONFLICT sur cette exécution. Le banc relit la tête et réessaie explicitement. À la révision 3, la comparaison complète des deux profils ne trouve que les deux changements attendus. La série validée et les deux entrées du Journal sont intactes. Rejouer le même reçu de favori ne modifie aucune donnée.

Le test charge le vrai module de composition CH8/CH9 dans une page Chromium distincte et utilise sa fonction snapshot avec un catalogue fictif vide et un modèle autonome. Le code de Codex 2 reste inchangé. La validation concerne la relecture des données et la commande QA de favori. Elle ne couvre pas le raccordement des écrans Codex 2, le lancement manuel ni le calendrier.

La commande node audit.cjs contrôle les preuves déjà enregistrées sans lancer Chromium. Le banc complet effectue neuf navigations hors ligne du prototype et les trois essais adverses r265. Les 27 parcours historiques du produit n’ont pas été relancés. L’arbre demo2 reste inchangé.

## Preuves transactionnelles

[Trace complète Chromium Linux 156.0.8078.79](chromium.jsonl). Les essais sont distincts, avec un contexte vierge par incident.

| Incident établi sur aa6dc3ba | Ancien espace après écriture r265 | État du lecteur isolé après conflit et repli |
|---|---|---|
| Retour de repos après validation B1 | 11 lignes de séance, B1 absente | 12 lignes, A1 à 8 kg et B1 à 6 kg, rang en attente du curl égal à 1 |
| Ajout de série au repos après RESET | Une série ressuscitée, prescription portée à quatre | Zéro série, plan et prescription initiaux, deux entrées historiques intactes |
| Ajout volontaire après clôture | Séance rouverte, deux entrées | Aucune séance ouverte, trois entrées, une seule progression |

- [Stockage](store.js) et [interface](reader.js) utilisent la même génération. Le profil fictif voisin est conservé dans les deux essais programmés. Chaque import est comparé à toutes les données JSON sources, aux chaînes brutes, à leur longueur UTF-8 et à leur empreinte. La preuve concerne les clés de profils et ne couvre pas le catalogue des salles ni toutes les clés de l’application.
- Deux onglets sur la même révision tentent EXTRA. Une seule écriture gagne, l’autre reçoit CONFLICT. Le repos conserve sa date de fin. La clôture répétée avec l’ancien jeton échoue. Une page obsolète reçoit STALE_JS après changement d’époque.
- Un refus QuotaExceededError est injecté après préparation de l’import. La transaction réelle annule les écritures et la tentative suivante réussit. L’essai de limitation de quota par le navigateur n’a pas permis de reproduire un disque réellement plein. Une deuxième panne provoque une vraie violation d’unicité IndexedDB avec une requête dupliquée dans le banc. La révision précédente reste inchangée et une nouvelle commande réussit après rechargement.
- Le changement de l’ancien espace produit LEGACY_CONFLICT. Le banc compare la tête et l’export avant et après l’écriture ancienne. Le bouton de décision reste indisponible avant consultation des deux copies. Le test conserve explicitement la génération isolée, puis vérifie après navigation que le contenu est identique. La révision de cette décision est distincte.

## Compatibilité et sauvegarde

Le lecteur conserve les chaînes originales, sans réécriture dans les clés héritées. Les deux anciens exports de séance déplacée sont classés incohérents et consultables en lecture seule. Le candidat 121894ca conserve la provenance. Treize mutations de la série, des indices, du plan, du partenaire, du compteur ou de la charge sont refusées. La validation porte sur un déplacement au premier tour, avec un plan original unique et sans permutation antérieure. Aucun indice absent n’est reconstruit.

L’export QA contient la tête complète et son empreinte. Le fichier téléchargé est comparé octet pour octet, relu avant et après le repli, et une charge utile altérée est refusée. Le banc ne restaure pas automatiquement un export dans la génération active. Il conserve le Journal historique sans remplacement. [Contrôles REC-001, RESET-001 et BONUS-001](policies.txt) rejoués sur la référence produit inchangée. La maquette ne recrée pas le moteur de prescription, le bilan complet ni toutes les protections médicales.

**Périmètre restant.** Le succès local ne valide ni un lecteur commun intégré ni le cloud. Pas de test sur téléphone physique, d’installation OS, de veille longue, d’éviction complète ou de synchronisation réelle. Aucun accord de diffusion. Le code de sortie 0 atteste uniquement les assertions de recette.
