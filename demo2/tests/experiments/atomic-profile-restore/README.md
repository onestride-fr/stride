# Qualité : restauration locale d'un seul profil
Patch de prépublication, pas une version déployée. Démo r217 à l'origine.
Quand l'écriture du profil échoue, l'ancien état local et le rendu sont
conservés. Un succès affiche la restauration seulement après écriture unique
de la clé de profil. Refus si séance active ou profil changé pendant la lecture.
Pas de modification d'un autre profil, de la clé ancienne ou des salles.
Les photos locales restent hors sauvegarde distante ; le secours JSON local
continue de restaurer les champs présents sur l'appareil sans les envoyer.

Single-profile-restore.patch vise uniquement le handler d'import de la Démo.
Le test Node vérifie 5 cas, dont 2 qui échouent sur la version d'origine.
Le test navigateur n'utilise que des fixtures : charger la vraie boîte
d'import, injecter un premier échec de stockage, tester mémoire/disque/rendu,
recharger, puis tester succès et ancien format. Les 18 scripts r217 comparés
à leurs révisions et le HTML servi épinglé ont été vérifiés avant le test.
Exécution Chrome for Testing, aucun compte ni réseau externe ni service worker
réel. Ne rien modifier sur Crédits, journal, statistiques, Coach ni Officielle.
Lors de l'intégration, suivre les instructions de build du dépôt et retester
le service worker, les ressources, le cache et le résultat public.
