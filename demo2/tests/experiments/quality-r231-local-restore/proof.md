# r231 restauration native isolée

`BASELINE=1 node guard.cjs /chemin/DEMO-R231` observe la panne existante ; `node guard.cjs /chemin/DEMO-R231` applique uniquement le garde et rejoue les contrôles en mémoire dans Chromium. `node guard.cjs /chemin/DEMO-R231/index.html --emit-index > candidat.html` construit un HTML de répétition, pas un artefact à publier. Pour appliquer au fichier RAW exact, fixer `EXACT_RAW` à son SHA-256 vérifié, passer son chemin puis exécuter le build officiel de Démo et la suite de contrôles habituelle. Aucun service hors localhost, aucune donnée réelle. Ne touche que `strideBackupData`.

```text
{
  "exactR231": true,
  "baseline": true,
  "externalRequests": "blocked",
  "outputs": [
    {
      "name": "journal:null record",
      "committed": true,
      "usable": false,
      "alerts": [
        "Sauvegarde incompatible. Aucun profil ajouté."
      ],
      "profileCount": 2,
      "witness": true,
      "activeVerified": true,
      "reset": true
    },
    {
      "name": "journal:non-array logs",
      "committed": true,
      "usable": false,
      "alerts": [
        "Sauvegarde incompatible. Aucun profil ajouté."
      ],
      "profileCount": 2,
      "witness": true,
      "activeVerified": true,
      "reset": true
    },
    {
      "name": "journal:null set",
      "committed": true,
      "usable": false,
      "alerts": [
        "Sauvegarde incompatible. Aucun profil ajouté."
      ],
      "profileCount": 2,
      "witness": true,
      "activeVerified": true,
      "reset": true
    },
    {
      "name": "active:invalid position",
      "committed": true,
      "usable": true,
      "alerts": [],
      "profileCount": 2,
      "witness": true,
      "activeVerified": true,
      "reset": true
    },
    {
      "name": "active:invalid logs",
      "committed": true,
      "usable": true,
      "alerts": [],
      "profileCount": 2,
      "witness": true,
      "activeVerified": true,
      "reset": true
    },
    {
      "name": "valid:legacy journal",
      "committed": true,
      "usable": true,
      "alerts": [],
      "profileCount": 2,
      "witness": true,
      "activeVerified": true,
      "reset": true
    },
    {
      "name": "valid:active workbook",
      "committed": true,
      "usable": true,
      "alerts": [],
      "profileCount": 2,
      "witness": true,
      "activeVerified": true,
      "reset": true
    },
    {
      "name": "valid:last screen",
      "committed": true,
      "usable": true,
      "alerts": [],
      "profileCount": 2,
      "witness": true,
      "activeVerified": true,
      "reset": true
    },
    {
      "name": "bundle:all-or-nothing",
      "committed": true,
      "usable": true,
      "alerts": [],
      "profileCount": 4,
      "witness": true,
      "activeVerified": true,
      "reset": true
    }
  ]
}
{
  "exactR231": true,
  "baseline": false,
  "externalRequests": "blocked",
  "outputs": [
    {
      "name": "journal:null record",
      "committed": false,
      "usable": true,
      "alerts": [
        "Sauvegarde incompatible. Aucun profil ajouté."
      ],
      "profileCount": 2,
      "witness": true,
      "activeVerified": true,
      "reset": true
    },
    {
      "name": "journal:non-array logs",
      "committed": false,
      "usable": true,
      "alerts": [
        "Sauvegarde incompatible. Aucun profil ajouté."
      ],
      "profileCount": 2,
      "witness": true,
      "activeVerified": true,
      "reset": true
    },
    {
      "name": "journal:null set",
      "committed": false,
      "usable": true,
      "alerts": [
        "Sauvegarde incompatible. Aucun profil ajouté."
      ],
      "profileCount": 2,
      "witness": true,
      "activeVerified": true,
      "reset": true
    },
    {
      "name": "active:invalid position",
      "committed": false,
      "usable": true,
      "alerts": [
        "Sauvegarde incompatible. Aucun profil ajouté."
      ],
      "profileCount": 2,
      "witness": true,
      "activeVerified": false,
      "reset": true
    },
    {
      "name": "active:invalid logs",
      "committed": false,
      "usable": true,
      "alerts": [
        "Sauvegarde incompatible. Aucun profil ajouté."
      ],
      "profileCount": 2,
      "witness": true,
      "activeVerified": false,
      "reset": true
    },
    {
      "name": "valid:legacy journal",
      "committed": true,
      "usable": true,
      "alerts": [],
      "profileCount": 2,
      "witness": true,
      "activeVerified": true,
      "reset": true
    },
    {
      "name": "valid:active workbook",
      "committed": true,
      "usable": true,
      "alerts": [],
      "profileCount": 2,
      "witness": true,
      "activeVerified": true,
      "reset": true
    },
    {
      "name": "valid:last screen",
      "committed": true,
      "usable": true,
      "alerts": [],
      "profileCount": 2,
      "witness": true,
      "activeVerified": true,
      "reset": true
    },
    {
      "name": "bundle:all-or-nothing",
      "committed": false,
      "usable": true,
      "alerts": [
        "Sauvegarde incompatible. Aucun profil ajouté."
      ],
      "profileCount": 2,
      "witness": true,
      "activeVerified": true,
      "reset": true
    }
  ]
}
```
