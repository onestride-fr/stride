# CH15 Pompes — variantes vérifiées et repli Salle sur sangles à poste confirmé

**Candidat CH15 indépendant, testé et non publié.** Démo 1.0.212 r265 : GitHub main porte le même blob index que `aa755d1f867e1552e5397082cbdd9b6f91a4ae11`, publication vérifiée [49882389581](https://github.com/onestride-fr/stride/actions/runs/49882389581). Seul candidat produit `194a83c6031860d8a90a6389c7b7d154ed3b6521`, un petit delta de planification dans `demo2/index.html`, SHA256 `4936b2186e0279dd1191ddb946d0f733e0522b2de92c006d8a201d37455a5563`. Aucun changement de catalogue, activité, lecteur, sauvegarde, profil réel, Lab ou édition publique. Copie d’illustration : aucune.

### Cartographie, sans nouveaux visuels

| Mouvement demandé | Catalogue et illustration approuvée r265 | Parcours natif réellement observé |
| --- | --- | --- |
| Pompes classiques au sol | Aucune entrée active ni planche dans les 4 manifestes Démo examinés. L’identifiant `pushup` répertorie des **poignées** dans l’inventaire, pas un exercice. | Jamais proposées ; non activées. |
| Pompes sur les genoux | Pas de fiche active ni de planche approuvée publiée sous ces variantes. | Jamais proposées ; non activées. |
| Pompes inclinées sur banc | Pas de fiche active ni de planche approuvée publiée. `incline` est le développé incliné à la machine, pas une pompe. | Jamais proposées ; non activées. |
| Pompes au mur `strideWallPush` | Catalogue actif ; atlas + 5 packs, deux positions. | Maison sans équipement confirmé : prescrites dans la séance pectoraux avec variante adaptée. |
| Pompes TRX `trxpress` | Catalogue actif ; atlas + 5 packs, deux positions. | Maison avec sangles déclarées ; Salle si presse déclarée absente ou, avec ce candidat et sous conditions, si elle n’est que présumée et l’ancrage TRX est confirmé. |
| `wallpress` | Développé Wall Ball sans lancer ; famille poussée verticale. Même si des illustrations existent, ce n’est pas une pompe. | Ne sert pas de substitut dans le lot. |

`atlas-contract.cjs` contrôle les déclarations, les deux positions et les fichiers locaux WebP des 3 entrées existantes (15 sources distinctes). Aucun avis ou fichier en attente dans le Lab n’a été modifié. Le brouillon des trois mouvements manquants reste suspendu à des fiches fiables et à leurs vrais visuels approuvés, en respectant la priorité des illustrations existantes.

### Défaut corrigé et preuves

[Stock natif 49919220175](https://github.com/onestride-fr/stride/actions/runs/49919220175) : à 2×45, Régulier familier, Pectoraux + Renforcement global, la presse simplement présumée est prise deux fois malgré l’ancrage des sangles confirmé. Une presse confirmée est un bon repère ; aucun changement dans ce cas. En cas de restriction poussée, aucune presse ni pompe n’est admise. Le stock peut également proposer des sangles présumées si la presse est absente : ce cas témoin reste inchangé, ce lot ne traite pas toutes les présomptions de poste.

Le candidat remplace uniquement la poussée horizontale sur presse non confirmée et jamais utilisée avec succès dans ce lieu, sans autre poste pectoral confirmé, usage TRX illustré confirmé, mêmes rôles, sécurité et budget ; les séries sont calculées avec les règles de l’exercice, sans relancer le programme, transférer la charge de la machine ou remplir le temps dégagé. Le Coach précise le remplacement et rappelle de vérifier l’ancrage. [Prototype 49919535057](https://github.com/onestride-fr/stride/actions/runs/49919535057) non retenu : retour au Chest Press à partir de la seconde semaine si le dosage identique d’un autre appareil est exigé.

[Final A/B natif 49919889740](https://github.com/onestride-fr/stride/actions/runs/49919889740) : 3/3 jobs. Sur huit semaines complètes, **16 clôtures par bras, TRX confirmé 0/16 → 16/16**. Les 64 exercices conservés ont mêmes séries/répétitions/repos/durée/intensité ; un seul motif de conseil historique passe de retour au repère à maintien, sans changement d’action. Les 48 séries TRX ne reprennent ni les charges ni la dose haute de la presse (52 séries dans le stock). Temps proposé 40 min, contre 40–42 min stock. Les six témoins, quatre Salle et deux Maison, **12 clôtures et six reprises par bras** : plans et doses strictement identiques. Aucun test de progression physiologique.

Banc natif réutilisable : catalogue et provenance des visuels multi-familles (poussées, tirages, jambes, gainage), sélection des objectifs et jours, vrai Aperçu Parcours → lancement et validation, reprise avec état sérialisé inchangé, Journal et annulation. Tests existants Safety/REC-001/RESET-001/BONUS-001 verts. Le code n’empêche jamais d’entraîner les autres groupes lorsque la poussée est restreinte. Chromium seulement, pas de PWA hors ligne ni téléphone réel. Les ancres du delta sont uniques sur r265, CH15 Dos / charnière et Guide connus ; leur intégration conjointe reste à valider par GPT.

[Final mise à jour d’un programme commencé 49920175631](https://github.com/onestride-fr/stride/actions/runs/49920175631) : 1/1. Après la première semaine stock, la seconde charge le candidat sur la même origine ; profil/programme/Journal inchangés au passage, **quatre clôtures par bras et quatre plans strictement identiques**, avec le Chest Press repère maintenu. Le contrat des 15 fichiers WebP est vert à cette même empreinte. Les pompes classiques, genoux ou sur banc restent hors du lot.
