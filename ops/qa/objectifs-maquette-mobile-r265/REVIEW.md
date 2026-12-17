# OneStride — maquette mobile Objectifs

Maquette pour décider du parcours **avant** toute intégration, ni nouvelle page publiée ni modification produit. Le script `prototype.js` est injecté **seulement** dans Chromium par la recette isolée. Il utilise les composants, feuilles de style, vrais champs et aperçu du stock Démo r265 `aa755d1f867e1552e5397082cbdd9b6f91a4ae11`. Il ne remplace pas l’accueil, le lecteur ou l’assistant d’onboarding.

## Parcours à essayer

- Objectifs s’ouvre à la demande. Entrées Coach et Autonomie séparées ; aucune action de création autonome ne s’affiche sur r265 sans le module validé et publié. Muscu / Fitness est active ; Calisthénie annoncée, pas cliquable.
- Un programme existant affiche un résumé et « Modifier mes objectifs ». Un seul objectif peut être modifié dans le brouillon puis comparé, sans repasser par l’organisation ou rechanger niveau/participation sportive/contraintes. Le bouton Annuler revient au résumé. Une séance réellement active exclut les actions de changement.
- Sans programme, trois étapes : but/priorités (texte facultatif, suggestion locale, choix confirmés), organisation (lieu actuel, rythme, jours facultatifs, durée, profil lu sans ressaisie), aperçu (calcul natif, semaine type, comparaison début/milieu/fin quand disponible). Les jours en désaccord avec la fréquence reviennent en correction, sans bloquer ni écrire ailleurs. Les alternatives avancées du moteur restent discrètes et les valeurs existantes sont conservées. Le lieu montré n’est pas modifiable depuis cette maquette ; le rattachement de la configuration native est à décider lors de l’intégration, sans nouvelle gestion d’inventaire.
- Séance ponctuelle renvoie au vrai dialogue, sans refaire le partage ni les validations du stock. La maquette ne simule aucune invitation ou acceptation. « Terminer l’essai » n’enregistre rien, par conception ; pas de promesse de recalcul appliqué ni d’action effective.
- Profil : âge, expérience muscu, activité sportive et habitudes restent des attributs du profil. Ce prototype ne rajoute pas de champ au modèle et n'implémente pas CH14, l’ergonomie du lecteur, le partage ou le Coach.

## Provenance

Officielle exacte **1.2.24 r84** : `b44031f754b72bc3fda6f144249f31b7c38908be`, dépôt séparé `onestride-fr/onestride-officiel`, arbre source `807ae0648d5354d0847ab6acbc5de8fda3dacfd0` avant assemblage. Les neuf blocs du workflow avant publication reconstruisent les octets identiques : index SHA-256 `fc20a7d641371ab516fd2921f2186ac3d77903fd8e6a5a96b1709af0c4d6aee2`, SW `66a628dba40a95640052e35613403e64131efcfc31fb9afd2b9307b3c1924f58`. Pas de réinterprétation du code brut comme release déployée.

## Comparaison constatée dans Chromium

| Point | Démo 1.0.212 r265 | Officielle 1.2.24 r84 |
|---|---|---|
| 20 contrôles de base | Texte, priorité/complément, fréquence, niveau, 3 exclusions de zones, 6 exclusions de mouvements, état de reprise, sports/discipline/fréquence, objectif daté. | Les mêmes identifiants de contrôle, réorganisés en objectif, semaine, point de départ et compréhension du Coach. |
| Aperçu | Mode standard + pilote facultatif avec durée, propositions de rythme et détail selon patrimoine Démo. | Mise en page à sections, checkpoints début/milieu/fin compatibles avec le moteur Officielle, pas le pilote Démo. |
| Séance ponctuelle / partage | Route native, fonctions Accueil et Journal de partage présentes. | Route native et fonctions partage conservées. |
| Autonomie / Calisthénie | Pas de module Autonomie détecté sur l’exact r265 ; Calisthénie non proposée dans la maquette. | Pas de module Autonomie détecté. |

[Recette réussie 50119188080](https://github.com/onestride-fr/stride/actions/runs/50119188080/job/154536474607) · [Captures PNG portrait et paysage](https://github.com/onestride-fr/stride/actions/runs/50119188080/artifacts/17145423031) (pièces de test, rétention 7 jours). Code maquette `0f45ac3ed86c22228ef6f60b5de4a839b0d576f4` et banc `896ed750a556c8237c343453f6a49f6105ec5c3f`. Séance ponctuelle native atteinte, incohérence 2 séances/3 jours expliquée, aperçu réel « Bas du corps · priorité → Haut du corps → Bas du corps · complément », modification ciblée et annulation dans les deux orientations, réouverture sans écriture, garde séance active. Browser headless avec profil fictif ; aucun déploiement.

## Ce que ce dossier n’atteste pas

Aucun appareil physique, aucun engagement de publication, aucune donnée réelle, aucun envoi de séance, aucune migration ni simulation de cache des éditions. Une intégration nécessitera la revue GPT sur le bon composé et la recette utilisateur avant publication.
