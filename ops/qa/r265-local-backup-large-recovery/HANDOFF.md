# Qualité OneStride — sauvegarde locale volumineuse, refus d’écriture et reprise

**Continuation de la recette du correctif `146ca47fe3b3602f7fecc439695c535fcb025abb`**, comparé au stock `aa755d1f867e1552e5397082cbdd9b6f91a4ae11`. Le lot ne modifie aucun fichier produit de plus. Aucun envoi de données à un service, aucun Supabase, aucune édition publique. Racine HTTP de test, vrai worker Chromium et véritable coupure d’origine. Les profils et les mesures sont fictifs ; les photos sont des pixels factices enfermés dans les JSON locaux.

| Donnée réellement testée | Volume |
|---|---:|
| Écart entre le premier et dernier entraînement du profil exporté | au moins 1 090 jours |
| Entrées du Journal avant restauration, puis après clôture de la séance active restaurée | 411 → 412 |
| Lignes enregistrées dans le Journal source | 2 877, y compris les entrées chronométrées |
| Mesures corporelles du profil source | 145 |
| JSON d’un profil, et JSON des deux profils | 1 095 665 et 1 143 154 octets sur le candidat |
| Photos factices | 17 dans le profil principal, 1 dans le témoin |

[Recette A/B principale 2/2](https://github.com/onestride-fr/stride/actions/runs/49975910627), workflow lancé sur `836d8a74`. Les deux profils sont réellement exportés par Configuration → Sauvegarde et restauration via le gestionnaire de téléchargements. Une seule série de la vraie deuxième séance est déjà consignée au moment de l’export, puis l’original est fini séparément. L’annulation de la confirmation d’ajout et un fichier à qui manque le Journal d’un des deux profils n’inscrivent rien. Un remplissage temporaire distinct dans `localStorage` va jusqu’à un vrai `QuotaExceededError`, à moins de 2 048 caractères du seuil de ce contexte de test : l’import annonce « Stockage plein. Aucun profil ajouté. » et les états originaux restent à l’octet. Un nouveau téléchargement reste possible pendant la saturation. Après libération, le même fichier est importé en deux copies, sans remplacer les deux profils originaux.

La copie du premier profil est choisie dans l’interface ; après recharge hors ligne, le programme, les anciennes lignes, mesures, photos et le brouillon actif sont restaurés. Le lecteur reprend la série déjà en cours et clôture la **séance 2 une seule fois** dans la copie. Le Journal original et le profil témoin restent entiers et n’ont pas été modifiés par l’import. Ce banc ne reproduit pas plusieurs années d’utilisation physique : il contient des copies datées des formes produites par des séances natives et vérifie un vrai démarrage/rechargement sur ce volume.

Les [preuves antérieures sur petit volume](https://github.com/onestride-fr/stride/actions/runs/49959723690) et [leur marche/retour PWA](https://github.com/onestride-fr/stride/actions/runs/49960933341) restent distinctes. Ce banc ne teste pas restauration de téléphone, quota d’un appareil iOS réel, l’impact de plusieurs centaines de photos volumineuses, ni sauvegarde distante. La limite de 220 Ko du module pilote distant n'est pas concernée. Aucune intégration.

### Comparaison exacte du refus d’accès distinct du quota

[Recette finale A/B 2/2](https://github.com/onestride-fr/stride/actions/runs/49976034736), SHA QA `dac475d20d0d3ebc4f868123d354f94432412654`, [candidat](https://github.com/onestride-fr/stride/actions/runs/49976034736/job/154045601598), [stock](https://github.com/onestride-fr/stride/actions/runs/49976034736/job/154045601746). Le même ensemble native repasse, avec annulation supplémentaire du sélecteur de fichier. Après le véritable quota et la libération d’espace, injecter **un seul refus `SecurityError` ciblé sur la clé des profils** : le stock dit à tort « Sauvegarde incompatible. Aucun profil ajouté. » ; `146ca47f` répond « Stockage indisponible : la restauration a été interrompue. Aucun profil ajouté. » Les deux préservent exactement données et Journal et la nouvelle tentative fonctionne après levée du refus. 117/121 vraies coupures de requête selon bras, 2 copies seulement, aucun doublon. Le refus système est simulé, la saturation ne l’est pas. Aucun nouveau défaut au quota n’a été observé ; aucune retouche ajoutée.
