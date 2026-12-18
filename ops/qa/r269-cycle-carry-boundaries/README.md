# Coach Salle r269 — repère de charge entre cycles : durée et comparabilité

Recette complémentaire de 1654aa85 / b91fa620, sans modification de l'application. Reconstruction du candidat CH14/15/17 identique (HTML 5fb6c84e36be5ce95b94c2738acedf7b4530fbeb3982d3e78c02d2eb10b180ba). Comparaison à la variante CH14/15 sans le conseil de transfert. La Démo r269 sert aussi aux contrôles de non-régression.

- Deux entraînements distincts avec Chest Press à 25 kg, même salle et dose : le Guide rappelle le repère sans suggérer de hausse avant 14 jours. Après 14 jours, pas de conseil de transfert.
- Deux entraînements récents mais à 25 et 27,5 kg : pas de conseil de transfert. Les deux valeurs sont réellement enregistrées via la séance, pas pré-injectées dans le Journal.
- Six profils fictifs, 18 séances clôturées via l'interface, dont six après bascule hors ligne sous le service worker réel. Le conseil n'écrit pas dans le programme, l'historique, la séance ou les cycles. Aucune variation de prescription ou du champ de charge entre les deux bras comparés. L'écran peut toujours préremplir un poids historique de façon indépendante : ce n'est pas la recommandation de reprise. 15 exécutions des suites sécurité, REC, RESET, BONUS et séries.
- Limites : profil et cycle courts synthétiques ; pas de test physique, de synchronisation multiappareil ni d'activation publique. L'admission ne résout pas la protection contre un ancien client ni l'attribution d'une indisponibilité en reprise.

`bash build.sh /chemin/de/stride /chemin/nouveau-build` requiert les objets Git déjà utilisés dans 1654aa85 et installe Chromium de test. Test ciblé sur build existant : `node native.cjs /chemin/build`.
