# Coach Maison CH20 — Dossier consolidé pour GPT

Candidat exact [53a06f5c](https://github.com/onestride-fr/stride/commit/53a06f5cb117394ce17c745d2cd2c6491c88f894) (HTML brut `c5003c69b780d59a8fa2ea3ccd5701080c58d2e1`, build `aaf3618bdea1a42edd0e48481e44a71255819f3fe30fad5454056271c1800386`). [Dossier fonctionnel A/B](https://github.com/onestride-fr/stride/blob/9c104bd5288a8b11bc7703c3f3880203f3753a05/ops/qa/maison-ch20-sportifs/HANDOFF.md). Base du delta fonctionnel composé : `5960c3c89bfb945165a5a753e2491d63e8df237a`. Pour intégration éventuelle, comparer seulement `demo2/index.html` entre cette base et le candidat (le reste des branches est du matériel QA). La branche PWA ne modifie aucun fichier produit.

## Recette PWA : 4/4

[Actions 49964645982](https://github.com/onestride-fr/stride/actions/runs/49964645982) au workflow `889ebb0ba0133f60f8f1402acd16bf3cddae45b0`. Vraie origine locale interrompue (TCP coupé et Chromium forcé hors ligne), aucun accès au serveur de données. Le retour stock utilise la Démo r265 exacte `aa755d1f867e1552e5397082cbdd9b6f91a4ae11` (build `545a5745e07eddf6997c84c11f811e6539e9d48b200bea4330adfcf77ab5b9fe`). La seule transformation des workers au staging est le préfixe de cache `coach-demo2-qa-ch20-`. Les deux workers précédents passent à `redundant`, un seul cache de navigation reste actif et les réponses hors ligne correspondent au SHA attendu. SHA workers staging : stock `72ac54f1b9d020d548f63a92a1511c32190d65734999264dbc722ef6fcab9142`, candidat `d69578d06ad8f6a23f9a9591cc396c1cfdcc1b23d599c0d4bae6e28d22ef56b3`.

| Parcours | Résultat |
|---|---|
| Pecs/Dos, 2 jours | Deux passages réellement clos au même créneau (S1 et S3), 2×10 @ 5 kg faciles. S5 : développé 9–12, repos toujours 60 s, tirage conservé. Ancien profil stock terminé puis isolé ; séance S5 active reprise sur le candidat hors ligne et terminée dans le lecteur stock après retour, sans perte de séries ni duplication du Journal. |
| Fessiers/rappel Haut, 3 jours | Squat validé 3×10 sans charge sur des passages comparables. Retrait du tapis dans l’Inventaire réel entre séances : le pont disparaît ; charnière et fente 2×6–8 par côté restent prescrites dans le créneau complémentaire S6 (repos 60 s). Le Journal et l’identité du programme restent inchangés par le retrait. Reprise et clôture de S6 à la suite du retour stock, séries préservées. |
| Maison Fessiers/Jambes, 4 jours | Banc précédent réutilisé : profil et repères hérités préservés, trois clôtures et un passage récupération sans fausse ligne Journal, double-clic n’avance qu’une fois, reprise et rollback exacts, un seul écrivain. |
| Salle, témoin | Même prescription, une clôture hors ligne, données exactes après retour arrière. |

## Limites / suite du chapitre

Le retour arrière prouve la lecture et la poursuite d’une **séance active** déjà persistée, pas la régénération de nouvelles prescriptions par le stock. Les contrôles 4j et Salle ne constituent pas une nouvelle campagne de résultats sportifs et ne s’additionnent pas au banc A/B pour gonfler la couverture. Profils fictifs uniquement et Chromium émulé. Pas de validation sur iPhone/Android physiques, ni de mesure d’effort, de résultat sportif ou d’historique à plusieurs cycles. L’inventaire tapis/bandes n’a toujours pas de tirage réellement modélisé ; plus de matériels, de profils et de techniques restent à qualifier. Aucun développement d’édition, publication, fusion, modification du lecteur, du Lab ou de Codex.
