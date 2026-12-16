# Intégration Codex sur Démo r254 — 16 décembre 2026

- Base conservée : 10b5a6f1e180edb734178bf269ef718559159f9e (Démo 1.0.200 r253).
- Bundle Codex d'origine : fba997b06c2d65b1e6188a4207d89bf5f40d7f58 (48 objets reconstitués, SHA Git vérifiés).
- Candidat exact testé : f72766b82cbc1db9238914404ecf514b4de1193c. Huit zones de fusion retrouvées sans conflit ; 148 lignes ajoutées et 3 supprimées dans index.html (version comprise). Aucun remplacement de stride-session-ui.js, CSS, images, catalogue ou fichier Officielle.
- CI isolée : https://github.com/onestride-fr/stride/actions/runs/49759870272, terminée avec succès le 16/12 à 09:09:14 UTC. Montage stock/candidat, tests Coach, sécurité et force, régressions Chromium, stockage et cache.
- Les deux bancs historiques coach-recovery-session-actions et coach-rest-complements échouent avec la même ReferenceError sur les deux éditions (strideRestInsertSlots absent de leur extraction). Ils ne sont pas déclarés réussis. Les parcours Chromium correspondants passent.
- 96 séances fictives clôturées sur le candidat : 12, 24 et 36 séances à saisies fixes, plus 24 suivant les cibles ; concordance aperçu/lancement, série visée et Journal.
- Matrice déterministe de l'archive ff66af5c8bb39b599e4d46623792a4fa38e6720e rejouée sur les sources r253 et r254 (mêmes sept modules, mocks de navigateur, pas de réseau) : 1 152 cohortes, 17 280 positions par édition, aucune différence de sortie d'allocation.
- Worker Chromium : r253 -> r254 -> r253, activation et ancienne version redundant, trois navigations fraîches hors ligne, SHA document conforme ; programme, actif et Journal identiques. SHA-256 du HTML candidat préparé : 796c32ac0cbe04638451559dcb71dbc78141ae11a404da8609b208f0de0b7385.
- Révision interne Coach 0.3.127 conservée pour éviter de perturber les séances déjà ouvertes dont certaines règles vérifient l'égalité de révision ; version Démo 1.0.201 r254.
- Limites : sept mouvements admissibles, pas de hausse automatique de charge, aucune preuve physiologique, pas d'iPhone réel. Aucun changement de l'Officielle ni du Lab d'illustrations. Les pourcentages du suivi sont des estimations : chapitre 17 +6 points, chapitre 28 +2 points ; moyenne 2508/37.

Les modifications de ce commit après le candidat testé ne concernent que ce rapport et le JSON de suivi du Lab.
