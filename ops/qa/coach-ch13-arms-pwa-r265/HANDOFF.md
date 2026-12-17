# CH13 rappel Bras — transfert PWA isolé

[Recette native 1/1](https://github.com/onestride-fr/stride/actions/runs/49969940846/job/154025435535), harnais `53fb8d3e7de82b5ac60c0c015134eee3b5d270e5`, **HTML inchangé** depuis le [candidat fonctionnel](https://github.com/onestride-fr/stride/blob/23f5e86cbbd1ed11df46413d469f1c262b75f1a4/ops/qa/coach-ch13-secondary-direct-r265/HANDOFF.md). Le banc sert le worker stock r265 exact et le worker candidat A à clé distincte, jamais B. Conditions observées : un seul onglet écrivain, Chromium, contexte persistant, vraie installation CDP puis coupure de l’origine et réseau simultanément. Vérification du cache par contenu et du HTML rechargé, pas seulement du nom de worker.

- Stock r265 `2b5ecd98…` / module jours `e2cec2bf…` → A + rappel Bras exact `7903b689…` / module jours `ea8d0512…` après coupure : état programme, Journal et Bas B actif identiques octet pour octet. Reprise native.
- Dans le candidat : sélection du rappel puis retour à la séance habituelle (aucun curl/triceps), clôture réelle. Plus tard sélection du rappel à 65 minutes, ouverture et sauvegarde native du programme actif.
- Après retour r265 et coupure : même actif et mêmes doses à l’octet, reprise et clôture, 2 séries curl et 2 séries triceps effectivement consignées, 6 séances au total. Le travail n’est ni dupliqué ni perdu.
- Pas de test téléphone, pas d’onglet tiers ou appareil simultané, aucune preuve pour les formats B ou le risque de vieux écrivain. Aucun ajout au lecteur/source produit ni publication.
