# Pectoraux créneau court r237 — HOLD

Source r237 `9aae4f6db6785c8f57342263239c1b55cbe0659f`, HTML brut `13e19577f875f485b16935aae3a646bfeb5420257bfed370dd9c57145256673e`. Historique de présélection : `df5ae85834404fa78653393c624b2ae9f5ce06a2`. Ne pas intégrer ni publier ce patch. Rien ne change dans la Démo, l’Officielle, le Lab ou les profils.

## Reproduction locale
`raw-stage.cjs` applique au source exact le secours isolé loopback Pec Deck avec contrôle des crédits bruts courant et futur, en plus des contrôles effectifs existants. Copie complète de demo2 dans site isolé, retiré tests de site comme prévu par Pages; transformateur catalogue source exécuté. Cache local `stride-demo-current-v1.0.184-r237-pec-local-only` et cache images propre, sans nouvelle révision publique. La génération Lab locale s’est exécutée jusqu’à la récupération de l’archive approuvée `7c7d6c89…` inaccessible à ce shell. Pas un workflow Pages achevé, aucun chargement d’artefact ni cache public modifié. HTML de test `a776f1c4131978a07a1b91a498c138fb992b20d7abc8161ef9bf81ff9c795884`, SW `f38ff274b6f8a8384f3b9a47f3ca31a37d8b1b8cd703dc09a18621a6d188746e`.

```sh
node raw-stage.cjs SOURCE/demo2/index.html SITE/demo2/index.html
# Appliquer transformateur catalogue et namespace de cache Pages en sandbox. Ne pas verser vers main.
STRIDE_CHROMIUM=/path/to/chromium node native.cjs SITE/demo2 native-fixtures.json
for shift in -1 0 1; do
 for dose in 0 1 2 3; do
  node dose-and-date.cjs SITE/demo2/index.html SITE/demo2 candidate "$dose" "$shift" >/dev/null
 done
done
```

## Arithmétique et régression
Créneau B #9, adulte Régulier, Pectoraux + Renforcement global, 3× Lun-Mer-Ven, station confirmée. Triceps 9,5/10 excluent légitimement le press à deux séries; aucun travail direct dans l’actuel stock (vélo/Pallof, 12 min). Actuel poitrine brute 10 + dose Pec Deck historique 3 = 13/14, mais au prochain A la brute est 7 (effective ajustée 0). Réserve prudente de l’exposition A historique à 7 + dose 3 = 17/14. Rejouer l’exposition **réelle** A stock à six séries donne 16/14, donc le refus n’est pas un faux rejet déclenché seulement par la borne prudente. Aucun art ni exercice supplémentaire.

Sensibilité : 12 trajectoires × 4 créneaux (48), un seul facteur jour/volume. Au calendrier inchangé, A six séries et volume brut final respectivement 13, 14, 15, 16 pour 0, 1, 2, 3 séries ajoutées à B. À J−1, une série garde la dose A pleine à 14/14; 2–3 séries ne dépassent pas seulement parce que A chute de six à trois séries (compromis refusé). À J+1, deux ou trois séries seraient possibles dans cette fiction sans perte A, mais ce n’est ni le calendrier réel ni une autorisation de le déplacer. Une série hypothétique a zéro marge sur calendrier normal/avancé, ne reprend pas la dose historique validée et son utilité n’est pas établie. Ne pas forcer ni décaler. Le scénario retenu est le comportement stock, avec éventuelle récupération indépendante existante, sans nouveau dialogue candidat. Aucun contournement d’un plafond.

6 parcours Chromium mobiles émulés sur ce build loopback contrôlé par son SW : Régulier sans choix expérience, Régulier `familiar` et active stable, Régulier `new`, douleur/exclusions Pec Deck + développé, date glissée, fenêtre 60 min. Aucune injection du secours. Aperçu et vraie séance égalité intégrale, fermeture et un seul enregistrement chacun; date glissée retrouve press/lat/row. Version inchangée sur déploiement. Régression : huit suites Coach Pages exits 0 (sûreté, progression, force, rotations, complémentaires, consolidation, expérience, intro gym). Aucun téléphone réel, aucun profil réel. La préservation de consentement au rechargement du prototype permissif est celle du précédent archivé, pas une nouvelle preuve d’activation ici.

Le chantier des niveaux est délibérément laissé séparé : `draft/coach2-salle-r237-archive` @ `d17563071c3d19c2dcba11e41b726f9b426fa375`. Les risques prospection de la variante Pec Deck ne doivent pas retarder son évaluation indépendante.
