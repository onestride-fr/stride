# Qualité · Sauvegarde compacte réversible (étalon QA, sans produit)
 
Base de la fixture : `9d4c4066d29522d7d5be57b11b41de9ef98636a7`, fichier SHA‑256 `52b5bfd91b51e4f33a4f4f4595216109f4f6ce79f28b988f9021892700308583`. Codec testé : `e85b9c826e36968090adb37cfc5be961deebfbba`, SHA‑256 de `contract.cjs` `819e88a949fa944e622af77f8a95eb1f0be80ba22b14af3f6af1b0052b13d78f`, [recette verte](https://github.com/onestride-fr/stride/actions/runs/50173973306/job/154729098804). Rejeu à partir de cette branche : `node ops/qa/quality-compact-backup/contract.cjs`.
 
## Observations mesurées
 
Le banc historique du pilote r84 montrait que l’ancien format complet dépassait le plafond après 62 séances sur cette fixture : 468 séances donnaient 1 622 351 octets rejetés avant transport. Il omet également certaines données récentes du profil et de la prescription active. Ces constats historiques ne décrivent pas le code de production à cette date sans confirmation séparée.
 
| Séances / mesures | JSON retenu | Gzip | Enveloppe entière |
| --- | ---: | ---: | ---: |
| 24 / 8 | 85 164 | 3 505 | 4 849 |
| 156 / 52 | 541 928 | 14 488 | 19 494 |
| 468 / 156 | 1 622 306 | 39 891 | 53 363 |
| 936 / 312 | 3 243 349 | 77 886 | 104 023 |
| 468 / 156, notes de 714 caractères à forte entropie | — | — | 307 819 (refus) |
 
Mesures UTF‑8 ; plafond étudié : **220 000 octets de sauvegarde sérialisée**, hors requête HTTP englobante. Empreinte des données décompressées 468/156 : `a905985206bc51cf238ebfdebcc7dfdfdd48674f313c3faaa54fb7bd4b2149c3`. La fixture ordinaire est répétitive : aucun nombre d’années ni taux de compression garanti en production.
 
## Contrat évalué
 
* Sans dépendance applicative : gzip, base64 canonique, octets décompressés, SHA‑256, version 1 explicite. Préparation/lecture pures sans stockage, réseau, session, Auth ni fusion. Le SHA vérifie l’intégrité de la représentation, pas son authenticité. 
* Aller-retour exact des champs et types présents dans la fixture, notamment mesures, Journal, charges/assistance, programmes et archives, objectifs et préférences, activité et état de séance active. La séance active n'est qu'un état à examiner ; aucun redémarrage de chrono ni fusion. Deux photos de suivi et l’avatar restent intacts en local et ne sont pas transportés. Les médias locaux connus sont exclus et tout champ photo supplémentaire ou data URI image détecté ailleurs provoque un refus explicite plutôt qu’une suppression silencieuse. Le rattachement local du compte et sa révision ne partent pas.
* Legacy `stride-official-1` : aperçu détaché non mutateur, ne reconstitue ni ne remplace les champs absents. L’ancien profil n’est ni re-sérialisé ni écrasé. Cette lecture n’est **pas** une validation exhaustive des schémas historiques.
* Rejet explicite avant toute possibilité de changement de révision si l’enveloppe dépasse le plafond ; démonstration avec état double simulé et comparaison octet à octet. Bornes du prototype : 8 MiB décompressés, 64 niveaux, 1 000 000 valeurs ; bornage natif du flux à la taille déclarée, version inconnue, gzip/troncature, taille/incohérence et empreinte invalides refusés. Cas UTF‑8 et exact 220 000 accepté par le garde en lecture, 220 001 refusé.
 
## Ce qui reste à prouver
 
Autoriser explicitement la liste des données persistables de l’application avant tout essai navigateur, couvrir toutes les formes réelles de photos et médias, ajouter les variantes propres aux builds réellement livrés et confirmer le plafond de l’enveloppe complète transportée. Mesurer gzip et décompression bornée sur Safari iOS/PWA et un téléphone modeste, avec neutralisation stricte des écritures/conflits et sans lancer de restauration réelle. Puis recette isolée du lecteur d’abord, lecture historique non réécrite, sauvegarde atomique avec révision, état utilisateur « sauvegarde non confirmée » si rejet et jamais un vert anticipé. Cet étalon n’atteste ni Supabase, ni Auth, ni écriture cloud, ni lectures d’app, ni intégration ni publication.