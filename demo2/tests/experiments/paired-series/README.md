# Paired sets : prototype local et non publié
Le prototype traite au plus un couple développé haltères + tirage haltère dans un ordre A1→B1→repos→A2→B2. Niveau Expérimenté adulte uniquement, fin volontaire, exercices déjà maîtrisés, même poste confirmé, pas d'objectif force, pas de signal de prudence ou d'épreuve proche. Les deux exercices restent au même volume avec leurs poids et répétitions distincts. Les délais de cet essai sont des règles produit conservatrices et ne constituent pas une prescription universelle.
- `node pair-machine.test.cjs` : 378 trajectoires synthétiques, 1215 séries simulées (aucune personne réelle), 252 changements/arrêts, 10872 essais invalides ou périmés, 15 configs inéligibles et 6 états malformés.
- `node session-adapter.test.cjs` : projection d'état vers les marqueurs d'un entraînement OneStride fictif, deux et trois tours, série numérotée par exercice, conservation des charges, suspension et reprise JSON, contrôle sécurité à chaque action, aucune série ajoutée lors d'un signal de douleur ou d'une machine indisponible.
- Garde à implémenter avant intégration : connexion au vrai flux avertissement douleur (y compris exclusions et consentement existants), minuterie et dom de repos/reprise, estimation du temps de transition, clic effacé/réaffichage après rechargement, sérialisation PWA compatible, indication visible des séries restantes du bloc et équivalences revues avec contrôles d'appui/matériel, retour explicite au déroulé ordinaire lorsque le poste n'est plus disponible. La donnée `needsReview` de l'adaptateur doit être consommée avant de sauver ou d'appliquer un changement. Aucun code de cette branche n'est chargé en Démo ni Officielle.
- Références : essai randomisé 10 semaines sur programmes multiarticulaires, effets sur force différents et gain de temps possible (https://pubmed.ncbi.nlm.nih.gov/39072654/). Petit essai aigu (15 hommes entraînés) sur effort/fatigue de séries antagonistes (https://pubmed.ncbi.nlm.nih.gov/28933712/). Il ne s'agit pas de preuves en faveur de cette paire d'exercices chez tous les publics.

## Contrôleur expérimental ajouté
`node pair-controller.test.cjs` exerce une horloge injectée, une persistance isolée comparée à la révision lue et la réouverture au milieu d’une transition, d’une pause et d’une revue. Pas de passage automatique au mouvement quand le temps est écoulé ; une action distincte et confirmée permet de poursuivre plus tôt. Une série difficile est conservée et déclenche une revue durable avant le retour aux séries séparées. Une écriture ratée ou concurrente n’affiche pas une série comme validée. Un signal douleur arrête le bloc sans ajouter de série. Les tests ne branchent ni stockage de l’application ni écran d’exercice réel et ne remplacent pas le garde douleur du produit.
- `create(store,{clock,eligible})` appelle une couche de stockage fournie par le futur appelant, pas `localStorage`. Ne pas brancher ce prototype sur un compte. Aucun déploiement.
- Reste à raccorder le rendu réel, la reprise des réglages et contraintes, le garde douleur et ses exclusions, et le comportement de la séance normale si une reprise offre des exercices différents. Isoler ces essais, conserver le journal et empêcher tout changement à l’aveugle de machine.
- [Revue avec méta-analyse, 2025, PMID 39903375](https://pubmed.ncbi.nlm.nih.gov/39903375/) : séries combinées souvent plus rapides, mais effort perçu plus élevé et résultats hétérogènes. Justifie ici une option expérimentale et pas une progression obligatoire.

## Écran d’essai, non intégré
`node pair-browser.test.cjs` fonctionne avec Chromium headless local et un serveur sur 127.0.0.1. Le profil de test est isolé et l'écran emploie uniquement sessionStorage fictif. Le test vérifie l’ordre A/B, le rendu du compteur sans auto-validation, la réouverture pendant une pause et après indisponibilité, le refus d'un retour vers un poste toujours indisponible, la conservation de chaque série lors du retour au déroulé normal simulé, et l’arrêt douleur sans nouvelle série. Aucun rendu n'est importé par index.html, aucun historique de compte et aucun test iOS physique. Reste à raccorder et valider le véritable flux Démo en conservant la même protection pour les anciennes séances.

## Budget des deux côtés
L’alternance ne démarre que si le tirage est explicitement prescrit par côté et si la station et la fenêtre restantes sont confirmées. Le budget, fourni par l’appelant de test, compte le temps estimé des deux côtés du tirage, du développé, de l’installation, des transitions et du repos entre tours. L’estimation est un repère technique, pas un tempo sportif imposé. Dans l’échantillon de trois tours à 8–12 répétitions avec 30 s de transition et 90 s de récupération, le seuil est 708 s : 707 est refusé. Pas de changement silencieux de dose au milieu du bloc ; les séries d’avant sont conservées et l’ancienne prescription non libellée n’est jamais convertie. L’écran affiche « par côté » et « Valider les deux côtés » pour le tirage et ne compte pas une seule jambe ou un seul bras comme une série complète par supposition. Ce code reste absent de la Démo publique. Il faut encore raccorder de manière sûre durée restante, matériel, droit d’écriture et remplacement à l’application réelle avec les tests correspondants.

## Premier raccordement local au vrai profil Démo (r217)
Banc Chromium sur les octets publics (HTML SHA-256 b8a3395db90a4e7bd654c38d1cf143f8557a60162a679957a98ded069711f180), jamais sur un compte. Le serveur injecte l'écran de test seulement sur 127.0.0.1 ; il bloque les requêtes distantes et désactive le service worker. L'adaptateur écrit dans la vraie structure du profil local fictif de la Démo, une fois et avant rendu. Un changement du JSON observé avant l'écriture ou un échec d'écriture annule la validation et ne crée pas de doublon. Le prototype ne prouve pas une exclusion mutuelle entre tous les onglets et le futur moteur devra encore sécuriser ses transactions synchronisées.
- Deux mouvements : garde santé et poste recontrôlée à chaque action, sortie volontaire vers séries séparées, pas de remplacement imposé. La douleur arrête la séance, conserve les séries déjà validées et inscrit l'exclusion de l'exercice sans créer une série terminée. En fin de bloc, si un exercice suit, préserver le repos ordinaire et le numéro des séries de cet exercice.
- Quatre parcours du vrai stockage et du Journal : reprise d'une pause après rechargement, repli après effort difficile avec poste indisponible puis récupéré, clôture normale au Journal avec charges distinctes ; stockage plein simulé et restriction empêchent une série ; abandon volontaire et écriture concurrente refusée ; fin du bloc complet suivi du repos normal conservé après rechargement. Un profil témoin et les anciennes entrées restent inchangés. La fermeture du bloc permet de relancer le rendu normal ; sa minuterie d'origine n'a pas encore été mutualisée avec celle du bloc.
- Banc de sélection : 405 configurations et 1 215 prescriptions r217, 243 proposaient les deux mouvements, 216 dans le bon ordre et adjacents. 72 passent les critères de niveau, présence inventoriée et doses égales/compatibles ; ce ne sont pas 72 blocs automatiquement éligibles : vérification réelle du poste commun, historique de maîtrise, fatigue, consentement et temps restant s'ajoutent. Pas de changement de prescription du site public.
- Sources de droit d'engagement : conserver un opt-in ponctuel, charge et effort séparés, un bloc maximum, aucun mineur et pas de douleur/contre-indication ni d'objectif Force. Le bloc ne doit jamais monopoliser deux postes dans la salle. Reste à intégrer l'option et le défilement natifs pour une séance réellement générée, conditions de consentement et preuve d'historique, chronomètre unique avec reprise et clôture en sécurité, budget avec durée réellement restante. Aucun déploiement.

## Pilote r217 dans l’écran normal de l’application (toujours isolé)
Le constructeur build-native-fixture.py attend r217/index.html et r217/sw.js vérifiés, et un dossier native-stage de ressources r217. Il ajoute un bundle qui refuse de s’installer hors de 127.0.0.1 et ne travaille que sur le profil factice pair-fixture. Ne jamais déposer ce bundle de test ou le script d’amorçage dans une version publiée. Le banc native-fixture.test.cjs exécute la Démo réelle avec cette instrumentation, aucun service distant autorisé.
- L’option apparaît uniquement au premier exercice d’un couple admissible, avant toute série, avec confirmation explicite du banc et des haltères utilisés pour les deux. Annuler laisse tous les octets du profil identiques, et une séance d’ancienne version n’est pas proposée. L’interface de bloc remplace la zone Train ; un seul chronomètre fonctionne et les anciennes actions de série et de fin de repos ne valident rien pendant le bloc. Temps écoulé n’est pas synonyme de série validée. Retour confirmé sans créer de série, reprendre la bonne numérotation.
- Le passage d’une série dans deux onglets Chromium concurrents valide une seule série (verrou local de la voie expérimentale, snapshot relu à l’intérieur). Deux clics dans un onglet n’ajoutent pas de doublon et une action périmée ne force pas l’état. Fermeture de connexion sur le serveur de test : hors ligne, page et module rechargent via le service worker puis reprennent la transition ; les séries et le programme sont conservés. Une indisponibilité du matériel bloque le retour ordinaire jusqu’au contrôle explicite du poste.
- Douleur et malaise/symptôme inhabituel sont des actions distinctes. Aucun ajout de série. Transmission de la douleur à la liste locale de mouvements à éviter ; symptômes inhabituels au niveau de vigilance déjà présent dans l’application. La clôture est enregistrée en partiel, le programme n’avance pas et la reprise de cette séance est désactivée. Le moteur ne prétend pas interpréter cliniquement le symptôme. Pas de test sur compte réel ou téléphone.
- Reste avant activation publique : raccorder une persistance révisée au mécanisme de sauvegarde Démo (l’essai est strictement hors ligne/local, pas de test de synchronisation réelle), harmoniser le verrou avec les écritures ordinaires et vérifier les transitions entre tous les écrans, actif migré, fermeture complète et retour après perte de poste. Terminer l’affichage du matériel et des illustrations natifs, revoir la lisibilité mobile et valider sur téléphone. Garder la branche hors Pages jusque-là.

### Stock writes, storage fault, and offline navigation (14 December)
The local fixture now interposes on the real synchronous `persistProfiles` call for the synthetic profile only. In Chromium two paired submissions with the shared Web Lock produce one durable set. An ordinary write attempted by the losing tab after the winning save is refused and does not change the stored snapshot or enqueue a synthetic backup witness. The successful durable save is captured byte for byte by that witness. Injected QuotaExceededError before a pair write leaves the phase, logs, stored bytes and witness queue intact; retry in place succeeds. Offline navigation Accueil → séance and full offline reload retain the same transition and set. Other profiles are out of scope. See `native-fixture-result.json` for the exercised paths.

Not a cross-device sync implementation. The stock guard compares a local read revision at write time; it does not serialize all legacy stock writers with the paired lock, and neither real backup hooks nor merges are tested. Do not remove the synthetic/local-only gate. Future integration must route all writers in the shared transaction, prove old/offline client merge semantics and queue immutable snapshots or explicit retry only after durable commit. No production service or data touched.

### Guided automatic transitions and native presentation, 14 December
The separate localhost rehearsal advances from completed A through its short
equipment transition to B automatically, and from completed B through the
block rest to next A. No automatic progression while hidden, paused, recovering
from a health stop, or on an incompatible station. Movement B becoming
unavailable keeps the last set intact and exposes a single retry after the
station is checked or an exit to ordinary sets. A screen transition does not
log a set. No existing workflow branch is changed for a normal session.
Portrait and landscape keep the native rendering call for the exact exercise
and existing silhouettes, a circular countdown, target repetitions, round and
validation. Future advanced methods need separate playback recipes, not just
a prescription label or universal A/B treatment.

Browser fixture: visible rep/round targets, native illustration and silhouettes,
no horizontal overflow at 390×844, 844×390 and 320×568, real offline tab reload,
stable history, timers, pauses and absent-station links through the normal pane.
Measured work screen: primary action fits in all three viewports (bottom
589/373/515 px respectively), but some secondary action buttons still extend
below the viewport in 844×390 (430 px) and 320×568 (637 px). This remains an
explicit usability blocker, not proof of no scrolling. No real phone, full
statistics reconciliation, cross-device backup, equivalent replacement,
real prescription-driven activation or other technique validated. The optional
station confirmation on this synthetic fixture is not the final product flow.
No live app, sync service, or fixtures outside localhost touched.

### Whole block closure, journal reload and count checks
Actual localhost Chrome rehearsal completes all rounds of a generated pair,
then reaches ordinary inter-exercise rest; it closes the parent workout as
partial (the fixture skips to the block, not all other exercises). Each
validated movement produced one record with the correct position, exercise,
load and repetitions, the optional paired round marker stayed after reload
and the ordinary statistics counted each set once. One partial journal entry,
no advancement of the programme. A pause preserves time remaining, and
pressing the occupied-station action neither logs a set nor edits gym inventory.
This does not certify a complete mixed workout or real multi-device sync.
The current app uses kg × entered repetitions for established volume. Actual
left/right repetition counts and loads per dumbbell are represented separately
by the new pure research summary; it does not change legacy charts, and detects
duplicated new paired records instead of double-counting them. No assumption
is made about sides on historic entries. A new interpretation of training
volume is not deployed; comparison rules for bilateral/one-sided work and
assistance remain to be decided and tested. Small screen and landscape action
overflow remains a publication blocker. No changes to the Démo or Official.

### Compact work layout: two movements, five emulated viewports
The earlier overflow is now corrected on the two ordinary work phases of the
localhost fixture. At 844×390 the last action now ends at 330 px (before:
430 px); at 320×568, 523 px (before: 637 px). The suite also covers 390×844,
667×375 and 375×667: all six actions fit and respond to hit-testing, remain
at least 44 CSS px high, and use the same illustrations and zone overlays.
The duplicated “par côté” label is removed. No timer changes and no changes
to the stock workout screen. This evidence uses Chromium with emulated
viewports and normal text size. It does not certify physical iOS/Android,
layout with the keyboard displayed or enlarged user text, or the real
equivalent-replacement and whole-workout journal flows. Not deployed.

### Whole generated mixed workout, including usual workout start and report
The localhost fixture now targets the exact deployed Demo r218 app shell
(Coach 0.3.114). It presses Start on a synthetic plan and performs ordinary
strength/timed steps, the two-movement block, and the remaining ordinary
steps using the visible controls. It only accelerates the browser clock; no
set counters or plan positions are edited after Start on this trajectory.
The seven planned movements produced 19 journal entries (six for the paired
block). The usual recovery after the block was reached. Baseline history was
unchanged, every planned movement had the planned number of entries, one
complete training journal entry survived reload, and the programme advanced
once, even on a repeated save call. Strength set-count totals reconcile;
legacy volume convention is not redefined. This supplements the prior partial
and blocked scenarios without claiming an equivalent replacement, device
synchronisation, production admission, real-phone validation or deployment.

### Poste occupé : sortie du biset avec remplacement limité

Après un tour déjà enregistré, si le développé haltères devient occupé, le
prototype local peut proposer la presse à pectoraux confirmée dans la salle.
Les séries validées restent associées à leur exercice et à leur charge. Seules
les séries non faites sont transférées dans le parcours classique ; le compteur
du tirage unilatéral n'est pas réinitialisé et la charge des haltères n'est pas
reportée sur la presse. Même groupe cible, mouvement de poussée horizontale,
même format de répétitions, budget restant vérifié avec la règle de remplacement
native. Le poste est recontrôlé à la confirmation et avant l'écriture sous
verrou. N'ajoute aucun matériel et ne signale rien à la salle.

Pas d'alternative implicite si le tirage unilatéral est bloqué ou si le poste
n'est pas confirmé. Aucun remplacement n'est publié. La validation couvre un
scénario synthétique Chromium, y compris poste retiré après affichage de l'offre,
échec d'écriture, conservation des séries, rechargement et première série avec
la presse. Ni synchronisation réelle ni téléphone physique validés.

### Séance après remplacement, revue sur Démo r219

Le scénario de remplacement est poursuivi après la substitution : reprise du
tirage au bon numéro de série, repos ordinaire d’inter-exercice, fin du reste de
la séance, validation puis rechargement du journal. Les entrées d'origine
restent distinctes de celles de la presse. Dix-huit entrées sont relues pour
ce scénario démarré au moment du bloc (échauffement initial non joué) et
la progression avance une seule fois. Le nombre de séries des statistiques
se réconcilie avec le journal, sans redéfinir le volume d'un mouvement par côté.
La séance mixte avec biset complet depuis le bouton de démarrage reste un témoin
indépendant (sept mouvements, 19 lignes). Les séances plus anciennes, dont
Coach 0.3.114, ne reçoivent pas le bloc à la reprise.

Le banc épingle la Démo publique 1.0.166 r219 et vérifie le HTML et son
service worker avant l’injection locale. Le test ne valide ni une synchronisation
réelle entre appareils, ni un appareil physique, ni une activation automatique
sur les programmes. Rien ne doit être publié à partir de ces fichiers.

### Un seul choix au poste, sur le shell r220

L’offre à deux clics est remplacée dans la fixture par deux actions visibles en
une seule étape : confirmer que le même banc et les haltères sont disponibles,
ou garder les séries séparées. La confirmation est datée au clic. Pendant
l’enregistrement, un vieux clic de validation d’une série classique ne passe pas.
Sous le même verrou que l’écriture, les restrictions, la disponibilité, les
doses et le temps sont relus. La simulation retire le matériel pendant l’attente
du verrou ; l’enregistrement est alors refusé sans série ni modification du
profil. Le refus restaure la vue classique et ne repropose pas le choix pour
cette séance tant que la page reste ouverte. Aucune modification du plan au départ.

Les deux choix entrent dans cinq formats Chromium (de 320×568 à 844×390) sans
défilement préalable, avec le texte normal. Les scénarios complets, y compris
après remplacement, sont rejoués sur la Démo 1.0.167 r220 exacte. Restent à
valider : expérience sur téléphone réel et aux grandes tailles de texte,
persistance d’un refus sur rechargement, intégration des écritures/synchronisation
sur vrais comptes et décision du Coach au moment de la programmation. Ceci
reste un prototype pour données fictives, non activé sur la Démo.

### r224 : le choix du parcours classique reste après rechargement
Fixture ancrée sur les ressources de la Démo 1.0.171 r224, Coach 0.3.120. Lancer `python3 build-native-fixture.py SOURCES_R224 COPIE_LOCALE_R224` après avoir copié les ressources publiques intactes (y compris les fichiers du cache de base) dans le dossier cible. Le JavaScript de cette fixture refuse tout hôte hors boucle locale. Exécuter `native-fixture.test.cjs COPIE_LOCALE_R224` depuis un répertoire où Chromium est installé au chemin prévu dans le script.

Le refus volontaire est stocké atomiquement dans la séance active de la fixture, sans écrasement du journal, des séries ou de la prescription. Un double clic n’écrit qu’une fois. Recharger hors ligne revient directement aux séries séparées ; une autre séance éligible propose de nouveau le choix. Si le stockage échoue, l’utilisateur peut continuer immédiatement en séries séparées dans l’onglet sans écriture partielle ; le choix n’est alors pas garanti après un rechargement. Les mêmes tests ont rejoué la progression, les 19 entrées d’une séance complète et les 18 du parcours après remplacement, sans doublon.

Toutes les données de test sont fictives. Aucun service réel, téléphone, données client, publication, ni nouvelle technique activée sur la Démo. Restent notamment la prescription automatique, le texte très agrandi, les téléphones réels et une stratégie de synchronisation réelle avant toute activation.
