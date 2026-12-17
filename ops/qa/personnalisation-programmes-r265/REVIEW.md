# Contre-recette indépendante — Codex 2, programmes personnalisés

**Dépôt / branche QA :** `qa/r265-personnalisation-programmes-contre-recette`. Aucun code produit, lecteur, bibliothèque, fichier de version ou service officiel modifié.

- Arbre candidat exact `ecb4e52ac05e75fb7e0e812cd189366395ae2cee` ; le scénario vérifie que HTML, service worker et module sont identiques au dernier code `5352d1c9e66b4fda5fdbe1bc2f89aab2b1e06604`. Cet arbre reste **basé sur r264** ; le test de passage r265 ne vaut pas rebase ni intégration.
- Stock exact `aa755d1f867e1552e5397082cbdd9b6f91a4ae11`, 1.0.212 r265 ; véritable arbre Git et build standard de cette version. Les deux arbres sont construits séparément, sans recouvrement de ressources, et servis alternativement sur une même origine locale. Aucun nom de cache ni service worker ad hoc dans le test.
- Test Chromium local en forme mobile portrait / paysage, seulement profils synthétiques, origine réellement arrêtée et Chromium placé hors ligne. Aucun backend partagé, appareil physique ou test entre appareils.

## Parcours indépendant

[Recette GitHub verte 49978487357](https://github.com/onestride-fr/stride/actions/runs/49978487357/job/154053605522), workflow `f43ba5cda77ce13578306937a492ecc12423244a` (un parcours ciblé). Les premiers essais QA s’arrêtaient sur les dépendances de compilation, l’attente du service worker ou la fermeture de la fenêtre d’édition après une course : aucune modification produit n’a été nécessaire.

1. **Versioning réel.** Semaine 1 terminée à 16 kg ; créneau et date de départ verrouillés. Semaine 2 éditée de 22 à 25 kg, ajout d’une semaine Maison distincte et phases conservées. Un échec de quota sur le premier enregistrement conserve le brouillon et permet le réessai. Le Journal de semaine 1 ne change pas et la version précédente est conservée.
2. **Deux onglets modernes.** Un enregistrement périmé est refusé sans changer les octets déjà enregistrés. Deux sauvegardes concurrentes sur une même version produisent exactement une version 3, deux archives, un conflit visible et un brouillon perdant conservé. Durant l’effort, une deuxième demande d’accès au lecteur est refusée sans écrire.
3. **Reprise et retour réel.** Une série de semaine 2 (25 kg × 8) est enregistrée dans un bilan partiel. Parcours reste à 1/3 et propose exactement deux séries restantes. Après en avoir fait une, la séance active, le Journal, le programme Coach, les mesures fictives et le profil voisin sont comparés octet pour octet lors de l’aller-retour candidate → r265 → candidate. La réouverture hors ligne revient sur la deuxième série restante sans changer la charge, les répétitions ou la première série déjà sauvée. La clôture ajoute une seule ligne de reprise contenant précisément deux séries à 25 kg × 8 et préserve la ligne partielle d’une série et le premier bilan. Le programme personnalisé passe à 2/3 uniquement à la clôture ; le programme Coach reste à 0.
4. **Cache et retrait du module.** Les trois bascules désactivent l’ancien worker (`redundant`), avec un seul cache d’application actif à la fois. Le module est présent et servi sous le candidat avant/après ; il n’est ni chargé, ni dans le cache, ni récupérable hors ligne sous r265. Contrôle HTTP de la coupure, réponses navigations servies par le worker et empreintes vérifiées.

| Paquet | Clé d’application compilée | SHA-256 HTML |
|---|---|---|
| Stock r265 | `coach-demo2-v1.0.212-r265-catalogue-5-545a5745e07eddf6` | `545a5745e07eddf6997c84c11f811e6539e9d48b200bea4330adfcf77ab5b9fe` |
| Candidat | `coach-demo2-v1.0.211-r264-catalogue-5-e1bdfa869b151812` | `e1bdfa869b1518121c8ff09828f61a6e4ea405b99e5895023be17d5115ec919e` |

SHA-256 du module candidat : `778ae646053cc1ed7fc231735a67245ad239ed5a44cc5f7175b8f48e74feebb9`. Le constructeur standard génère les clés ci-dessus à partir de la version et de l’empreinte HTML ; ce n’est pas un changement du worker produit.

### Ce que cette preuve ne garantit pas

Le retour r265 avec le programme personnalisé actif est **en lecture seule**. Le stock ne sait ni régénérer, ni reprendre, ni modifier ce plan avec les fonctionnalités du candidat ; le test n’invoque aucune écriture dans un onglet ancien. La reprise de l’effort et la clôture se font **après retour candidat**. Les deux onglets modernes exercés appartiennent à la même origine et au même contexte de stockage Chromium ; ceci n’atteste ni un autre navigateur sans Web Locks ni un autre appareil.

Ne pas confondre cette limite de rétrocompatibilité Personnalisation avec le HOLD distinct du chapitre 16 sur un ancien écrivain. Il n’a pas été testé, contourné ni résolu ici. Aucun résultat ne valide une cohabitation multi-écrivains entre anciens et nouveaux lecteurs, un port des deux lots dans une même Démo, ni une publication.
