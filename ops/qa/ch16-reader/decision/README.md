# Journal C1 · décision GPT · HOLD

**Maintenir le refus d’activation.** Même si deux copies concordent, elles peuvent toutes deux avoir été prises après une perte. Il reste à décider comment établir l'autorité de lecture et traiter un passé incomplet. Aucun état de ce banc ne désigne un gagnant.

## Preuve minimale

Les [traces avant capture](../handoff/orders.jsonl) et les [deux essais de clôture](../reconcile/p0.jsonl) montrent trois documents antérieurs distincts qui aboutissent au même SHA-256 de profils, `0a8f98a6386b6894ef6645a343de15d477dde5263d708b31228789363c681711`. Dans un cas, une séance de 15 lignes et une modification voisine disparaissent. Dans les deux autres, 15 ou 24 lignes disparaissent, voisin inchangé. Les deux reçus P0 portent la même identité logique et des empreintes de contenu différentes.

Ces essais indépendants utilisent une horloge et des données fictives communes. Il s'agit d'une convergence des états finaux, sans collision cryptographique. Les traces renseignent les comptes et les empreintes. Elles ne contiennent pas les octets des trois documents. À partir du seul état final, on ne peut déterminer ni le nombre de lignes perdues ni le sort du voisin.

| Éléments disponibles | Ce qu'on peut établir | Ce qui reste inconnu |
|---|---|---|
| Source seule, ou copies identiques | Contenu lu et accord entre copies | Changements jamais capturés, suppression volontaire, exhaustivité |
| Deux Journaux distincts | Présence par copie, ordre, différence de charge même à compte égal | Version légitime et cause de la différence |
| Reçu et données | Correspondance des champs contrôlés ou conflit de contenu, d'identité ou de révision | Un reçu réduit à une empreinte ne restitue pas les séries |
| Séance active, clôture, programme | Même tentative active et clôturée, progression incohérente dans le modèle fictif | Droit de reprendre, d'annuler un RESET ou de modifier la progression |
| Voisin absent ou différent | Absence de vue ou différence entre les témoins du voisin | Contenu antérieur absent de toutes les copies |

## Repli et messages

| Surface | Preuve déjà acquise | Message proposé pour cette situation |
|---|---|---|
| Ancien onglet r272 | Peut écrire. Aucun moyen prouvé d'y imposer un avertissement. Le refus BASE du candidat était interne. | Information externe uniquement. « Cet onglet peut encore enregistrer des changements. Les autres copies ne sont pas vérifiées ici. » |
| Repli hors ligne après abandon | [Aucune capture confirmée](../handoff/fallback.jsonl), source lisible | « Aucune copie confirmée dans cet espace. La source historique est affichée séparément. » |
| Repli hors ligne avec deux vues | Une séance dans la source, deux dans la copie, transaction de lecture seule | « La source historique affiche une séance. La copie isolée en affiche deux. Aucune fusion effectuée. » |
| Onglet compatible en divergence | LEGACY_DIVERGED, projection isolée | « Les deux versions diffèrent. Cet écran affiche la copie isolée. » |

Ne jamais afficher un compte en cas de lecture impossible. Conserver séparément toutes les copies, les tentatives, les reçus et les provenances disponibles. Une capture non confirmée, une identité incertaine ou un conflit ne justifie aucune sélection, suppression ou reconstruction.

## Décision et retour

1. **Aujourd'hui** conserver le gel. Si la preuve d'une version manque, indiquer la limite. Ne pas rediriger vers un ancien écrivain, ne pas écraser une branche et ne pas présenter la fermeture des fenêtres comme une preuve. Le [repli précédent](../handoff/DECISION.md) décrit la consultation possible. Aucun retour sans perte ne peut être garanti pour les données déjà disparues.
2. **Avant de lever HOLD**, démontrer sur chaque chemin autorisé que les écritures historiques sont effectivement exclues ou confinées et qu'aucune branche ne peut être silencieusement écartée. Rejouer avant, pendant, après, onglet gelé, réouverture et panne. Exiger un témoin antérieur indépendant pour toute affirmation de complétude. À défaut, garder la lacune explicite et soumettre les branches à arbitrage.
3. **Sur le même socle**, vérifier une autorité unique pour lecture, clôture, reprise, RESET et restauration. Exiger identité stable, reçu et état atomiques, refus du contenu contradictoire, profil voisin intact, aucun doublon ni résurrection. Une panne doit laisser lisibles la dernière révision confirmée et les autres copies disponibles. Toute divergence suspend la promotion et ramène à l'examen séparé.
4. **Arbitrage GPT restant** définir la preuve d'exclusion ou de confinement acceptable et le traitement des dossiers sans témoin antérieur. Aucun feu vert automatique. Pas de contre-recette 2.0 à ce stade.

## Vérification sans application

Depuis ce dossier, Node 24, Playwright et Chromium Linux dans /usr/bin/chromium.

```sh
node test.cjs
node messages.cjs
```

[24 comparaisons](matrix.jsonl) sur objets fictifs gelés, entrées comparées après chaque essai, résultats invariants au rejeu. Les reçus simplifiés utilisent un contenu explicite. Le compteur suppose un historique initial vide et exclut les Ponctuelles et les interruptions du programme fictif. Ce modèle ne valide pas un schéma produit. [Sept messages](messages.jsonl) vérifiés sur page vierge hors ligne à 320 et 390 px, dont texte doublé à 320 px. Contrôles du texte, des rôles, du débordement et de l'absence de requêtes. Aucun essai de compréhension humaine ou sur téléphone. Aucun service worker lancé, aucune migration, aucun écrivain applicatif, aucune modification des preuves sources.
