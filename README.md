# BEE Ecosystem Lab

**Master Biodiversité, Écologie et Évolution (BEE) · Université d’Angers · TP de 4 heures**

Observer les écosystèmes avec l’intelligence artificielle : passer de l’image annotée à une information scientifique exploitable.

## [Accéder au site interactif du cours](https://hereariim.github.io/BEE-Ecosystem-Lab/)

Ce dépôt est indépendant d'AI Learning Lab.

## Objectifs pédagogiques

- Comprendre la détection d'objets, la convolution et l'attention des Transformers.
- Identifier des bases de données adaptées à la classification, la détection et la segmentation.
- Découvrir Sentinel-2, ses bandes spectrales et ses indices environnementaux.
- Concevoir un outil d'analyse avec ChatGPT.
- Annoter des pixels, entraîner un Random Forest et analyser des changements environnementaux.

## Déroulement de la séance

| Partie | Activité | Durée |
|---|---|---:|
| [01 — Détection](https://hereariim.github.io/BEE-Ecosystem-Lab/#part1) | Comparaison interactive CNN / Transformer sur une girafe, AP et mAP, TP YOLO / RT-DETR poissons | 25 min |
| [02 — Bases de données](https://hereariim.github.io/BEE-Ecosystem-Lab/#part2) | Recherche de datasets annotés et présentation de 5 min par groupe | 45 min |
| [03 — Sentinel-2](https://hereariim.github.io/BEE-Ecosystem-Lab/#part3) | Copernicus, RGB, infrarouge, NDVI, NDMI, NDBI, NBR et séries temporelles | 20 min |
| [04 — Concevoir](https://hereariim.github.io/BEE-Ecosystem-Lab/#part4) | Créer une interface de suivi du NDVI avec ChatGPT | 30 min |
| [05 — Annotation](https://hereariim.github.io/BEE-Ecosystem-Lab/#part5) | Construire un dataset multispectral annoté selon un protocole | 40 min |
| [06 — Random Forest](https://hereariim.github.io/BEE-Ecosystem-Lab/#part6) | Entraîner et évaluer un classificateur de pixels | 20 min |
| [07 — Analyse](https://hereariim.github.io/BEE-Ecosystem-Lab/#part7) | Inférence sur plusieurs boîtes et dates, interprétation écologique | 35 min |
| [08 — Restitution](https://hereariim.github.io/BEE-Ecosystem-Lab/#part8) | Présentation des trois groupes | 25 min |
| **Total** | | **240 min** |

## Notebooks Google Colab

| Notebook | Accès |
|---|---|
| Détection de poissons — GFISHERD24, YOLO11n / RT-DETR-L | [Ouvrir dans Colab](https://colab.research.google.com/github/hereariim/BEE-Ecosystem-Lab/blob/main/detection.ipynb) |
| Préparation de scènes Sentinel-2 L2A — Microsoft Planetary Computer | [Ouvrir dans Colab](https://colab.research.google.com/github/hereariim/BEE-Ecosystem-Lab/blob/main/prepare-sentinel.ipynb) |
| Entraînement Random Forest | [Ouvrir dans Colab](https://colab.research.google.com/github/hereariim/BEE-Ecosystem-Lab/blob/main/master-bee-random-forest.ipynb) |

## Trois problématiques scientifiques

| Groupe | Question | Classes proposées |
|---|---|---|
| Urbanisation | Comment évolue la surface bâtie ? | Bâti, végétation, sol nu, eau |
| Déforestation | Comment évolue la couverture forestière ? | Forêt, végétation basse, sol nu, eau |
| Sécheresse | Quand observe-t-on un dessèchement de la végétation ? | Végétation verte, végétation sèche, sol nu, eau |

Le NDVI ne démontre pas à lui seul un stress hydrique. Comparer les saisons, le NDMI et les données météorologiques.

## Préparation des données et parcours technique

Le professeur prépare les scènes réelles avec le notebook Sentinel-2 avant la séance. Utiliser une grille commune, des réflectances cohérentes et un masque de nuages. Le CSV contient au minimum `lon,lat,B2,B3,B4,B8,B11,B12` ; ajouter `date` pour l'analyse temporelle et idéalement `scene,id`.

1. Importer une scène dans l'atelier d'annotation du site.
2. Choisir le thème et la classe, tracer des polygones homogènes et valider. Éviter les nuages, ombres, pixels mixtes, classes incertaines et recouvrements. Vérifier les labels avec des images de référence.
3. Exporter `bee_annotations.csv`.
4. Importer le CSV dans le Colab Random Forest ; évaluer sur des polygones distincts, examiner la matrice de confusion et l'importance des variables.
5. Exporter `rf_model.json`, puis le charger dans l'atelier d'analyse avec les pixels à analyser.
6. Dessiner une ou plusieurs boîtes, lancer l'inférence, consulter les proportions de classes par date et le graphique NDVI, exporter `bee_predictions.csv`.

Le Random Forest permet une segmentation sémantique par classification de chaque pixel. L'interface exportée utilise le vote des classes des arbres ; scikit-learn agrège les probabilités des arbres, ce qui peut produire des prédictions différentes.

## Restitution : six diapositives

1. Problématique, hypothèse, région et dates.
2. Données, classes, annotations et effectifs.
3. Modèle, protocole d'évaluation et performances.
4. Cartes de segmentation avec légendes.
5. Évolution temporelle et résultats quantitatifs.
6. Conclusion scientifique, incertitudes et limites.

## Structure du dépôt

```text
BEE-Ecosystem-Lab/
├── index.html                     # Cours et ateliers web
├── detection.ipynb                # Détection de poissons
├── prepare-sentinel.ipynb         # Préparation Sentinel-2
├── master-bee-random-forest.ipynb # Entraînement et export JSON
└── README.md
```

## Ressources

- [Copernicus Browser](https://browser.dataspace.copernicus.eu/)
- [ESA — Sentinel-2](https://www.esa.int/Applications/Observing_the_Earth/Copernicus/Sentinel-2)
- [GFISHERD24 — dépôt source](https://github.com/SEFSC/FATES-ATI-EnhancedYOLOv8)
- [Oxford Flowers 102](https://www.robots.ox.ac.uk/~vgg/data/flowers/102/)
- [Global Wheat Head Detection](https://www.global-wheat.com/)
- [DeepGlobe](https://deepglobe.org/)

## Limites et état de validation

Le site statique utilise Leaflet et OpenStreetMap ; le fond cartographique n'est pas une image Sentinel-2. Les points affichés proviennent des CSV importés. Les annotations sont exportées localement, sans stockage centralisé. Les illustrations de datasets, de modalités, de l'atelier et de la girafe sont schématiques ; l'attention illustrée repose sur une similarité de couleur et texture, pas sur un Transformer entraîné. Les labels visuels ne constituent pas une vérité terrain indépendante.

Les notebooks, l'acquisition réelle et le parcours navigateur de bout en bout restent à valider avant la séance. Ne jamais publier de secrets d'API dans ce dépôt public.

Pour déployer le site : Settings → Pages → Deploy from a branch → main → / (root).

## Espace enseignant

[Dashboard enseignant — performances de détection en direct](https://hereariim.github.io/BEE-Ecosystem-Lab/dashboard.html)

Session : `BEE-TURTLE-2026`. Connexion Firebase enseignant requise. Le lien n’est pas affiché dans le site étudiant.
