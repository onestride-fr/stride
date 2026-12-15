# r240 : attribution du marqueur de réévaluation, sans activation biset

Base : source r240 `078c83c813df43d396d6bcfd073520912c6c78e9`, blob HTML `2bb1d61ebff4c151386932bf3020ba20df73f656`. Lecteur précédent : `3c16a92d3778fccf318c915fb06a7936c69c61bd`. Ce dossier ne modifie aucun fichier servi.

Le lecteur précédent admet un marqueur syntaxiquement valable dans n’importe quel historique, même dans une séance indépendante terminée ou avec une date extérieure à l’arrêt. Cette fausse attribution a été reproduite dans `strideRecentHealthSignal`, qui alimente les recommandations les 48 heures suivantes. En plus, un marqueur importé dans une séance terminée faisait disparaître le bouton Retour du Bilan.

La garde de reprise de la **séance marquée** reste prudente et indépendante de l’horodatage. Pour influencer les recommandations d’historique, le marqueur doit en outre appartenir à une séance interrompue, avec timestamp identique à son arrêt (ou fin d’archive ancienne), compris dans sa chronologie. C’est le contrat du producteur expérimental, qui enregistre `stoppedAt` dans le même arrêt puis donne cette date comme `end` à l’archive. Rien n’est effacé ni modifié, les douleurs natives et la fenêtre native de 48 heures restent inchangées. Ce format n’authentifie pas la provenance d’un marqueur avec le même horodatage exact : ce contrôle de cohérence n’est pas une preuve d’identité.

```sh
python3 classic-health-review-reader.py SITE240/demo2 SORTIE_AVANT
python3 classic-health-review-scoped-r240.py SITE240/demo2 SORTIE_APRES
node classic-health-review-scoped.test.cjs SITE240/demo2/index.html SORTIE_AVANT/index.html SORTIE_APRES/index.html
```

**Réveil autonome de 19 h 47 Paris :** 95 assertions effectivement exécutées en Node 24, depuis les fonctions et ancres exactes du blob source récupérées via GitHub et transformées par les deux scripts Python. Deux formes d’archive avec marqueur correctement lié restent bloquées, y compris après expiration de la recommandation globale ; cinq formes contrefactuelles reproduisent l’ancienne fausse attribution et sont écartées des conseils, sans débloquer la reprise ni écrire les archives. Restriction matériel, fatigue, douleur, lecture Bilan et bouton Retour vérifiés au niveau du JavaScript natif exécuté avec un mini DOM fictif. La commande de replay est conçue pour la page complète ; le passage exécuté a utilisé ses extraits exacts, pas une page montée.

**Non couvert pour ce diff :** vrai Chromium, SW et relance hors ligne, navigateur physique, migration et synchronisation distantes. Connexion directe Pages depuis l’exécuteur en échec de timeout ; aucun octet public n’a été modifié. Les tests SW Chromium antérieurs restent une preuve du lecteur avant ce diff, pas du candidat. Avant promotion, rejouer sur build Pages r240 exact le vrai parcours `health-compat` avec le nouveau lecteur, puis ajouter les deux témoins opposés : arrêt lié à J+2 toujours bloqué, archive indépendante au marqueur détaché ne supprimant pas les recommandations d’une séance suivante. Garder le biset désactivé.
