# Force Salle : projection calendaire du second passage
Prototype à tester à partir de la Démo publique 1.0.174 r227 (Coach 0.3.122).
Les deux rôles de Force existaient déjà en Démo ; ce lot n'est pas leur lancement.
Le contrôle avant le premier passage ajoutait la séance à la charge de la semaine
intégralement comptée aujourd'hui. Les séries de la semaine passée qui doivent
sortir avant le deuxième passage pouvaient être comptées deux fois.
La variante simule les créneaux intermédiaires aux dates estimées d'après les jours
choisis, conserve le plafonnement établi et vérifie de nouveau au moment de la séance.
Si les jours ne sont pas renseignés ou si la séance a lieu hors calendrier, revenir au contrôle prudent d’origine.
La comparaison tient compte des séries déjà saisies, y compris si une séance n'a
pas été terminée. Une trace de reprise d'une autre salle, une tentative incomplète
plus récente ou un jeu de données incompatible ne constitue pas un feu vert.
Un seul même poste, deux doses distinctes, pas de séries ou repos supplémentaires,
pas de charge automatique, aucune écriture de journal au calcul.

Récupérer `public.html` depuis la Démo telle que versionnée au moment du test :
SHA-256 `5e492c377acc8eacdd30df530cac819b6c09ae53c45334820da541ece9df449b`.
Reconstituer `live/` depuis le même rendu avec les scripts JavaScript locaux réellement référencés par le HTML. Copier
également `public.html` en `live/index.html`. Dupliquer `live/` dans le dossier
`candidate/` avant :
```sh
python stage.py public.html candidate/index.html
node --test history-adapter.test.cjs
TZ=UTC node longitudinal.cjs live > exact-public.json
TZ=UTC node longitudinal.cjs candidate > candidate.json
TZ=UTC node native.cjs candidate
```
Le banc Chromium bloque toutes les destinations non locales, utilise des profils
fictifs et n'est pas un test sur téléphone. Il s'appuie directement sur l'instance
du module chargé par l'application et non sur une version réimplémentée.
L'option interne active/désactive uniquement les rôles dans les trajectoires ;
l'instance réelle reste installée et le code public reste intact lors du test.
Le script de préparation est destiné à une copie isolée, pas à la publication.
Les adaptations sont des choix produit conservateurs ; elles ne sont ni une
mesure de gains, ni une recommandation universelle d'ondulation.
Références : [ACSM 2026](https://pubmed.ncbi.nlm.nih.gov/41843416/) et
[Moesgaard et al.](https://pubmed.ncbi.nlm.nih.gov/35044672/).

**Pas de publication.** Le banc ciblé de 20 trajectoires stables détecte 12 paires
de séances sur une même semaine auparavant, 41 avec le candidat. Il relève aussi
10 semaines où l'alternance n'est pas entièrement alignée sur le calendrier,
uniquement à 90 minutes dans cet échantillon. C'est l'écart à expliquer avant
fusion : comparer l'indice de séance effectif au créneau calendaire avec plafond
hebdomadaire, reporter explicitement le rôle ou garder la règle actuelle dans
les conditions non couvertes. Ne pas supprimer le contrôle de volume pour faire
passer ce test. Vérifier également l'impact si l'utilisateur réduit le temps
entre les deux visites, change de salle ou déplace une séance. Le parcours
Chromium à 60 min valide l'aperçu, le démarrage des deux rôles et le chrono
après une vraie validation d'une série fictive. La clôture d'un cycle entier
n'a pas été parcourue manuellement.
