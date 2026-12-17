# Parcours et Programme — validation manuelle sans écriture cachée

**Deux défauts reproductibles, non corrigés en production.** Sur Démo r265 stock `e6a379c4593c5d20365b9171e067dd21e4151b86` ([Chromium](https://github.com/onestride-fr/stride/actions/runs/50102278306/job/154476759812)) **et** l’Officielle r84 reconstruite et attestée depuis `b44031f754b72bc3fda6f144249f31b7c38908be` ([Chromium et SHA de build](https://github.com/onestride-fr/stride/actions/runs/50102561201/job/154477751665)), portrait/paysage :

1. Un cycle 8 semaines × 3 séances est à 7 / 24. Accueil → Mon programme → Ajuster ou réévaluer → Réglages manuels propose 5 × 3 par défaut ; Valider sans toucher transforme réellement le cycle en 5 × 3, 7 / 15.
2. Une séance réellement partielle avec crédit de progression est affichée « Terminée » dans Parcours, alors qu’elle reste reprenable.

Seuil de protection côté support en attendant une décision : ne pas valider les réglages manuels d’un programme déjà engagé sur r84 sans contrôler les valeurs et l’impact. N’en conclure aucune perte chez un utilisateur réel : seuls profils fictifs et octets copies locales ont été examinés.

## Correctif candidat Démo seul

Produit exact `941b1d0d80b39073c14e6e2f791c118b88b8219b`, SHA-256 de `demo2/index.html` `dd0c3611591054e3ff99a817078f82e7affd898f3e3522cb95cfdb3de1db87ea`. Chaîne source r265 → `04234a7f` → `c52fea50` → `941b1d0d` ; **un seul fichier produit** et aucune modification moteur, lecteur, inventaire, synchronisation, Lab, branche officielle ou prototype r84. Ne pas fusionner la branche QA. 

- Les réglages reprennent les semaines et séances par semaine du programme courant, avec unités. Valider sans modification ou revenir ne touche ni les données, ni la méthode, ni les archives. Les réglages impossibles (aucune étape restante) sont refusés. Une vraie modification affiche avant sauvegarde le prochain total, le crédit conservé, les étapes restantes et l’effet potentiel sur la répartition; la seconde confirmation est explicite.
- La confirmation est refusée si la situation visible a changé (profil, séance, objectifs ou programme). La modification est préparée sans muter le programme en mémoire, puis validée après **une seule écriture canonique réussie**. Le refus de quota ne change ni le programme affiché ni les données persistées. Le contrôle refuse un état disque déjà différent; ce n’est pas un verrou atomique inter-onglets. Les mécanismes de stockage commun ne sont pas modifiés.
- Parcours distingue « Partielle · étape validée » de « Terminée ». Si une preuve de reprise admissible existe, elle reste accessible par le mécanisme stock. Après reprise et clôture, le crédit déjà accordé ne se double pas. Une vraie complète n’a pas de bouton de reprise.

## Preuves

[CI finale verte](https://github.com/onestride-fr/stride/actions/runs/50103584764/job/154481387239), harnais `d704a5cac4629adcef7d15aa3f57fe4c510b8365`. Deux parcours Chromium : portrait/paysage. Vrai Accueil/Mon programme/menus ; empreintes et compte d’écritures, no-op et Retour vérifiés sans aucune écriture canonique ; refus durée/fréquence trop courts, annulation de la confirmation, objectif passé en revue dans la fixture pendant la confirmation, quota refusé avec faute injectée **uniquement dans le banc**, application explicite 6×2 à 7/12 avec une seule écriture et archives intactes. Vrai Journal : complète sans reprise. Vrai Parcours : annulation puis acceptation de la reprise de la partielle, séries précédentes conservées, refus des réglages pendant la séance active via son bouton Parcours, vraie dernière série et vrai bilan sans deuxième crédit ; le voisin et l’autre séance archivée restent intacts. Sécurité, REC (141 + 5 branchements), RESET et BONUS verts sur l’index exact. Les tentatives antérieures étaient bloquées sur l’ouverture d’un modal déjà ouvert, le mauvais chemin pendant une séance ou un timestamp de repos résiduel après la dernière série; seules les fixtures ont été adaptées pour les deux derniers rejeux.

Limites : pas de téléphone physique, rejeu inter-onglets simultané ou synchronisation réelle. La validation PWA locale des octets exacts est détaillée ci-dessous. Aucun profil de production lu/modifié, aucun déploiement. La preuve r84 est une reconstruction stock **et non un transfert du correctif**. GPT conserve la revue/intégration.

## Admission PWA — même index 941b1d0d, vraie coupure

[CI 50105591728 : portrait](https://github.com/onestride-fr/stride/actions/runs/50105591728/job/154488508576) · [paysage](https://github.com/onestride-fr/stride/actions/runs/50105591728/job/154488508987). Harnais exact `4aefd3a07678e3662419d5832a681039a7214097`. Stock r265 `e6a379c4593c5d20365b9171e067dd21e4151b86` → candidat `941b1d0d80b39073c14e6e2f791c118b88b8219b` → r265. Le SHA de l’index candidat est vérifié avant build. Seule la clé de cache est renommée dans la copie du banc. Sur la même origine loopback, vraie prise de contrôle par le nouveau service worker, cache précédent retiré, SHA de l’index précaché validé à chaque transition. Chromium en mode réseau hors ligne, serveur local refuse les connexions et la sonde POST non cachée échoue réellement. Pas de changement produit dans cette étape.

Dans chaque orientation, le programme et l’historique sont amorcés une fois. Sur **candidat hors ligne** :

- Ouvrir, Retour, Valider sans toucher : **zéro écriture canonique**, valeurs 8×3 et 7/24 inchangées. L’aperçu du nouveau total ne déclenche pas d’écriture non plus.
- Un seul consentement explicite applique **6×2, 7/12**, **une** écriture canonique ; un second Valider inchangé est sans effet. Les octets écrits se retrouvent après vraie réouverture hors ligne.
- La reprise de la partielle créditée démarre réellement. Le même actif brut, dont sa série et son crédit, est lu après retour à r265 et une nouvelle coupure. Reprendre puis enregistrer la dernière série et le bilan **sous r265 hors ligne** ne compte pas une huitième étape et ne perd ni l’autre séance ni le profil voisin. Le Journal s’ouvre hors ligne puis après reconnexion et rechargement. Aucun instantané réinstallé.

L’ancien onglet reste **passif** sur l’ancien JavaScript. Sur le r265 revenu, l’ancienne boîte affiche encore ses valeurs par défaut 5×3 ; la QA ferme la boîte sans Valider et vérifie l’absence d’écriture. Le retour en arrière ne corrige pas ce défaut dans le code stock. Ce test ne prouve ni protection contre un ancien onglet écrivain, ni support de téléphone physique, ni synchronisation réelle. Aucune publication, aucune modification de main/Lab/Officielle ni nouveau candidat.
