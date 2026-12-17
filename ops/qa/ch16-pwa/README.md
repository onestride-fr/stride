# Chapitre 16 · Admission PWA · HOLD

**Ne pas publier.** Un onglet r265 resté ouvert peut supprimer une série validée, annuler un redémarrage ou effacer une clôture. Les deux anciens modules de sauvegarde perdent des informations. Le lecteur compatible doit précéder l’activation. Voir le [contrat transmis à GPT et Codex 2](GPT.md).

## Résultat sur Démo r265

[Trace Chromium de la Démo reconstruite localement](demo.jsonl) et [contre-épreuve sur sources Git](source.jsonl). Les mêmes six scénarios ont produit les mêmes constats. Chaque trace contient 12 changements de contrôleur vérifiés avec rechargement hors ligne. Les lignes ci-dessous concernent demo.jsonl.

| Lignes | Parcours | Constat |
|---|---|---|
| 4–9 | Rupture du téléchargement obligatoire du manifeste | Le nouveau worker devient redundant. L’ancien reste disponible hors ligne. Le nouvel essai connecté réussit et conserve plan, compteur, séries et historique. |
| 10–16 | Repos et redémarrage | r265 garde une série choisie en mémoire. Le candidat ajoute cablefly sans décaler le repos, interrompt, reprend et redémarre avec le plan original et zéro série. « Reprendre maintenant » dans le vieil onglet rétablit une série et porte la prescription à quatre. **HOLD** |
| 17–21 | BONUS en fin de séance | Le candidat clôture. Le Journal passe de 2 à 3 entrées. « Ajouter une série » dans l’onglet r265 ramène le Journal à 2 et rouvre la séance. **HOLD** |
| 22–34 | Association déplacée et ancien onglet au repos | Après A1 à 8 kg, le candidat valide B1 à 6 kg. L’ancien onglet termine son repos et réécrit les séries d’avant B1. **HOLD** |
| 35–46 | Retour réel à r265 avec écriture | r265 conserve les données à l’ouverture, puis traite le curl à 6 kg comme une série ordinaire. Le retour au candidat ne reconstitue pas la relation B. **HOLD** |
| 47–64 | Retour à r265 sans écriture de série, puis candidat avec deux onglets | Plan, compteurs, charge et historique identiques après retour. La tentative concurrente à 10 kg ne remplace pas B1 à 6 kg. Rechargement puis A2/B2 et A3/B3 à 8 kg. Les deux précédentes séances sont inchangées. Une seule nouvelle entrée persiste, avec les mentions Superset A et B. |

Dans les essais avec ancien onglet, le tuple `sameDocument_controllerChange_reader_online` vérifie le même document, la réception du changement de contrôleur, l’absence du lecteur d’association et la coupure réseau. Le [témoin A/B](witness.cjs) recopie les octets du profil sous une clé QA avant l’écriture périmée. La clé partagée change et la copie demeure intacte. Cette copie n’est ni lue par l’application ni synchronisée. Elle ne prouve aucune protection d’un lecteur actif. Aucun changement commun ni pont intégré.

## Sauvegarde, distincte du stockage de séance

Le [test de contrat](contract.cjs) exécute les modules Git exacts sans transport. La ligne 26 reprend la séance générée par le banc. Le tuple contient movedFrom, afterIndex, setNumber, côté, partenaire, compteur de A et kg. Le curl marteau passe de l’indice 6 après le développé épaules à l’indice 4 (base zéro).

| Relecture après réécriture | Indices | Rang, côté, partenaire, compteur | Charge |
|---|---|---|---|
| Candidat 121894ca | 6 et 4 | 1, A, hammercurl, 1 | 8 kg |
| Base 03a5e253 | perdus | conservés | 8 kg |
| Démo r265 | perdus | perdus | 8 kg |

Les trois lecteurs refusent l’enveloppe expérimentale stride-demo-2. L’original non modifié reste relisible. [Cas minimal indépendant](format.jsonl) avec indices 2 et 0. Une enveloppe seule ne protège pas les écritures intégrales dans localStorage. La récupération exige la copie originale. Aucun indice supprimé n’est deviné.

## Traçabilité

- Branche de travail `coach/ch16-pwa-transition`. Référence CH16 `121894ca7ab66c1a539ff76697113ebc8abd8d5a`, arbre demo2 `2266a5e3c54f6795d2816b64aee32e7d83453523`. Aucun changement applicatif. Les [27 parcours déjà prouvés](parcours-121894ca.jsonl) sont repris octet pour octet et contrôlés, sans relance. Ils concernent la référence de revue.
- Le code r265 de `9f7057f4f6597e81bb0106a994381f3a43bf727c`, celui du contrôle BONUS `aa755d1f867e1552e5397082cbdd9b6f91a4ae11` et celui de `92766b1f4698a16b9ef304b2e984605d3f90841e` partagent l’arbre demo2 `223da09c2ade566ad12cf4a301fc9bbbbc0beeea`. Le catalogue et le préfixe de cache sont préparés dans un répertoire temporaire selon le workflow Pages. Le SHA-256 du HTML r265 obtenu est `545a5745e07eddf6997c84c11f811e6539e9d48b200bea4330adfcf77ab5b9fe`. Le candidat reste la révision r264 avec CH16. Le banc ne construit aucune fusion r265 + CH16.
- [Banc PWA](pwa.cjs) sur Chromium Linux 156.0.8078.79, Playwright 1.62.1 et Node 24.22.3. Origine HTTP locale unique par exécution, stockage partagé entre onglets du même contexte, profils fictifs et aucun backend. Le serveur change de répertoire Git lors de la navigation. registration.update demande une vérification immédiate. Le banc attend explicitement le contrôleur, l’activation et le cache attendu avant de couper le réseau côté navigateur et serveur. Il compare le corps de la navigation hors ligne et le lecteur chargé. Le premier essai interrompu acceptait trop tôt une promesse de contrôle des caches. La boucle actuelle attend sa valeur résolue.
- Les associations utilisent la création Maison ponctuelle du banc précédent. Les essais repos et BONUS utilisent deux exercices programmés fictifs. Des commandes et des fins de chrono sont accélérées dans la page. Les [contrôles Node REC-001, RESET-001 et BONUS-001](policies.txt) restent verts dans leur périmètre. Ils ne lèvent pas le HOLD multi-onglets.

## Reproduction sans publication

Depuis la racine du dépôt avec les trois objets Git indiqués dans contract.cjs, Python 3, tar, Node, Chromium et Playwright disponibles. En clone peu profond, récupérer au besoin les objets par SHA en lecture seule. Le contrôle des preuves ne lance pas de navigateur.

```sh
node ops/qa/ch16-pwa/verify.cjs
node ops/qa/ch16-pwa/contract.cjs
CHROME_BIN=/usr/bin/chromium node ops/qa/ch16-pwa/pwa.cjs
QA_RAW=1 CHROME_BIN=/usr/bin/chromium node ops/qa/ch16-pwa/pwa.cjs
```

Le banc PWA et l’audit des preuves terminent avec le code **2 pour HOLD**. Une assertion en échec produit le code 1 et requiert une nouvelle analyse. Le cas minimal de format retourne 0 quand il reproduit la perte attendue. Aucune commande ne vaut décision d’admission. Pour isoler un parcours, passer cut, rest, bonus, stale, write ou clean au banc PWA.

## Recette physique restante

Sur appareils de recette et profils fictifs seulement, installer le lecteur de transition sur une origine dédiée après validation indépendante. Garder un onglet antérieur au repos et un autre en fin de séance. Refaire les scénarios du tableau en PWA installée, avec mise en arrière-plan, verrouillage, mode avion, fermeture forcée et réouverture. Relever OS, navigateur, cache actif, révisions et Journal avant et après chaque écriture. Vérifier séparément la résolution des conflits entre appareils et le repli sur le lecteur compatible. Un onglet hérité ne doit pouvoir ni remplacer les données actives ni ressusciter une tentative. Aucun téléphone physique, application native, compte réel ou déploiement n’a été utilisé ici.
