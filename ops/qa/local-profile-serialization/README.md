# Qualité : preuve locale d’admission, deux écrivains

**HOLD pour publication.** Démonstrateur uniquement, construit après la [preuve r265 de l’écriture intercalée](https://github.com/onestride-fr/stride/actions/runs/49941091246). Ni code OneStride chargé/modifié, ni données/migration, ni Supabase, ni profils réels. Le serveur local n’expose que la maquette. [Exécution Chromium vérifiée](https://github.com/onestride-fr/stride/actions/runs/49941428253/job/153930197697) sur le banc `e867acbddb1dbf45b10ef24d2302847c014eb271`.

## Ce qui a été démontré
L’app r265 stocke plusieurs profils dans un même conteneur. Un verrou séparé par profil n’empêche donc pas deux réécritures du **même conteneur**. La maquette prend un verrou Web Locks unique par conteneur/origine et compare la révision du profil **dans** le verrou ; elle reconstruit uniquement le profil concerné à partir du conteneur fraîchement lu. Un second onglet coopératif est observé réellement en attente dans le navigateur, sans atteindre sa section critique ni écrire avant la libération. Chaque résultat est relu après rechargement.

| Cas natif (Chrome 158, deux onglets) | Résultat |
|---|---|
| Même profil, deux validations basées sur révision 5 | A seul écrit (6, 3 séries), B refuse l’ancienne révision; pas de doublon. |
| Profils distincts mais même conteneur | B attend, relit la nouvelle copie, préserve la modification d’A et écrit son profil (les deux changements persistent). |
| Abandon de l’attente | AbortController avant admission; aucun changement ni reprise silencieuse de B. |
| Onglet A fermé pendant l’attente du geste avant écriture | B obtient le verrou et écrit seul; pas de commit fantôme d’A. |
| Refus de stockage simulé | Aucun état écrit, le verrou est libéré, tentative indépendante sur l’état initial possible. |
| API indisponible simulée | Échec explicite avant modification; pas de repli vers une écriture non protégée dans la maquette. |
| Ancien écrivain sans verrou | B écrit réellement au stockage pendant qu’A est en section critique; A écrase cette écriture. **Hors garantie.** |

La pause en section critique sert exclusivement à rendre l’ordre des opérations déterministe. Aucun réseau ni écran d’entraînement ne s’exécute dans cette maquette. Aucun résultat pour Safari iPhone/PWA, Android physique, appareil distinct ou collisions entre origines. Le délai de test concerne seulement l’attente du verrou, pas une échéance garantie dans un onglet mis en arrière-plan.

## Critères du pont lecteur (coordination Codex 1/2)
1. **Avant activation**, inventaire des points qui écrivent le conteneur : lecteur série/repos, BONUS, RESET, bilan, profils, import/restauration, et application d’une réponse de synchronisation. Chaque chemin doit participer à la même admission. Lecture et contrôle de révision/copie dans la section protégée, puis publication mémoire/interface seulement après persistance réussie. Ne pas verrouiller autour d’un dialogue, appel réseau ou minuteur.
2. **Reader-first** : Identifier le contrat par build et faire une période de validation compatible avant tout changement d’état durable. Un ancien onglet déjà ouvert ou hors ligne peut ne jamais recevoir un message de service worker : ni diffusion, ni notification de rechargement, ni nouveau verrou ne le bloquent automatiquement. Pas d’activation tant qu’un ancien écrivain peut modifier la même clé canonique sans y participer. Une éventuelle migration vers un autre stockage nécessite une recette distincte et un plan de repli sans réintroduire l’ancien écrivain sur le nouveau canonique.
3. **Vrai banc PWA avant admission** : onglet déjà ouvert, cache ancien hors ligne, reboot/reprise, perte de réseau, refus quota et absence d’API, profils voisins, annulation et retour ancien. Le message en cas de refus doit expliquer si l’utilisateur peut recharger ou retenter ; ne jamais présenter une séance comme enregistrée si l’écriture n’a pas abouti. Une alternative transactionnelle à évaluer si l’API n’est pas disponible sur les appareils soutenus.
4. **Limite architecture** : aucune revendication multiappareil. L’orchestration fonctionnelle Coach, CH16 et Personnalisation ne change pas ; documenter les hooks d’intégration plutôt que réécrire leurs lecteurs.
