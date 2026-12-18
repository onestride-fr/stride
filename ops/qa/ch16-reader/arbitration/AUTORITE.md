# Décision pour GPT · Journal neuf et continuité historique

**HOLD.** Seule la consultation B sur pièces fictives est retenue. Un espace neuf pourrait recevoir exclusivement des opérations neuves. Il ne résout ni la perte avant capture ni la divergence ultérieure. Un utilisateur resté dans r272 peut encore modifier ou perdre son historique. Ne jamais reprendre automatiquement une séance, recopier un reçu ancien ou convertir une file locale en opérations du nouvel espace.

## Ce que protège une origine distincte

[Essai Chromium](isolation.cjs) · [trace](isolation.jsonl). Deux fenêtres de premier niveau sur old.invalid et separate.invalid, toutes les réponses fournies en mémoire par Playwright. Seule la clé fictive qa-only est écrite dans le contexte jetable. La première fenêtre possède une référence directe à la seconde. Sa propre valeur change à chaque phase. L'accès à localStorage de la seconde échoue avec SecurityError et la seconde relit new-1. Même résultat réseau coupé. Les commandes CDP frozen et active ont été envoyées, sans événement freeze ou resume observé. **Gel non attesté.** Aucune preuve ici sur un r272 restauré, une PWA installée ou un téléphone.

Ce test borne l'accès direct Web Storage. Ni nom de clé différent, ni autre chemin sous la même origine ne suffisent. Un espace indépendant nécessiterait aussi des identités et droits distincts, aucun cookie ou jeton partagé, aucune passerelle implicite par message, URL, import, synchronisation ou restauration. Une fenêtre peut provoquer une navigation ou une requête sans lire la réponse. Refuser tout effet de bord par navigation, contrôler chaque requête au point de persistance et tester séparément ces chemins. Aucune de ces protections de service n'a été éprouvée ici.

## Contrat proposé, sans implémentation d'écriture

1. L'autorité impose une époque jamais réutilisée et un espace neuf. Le profil, la séance et la tentative sont liés à des identités établies dans cet espace. Toute tentative réinitialisée reste révoquée. Un ancien identifiant ne confère aucun droit. Pas de lecture automatique de l'historique pour initialiser cet espace.
2. **En attente localement** tant que le résultat reste inconnu, même après un envoi ou une perte d'accusé. Montrer séparément toute donnée dont la conservation locale est incertaine. Aucun reçu fabriqué après crash. Rechercher le même identifiant d'opération avant toute nouvelle tentative.
3. **Accepté** exigerait une preuve indépendante et durable. À la validation, contrôler époque, droits, tentative active et révision attendue. Lier l'identifiant stable à l'empreinte des octets, dont ordre, rangs, charges, movedFrom et afterIndex. Dans une transaction unique, conserver séries, Journal, état de tentative, effets de programme, nouvelle révision et reçu. Tester la relecture après interruption et perte d'accusé, avec voisin intact. Un échec total ou partiel interdit l'affichage d'un succès.
4. Un rejeu strict retrouve le reçu original même si la tête a avancé. Aucun second effet. Refuser une collision, une tentative révoquée ou une nouvelle opération sur une base périmée. Ne jamais rétablir une séance en relisant un reçu de clôture.
5. En repli, consulter séparément les preuves disponibles. Ne jamais réouvrir un écrivain incompatible, réutiliser une époque ou rejouer des opérations en attente vers l'ancienne source.

[Classificateur](protocol.cjs) · [20 résultats](protocol.jsonl). Les états vérifié, durable, terminal et le reçu R sont des hypothèses injectées. Le modèle compare une demande synthétique à des faits déjà fournis. Il n'authentifie rien, ne crée aucun reçu et ne valide aucune écriture. Quatorze refus, quatre attentes et deux lectures du reçu fictif connu. Chaque cas est relu deux fois sans mutation. L'idempotence de la consultation est testée. Celle d'une transaction réelle reste à démontrer.

## Arrêt obligatoire pour A

Appliquer les [conditions A](A.md) à **chaque** chemin, au moment du commit. Exiger une barrière indépendante du client et non restaurable avec une sauvegarde, une époque irréversible même après rollback, le rejet mesuré de l'ancien client intact, gelé puis repris, restauré, hors ligne puis reconnecté. Toute opération en vol doit avoir un sort terminal vérifiable, engagement avec reçu atomique durable ou abandon sans effet. Une opération au sort inconnu bloque la capture et la bascule. Une preuve d'exclusivité future ne prouve toujours pas l'intégrité passée. Le localStorage historique reste accessible à son ancien client. A est donc bloquée même si le stockage neuf est isolé.
