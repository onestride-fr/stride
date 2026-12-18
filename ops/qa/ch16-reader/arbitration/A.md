# A · Que faudrait-il prouver avant une bascule ?

Une barrière valable doit être imposée par le composant qui accepte effectivement chaque écriture. Une intention annoncée par le nouveau lecteur ne suffit pas. La [course observée](../handoff/orders.jsonl) établit que r272 peut encore modifier localStorage pendant une transaction IndexedDB et après le gel de sa page.

## Conditions nécessaires, non satisfaites

1. Délimiter indépendamment tous les points d'écriture, dont localStorage historique, autre document, cache hors ligne, reprise après suspension, restauration, import, synchronisation, réinitialisation et retour de version. Toute capacité inconnue rend la preuve incomplète.
2. Une autorité extérieure aux lecteurs doit pouvoir refuser **au point de persistance** une opération de génération révoquée. Elle doit survivre à la restauration d'une ancienne image. Un compteur conservé dans l'image restaurable ne suffit pas. Un serveur ne contrôle pas les écritures locales hors ligne.
3. Avant la capture, fermer l'admission des anciennes opérations et démontrer que toutes les opérations antérieures ont été terminées ou annulées. La coupure doit couvrir la lecture de chaque source, la vérification des copies, la décision et tout retour ultérieur. Une simple succession de lectures n'est pas une capture atomique.
4. Un vérificateur indépendant doit confronter le périmètre à une preuve de révocation encore valide, à la dernière révision admise et à la liste des opérations en vol. Il doit pouvoir réfuter cette preuve avec un client r272 intact, suspendu, déconnecté, restauré ou revenant après expiration. Un ancien client incapable de valider son droit doit être empêché extérieurement de persister. Toute opération acceptée invalide la bascule.
5. Séparer l'exclusivité future et la continuité passée. Même une révocation parfaite aujourd'hui ne rétablit pas les lignes déjà disparues. Exiger un témoin antérieur indépendant pour conclure sur le passé. Sans lui, conserver le manque comme inconnu.

Un espace distinct peut soustraire une nouvelle copie aux écritures anciennes. Il ne ferme pas l'ancienne branche et ne rend pas automatiquement toutes les actions de ses utilisateurs visibles dans la nouvelle. Pour ce produit Web, aucun mécanisme établi dans le dossier ne remplit les conditions ci-dessus.

## Portée du contre-modèle

[exclusivity.cjs](exclusivity.cjs) compare, pour chaque ordre de cinq observations suivi d'une période calme, deux situations qui diffèrent par une capacité d'écriture latente. L'hypothèse explicite est qu'elle n'est ni signalée ni soumise au verrou. Un même préfixe observable peut précéder deux suites différentes. Réordonner ces seuls contrôles ne permet donc pas de conclure. Les 360 paires sont des cas logiques. Elles ne mesurent ni une fréquence ni un nombre d'essais navigateur. La non-détection d'une image restaurable reste une hypothèse à réfuter sur le périmètre réel. Aucun certificat valide n'est fabriqué.
