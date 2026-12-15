# Démo r238 : série ordinaire, répétition indépendante
Aucune publication. Source et SITE BUILD d18ab6a027e14fcafa633cd6b42a4a685e21f312; portions Démo exactes. Code transactionnel inchangé depuis l’archive r237 5b85493, sauf épingles de SHA et namespace local de cache de test. Application au raw, workflow Pages Démo reproduit, ni Coach r239, ni Officielle, ni Lab, ni backend. Diff des paquets HTML + nom de cache shell SW seulement. Stock 7fdcd67d16a8ad262456ff495445fa35fb74fd727c368fb7377f374b7ddfefb8, candidat 96ce48d0d4151e4e0dce8050f786a8b74c6152e2522f1e6131c864cc3a23afec.

Chromium mobile émulé, profils fictifs et accès externe bloqué : Valider la série sous refus canonique reproduit le faux repos en stock. En candidat reste sur l’exercice avec 27,5 kg et 9 reps, zéro écriture secondaire ou repos; double clic après rétablissement puis recharge donne une seule série. Trois refus auxiliaires ne mettent pas en échec une série déjà écrite. Sept parcours classiques inchangés (haut/bas, pause/reprise, passage, chrono, douleur, restriction). Les témoins chrono/douleur/reprise n’exercent pas une panne sur leur chemin. Le voisin ne reçoit aucune série. La bascule par le menu ajoute la même clé de salle au profil synthétique en stock et candidat.

Vrai service worker : installation du shell candidat, validation de l’empreinte en cache et rechargement hors ligne; séance complète via bilan après quatre séries, une entrée dans Journal et progression de +1; restauration du shell stock, son SHA est conforme et l’état demeure identique hors réseau. Pas d’appareil physique, d’import, de panne pendant le bilan, de synchro ou de transfert de données réelles.

## Rejeu
```sh
export QA_TMP_ROOT="$(mktemp -d)" CHROME_BIN=/chemin/chromium TZ=Europe/Paris
export NODE_PATH=/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules
H=7fdcd67d16a8ad262456ff495445fa35fb74fd727c368fb7377f374b7ddfefb8
C=96ce48d0d4151e4e0dce8050f786a8b74c6152e2522f1e6131c864cc3a23afec
bash packaged/prepare.sh /chemin/source-d18ab6a "$QA_TMP_ROOT"
node draft.cjs "$QA_TMP_ROOT/pack-stock/index.html"
node primary-button.cjs "$QA_TMP_ROOT/pack-stock" base "$H"
node primary-button.cjs "$QA_TMP_ROOT/pack-candidate" candidate "$C"
node classic-gate.cjs "$QA_TMP_ROOT/pack-stock" base "$H" > "$QA_TMP_ROOT/stock-classic.json"
node classic-gate.cjs "$QA_TMP_ROOT/pack-candidate" candidate "$C" > "$QA_TMP_ROOT/candidate-classic.json"
node compare.cjs "$QA_TMP_ROOT/stock-classic.json" "$QA_TMP_ROOT/candidate-classic.json"
node packaged/cache-rehearsal.cjs "$QA_TMP_ROOT"
```
