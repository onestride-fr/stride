# Répétition Salle minimale r81, preuve négative — ne pas publier

Ne restaure ni r76 ni r79. Ne modifie pas le paquet retour au calme (f140e49), l’Officielle, le Lab ni le serveur. Base : HTML public Officielle 1.2.21 r81 (SHA256 458c5a2f202912ccef1b2cb22893cf4d4d9685d3c3d886f848a5e8d976e5abe9), JS Coach stock (0944b0f6058ea6b8aaa140c4139aa4b78af5e7ea7070b231cacd1d9cf9db9dad). HTML expérimental (547bf5bf3335769193dddbdbad7a17ddab62db42100cf1916df61baf6fd373d3). Essai de portage ciblé des repères Full Body, inspiré de la recette historique 2aa8f83 sans en réutiliser le code nu.

## Rejeu
Placer l’HTML exact dans stock/index.html, les dépendances JS de cet HTML à la racine d’un dossier temporaire, et créer candidate/. Exécuter:
```sh
python minimal.py /tmp/stage/stock/index.html /tmp/stage/candidate/index.html
CHROME_BIN=/chemin/chromium TZ=Europe/Paris node native.cjs /tmp/stage
```
Node nécessite Playwright. Exécuter sur un navigateur éphémère, routes locales seulement, service worker désactivé. Les profils et historiques du banc sont tous fictifs. L’empreinte du résultat complet exécuté est 371376bc9bf17ddff5a18458e3703b525c0ac0adc1c5bb99396514352f6ae320. Résumé neutre dans proof.json; détails sous forme [séries, répétitions, repos secondes, minutes].

## Verdict : expérimental seulement
46 contextes soumis au calcul (23 identiques par version), 20 vrais parcours depuis le bouton d’aperçu Parcours et le bouton de démarrage Accueil (10 par version) avec vérification de la prescription, de l’absence de stockage pendant l’aperçu et du maintien des réglages, programme, historique et second profil au démarrage. Aucun des scénarios n’est une mesure sportive en réel.

Pour 5 contextes déclarant explicitement une faible expérience en musculation, l’aperçu B conserve la presse et le chest press comme repères. Aucun changement de la première séance ni du nombre de séries. Expérience déclarée uniquement via fixture (le stock r81 ne collecte pas ce champ). Haut du corps et fessiers, cas déjà commencé/partiel/actif, mineur, limitation, matériel absent, Maison, salle non concordante, durée non éligible, événement et déclarations hors cadrage sont des témoins, pas des bénéficiaires. L’historique d’un autre programme n’est pas assimilé à un démarrage et reste intact.

Le garde-fou programme entamé désactive l’option; puisque la preuve interdit d’écrire le programme, aucune préférence durable n’est transmise à la séance suivante. Risque d’aperçu B promettant un plan non tenu : blocage produit, non livrable. Le test ne valide ni une migration automatique persistante ni un téléphone réel ni la sauvegarde/synchronisation. Correctif du retour au calme seul et ancien lot r79 restent indépendants.
