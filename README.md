# IronNutra

Application web (PWA) de suivi musculation et nutrition. Données 100 % locales sur le téléphone.

## Fichiers (tous à la racine du dépôt)

| Fichier | Rôle |
|---|---|
| `index.html` | Page de l'appli : structure, version (`APP_BUILD_VERSION`) et liste des fichiers attendus (`IRON_FILES`) |
| `sw.js` | Mode hors-ligne (service worker) |
| `app.css`, `v3.css` | Styles |
| `donnees.js` | Programmes, base d'aliments (Ciqual 2025 + Open Food Facts), recettes |
| `app.js` | Cœur de l'appli |
| `v2-*.js`, `v2c…v2l-*.js` | Évolutions de nov.-déc. 2026, dans l'ordre de chargement |
| `v3a-donnees.js` | Protection des données, sauvegarde, hors-ligne |
| `v3b-sport.js` | Ressenti, sangles, disques, max estimé, poigne |
| `v3c-nutrition.js` | Garde-fou du déficit, protéines par repas, scanner, montre, export IA |
| `v3d-minuterie.js` | Minuterie de repos (plein écran, décompte, sons, dépassement) |
| `v3e-presentation.js` | Présentation de première ouverture et réglage express |
| `boot.js` | Démarrage |
| `html5-qrcode.min.js` | Lecteur de code-barres (Apache-2.0), chargé à la demande |
| `barlow-condensed-800.woff2` | Police des grands chiffres (SIL Open Font License, voir `barlow-condensed-LICENSE.txt`) |
| `ob-*.png`, `ob-*.jpg` | Images de la présentation |
| `*.jpg` | Images des exercices |

Chaque fichier `.js` se termine par son empreinte : l'appli signale dans Réglages > Mes données
un fichier oublié lors d'un dépôt. Déposer toujours tous les fichiers modifiés en une seule fois.
