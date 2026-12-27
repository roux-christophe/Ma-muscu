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
| `v3f-design.js` | Écran de séance, pictogrammes, états vides, page « Installer IronNutra » |
| `v3g-perf.js` | Mon total (points GL IPF), frise des cycles, forme et charges, mode exemple |
| `v3h-pause.js` | Semaines sans séance du programme non comptées (plans à semaines) |
| `v3i-annee.js` | Écran « Mon année » (bilan annuel graphique) |
| `v3j-verre.js` | Thème « Verre » (Réglages › Thème) |
| `v3k-acier.js` | Statue signature (accueil, fin de séance) + thème « Acier » |
| `boot.js` | Démarrage |
| `html5-qrcode.min.js` | Lecteur de code-barres (Apache-2.0), chargé à la demande |
| `qrcode-generator.js` | Création du QR code de la page Installer (licence MIT), chargé à la demande |
| `barlow-condensed-800.woff2` | Police des grands chiffres (SIL Open Font License, voir `barlow-condensed-LICENSE.txt`) |
| `ob-*.png`, `ob-*.jpg`, `etat-vide.png` | Images de la présentation et des écrans vides |
| `*.jpg` | Images des exercices |

Chaque fichier `.js` se termine par son empreinte : l'appli signale dans Réglages > Mes données
un fichier oublié lors d'un dépôt. Déposer toujours tous les fichiers modifiés en une seule fois.
