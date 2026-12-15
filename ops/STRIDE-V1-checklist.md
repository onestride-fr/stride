# STRIDE Démo 0.44.22 - préparation de la V1

Ce candidat ne touche ni au Lab, ni aux validations d’animations, ni aux profils du site actuel.

## Catalogue
- Les équipements communs restent lisibles. Dans l’app, un nouveau lieu ou une correction d’inventaire reste sur l’appareil. Les modifications communes restent un acte d’administration. Les anciennes modifications en attente sont reprises comme adaptations locales, sans les rejouer en écriture.
- Avant la transition, conserver les adresses actuelles et confirmer le nouveau comportement avec les utilisateurs qui entretiennent le catalogue. En cas d’incident de publication, conserver les adresses et revenir à un client compatible en lecture seule, sans rouvrir les écritures publiques.
- Tester le script SQL dans une base de test, confirmer en lecture seule quels rôles administrent les deux tables, puis appliquer le script à la base de production au moment de publier le client compatible. Le script ne modifie aucune ligne et vérifie que les lectures restent permises et qu’aucun droit d’écriture client ne subsiste. Les autres tables et services ne doivent pas être concernés.
- Après déploiement, vérifier les droits et la lecture sur la Démo, et contrôler le catalogue et les écrans de salle. Ne pas injecter de fausse absence dans une salle réelle.

## iPhone / sortie
- Conserver l’icône existante. Vérifier la mise à jour et l’affichage du même profil/historique sur les deux iPhone. Faire un export privé de tous les profils avant toute désinstallation. Un import ajoute des copies au lieu d’écraser. Le verrouillage se réactive sur le nouvel appareil.
- Configuration → Illustrations hors ligne. Télécharger une fois en ligne. Faire l’essai sur une image de machine dans une séance sans réseau ; les illustrations intégrées et les consignes restent distinctes des vidéos YouTube.
- Vérifier la reprise et le journal sur appareil physique. Avant publication, synchroniser numéro de version, cache, historique et fichier BUILD ; contrôler intégrité et absence de changements du Lab.

## 0.44.23 : signalement collaboratif
- Tester et installer également la migration `stride-v1-gym-reports.sql`. Les anciens droits en écriture directe du catalogue doivent rester fermés. Le statut commun se déduit des signalements, sans modifier l’inventaire historique.
- Le code e-mail ne sert qu’au signalement. Configurer le modèle OTP Auth avec `{{ .Token }}` et vérifier qu’un compte externe peut recevoir le code avant d’ouvrir cette fonction. Vérifier les limites d’envoi et les protections d’inscription ; ne souscrire aucun service sans accord.
- Deux comptes vérifiés empêchent qu’un profil local ou la même adresse donne deux votes. Cela ne prouve pas une visite en salle ni l’identité physique ; prévoir une procédure de retrait d’un signalement erroné via un administrateur. Les e-mails et identifiants de vote ne sont pas exposés publiquement. Une erreur de réseau n’annule jamais le remplacement local.
