# Reprise multisalle atomique : répétition sur la Démo r246

Source immuable Démo 1.0.193 r246 : `01c3a32362e1ec37c3f541de10bf3c0c54dfff82`. Port exact du mécanisme isolé r242 `f030ddefc7626d9e1e3af216acd736f0f0121179`. La recette est dans `.github/workflows/qa-r246-atomic-reopen.yml` @ `9bbce149250b685513ad17d897e594180e497279`, [run 49683254135](https://github.com/onestride-fr/stride/actions/runs/49683254135). Exécuteur standard Ubuntu, Google Chrome 158.0.8127.88, exclusivement loopback, profils fictifs, pas d'appel backend.

| Paquet Pages local | SHA-256 HTML | SHA-256 SW |
| --- | --- | --- |
| Stock | 519b513c5436e8b757ba8714b988f847277ca3999cac471ad62a0e50b9bc8686 | 8db2e5fca3b9e8c20a843d94f28597c29ffa8b612e786ef7ab78f5c57bd1e18f |
| QA | 53c9ba7257f848eb09f1ccfd387947b445255dae732d4fa32164f7a4e1f47908 | 8db2e5fca3b9e8c20a843d94f28597c29ffa8b612e786ef7ab78f5c57bd1e18f |

Deux arbres provenant séparément de la source, constructeur exécuté une fois sur chacun. Seul index.html diffère dans les paquets générés (diff récursif). Le premier run 49683083942 avait recalculé deux fois le suffixe de cache sur le même arbre, d'où son SW différent ; cette répétition corrige la méthode, pas l'application.

- Stock : Journal > Reprendre, salle changée + refus simulé d'écriture locale : le formulaire bascule à Entraînement et retire en mémoire le partiel malgré le disque intact. Alerte générique. Reload restaure le Journal et l'unique série ; il ne s'agit pas d'une suppression permanente reproduite.
- Candidat : premier refus laisse Journal et archive en place, texte « Séance non reprise ». Reload, nouvelle confirmation de changement de salle via le vrai bouton, puis refus sur la prochaine série : ni série ni repos avancés, les 28 kg restent affichés. Retry + double action + reload : exactement A1 27,5 kg en Salle fictive, A2 28 kg en Autre salle fictive, même programme, archive non dupliquée, témoin du profil voisin intact.
- Écran repos : glisser tactile répété, défilement au bord, clavier, mouvement réservé aux lignes non verrouillées, chrono intact aux trois tailles 390×844, 320×568, 844×390. JS, CSS et SW byte-identiques.

Périmètre : faute injectée sur l'écriture du profil (non saturation réelle), reprise après partiel et série de musculation ordinaire. Pas de preuve de mise à jour via SW actif (bloqué par le banc), Safari physique, écriture chrono/douleur/clôture, multi-onglet, partage ou sauvegarde réseau. Aucun déploiement ni changement Lab/Officielle/main.
