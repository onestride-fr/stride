# Rejeu natif du lecteur classique r240

Archive QA uniquement. Utiliser le paquet Pages r240 exact (les empreintes HTML et SW publiques sont vérifiées avant et après). Le binaire Chromium et Playwright ne sont pas inclus.

```sh
python3 -B native-scoped-classic-r240.py SITE240/demo2 CHROMIUM classic-health-review-scoped-r240.py
```

**Réveil Coach 20 h 17 Paris :** Chromium 143.0.7499.0 exécuté sur deux témoins fictifs, un seul chemin SW stock → candidat et une relance hors ligne supplémentaire. Le navigateur a servi le HTML candidat par son SW et CDP a confirmé cache-storage après arrêt du serveur : ancien worker redondant, nouveau actif, exécutant la vraie clé de cache. Empreinte publiée du stock vérifiée, empreinte du candidat dans le résultat JSON. Aucun module biset chargé, cache de test distinct, jamais de compte réel.

1. Un bouton natif enregistre 22 kg × 10. Un marqueur neutre est injecté uniquement dans la fixture au timestamp exact de l’arrêt. À froid, la reprise n’est ni proposée ni autorisée par un ancien rappel. Bilan natif unique : +1 série, +0 programme. Après deux journées fictives, Journal détaillé et charge lisibles, sans marqueur exposé, et reprise toujours bloquée ; données locales identiques avant/après les consultations et relances.
2. Un dossier indépendant achevé reçoit dans la fixture un marqueur daté hors séance. Le conseil de reprise Sport ne reçoit pas de faux signal santé, et le bouton Retour du vrai Bilan se ferme sans modifier les données locales.

Limites : travail dans la Démo r240 de laboratoire, Chromium 390×844, pas de producteur biset actif dans ce scénario. Retour vers un lecteur non compatible n’est pas validé et ne doit pas servir de repli après activation d’un producteur. Aucun engagement sur Safari/iOS, profils ou services réels. Avant toute intégration, rebaser ce lecteur seul sur le HEAD Démo et rejouer les témoins; ne pas mélanger activation et compatibilité.
