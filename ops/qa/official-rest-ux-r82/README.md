# OneStride Officielle — candidat isolé : écrans de repos
Ce dossier ne déploie rien et ne change ni workflow, ni ref de production, ni version. Le générateur exige une **copie isolée** de l’artefact exact Officielle 1.2.22 r82 publié par `onestride-fr/onestride-officiel`, commit `5fbb140a09ef3d900cdef9c0df7763f28c17cb58`, exécution Pages `49613998696`, artefact `16914018894`. L’archive de ce run a été matérialisée et la version ainsi que les empreintes des trois sources ont été vérifiées. `51b90a3c…` est le pointeur du miroir dans `onestride-fr/stride`, pas le commit de construction officiel du domaine.

## Périmètre
Différence complète entre le répertoire r82 et le candidat (comparaison récursive) : `index.html`, `stride-session-ui.css`, `sw.js`. Aucun module Coach, script de compte, catalogue, pack d’illustrations, ni manifeste n’a été remplacé. L’index r82 qui autorise le passage du retour au calme après travail complet et ses fonctions de bilan restent en place. Le comportement r82 de reprise automatique à échéance du repos reste actif, y compris si l’organiseur est ouvert. Aucun import de la révision Coach de la Démo. La décision sportive utilise les véritables prévisions du moteur Officiel actuel avec disponibilité, contraintes et budget ; le test du clic d’insertion fixe la prévision à un mouvement témoin pour isoler la chaîne d’interface/stockage. Les 3 files de sauvegarde existantes, dont `OneStrideAccount`, sont conservées et appelées après écriture canonique. Le contrôleur d’ajout utilise les signaux de douleur actuels et des 48 dernières heures du contexte r82, sans changer l’algorithme de programmation.

### Empreintes du candidat isolé
```
44659bd03308d41f560083d23e595b218485eda713261f0f99025cbb8483b221  index.html
3624476548ba40811f01f06042b59dd7c0e5e2658f38f671b7c54e82d9880eb4  stride-session-ui.css
076e1e3f46a44588607468bba1382ec840eba0500a9cc13422f83d17add8b68b  sw.js
```

## Validation effectuée
1. Reconstruire dans un dossier clone : `node prepare-official-ux-candidate.cjs <copie-du-site-r82>`.
2. `node official-ux-unit.cjs <copie-du-site-r82>` : **36 assertions réussies**, dont refus stockage, conservation du journal, trois files, historique douleur et refus des restrictions.
3. `CHROME_BIN=<binaire> node official-ux-browser.cjs <copie-du-site-r82>` : **PASS Chromium 143.0.7499.0**, profil fictif et accès HTTP boucle locale uniquement. Repos intra/inter, annulation et insertion, déplacement des futurs, temporisation et expiration automatique, dernière série, bilan unique ; retour au calme Maison préservé. 4 tailles contrôlées sans débordement (320×568, 390×844, 844×390, 640×360), en émulation et non sur iPhone physique.
4. Aucune session authentifiée, aucun compte ni réseau Supabase sollicités. Aucun déploiement test. Les checksums de toutes les illustrations restent identiques par absence de toute différence de fichiers hors des 3 chemins vérifiés.

Un éventuel futur feu vert doit être explicite. Avant publication, reconfirmer l’état du domaine Officiel et le commit, attribuer alors seulement la version/révision et le cache de publication, intégrer le patch **après** le lot r82 avec checksums/verrous existants, réexécuter le pipeline de construction Officielle, vérifier en public après déploiement. Ce candidat isolé n’est pas à mettre en ligne tel quel : son cache porte un suffixe provisoire et ses métadonnées restent intentionnellement en r82.
