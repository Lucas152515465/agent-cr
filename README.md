# Veille marché – motorisation & maison connectée

Rapports hebdomadaires de veille (Europe) publiés en HTML via GitHub Pages.

- `index.html` : page d'accueil en 6 sections (Étude marketing, Veille concurrentielle, Paid Media, Marketing automation, Tracking et performances, SEO et GEO), chacune avec les onglets À retenir, Concurrents, Prix, Rapports, Rechercher. Adresse d'une vue : `index.html#paid-media/prix`
- `rapports/AAAA-MM-JJ.html` : un rapport par semaine
- `rapports/index.json` : liste des rapports (date, titre, résumé, fichier, sections)

## Structure d'un rapport

Chaque rapport reprend la structure de `rapports/2026-12-14.html` :

- `<link rel="stylesheet" href="../assets/rapport.css">` dans le `<head>` et `<script src="../assets/onglets.js"></script>` avant `</body>`
- un `<section data-onglet="Nom">` par onglet : Synthèse, Concurrents, Catégories, Prix, Marketing (depuis le 28/12/2026 : un `<h3>` par section Étude marketing, Paid Media, Marketing automation, Tracking et performances, SEO et GEO), Brevets et appels d'offres, Tendances et actions
- concurrents en `<div class="carte"><h3>Nom 🟢</h3>… <span class="impact">Impact pour Somfy : …</span></div>`
- la fiabilité (🟢 🟡 🔴) écrite dans le texte de chaque élément : le filtre la détecte tout seul

## Sections

Id des sections (liste et textes dans `assets/site.js`, constante `SECTIONS`) :
`etude-marketing`, `veille-concurrentielle`, `paid-media`, `marketing-automation`, `tracking`, `seo-geo`.

Chaque info (`data/signaux.json`), prix (`data/prix.json`) et rapport (`rapports/index.json`) porte un champ
`sections` (liste d'id). Sans ce champ, l'élément est rangé dans `veille-concurrentielle`.
Dans les CSV, c'est la dernière colonne `sections`, id séparés par des virgules (ex. `veille-concurrentielle,paid-media`).
Une section sans info affiche ce qu'elle suivra ; son onglet Prix accueille ses propres relevés
(coûts CPC/CPM pour Paid Media, prix des outils pour Automation, Tracking, SEO/GEO).

## Données du site

- `data/signaux.json` et `data/prix.json` sont générés à partir des CSV de veille :
  `python3 scripts/maj_donnees.py /mnt/project-files/veille-motorisation/`
- `concurrent.html?c=<id>` affiche toutes les infos d'un concurrent (liste et alias dans `assets/site.js`)
- la recherche de l'accueil lit le texte de tous les rapports listés dans `rapports/index.json`
