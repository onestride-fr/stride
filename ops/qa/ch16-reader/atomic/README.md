# Revue GPT · C1 Journal · HOLD

**Correctif exécuté dans une copie de recette. Aucune intégration ni publication.** Le [contrat](CONTRACT.md) et les tests ciblent l'arbre demo2 7a58db9be493ce97e1806ac0df821f8a72d803f4 de main 5ca831b2055d0953eb13bc29f06a7fbd5582b4b3, identique à la base r276 du [contre-test P0](../reconcile/README.md). Le répertoire demo2 de cette branche historique ne sert pas de source de construction.

## Reproduction locale

Depuis ce répertoire, avec les objets Git et les dépendances du [banc précédent](../reconcile/README.md), exécuter les commandes suivantes sans variable CASES définie.

```sh
python3 ../reconcile/invariants.py
python3 stock.py
python3 run.py
python3 interrupt.py
```

Les scripts reconstruisent en répertoire temporaire les pages r272 et r276 et vérifient les quatre SHA-256 du job GPT avant de générer la variante. Serveur sur boucle locale, données fictives, contrôles de séance natifs, temps de travail et repos accélérés. Le pilote coupe le serveur après prise de contrôle du worker, exige une requête refusée et compare le corps de la navigation hors ligne au HTML prévu. Chromium Linux natif sous Playwright, sans téléphone ni installation autonome.

## Défaillance stock et delta

Sur r276, commitFeedback pousse la séance dans le Journal en mémoire et vide active. save intercepte un refus sans le propager au bilan. [Témoin Ponctuelle](stock.jsonl) avec refus de la clé de profils, sur une séance complète de 15 lignes puis une séance interrompue de deux lignes. Dans les deux cas, le dialogue disparaît, la mémoire compte deux séances et la relecture hors ligne retrouve une seule séance avec la tentative encore active. Ce témoin s'ajoute à la perte après ancienne écriture et à la perte avant reçu du [lot précédent](../reconcile/p0.jsonl).

- [run.py](run.py) applique uniquement à la copie r276 les substitutions vérifiées dans patch. Les deux sorties de bilan attendent explicitement le commit. Le chemin RESET est distingué. Enregistrement du worker et amorçage réseau sont délégués au conteneur de recette.
- [bridge.js](bridge.js) présente au lecteur un seul profil en mémoire. Le verrou préalable refuse un démarrage sans pont. [app.js](app.js) sérialise les propositions et masque le rendu spéculatif. En cas d'échec, l'iframe est retirée et la relecture repart de la dernière version confirmée. Les files de synchronisation ne sont pas exercées.
- [store.js](store.js) concentre les écritures dans IndexedDB. La tête et les versions sont propres à cette expérimentation. Le voisin reste dans le document conservé, hors projection modifiable. Aucune écriture miroir dans les clés historiques. L'ancien document ne connaît pas la nouvelle génération.

## Matrice de revue

Les lignes de [recette Chromium](candidate.jsonl) correspondent aux scénarios lancés séparément avec CASES=program, once, once-partial, extra et race. Les en-têtes communs sont conservés une seule fois. Le lancement sans variable enchaîne les cinq. Les versions du shell sont identifiées par leurs empreintes, et la page de contrôle refuse une reprise si le service worker ne confirme pas le protocole QA.

| Cas | Critère vérifié |
|---|---|
| Programme 15 lignes | Abandon à la mise à jour de la tête, reprise depuis la séance inchangée, nouvelle confirmation, crash du rendu après commit et relecture hors ligne. |
| Ponctuelle complète et partielle | Respectivement 15 et 2 lignes. Trois pannes successives avant réussite. Aucune entrée ajoutée en cas d'échec, ni suppression de tentative. Le programme reste inchangé. Le statut et le bilan sont confirmés ensemble. |
| Programme 24 lignes | Neuf ajouts volontaires via les boutons de repos. Retour réel vers le worker r272, puis remontée du candidat. La page suspend ses commandes au changement de contrôleur. L'ancien lecteur reste à une séance. La génération isolée relit deux séances et conserve son reçu. |
| Concurrence | Deux lecteurs compatibles de la même tentative. Le second, périmé, est refusé. Refus de tronquer le Journal, les séries ou de changer de profil. RESET complet natif, nouvelle tentative puis refus de réintroduire l'ancienne avec ou sans ses marques. |
| Interruption pendant commit | [Trace distincte](interrupt.jsonl). Le banc maintient la transaction ouverte avec des lectures après succès de la requête put, avant oncomplete. Le dialogue est encore présent et le lecteur inerte. Page.crash détruit le rendu. La relecture hors ligne retrouve les clés et la révision précédentes, puis une confirmation donne un seul reçu. |

Pour chaque clôture réussie, le banc contrôle le préfixe du Journal, le profil voisin, les séries et le plan exacts, l'avancement, l'absence de séance active, le nombre de reçus et le rejeu de la même proposition. Une charge modifiée sous la même identité est refusée. La réintroduction de la séance clôturée est refusée même avec le ticket courant. Le témoin r272 écrit ensuite la durée 45 dans son propre stockage. La nouvelle génération passe en lecture seule et refuse les commandes. Aucun effacement du conflit ni réimport.

Les refus quota, receipt et head désignent respectivement une exception QuotaExceededError injectée avant écriture du reçu, une violation réelle de clé au reçu et une violation réelle à la tête après les requêtes de reçu et version. Le dernier test prouve l'annulation des écritures partielles de ce commit. Il ne mesure pas la saturation physique du disque. Un succès de requête IndexedDB seul ne confirme rien.

## Conditions de non-intégration

Ce montage s'applique uniquement au profil fictif qa-actual et au voisin Voisin. Les données historiques sont copiées explicitement une fois sur une base vierge. La copie n'établit aucune exclusivité sur la source. Une modification legacy peut survenir entre vérification et commit, ou disparaître avant observation. La divergence des branches reste à traiter. Le diagnostic de lecture seule montre le profil isolé pour la recette. Il ne constitue pas un écran produit.

Les séries intermédiaires utilisent encore la mémoire synchrone de r276 derrière le pont. Une interruption avant confirmation peut perdre une action en attente. La copie n'implémente ni migration générale, ni chiffrement, ni rétention des révisions, ni restauration multi-profils, ni attribution d'identité interappareils. Le mode partiel éprouvé ici est la Ponctuelle. La clôture partielle programmée, les séances partagées et les techniques avancées ne sont pas admises. Les données de provenance antérieures sont incluses dans les comparaisons exactes d'historique. Le [contrôle strict des déplacements](../reconcile/README.md) reste une preuve de lecture distincte.

Les [invariants REC-001, RESET et BONUS-001](../reconcile/invariants.jsonl) sont repris sur les mêmes bases. Le RESET du programme et les ajouts volontaires sont aussi exercés dans ce candidat. Pas de raccordement Codex 2, pas de modification du Lab, de la Démo ou de l'Officielle. Le repli vers r272 sert uniquement à établir le risque, il ne doit pas devenir le lecteur de secours d'une nouvelle génération. GPT doit statuer sur le transfert d'autorité et l'ensemble des chemins d'écriture. La validation du socle manque encore pour ouvrir la contre-recette Démo 2.0.
