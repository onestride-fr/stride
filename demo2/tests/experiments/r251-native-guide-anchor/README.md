# Guide natif r251 : preuve locale et volontaire, jamais publiée
Base Démo r251 `0a4d7227cb670e0af60b2986e3c69a53816a5207`, prototype loopback `844ef3929df869a5536408ce401f8280d1f8afc9`, HTML Chromium `e072aa517db5ca0441c10cfa55c768daa482e25300eb372f5f53ff5649f7e3e3`. [Run 49701132214](https://github.com/onestride-fr/stride/actions/runs/49701132214), Chrome 158.0.8127.88. 32 tests Node hérités, 11 parcours Chromium distincts (un positif, dix refus), aucune donnée réelle ni trafic applicatif externe.
 
L'utilisateur fictif ouvre le vrai Guide de la presse avant le premier effort, saisit volontairement le poste « Presse A-01 » et atteste une charge externe. Il valide les trois séries avec les contrôles habituels, utilise le vrai bouton de reprise deux fois après 90 secondes et, dans le vrai Guide du mouvement suivant, confirme explicitement le même poste, type de charge et technique du mouvement précédent. Le vrai bilan doit être sauvegardé dans le Journal au même propriétaire, avec les séries/deadlines vérifiées dans le stockage après leurs écritures existantes. Un seul reçu en mémoire. Pas de nouveau composant public, pas de confirmation par série, aucune attestation sauvegardée ou appliquée à une recommandation.
 
| Contrôle négatif | Résultat |
| --- | --- |
| Retour du Guide avant attestation | Aucun reçu |
| Appui natif avant la fin du repos | Repos attesté refusé, aucun reçu |
| Quota simulé de l’écriture série | Aucune preuve issue de la mémoire non sauvegardée |
| Quota simulé du Journal après confirmation du Guide | Aucune preuve à la clôture fictive |
| Recharger et vrai « Reprendre » | Programme usuel continue ; attestation disparue |
| Salle sélectionnée en désaccord avec salle active | Perturbation contrôlée dans fixture, aucun reçu ; changer de salle pendant la séance n’est pas présenté comme un chemin autorisé par l’app |
| Douleur par la saisie native | Interruption et aucun reçu |
| Ajouter une série par le bouton de repos | Prescription modifiée, reçu refusé |
| Terminer puis Continuer | Séance interrompue, aucun reçu |
| Poste ou type de charge changé | Refus explicite par bouton du vrai Guide QA |
 
Identité propriétaire vérifiée sur chaque transition et tests unitaires ; pas de test natif de bascule entre deux comptes ni de concurrence multi-onglets. Un booléen/identifiant déclaré ne certifie pas la technique ou l'appareil physique. Repère dernier mouvement non couvert (pas de Guide suivant), pas de reprise PWA à chaud ou téléphone physique, pas d'application à la progression. Laisser la preuve volontairement en RAM, échouer prudemment à tout contexte incertain. Les retours de banc incluent dépendances transitives manquantes (fixtures), collision lexicale lors de l'assemblage, et besoin de comparer à la fois salle choisie et salle active. Aucune publication, aucun changement main/Lab/Officielle.
