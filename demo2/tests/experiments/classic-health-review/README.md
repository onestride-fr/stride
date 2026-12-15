# Lecteur classique de réévaluation, sans biset

Base r240 `078c83c813df43d396d6bcfd073520912c6c78e9` (voir l’historique de la branche pour le SHA source exact). Ce dossier est un brouillon non appliqué à l’HTML public. Le diff `classic-health-review-reader-r240.patch` est calculé sur l’HTML Pages exact ; les longs paragraphes du diff viennent de fonctions HTML minifiées sur une ligne, pas d’une réécriture du Coach.

Le lecteur reconnaît seulement un événement de séance `{reason:'restriction', healthReview:'health_review_required_v1', date:<entier positif>}`. Ni diagnostic, ni texte de santé, ni mouvement, ni écriture de profil. L’événement durable n’expire pas quand la préparation du jour redevient « inconnue ». Le Journal et le bilan restent consultables ; les accès de reprise ne sont plus proposés pour cet arrêt. Un ancien clic initié avant le changement est également bloqué, avec un message neutre. Toute douleur native reconnue auparavant reste reconnue.

```sh
python3 classic-health-review-reader.py SITE/demo2 SORTIE_NEUVE
node classic-health-review-reader.test.cjs SORTIE_NEUVE/index.html
```

Test du lecteur sur les paquets exacts r239 et r240 : événement valide reconnu ; null, ancien format, fatigue, matériel ou événement mal formé ignorés ; aucun de ces cas n’annule une vraie douleur native ou une note d’arrêt déjà bloquante. Sans écriture ni modification des données. Preuve native de bout en bout séparée dans `coach/qa-r240-biset-health-rollback` : vrai SW Chromium, consultation du Journal à J+2, aucune exposition du marqueur, A1 intègre et inchangée, pas de bouton fantôme. L’ancien r239 strictement non corrigé ignore même un marqueur bien formé et peut rouvrir ; le lecteur seul n’est pas une autorisation d’activer un producteur.
