
# Althea Systems

Projet de développement web réalisé dans le cadre du TP Jour 1.

## Technologies utilisées
- HTML5
- CSS3
- JavaScript ES6

## Structure
- index.html : page d'accueil
- produit.html : fiche produit
- css/ : feuilles de style
- js/ : scripts JavaScript
- img/ : images
- docs/ : documentation

## Fonctionnalités
- Navigation entre les pages
- Menu mobile
- Ajout au panier
- Affichage du stock

# Althea Systems

## Présentation du projet

Althea Systems est un site e-commerce spécialisé dans la présentation et la vente de matériel médical.

Le projet a pour objectif de proposer une interface accessible, responsive et simple à utiliser, permettant aux utilisateurs de consulter un catalogue de produits, rechercher des articles et gérer un panier.

## Technologies utilisées

### HTML5
- Structure des différentes pages.
- Formulaires et champs de saisie.
- Tableaux et listes.
- Utilisation de balises sémantiques.
- Accessibilité avec les attributs ARIA.

### CSS3
- Mise en forme des pages.
- Variables CSS.
- Design responsive.
- Approche mobile-first.
- Media queries.
- Mode clair et sombre selon les préférences du système.
- Adaptation aux différentes tailles d'écran.

### JavaScript
- Gestion dynamique du catalogue.
- Tri des produits par prix, nom et disponibilité.
- Recherche de produits.
- Filtrage par catégorie et disponibilité.
- Gestion du stock.
- Ajout et suppression des articles du panier.
- Modification des quantités.
- Calcul automatique du total.
- Sauvegarde du panier avec LocalStorage.
- Synchronisation du panier entre plusieurs onglets.
- Gestion du menu mobile.
- Fonctionnement du carrousel.
- Chargement des avis clients avec Fetch API et JSON.
- Validation des formulaires.
- Manipulation du DOM avec les méthodes JavaScript.

## Organisation du projet

```text
althea-front/
│
├── index.html
├── produit.html
├── categorie.html
├── recherche.html
├── connexion.html
├── inscription.html
├── panier.html
├── contact.html
├── a-propos.html
├── cgu.html
├── mentions-legales.html
├── mot-de-passe-oublie.html
│
├── css/
│   ├── variables.css
│   └── style.css
│
├── js/
│   ├── produits.js
│   ├── tri.js
│   ├── outils.js
│   ├── catalogue.js
│   ├── main.js
│   ├── menu.js
│   ├── carrousel.js
│   ├── fiche.js
│   ├── avis.js
│   ├── recherche.js
│   ├── panier.js
│   ├── vue-panier.js
│   └── compte.js
│
├── data/
│   └── avis.json
│
├── img/
│
└── docs/
    └── responsive.md
```

## Fonctionnalités principales

### Catalogue
- Affichage des produits.
- Tri des produits.
- Filtrage selon la disponibilité.
- Présentation des informations et des prix.

### Recherche
- Recherche par nom.
- Recherche par description et caractéristiques.
- Filtrage par prix.
- Filtrage par catégorie.
- Filtrage des produits disponibles.

### Fiche produit
- Présentation détaillée du produit.
- Affichage du prix et du stock.
- Sélection de la quantité.
- Ajout au panier.
- Affichage des avis clients.

### Panier
- Ajout d'articles.
- Modification des quantités.
- Suppression d'articles.
- Calcul automatique du montant total.
- Conservation du panier grâce à LocalStorage.

### Interface utilisateur
- Navigation entre les pages.
- Menu mobile.
- Carrousel d'images.
- Adaptation aux mobiles, tablettes et ordinateurs.
- Liens vers les versions française, anglaise et arabe.

## Responsive Design

Le site utilise une approche mobile-first afin de s'adapter aux différents appareils.

Les principaux points de rupture sont :

- 48 rem : adaptation tablette.
- 64 rem : adaptation ordinateur.

## Accessibilité et sécurité

- Utilisation de balises HTML sémantiques.
- Attributs alternatifs pour les images.
- Labels associés aux champs de formulaire.
- Attributs ARIA pour améliorer l'accessibilité.
- Manipulation du contenu avec `textContent` plutôt que `innerHTML`.
- Validation des données saisies côté navigateur.
- Politique de sécurité CSP.

## Installation et utilisation

1. Télécharger ou récupérer le projet.
2. Ouvrir le dossier `althea-front` dans Visual Studio Code.
3. Installer l'extension Live Server si nécessaire.
4. Ouvrir le fichier `index.html` avec Live Server.
5. Naviguer sur les différentes pages du site.

L'utilisation d'un serveur local est nécessaire pour permettre le chargement du fichier JSON avec Fetch API.

## Limites actuelles

Ce projet constitue une interface front-end.

Les fonctionnalités suivantes nécessitent encore un développement back-end :

- Authentification réelle des utilisateurs.
- Création et gestion des comptes.
- Réinitialisation du mot de passe.
- Envoi des formulaires.
- Paiement en ligne.
- Gestion des commandes.
- Stockage permanent des produits et des avis.

Le panier est actuellement sauvegardé localement dans le navigateur.

## Auteur
Mariam Sacko
Projet réalisé dans le cadre d'un travail pratique de développement web.

**Projet : Althea Systems**