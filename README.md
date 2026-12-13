# Module Master BEE — télédétection et apprentissage automatique

Page : [index.html](./index.html) • Notebook : [master-bee-random-forest.ipynb](./master-bee-random-forest.ipynb).

## Prérequis
Le professeur fournit des **CSV de pixels Sentinel-2 réellement acquis**, corrigés et géoréférencés avec les colonnes `lon,lat,B2,B3,B4,B8,B11,B12`. Bandes à la même résolution, valeurs de réflectance cohérentes et nuages filtrés. Chaque ligne représente un pixel, avec éventuellement `date`, `scene` et `id`.

## Déroulé
25 min YOLO/RT-DETR poissons, 45 min recherche datasets, 20 min Sentinel-2 / Copernicus, 30 min création d'interface avec ChatGPT, 40 min annotation sur la page, 20 min Random Forest Colab, 35 min analyse multi-boîtes et 25 min présentation.

## Pipeline
- Ouvrir `index.html` dans GitHub Pages et importer le CSV.
- Dessiner des polygones et annoter : classes selon la question scientifique.
- Télécharger `bee_annotations.csv`, puis l'importer dans le Colab Random Forest.
- Entraîner et évaluer par groupes de polygones ; télécharger `rf_model.json`.
- Importer `rf_model.json` et un CSV de pixels sur la page, dessiner une ou plusieurs boîtes, lancer l'inférence, exporter `bee_predictions.csv`.

Les données sont exportées sur l'ordinateur de l'étudiant. **Aucun stockage partagé automatique** n'est configuré. GitHub Pages est un site statique. **Pas de téléchargement Sentinel-2 direct dans le navigateur** ; utiliser prepare-sentinel.ipynb. Les CSV datés permettent une analyse temporelle. Pour construire une vraie série temporelle, fournir plusieurs scènes datées et comparables, ou ajouter un backend authentifié.

Copernicus Sentinel Hub nécessite OAuth : ne jamais publier un client secret dans un dépôt public. L'interface utilise le fond de plan OpenStreetMap, non une couche satellite Sentinel-2. Les points affichés viennent du CSV importé. La carte et les proportions de pixels ne sont scientifiquement valides que si la grille est cohérente et que les classes ont été contrôlées.