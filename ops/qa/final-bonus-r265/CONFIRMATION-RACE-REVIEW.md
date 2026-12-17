# Qualité : dialogue de volume et écritures de fin de séance r265

**HOLD, QA uniquement.** Réutilise le [banc r265 existant](https://github.com/onestride-fr/stride/actions/runs/49919940607) (HTML source `2b5ecd98…`, HTML construit `545a5745…`). Source r265 inchangée; variantes injectées seulement dans le serveur loopback des essais. [Recette complète](https://github.com/onestride-fr/stride/actions/runs/49941091246), [reprise native et intercalage](https://github.com/onestride-fr/stride/actions/runs/49941091246/job/153929034021). Première [recette complète à 3 variantes](https://github.com/onestride-fr/stride/actions/runs/49940925271) verte : ses essais attestent aussi la présence des défauts attendus, pas l’absence de défaut. Sept cas par variante, trois variantes, profils fictifs et zéro appel app hors loopback.

| Cas avec l’ancien dialogue de volume déjà ouvert | r265 stock | Garde structurel déjà testé | Garde + témoin étroit « Terminer » |
|---|---|---|---|
| B ajoute et valide réellement une 3e série, puis A confirme | Le disque revient à 2, encore après rechargement. | Le refus conserve 3 ; A peut quand même enregistrer un bilan périmé de 2 via le vrai bouton « Terminer la séance ». | Le refus et « Terminer » ne changent rien ; rechargement puis « Reprendre → » restaure les 3. |
| B ajoute réellement un exercice via BONUS | Le disque revient de 2 à 1 exercices. | Le refus conserve 2 ; « Terminer » puis bilan clôture l’ancien plan de 1. | Aucun bilan périmé, même plan de 2 après rechargement et reprise. |
| Annuler la confirmation | Aucune écriture | Idem | Idem |
| `QuotaExceededError` simulée sur le stockage local | Refus stockage, aucun octet modifié | Le quota est distingué du conflit | Idem |
| Écriture intercalée après contrôle avant `setItem` | L’écriture B est perdue | Elle est également perdue | Elle est également perdue |

Les deux premières lignes sont reproduites en portrait 390×844 et paysage 844×390 par gestes UI, pas des clics forcés. La troisième variante n’élargit pas le garde aux autres actions, n’empêche pas un bilan déjà ouvert ailleurs et n’est pas un correctif produit.

## Pourquoi HOLD sur la concurrence
Le test intercalé est un essai d’architecture forcé dans Chromium. A est suspendu, après sa lecture, exactement à son premier appel de stockage canonique. Depuis une autre session CDP du même navigateur, B écrit dans le vrai stockage de la même origine ; lecture CDP atteste les octets modifiés **avant** de reprendre A. Après la reprise, le marqueur du profil voisin a été réécrit par l’ancienne copie dans les trois variantes. Ce n’est ni une mesure de fréquence en utilisation réelle ni une preuve de verrou/synchronisation : la comparaison lue et l’écriture LocaleStorage sont deux opérations séparées. Pas de téléphone réel, pas de backend, pas d’incident personne constaté.

**Reprise recommandée** : garder un seul onglet par séance comme précaution. Pour la solution de fond, valider une transaction atomique lecture-révision-écriture sur l’état canonique ou un sérialiseur partagé par tous les points d’écriture, y compris les anciens onglets, avec une vraie stratégie de version/migration. Une comparaison ajoutée sur un seul bouton n’est pas un substitut. À l’admission : fermeture normale, reprise, bilan déjà ouvert, expiration de repos, ancien dialogue paysage hors écran, retour arrière PWA et profil voisin. Aucun nouveau code d’application, aucune fusion ou publication.
