# Biset r240 : rollback santé — veto
Aucun code de la Démo, de l’Officielle ou du Lab n’a changé. Runner localhost seulement : r240 exact `078c83c813df43d396d6bcfd073520912c6c78e9` et r239 exact `b7f557747a0a2cc1c41908baa35e4fb564b691e4`, quatre empreintes HTML/SW vérifiées.

## Rejouer
Construire deux paquets Pages depuis les références exactes (voir la recette r239), puis assembler le kit biset existant `af16be87f61580b8b76e198eac5611716db27264` et ses trois fichiers r239 de `96309b74faf998feab7f6a891594e17299d41747`. Depuis ce dossier QA :
```sh
python3 r240-health-replay.py KIT SITE240/demo2 SITE239/demo2 CHROMIUM --mode health-rollback
python3 r240-health-replay.py KIT SITE240/demo2 SITE239/demo2 CHROMIUM --mode health-legacy-marker
python3 r240-health-replay.py KIT SITE240/demo2 SITE239/demo2 CHROMIUM --mode health-compat
```
Autres modes rejoués : `classic-pwa`, `native-safety`, `overrun`, `busy`.

## Comparatif
- **r239 exacte** : vrai SW sur même origine localhost, 6 navigations hors ligne servies par SW pour le témoin élargi. Une douleur native après A1 reste reconnue. Pour un signal de préparation actif, B ne démarre pas, le classique bloque la reprise immédiate, A1 reste unique, une seule clôture partielle et +0 au programme. Après deux journées fictives, le signal redevient « inconnu » : le Journal de r239 propose et permet de rouvrir le dossier générique sans réévaluation. Même résultat quand le marqueur neutre est déjà enregistré, car r239 non corrigée ne le lit pas ; pas de B fictive, 1 série A en attente mémorisée comme déjà faite, B à zéro. Le vélo restant en tête provient de l’échauffement non validé par le banc, pas d’une série inventée.
- **Classique corrigé en QA**, toujours sans module : un événement neutre sans texte ni identifiant de mouvement empêche la reprise à J0 et J+2 ; le Journal reste consultable, A1 préservée, archive inchangée octet pour octet après relecture, une seule série en statistiques. La fatigue ordinaire, l’ancienne restriction matériel, les archives non marquées et une valeur mal formée restent distinctes. Les douleurs natives restent bloquantes.
- Profils fictifs : bascule avancé → débutant → avancé par le sélecteur stock r239, état actif avancé conservé, aucun historique/arrêt transféré au débutant. Bouton d’arrêt accessible 44 px dans 390×844, 844×390 et 667×375 émulés.
- Seuils r240 : 13 tests ciblés, 28 transitions sérialisées, poste B indisponible renvoie au classique avec A/B [1,2,3], refus de dépasser le temps (3 399 ms d’attente réelle depuis l’armement du témoin, +2 204 ms au-delà de la cible), rollback classique hors incident sans doublon.

## Admission
Ne pas activer les bisets tant qu’une version de repli supportée peut ignorer le marqueur. D’abord disposer d’un lecteur classique compatible, puis prouver la politique de repli avant tout producteur. Aucun ajustement d’anciens sites, pas d’activation, pas de tests sur compte réel ou réseau mobile. Chromium émulé ne démontre ni Safari iPhone, ni l’écran verrouillé iOS, ni la prise en main à la salle, ni la synchro distante.