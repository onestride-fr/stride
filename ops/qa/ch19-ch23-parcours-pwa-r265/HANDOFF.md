# CH19 + CH23 — preuve PWA exacte, maintien volontaire et journal

**QA isolée uniquement.** La [composition native 6/6](https://github.com/onestride-fr/stride/blob/d9c6fced164ac33426b48271753e9c1352170140/ops/qa/ch19-ch23-parcours-union-r265/HANDOFF.md) reste intacte. On réutilise son reconstructeur et le banc Chromium/CDP existant. Aucun changement produit, lecteur, édition ni déploiement.

| Phase | Trace exacte servie par le service worker |
|---|---|
| Stock Démo r265 → premier actif | SHA256 `2b5ecd98cf51b7fefcb53152f783cde53284d72a5466866564745a4e2151ba6a` |
| Composition CH19+CH23 → maintien | Git blob `dfdbbed8309f7401a7cd54386c28988120875502`, SHA256 `d070b3cac25a16fb61a43b8f2161a5524462a20528a95321455f333383f658d8` |
| Retour stock → reprise et clôture | Même SHA256 stock, journal et actif comparés à l’identique avant l’action |

[Recette finale 1/1](https://github.com/onestride-fr/stride/actions/runs/49977720049/job/154051123710), harnais `8ee9676c15f6613813ecc364c72abba85dfec45d`. Vrais workers actifs, anciens workers redondants, HTML et modules vérifiés par SHA256 dans le cache, avec coupure de l’origine et deux sondes non mises en cache refusées à chaque étape. Seuls les noms locaux de cache sont adaptés pour distinguer les workers ; aucun code de SW produit modifié. Un seul profil fictif et un seul onglet écrivain, aucun instantané réinstallé entre versions.

## Parcours et contrat

- L’ancienne séance active consentie en stock est reprise sur le candidat. Saisies réelles dans le formulaire Sport hors OneStride : Vélo 55 min difficile avant chacun des deux Haut, à 17 h d’intervalle du créneau concerné ; cela n’ajoute aucune séance ni progression. Le prochain aperçu présente l’effort réel, le futur n’en déduit pas une fatigue à venir.
- Lieu A → B → A sur le même créneau de 60 min : plan/doses/avis A rigoureusement retrouvés. Dans la salle B, Chest Press déclarée absente, Haut A nomme le Pec Deck réellement maintenu ; Haut B ne prétend pas travailler directement les pectoraux. Les deux orientations 390×844 / 844×390 montrent exactement la même liste, les mêmes doses et les mêmes avis. Le Pec Deck réellement lancé dans B pour Haut A est retrouvé au Journal avec sa charge fictive locale de 11 kg.
- Le vrai bouton **« Maintenir ma séance · ≈ 57 min »** est utilisé au créneau 4, puis **« Maintenir ma séance · ≈ 56 min »** au créneau 6. Dans les deux cas, l’actif est exactement le plan/la dose de l’aperçu. L’effort signale un choix, ne bloque pas. Au créneau 6, la série native **19 kg × 9 répétitions** est réellement validée avant le retour à r265 ; l’actif et les cinq séances clôturées sont retrouvés byte-identiques, reprise réelle, puis une sixième et seule nouvelle entrée ajoutée par clôture, série conservée. Réouverture hors ligne sur stock vérifiée.
- Sécurité, REC-001 (141 assertions et 5 branchements), RESET et BONUS sont rejoués par le reconstructeur sur les octets exacts ; le scénario PWA ne simule pas en plus tous les boutons RESET/BONUS.

Deux tentatives du banc seul ont été corrigées sans changer d’HTML : alignement des dates de créneaux sur le témoin roulant et sélection du bouton réel dont le libellé inclut la durée. Reproduction : workflow `.github/workflows/qa-ch19-ch23-parcours-pwa-r265.yml`. Pas de test physique, pas de migration concurrente, pas de synchronisation distante, pas d’Officielle. Aucune décision de fusion ou publication.
