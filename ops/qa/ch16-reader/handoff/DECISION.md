# Décision C1 · aucune bascule d'autorité démontrée

Référence e71721ebef2e0895175ee8d83437b6bba4db9833. Le banc [run.py](run.py) reconstruit le candidat et contrôle cache, HTML instrumenté et worker contre les preuves figées. Voir [ordonnancements observés](orders.jsonl). Le profil, le voisin et les historiques sont fictifs.

| Moment | Observation | Conclusion |
|---|---|---|
| Avant | Deux documents r272. Le second termine réellement une séance de 15 lignes et transporte une entrée synthétique du voisin ajoutée en mémoire. La première tentative de capture lève BASE sans état visible ni transaction. Le premier document règle la durée à 45 minutes. La séance et l'entrée du voisin disparaissent. Après rechargement, le même bouton accepte le document amputé. | Refus interne initial, puis faux sentiment de cohérence. Impossible de reconstituer l'état perdu à partir des seuls octets subsistants. |
| Pendant | Après succès de la requête v1, des lectures gardent la transaction ouverte. L'ancien document change la durée avant complete. La transaction valide la version antérieure. Les deux empreintes restent distinctes après rechargement hors ligne. | Divergence visible, intégrité des deux instantanés observés. Aucune atomicité entre localStorage et IndexedDB. |
| Après | Le processus de page r272 est gelé. Une Ponctuelle interrompue se clôture dans la copie. Un rejeu identique retrouve le reçu, une charge différente sous la même identité donne CONTENT_CONFLICT. Tous les onglets compatibles ferment. Le même document r272 revient et écrit avant réouverture. | Le reçu et la version 8 survivent. La clé historique ne connaît qu'une séance. Relecture compatible bloquée en lecture seule. |

Les changements de durée empruntent le sélecteur r272 réel. Un verrou Web Locks exclusif détenu et vérifié avant les écritures des deux premiers cas ne contraint pas r272. Le troisième cas est un onglet gelé qui reprend, sans prétendre avoir restauré un processus navigateur détruit.

## Options à arbitrer

- **Préavis, liste des fenêtres, verrou consultatif, délai sans événement**. Insuffisants. Le client historique ne demande aucun verrou. Fermer tous les lecteurs connus laisse possible une reprise ancienne.
- **Double écriture ou reçu ajouté après coup**. Deux autorités indépendantes et fenêtre de perte déjà mesurée dans [P0](../reconcile/p0.jsonl). À exclure.
- **Copie transactionnelle isolée avec comparaison de source**. Protège ce qui a été capturé, mais ne prouve ni l'exhaustivité initiale ni la fin des écritures. La comparaison peut même redevenir égale après une perte. Aucune promotion automatique.
- **Refus d'activation et repli strictement lecteur**. Seul comportement conservateur démontrable ici. Conserver les deux sources indépendantes. Ne pas déduire qu'un profil est vide ou complet d'un échec de lecture.
- **Bascule future**. Exiger soit une exclusion effective de tous les chemins historiques, soit une décision explicite sur des branches indépendantes et leurs lacunes documentées. Une autorité commune doit couvrir écriture, lecture, restauration, RESET et reprises. Aucune preuve d'exclusivité n'est fournie par le périmètre Web testé.

HOLD. Le chapitre 16 et la contre-recette 2.0 restent suspendus.
