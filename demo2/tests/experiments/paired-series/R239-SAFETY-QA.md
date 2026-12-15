# Reprise sûre du biset — QA r239, non publiable

Base : `b7f557747a0a2cc1c41908baa35e4fb564b691e4` (Démo r239). Ce dossier est entièrement isolé ; aucune modification au Coach ni à son paquet public.

## Rejouer
1. Construire les artefacts Pages de ce commit (copier `demo2`, retirer les tests, lancer `ops/build-stride-demo-catalogue.py SITE/demo2`, appliquer le renommage du préfixe de cache indiqué dans le workflow Pages). Le runner contrôle les SHA-256 de l’HTML et du SW.
2. Prendre le kit `demo2/tests/experiments/paired-series` archivé à `af16be87f61580b8b76e198eac5611716db27264`, dans un répertoire temporaire, puis y superposer les trois fichiers QA r239. Le cas runner secondaire pair-browser attend un lien `local-browser/chrome-headless-shell-linux64/chrome-headless-shell` vers Chromium depuis le répertoire courant. Exécuter depuis ce répertoire :
```sh
python3 r239-replay.py SITE/demo2 CHROMIUM --calculated --stock-projection --safety --native-safety
# Remplacer le dernier argument pour chacun des autres contrôles :
# --native-midpoint   --native-overrun   --native-pwa-cycle
```
Le runner ne lance pas l’ancien script live-fixture (qui nécessite séparément un argument site) ; il lance 13 tests ciblés plus les 28 états sérialisés et le témoin natif demandé.

## Ce qui a passé
- A1 seule, puis douleur / malaise : une seule archive partielle, aucun B, aucun avancement du programme, reprise bloquée ; une douleur pendant la transition n’est pas attribuée à B non commencée.
- Nouveau signal sécurité pendant la transition : pas de départ B, pas de remplacement, aucun ajout aux séries ; l’arrêt explicite conserve le signal sans le présenter comme une douleur.
- Arrêt non médical, réouverture et Reprendre : série suivante A2 ; ni A1 doublée ni B1 inventée. Recharger pendant la transition sans arrêt explicite retire l’auto-départ ; le choix visible Séries séparées rend A2 au déroulé normal.
- B indisponible après A1 : pas de tirage bilatéral de substitution pour B unilatéral ; contrôle du poste avant retour normal, A et B [1,2,3], un seul crédit Journal.
- Délai réel : le navigateur a attendu 3 318 ms après l’armement du témoin à 1,2 s de la cible (2 119 ms après la cible), sans nouveau déplacement simulé de l’horloge. Auto-départ refusé avant reload, tentative manuelle refusée y compris après reload, aucune mutation, reprise classique A2 à la demande. Ce n’est pas une garantie sur la durée réelle d’une séance.
- Vrai SW Chromium sur la même origine localhost : 3 changements de contrôleur, 3 navigations hors ligne servies par SW, A1+B1 conservées, A2 classique garde la main au retour du module. Un seul crédit Journal et programme, statistiques réconciliées. Ce dernier parcours couvre un retour standard, pas une baisse de version au milieu d’un incident santé.

## Proposition d’interface
Gardes inchangées : seulement une paire naturellement adjacente de la vraie ordonnance (développé haltères + tirage haltère unilatéral), profil avancé et historique comparable, banc confirmé et temps compatible, choix explicite. Aucun changement de dose, de charge recommandée ni de volume. Laisser « Continuer en séries séparées » comme bouton secondaire et, pendant une transition/pause, un arrêt clair sans pop-up imposée. Avec signal de sécurité, un texte et un seul bouton d’arrêt, sans pré-afficher un exercice à démarrer. Ne pas traiter une durée expirée ni une reprise de page comme un consentement.

## Limites / non-admission
Localhost et Chromium, profils fictifs ; signal et une partie des chronos simulés. Pas d’iPhone physique/Safari, pas de contrôle du verrouillage système, UI au pouce à la salle, réseau mobile, compte réel, resynchronisation distante ou écritures concurrentes backend. Le rollback SW avec événement santé au milieu, notamment si l’ancien module ne comprend pas le nouveau marqueur d’arrêt, reste à éprouver avant admission ; aucune activation des bisets, fusion ou publication.
