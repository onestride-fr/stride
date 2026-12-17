# CH17 — consolider une cible inchangée sans juger l'intention

Base exacte : Démo r265, `aa755d1f867e1552e5397082cbdd9b6f91a4ae11`. Delta produit final seul : [`7899eda5`](https://github.com/onestride-fr/stride/commit/7899eda52ce50b4180da84c8d38ca6e0650dc203), branche `coach/ch17-cycle-consolidate-r265-guarded`, un seul changement `demo2/index.html`. Le premier delta `50e43fc2` est à écarter : il ne distinguait pas une progression sur une autre série du même mouvement. Ne pas fusionner la branche QA. Code du premier lot de conseil Force `4f909e09` resté à part ; ni prérequis, ni chevauchement de fichier.

## Défaut stock

[Recette `49939955196` 2/2](https://github.com/onestride-fr/stride/actions/runs/49939955196) : dans le vrai Parcours, r265 redit « Série 1 : vise 9 » sur Chest Press 2×8–12 à 20 kg après deux passages comparables à 8, sans autre repère éligible. Même résultat à un point de progression de programmes de huit et douze semaines. Fixtures d'historique fictives : l'aperçu et le lancement utilisent le vrai moteur ; cela ne prétend pas avoir joué toutes les séances sur douze semaines.

## Règle et limites

Deux références clôturées, au même lieu, avec même nombre de séries, fourchette, repos, charge et mêmes répétitions sur **chaque série**, et même cible déjà présente, permettent de consolider le repère au lieu de réafficher le même chiffre. On n'infère jamais si la personne a essayé. Une cible absente de l'historique, une nouvelle répétition (même hors de la série ciblée), un changement de charge, un autre lieu, une tentative interrompue ou un trou de 18 jours ne portent pas la même preuve. Un repère neutre peut se maintenir sans changement des séries ou de la charge ; la preuve est réévaluée si la performance ou le contexte évolue. Pas de barrage de récupération ni de modification de la familiarité, des techniques, du lecteur ou des formats de sauvegarde. Un marker de cible de type hold reste dans le champ `cycleTarget`, sans changer le schéma ni l'entrée utilisateur.

Le test du delta final est [`49940333221`](https://github.com/onestride-fr/stride/actions/runs/49940333221). La variante initiale `50e43fc2` avait passé 2/2 (comparaison/PWA `49940110171`) mais est remplacée. Les verdicts sur le candidat final ne se déduisent pas de cette ancienne preuve.

Aucune modification de la Démo, du Lab, de l'Officielle ou des données réelles. Appareil réel, changement de version PWA et harmonisation avec tous les candidats GPT hors de cette recette.
