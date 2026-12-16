# Veille marché – motorisation & maison connectée

Rapports hebdomadaires de veille (Europe) publiés en HTML via GitHub Pages.

- `index.html` : page d'accueil qui liste les rapports
- `rapports/AAAA-MM-JJ.html` : un rapport par semaine
- `rapports/index.json` : liste des rapports (date, titre, résumé, fichier)

## Structure d'un rapport

Chaque rapport reprend la structure de `rapports/2026-12-14.html` :

- `<link rel="stylesheet" href="../assets/rapport.css">` dans le `<head>` et `<script src="../assets/onglets.js"></script>` avant `</body>`
- un `<section data-onglet="Nom">` par onglet : Synthèse, Concurrents, Catégories, Prix, Brevets et appels d'offres, Tendances et actions
- concurrents en `<div class="carte"><h3>Nom 🟢</h3>… <span class="impact">Impact pour Somfy : …</span></div>`
- la fiabilité (🟢 🟡 🔴) écrite dans le texte de chaque élément : le filtre la détecte tout seul

## Données du site (accueil : onglets Prix, Concurrents, Recherche)

- `data/signaux.json` et `data/prix.json` sont générés à partir des CSV de veille :
  `python3 scripts/maj_donnees.py /mnt/project-files/veille-motorisation/`
- `concurrent.html?c=<id>` affiche toutes les infos d'un concurrent (liste et alias dans `assets/site.js`)
- la recherche de l'accueil lit le texte de tous les rapports listés dans `rapports/index.json`
