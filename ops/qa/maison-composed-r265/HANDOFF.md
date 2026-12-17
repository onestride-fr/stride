# OneStride Maison r265 · composition exacte et garde PWA

Branche **QA uniquement** `qa/r265-home-composed-pwa`, produit composé local `5960c3c89bfb945165a5a753e2491d63e8df237a`, blob index `6cbc453ec8b37bac34b7e408429c03a842fd9723`. r265 stock exact `aa755d1f867e1552e5397082cbdd9b6f91a4ae11`. [Diff isolé](https://github.com/onestride-fr/stride/compare/aa755d1f867e1552e5397082cbdd9b6f91a4ae11...5960c3c89bfb945165a5a753e2491d63e8df237a). Seul `demo2/index.html` produit et le harnais dans le commit suivant sont modifiés, aucun worker source ou donnée réelle. Le build normal du catalogue produit naturellement deux noms de cache par SHA du shell; aucune variante artificielle du worker ni contournement de cache.

## Ordre et preuves antérieures

1. [Pectoraux/Dos `237c8432`](https://github.com/onestride-fr/stride/blob/eda9b2a366a9b6d429435b94363adbe2f98d165e/ops/qa/maison-paired-goals-r265/HANDOFF.md).
2. [Durée utile `11cd986d`](https://github.com/onestride-fr/stride/blob/b59aa6974a8ac39ef80c6cb24c7e1cac97b20ebc/ops/qa/maison-useful-dose-r265/HANDOFF.md).
3. [Fessiers/Jambes `d45bdb7a`](https://github.com/onestride-fr/stride/blob/10ba3777307555c072aed16ef42366d055fb745d/ops/qa/maison-glutes-legs-r265/HANDOFF.md).

Les trois retouches touchent le même index : jeu de rôles par lieu, choix et calcul des mouvements séparés, même filtre de notices. L'ordre est la **composition fonctionnelle**, pas un cherry-pick qui écrase une branche. Le build obtenu reprend exactement les octets `b8de81dd047267961d0d21392b04da1be9daa0ef339d72c93d228108c0340972` déjà testés pour Fessiers/Jambes chargé, Pecs/Dos et durée utile en composition; stock construit `545a5745e07eddf6997c84c11f811e6539e9d48b200bea4330adfcf77ab5b9fe`. Clés par build : stock `coach-demo2-v1.0.212-r265-catalogue-5-545a5745e07eddf6`, composé `coach-demo2-v1.0.212-r265-catalogue-5-b8de81dd04726796`.

Les matrices de 12 profils ne sont pas rejouées ni ajoutées au chiffre PWA. Cet essai ne concerne que deux chemins de persistance sur profils fictifs, avec deux onglets réouverts et au plus un onglet écrivain. Installer/activer les vrais workers Chromium, anciennes instances `redundant`, coupure locale et contexte Chromium réellement hors ligne, vérification de l’empreinte des navigations servies par SW ; aucun accès distant aux profils/endpoints. Émulation mobile seulement, pas appareil physique ni iOS/PWA installée.

## Résultat PWA : 2/2

Harnais `4d8e12500d1c8a7a7cd88381ec5e55b6f28f3b01` et [run complet 49954123714](https://github.com/onestride-fr/stride/actions/runs/49954123714).

- [Maison chargé 4 jours](https://github.com/onestride-fr/stride/actions/runs/49954123714/job/153972987123) : programme r265 ancien, première clôture stock puis un vrai effort enregistré dans sa deuxième séance. Mise à jour en gardant cette séance ouverte : plan/doses/Journal/stockage et prochaine prescription de cet ancien programme exacts à données identiques, reprise et fin hors ligne. Profil ancien conservé tel quel tandis qu'un second profil fictif crée un programme neuf et clôture deux séances. Troisième créneau : double clic réel sur « Passer cette récupération », un seul avancement du programme, index des passages `[2]` et aucun écrit Journal. Quatrième créneau : aperçu compatible et doses de soutien, vraie série enregistrée, réouverture active, rollback puis retour au candidat. À travers chaque transition et les ouvertures de l'onglet observateur, ancien profil et état sérialisé actifs inchangés. Reprise et clôture finale : trois séances au Journal, une récupération passée, quatre créneaux effectués/passés sans doublon. 308 échecs HTTP volontaires de l’origine.
- [Salle](https://github.com/onestride-fr/stride/actions/runs/49954123714/job/153972986747) : aperçu prescrit exact stock/candidat, aucune stratégie Maison introduite, lancement et clôture hors ligne, retour r265 avec état du profil octet-identique et un seul Journal. 291 échecs HTTP volontaires de l’origine. Ces compteurs ne sont ni des séances ni des tests métier.

## Hors périmètre

Non testé : deux écrivains concurrents, synchronisation distante, vrai téléphone, remise automatique à niveau d’un programme existant, formes de rollback depuis d’autres versions, chapitre 16. L’ancien lecteur restaure les données testées et ne réinterprète pas les marches futures d’un nouveau cycle : PWA ne signifie pas migration rétroactive. Aucun transfert, déploiement, fusion, modification du Lab ou de l’Officielle.
