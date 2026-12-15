# Candidat Qualité groupé r241 — QA, pas de publication
Base 51f9e46466c5cfa3ad9dca54df164ea1f3f33fb7 ; comparaison GitHub avec 4d0027c : seulement des chemins Lab, aucune différence Démo. Stock Pages HTML 53a2a860fd3a078ea0996c1ca1527c78611a59ac3b530ce30694dd6486fe3634 et SW 0191a07b45de86ccde05645d4018c5cf5fddd9c3777136614d8d13f9bf6322d5. Candidat unique HTML 318080b88b8a3c72c824779ae66cc02d5d1468c9989f63a50fab9a871a5852e4, SW 7c671ce853a4a8c759dec3f8fd50e35e7440e4900939a372580457ffdc590c22.

Recette : copier physiquement le paquet exact, appliquer `draft.cjs --emit-index` du kit 3909c3f9 après substitution de son SHA HTML r238 par l’empreinte r241 ci-dessus ; appliquer ensuite `stage.py` de cbc3dee à l’HTML résultant. Sur le SW candidat uniquement, `sed -i '1s|stride-demo-current-|stride-demo-current-quality-group-r241-local-only-|' sw.js`. Aucun changement productif ni gate déployé. Les deux écritures sont en bouts séparés de log/reopenSession ; elles ne modifient les références actives qu’après persistance et gardent les autres opérations auxiliaires hors décision de réussite.

- 8/8 commandes Pages exactes : coach-safety, coach-progression, coach-force, coach-force-rotation, coach-complementary-phase sur le paquet ; node --test coach-local-consolidation, coach-resistance-experience, coach-gym-intro sur les tests source.
- Journal depuis la même salle ou une autre (vrai quota Chromium, banc cbc3dee) : archive intacte au refus, repris une fois après retry ; provenance ancienne, programme et voisin intacts.
- Série ordinaire, supplément Hip et calendrier (vrai quota Chromium, banc 435de17) : valeurs conservées, aucune transition, retry persistant sans double série.
- Vrai SW Chromium A→B→A avec bench cache-rehearsal du kit 3909c3f9, cache noms r241 : empreintes correctes, hors ligne, bilan quatre séries / un Journal / +1, état identique au retour. Le rollback natif est effectué après clôture, pas au milieu de Journal→Reprendre.

Les chronos actifs, la douleur, les échecs de clôture, Safari/iPhone, les conflits multi-onglet et le backend sont hors garantie. Aucune admission, aucun main/Lab/Officielle modifié.
