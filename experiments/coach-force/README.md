# Pilote non publié : deux expos distinctes d’un repère Force
Objectif : tester une ondulation minimale chez un adulte expérimenté, déjà en répartition haut/bas avec deux expositions comparables sur le même appareil. Une exposition de force et une exposition de consolidation technique ; conserver les séries et les mouvements repères, sans imposer une augmentation de charge ni copier une semaine TSE. L’option reste désactivée pour les séances isolées et anciennes. Les programmes sans la préférence restent tels quels. L’aperçu indique ce qui est un exemple et ce qui est décidé avec des données actuelles.

La revue systématique de Moesgaard et al., 2022 (https://pubmed.ncbi.nlm.nih.gov/35044672/) rapporte un avantage moyen en force maximale à volume égal, avec signal pour la variation chez des personnes entraînées, sans différence démontrée d’hypertrophie. Elle ne démontre ni les fourchettes de ce pilote ni un résultat individuel. Les phases TSE au-delà de celles filmées ne fournissent aucune donnée. Les plafonds du pilote sont des choix produit à tester, pas des seuils médicaux.

## Critères proposés
1. Programmes nouveaux du pilote uniquement, objectif Force principal, 4 jours déjà choisis, niveau Expérimenté. Priorité aux garde-fous précédents et à la durée.
2. Repère = le même appareil confirmé dans le programme, à la même salle et avec la même unité de reps. Pas d’équivalence silencieuse, pas de réutilisation d’une assistance, pas de validation depuis séance ponctuelle ou partagée.
3. En début de cycle, aucun contraste forcé. Plus tard : autoriser un contraste modeste (séance repère 5–7, consolidation 8–10 au maximum) seulement après deux expositions comparables bien tolérées, intégrées au bon cycle. Pas de hausse de nombre de séries au titre du pilote.
4. Si le feedback se détériore, nouveau signal de santé, matériel incertain, contexte d’épreuve, chevauchement avec un effort déclaré difficile ou écart de durée, conserver le comportement standard ; en aucun cas il ne faut ignorer un signal ultérieur sous prétexte qu’il provient de l’autre rôle.
5. Les conseils de charge doivent comparer le bon rôle et garder le garde de prudence global ; jamais deux séries de repères artificiellement comparables si le rôle est inconnu, la dose différente ou le journal incomplet.
6. Valider notamment 4/8/12 semaines, progression/stagnation/régression, courte durée, autre salle, autres niveaux, historique inconnu, programme mis à jour et reprise d’une séance existante. Pas de publication avant aperçu/lancement/réouverture et validation indépendante du journal.

## 14 décembre, 15 h 20 Paris : répétition intégrée, **non publiée**
Base source : Démo 1.0.163 r216 (commit 3856ad53419fb0c2e7299ef646940d4bcbb9a2cc), Coach 0.3.113.
L'essai intervient après allocation normale, dans le vrai `strideSeriesBudget`, et propage le rôle
dans la prescription. Interrupteur de banc seulement (aucun bouton ni initialisation utilisateur).
Un seul repère commun aux deux séances, station déclarée présente, trois séries identiques,
temps supplémentaire d'une minute réservé si nécessaire. Sur le premier jour technique, aucune
charge héritée du jour force ; un repère de charge n'est rappelé qu'à rôle, cycle, salle et série
identiques, si l'exposition récente est complète et bien tolérée. Conseils de hausse désactivés
sur la dose expérimentale. Le relâchement des critères de sécurité ne fait pas partie du chantier.

Banc isolé : `chromium-integrated.cjs` (243 trajectoires, 6 912 créneaux, deux calculs chacun),
`probe.cjs` (transition force → technique réelle puis refus avec effort interrompu, restriction,
séance déjà ouverte, aperçu futur et poste non confirmé ; contrôle de mémoire de charge).
Le premier passage intégré montrait des retours au standard sur plusieurs cycles de 60 et 90 min :
un jour force seul n'est pas une périodisation réussie. La deuxième passe compare les mêmes rôles
avec fatigue simulée, sans neutraliser l'interrupteur ; aucun rôle ajouté pendant `hardFatigue`.
Certains jours après récupération restent éligibles, ce n'est pas un cycle « sans fatigue ».
Le produit ne doit pas montrer deux fois le même rôle expérimental d'affilée.

Avant toute proposition de publication : prévoir l'éligibilité des deux séances de la semaine
sans deviner le prochain historique ni changer le mouvement, caractériser le retour au standard à
60/90 minutes ; compléter le parcours actuel d'aperçu, lancement, remplacement, journal et reprise.
Le poste, le nombre de séries et le repos restent inchangés quand le rôle s'applique.
Les chiffres sont des décisions sur profils synthétiques, aucune mesure physiologique ou certification.
