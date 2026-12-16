# Coach Salle · chapitre 15 — Couverture des mouvements fondamentaux

**Candidat indépendant pour revue, non publié.** Base Démo r265 `aa755d1f867e1552e5397082cbdd9b6f91a4ae11`. Branche `coach/salle-ch15-fundamental-coverage-r265`, code `9996f86d350f72709d3649e6baf8e92f5b899c1b`, HTML Git `ecdda570c90b829db28ba3b05e7053e06de5513d`. Un seul fichier produit : `demo2/index.html`, sans réécriture des programmes enregistrés, des séances actives, du Journal ou des actifs d’illustration. Ni CH16, ni lecteur, ni Lab, ni Officielle.

### Diagnostic ci-dessus prouvé sur l’application

[Stock r265, 49903216875](https://github.com/onestride-fr/stride/actions/runs/49903216875) : **24 identifiants ciblés sur quatre profils fictifs**, **22 séances véritablement ouvertes, simulées et clôturées dans Chromium**. La matrice distingue catalogue actif, sécurité/éligibilité, confirmation d’inventaire, présence d’un média et sélection réelle :

| Profil | Actifs sur 24 | Éligibles | Éligibles et confirmés | Clôtures |
| --- | ---: | ---: | ---: | ---: |
| Renforcement global Expérimenté, 90 min, 4 créneaux | 20 | 18 | 16 | 8 |
| Renforcement global Régulier, 60 min, 4 créneaux | 20 | 18 | 16 | 8 |
| Pectoraux Débutant, 45 min, 3 créneaux, charnière présumée | 20 | 18 | 13 | 3 |
| Dos Régulier, 60 min, 3 créneaux, mouvement de charnière exclu | 20 | 15 | 13 | 3 |

Sur ces 24 identifiants, 8 différents sont rencontrés dans les parcours, outre des exercices hors matrice. Le contenu stock cumule déjà machines, poids libres (p. ex. curl marteau), poulies et poids du corps (p. ex. dead bug). Les repères tirage et presse sont maintenus intentionnellement. Le TRX, le step-up et d’autres postes peuvent être confirmés sans être choisis dans cet échantillon : cela ne prouve pas qu’ils ne sont jamais choisis.

- **RDL barre** : deux médias déjà référencés, mais `E.rdl` absent, donc pas d’exercice actif ni éligible. Ne pas assimiler l’existence d’une ressource à un exercice disponible. Pompes classiques, genoux et inclinées : identifiants ciblés non actifs et variantes non retrouvées dans le code de cette base. Les pompes au mur sont actives, mais non éligibles dans le parcours Salle ; elles ne sont pas substituées à ces variantes.
- **Charnière kettlebell** : `kbdead` est active, éligible lorsque l’équipement est permis, déjà illustrée (deux vues du catalogue) et confirmée dans les deux profils global testés. Néanmoins zéro charnière chargée sur leurs 8 séances jambes au total. Presse, leg curl et hip thrust étaient bel et bien réalisés. Dans le Régulier à 60 min une séance jambes était estimée à 49 min ; dans l’Expérimenté à 90 min la séance comparable demandait 88 min. Ce sont des créneaux et séances différents, pas un jugement général sur les deux niveaux.

### Changement et vérification

Sur la seconde séance jambes d’un Haut/Bas Salle à quatre créneaux, un adulte Régulier/Expérimenté familier peut recevoir **deux séries de soulevé de terre kettlebell** en complément, pas à la place d’un leg curl. Uniquement si la flexion de genou a effectivement été réalisée en première séance, si le poste et son média sont présents, que deux jours de travail sain et chargé sont vérifiés **dans la même salle**, et si les plafonds ischios/fessiers et le temps résiduel le permettent. Aucun ajout lors d’une séance active, d’un aperçu futur hypothétique, si restriction, fatigue, récupération inhabituelle ou entraînement externe incompatible. Un créneau ne doit jamais être rempli pour le principe. Aucune nouvelle consigne de charge ; l’ancien repère n’est pas retiré.

- [Comparatif initial, 49903734873](https://github.com/onestride-fr/stride/actions/runs/49903734873) : **28 clôtures par bras**, programme, ordre et détail de toutes les prescriptions précédentes identiques dans les cas comparés. **Une admission** sur le créneau 4 du Régulier (49→55 min sur 60 ; 2 séries effectivement validées). La répétition la semaine suivante est refusée par le volume déjà consigné (pas d’exercice ajouté à un plan déjà chargé). Aucun changement des cinq témoins (sans pratique, matériel présumé, absent, limitation de charnière, créneau qui ne laisse que deux minutes).
- [Recette finale, 49904390182](https://github.com/onestride-fr/stride/actions/runs/49904390182/job/153800037440) : **16 clôtures par bras** (dont les 8 favorables rejouées), même gain à 49→55 min ; avis de raccourcissement obsolète absent sous 8 min. Deux nouveaux témoins refusent l’ajout si les deux pratiques enregistrées sont dans une autre salle ou dans des séances signalées partielles, et gardent les prescriptions identiques champ par champ. Safety / REC-001 / RESET-001 / BONUS-001 verts. Les deux comparatifs se recoupent sur le cas favorable : ne pas additionner leurs compteurs pour annoncer un nombre de cas distincts.
- Au besoin, les deux jours de pratique antérieure sont des fixtures importées ; les semaines, séries et reprises comparées ensuite sont natives et exécutées via l’interface avec données fictives. Pas de test appareil physique, hors ligne ou résultat physiologique réel.

### Périmètre de revue

La [revue GPT CH15](https://github.com/onestride-fr/stride/actions/runs/49888043253) et son chantier haltères/triceps/mollets ne sont pas rejoués ni remplacés. Le nouveau bloc intervient après la sélection existante, contrôlée sur le plan réel, sans modifier ses doses ou ses variantes. Les quatre ancres dans `delta.json` sont uniques sur la composition Guide déjà connue `e6d1f8953b8d7f085f79104eff005de4756d526b` lors du contrôle à blanc. Cela ne vaut pas recette sur la composition finale ; vérifier les plafonds, l’aperçu conditionnel et l’absence d’effet sur les variantes existantes à l’intégration. Le RDL et les variantes de pompes restent un chantier catalogue (fiches, droits/visuels actifs, variantes et mise en contexte), pas un défaut résolu par ce lot. N’activer aucun média ni exercice manquant artificiellement.
