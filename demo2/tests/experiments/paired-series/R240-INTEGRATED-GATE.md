# Biset r240 intégré — admission QA, jamais une commande de publication

Témoin exact Démo r240 `078c83c813df43d396d6bcfd073520912c6c78e9` ; r239 exact `b7f557747a0a2cc1c41908baa35e4fb564b691e4` uniquement comme contre-exemple de repli. Aucun code ni workflow public modifié. Un seul bloc envisagé, développé haltères puis tirage haltère unilatéral sur poste confirmé, sans déplacer l’ordonnance ni changer ses séries. Consentement Parcours puis confirmation locale ; pas d’activation réelle.

## Rejouer
1. Construire les deux paquets Pages exacts sans tests, avec le transformateur catalogue et le renommage du préfixe SW du workflow Pages. Le banc épingle leurs quatre empreintes HTML/SW.
2. Partir du kit temporaire `demo2/tests/experiments/paired-series` de `af16be87f61580b8b76e198eac5611716db27264`, y superposer `r239-replay.py`, `r239-safety-transform.py`, `native-safety-r239.txt` de `96309b74faf998feab7f6a891594e17299d41747`, puis `r240-classic-health-compat.py` et `native-health-rollback-r240.txt` de `f8124a5d8b1e647bff61d330d93af44ec5cc0aef`. Le lecteur autonome est `demo2/tests/experiments/classic-health-review/classic-health-review-reader.py` à `3c16a92d3778fccf318c915fb06a7936c69c61bd`.
3. Node moderne avec WebSocket natif, Python 3, Chromium local, et depuis ce dossier QA :
```sh
python3 r240-integrated-bench.py KIT R240/demo2 R239/demo2 CHROMIUM LECTEUR --mode build
python3 r240-integrated-bench.py KIT R240/demo2 R239/demo2 CHROMIUM LECTEUR --mode all
```
`--mode build` compile et vérifie les artefacts sans lancer de navigateur. Les six modes `mixed`, `health`, `ordinary`, `busy`, `overrun`, `stops` donnent une preuve native séparée. Sont émis `BUILD_PASS`, `NATIVE_PASS`, `QA_TIME` et `QA_PASS` ; l’absence d’un de ces jalons requis n’est pas une réussite. Un changement du moteur, du module, du lecteur, du builder, du manifest ou du SW doit relancer les deux seuils sur l’artefact réellement produit, jamais sur une approximation source. Ne pas ajouter de déploiement à ce banc.

## Deux seuils
- **Build** : Shell r240, bundle synthétique et repli classique dérivé du même r240 ont des empreintes distinctes. Les liens HTML/worker pointent sur le même module versionné ; le module ne s’exécute qu’en localhost sur le profil fictif et ne se trouve pas dans le classique. Les r239/r240 non corrigés, un cache renommé sans lecteur et une ressource versionnée périmée sont rejetés.
- **Native** : démarrage par Parcours puis Accueil, plan intact du début au bilan (7 mouvements, 19 lignes dont 6 séries biset), dosages réellement enregistrés par mouvement et par côté ; un seul crédit programme et Journal. Remplacement compatible après A1+B1 après défaut de disponibilité et échec d’écriture (18 lignes, A1 unique, 2 presses, B1–B3, stats cohérentes), B incompatible ne passe pas, retour classique A2. Huit cas d’option absente, périmée, retirée ou rechargée avant confirmation restent classiques. Arrêt, signal, rechargement et chrono réel ne lancent pas B sans autorisation. Le vrai SW Chromium sert les replis hors ligne uniquement vers le lecteur classique compatible, avec A1 conservée et Journal lisible. Santé J0/J+2, un seul partiel, +0 progression ; ordinaire A1+B1, retour A2 et suite sans doublon.

## Contrat de publication futur, non autorisé ici
1. **D’abord le classique compatible seul** : vérifier le lecteur neutre dans l’artefact publié et les caches réellement servis sur Démo, et qualifier ce même classique comme destination de repli. Démontrer que les versions encore supportées, anciennes installations et retours de cache incluent ce lecteur. Ne pas activer un producteur de bisets avant cette preuve.
2. **Ensuite seulement, éventuelle activation séparément autorisée** : le déploiement et tout rollback ne peuvent utiliser qu’un classique compatible attesté. Ne jamais retomber vers r239 ou tout autre paquet incompatible, même s’il possède le bon nom de cache. Si le rollback compatible ne peut être garanti, le lot reste désactivé.

Le prototype ne règle pas à lui seul un crash avant que l’arrêt santé soit enregistré durablement, et ne modifie pas de paramètre global de santé ni les builds antérieurs. Aucun Safari/iPhone physique, réseau mobile, compte réel ou backend n’a été testé. Refus de publication et d’activation maintenu.
