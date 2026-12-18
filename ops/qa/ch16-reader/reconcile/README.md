# CH16 · P0 Journal · HOLD

**Le changement de durée dans un onglet r272 resté ouvert peut effacer une clôture r276.** L'audit local sait reconnaître une perte observée et conserver un témoin indépendant. Une clôture jamais capturée peut disparaître définitivement. Aucun transfert d'autorité ni réinjection dans le Journal.

Point de départ [reproduction GPT, job 155170374897](https://github.com/onestride-fr/stride/actions/runs/50305585034/job/155170374897) et [workflow figé](https://github.com/onestride-fr/stride/blob/641b9903a1b7e160520e18d22b8195fe831bb9e9/.github/workflows/qa-gpt-r276-journal-old-writer-review.yml). Le journal du job donne deux séances terminées dont la dernière comporte 15 lignes, puis une séance et 45 minutes, avec le premier historique et le voisin intacts.

## Une recette locale

Depuis ce dossier, sans compte ni service distant, utiliser Python 3 avec Playwright (essai 1.62.0), Node 24 avec Playwright, Git, tar et /usr/bin/chromium. Le dépôt doit contenir les objets ci-dessous. Les commandes n'exécutent aucun workflow.

```sh
python3 invariants.py && python3 run.py && node run.cjs
```

[Trace P0](p0.jsonl) et [trace de réconciliation](chromium.jsonl). Le serveur écoute uniquement sur la boucle locale. Les contextes de test sont distincts et fictifs. Le premier banc réutilise les fonctions et la fixture du job GPT. Il extrait les sources suivantes et vérifie les quatre empreintes complètes consignées dans la trace avant d'ouvrir Chromium.

| Usage | Objet Git |
|---|---|
| r272 | 505f87d13554fc15b4183d6463b7041cde8e47b0 |
| r276 et génération catalogue | 38c84b6c4e43c64630a71598d5ab84562d2daf62 |
| Workflow GPT | 641b9903a1b7e160520e18d22b8195fe831bb9e9 |
| Pilote PWA | cc1c6e9d29f407e89f418abf07dfd1a8c9a72998 |
| Témoin r269 et fixture | be390d5e9b5de5eb9afde8d5d1847ebf3c4be8bf et 121894ca7ab66c1a539ff76697113ebc8abd8d5a |

Le banc local conserve le catalogue et les pages stock. Il omet la construction des cartes du Lab, dont la sortie est indépendante. Mise à jour en ligne, coupure par refus des connexions du serveur, rechargement depuis le vrai service worker avec comparaison du corps HTML. Ce test n'exige pas que navigator.onLine passe à false. Les validations passent par les commandes natives avec une horloge accélérée. Les comptes incluent la ligne chronométrée. Le cas 24 ajoute neuf séries volontaires pendant les repos. Ces données servent exclusivement à éprouver le stockage.

## Lecture des preuves

| Épreuve | Effet observé et décision |
|---|---|
| Ancien r272 et nouveau r276 distincts | Une première séance terminée sous r272, puis une deuxième sous r276 hors ligne. L'ancien document a toujours une seule séance en mémoire. Un changement de durée ramène l'historique et l'avancement de 2 à 1, pour 15 et 24 lignes. HOLD. |
| Réouverture et retour | Après fermeture du nouvel onglet, rechargement hors ligne, vrai retour r272 puis remontée r276. Le stockage produit reste amputé. Le témoin de révision 2 reste identique et la lecture commune refuse DIVERGED. |
| Répétition | Deux observations concurrentes puis relecture par un autre onglet donnent le même reçu. La révision ne progresse qu'une fois. |
| Restauration | Test de l'interface de prévisualisation sur des instantanés complets en mémoire. Copie identique acceptée en lecture seule. Copie périmée, tentative déjà clôturée, autre séance en cours, autre propriétaire, voisin modifié, doublon et contenu divergent refusés. Aucun import produit exercé par ce test. |
| Échec du reçu | Une substitution ponctuelle de put par add sur une clé existante provoque un réel abandon IndexedDB. Aucune révision 2 ni reçu orphelin. L'écriture ancienne peut encore faire disparaître la deuxième séance. La révision 1 ne permet aucune reconstruction. |
| Réconciliation r269 | Le second banc reprend le [scénario figé](../r269/README.md). Les cinq captures sont recréées, car la preuve précédente ne conserve que leurs empreintes. Les dates changent entre deux exécutions. |

## Contrat proposé avant tout nouvel écrivain

[receipt.js](receipt.js) s'exécute en instrumentation du banc. Ses écritures se limitent à une base IndexedDB d'audit. Les lecteurs produit ne consultent pas ce témoin. Ni l'ancien code ni les octets publiés ne sont corrigés.

1. Identifier une clôture par lignée, propriétaire, programme, numéro de séance, départ et tentative. La fixture emploie une lignée fixe et le départ si aucune époque de redémarrage n'existe. En production, exiger des identifiants durables non réutilisés et refuser toute attribution incertaine. Un changement de contenu sous la même identité constitue un conflit.
2. Séparer empreinte d'identité, empreinte de clôture, empreinte du document complet et empreinte du parent. Une révision stricte vérifie le préfixe du Journal, la progression, le voisin, le plan et les séries de la tentative. Conserver les octets du document original. Une modification de sérialisation peut déclencher un refus prudent. SHA-256 ne prouve aucune authenticité.
3. Une transaction IndexedDB inscrit reçu, version et tête de l'audit. Aucune confirmation avant oncomplete. Vérifier le ticket de révision, rendre le même reçu sur réessai identique, refuser tout rejeu d'un état ancien. Les deux scénarios figent volontairement le même départ et la même identité, avec des contenus incompatibles.
4. Consulter une vue cohérente du Journal, du programme et de la séance. Bloquer sur divergence, sur résurrection d'une tentative clôturée ou sur séance active concurrente. La relecture du document et de la tête réduit les courses, sans rendre localStorage transactionnel avec IndexedDB. Un événement de stockage ou un verrou consultatif ne peut exclure r272.
5. Pour un futur raccordement, un même commit durable devra porter état, reçu et prévention des rejeux, y compris RESET et restauration. Tous les lecteurs devront partager cette autorité. La lignée devra rester indépendante des clients anciens et conserver les branches divergentes. Cette preuve après coup laisse une fenêtre de perte entre clôture native et observation. Aucun feu vert.

## Examen des cinq captures et limites

Le [comparateur](diff.js) réunit les versions observées par profil et identité. Les deux traces absentes parallel-test et parallel-neighbor ne contiennent que des identifiants. Un extrait distinct est possible après sélection explicite, avec empreinte et origines. Aucun autre profil dans le contenu exporté. Deux exports identiques produisent les mêmes octets. Quatre versions de la séance active restent en conflit. Le lecteur refuse aussi propriétaire absent, identité contradictoire ou inconnue, doublon et indices invalides. La sauvegarde fictive A1 conserve movedFrom 2 et afterIndex 0 sans reconstruction. Le contrat P0 ordinaire refuse les séries avancées.

Le crash du processus de rendu Chromium via Page.crash après sélection est suivi d'une réouverture hors ligne sans choix persistant. Un nouvel événement de stockage invalide la sélection. Les captures et le document de profils restent identiques. Les données jamais capturées, une suppression intentionnelle et la légitimité des versions restent impossibles à trancher. L'extrait ne constitue pas une sauvegarde restaurable.

[Contrôles des deux bases](invariants.jsonl) sur les tests stock REC-001, RESET, BONUS-001 et séries supplémentaires. La [preuve r265](../r265/README.md) de reprise, de redémarrage et de concurrence avec Codex 2 reste séparée. Aucun appel d'écriture de personnalisation. Les essais P0 utilisent des instantanés synthétiques pour les conflits et la prévisualisation de restauration. Ils ne rejouent pas le parcours complet de restauration ni de RESET produit sous r276. Les 27 parcours avancés restent figés. Aucun test sur téléphone physique, aucune installation PWA sur écran d'accueil, aucun cloud de données ni ajout rétroactif au Journal. Tout le travail est isolé dans ops/qa, sans changement d'interface produit.
