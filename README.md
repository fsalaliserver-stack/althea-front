# Althea Systems · front

Projet fil rouge (Bachelor CPI Dev, SUP DE VINCI) : le site e-commerce d’Althea Systems, matériel médical pour cabinets. HTML et CSS seuls, sans JavaScript (jour 2).

## Pages

| Page | Fichier |
|------|---------|
| Accueil | `index.html` |
| Catégorie (Diagnostic) | `categorie.html` |
| Produit (tensiomètre) | `produit.html` |
| Recherche | `recherche.html` |
| Se connecter | `connexion.html` |
| Créer un compte | `inscription.html` |

Styles : `css/variables.css` (charte, mode sombre) et `css/style.css`.

## Responsive (jour 2)

Mobile d’abord : le CSS sans condition est celui du téléphone ; deux paliers en `min-width` (48rem ≈ 768 px, 64rem ≈ 1 024 px). Testé à 320, 360, 768 et 1 280 px, et zoom 200 %.

### Captures

| Page      | 360 px | 768 px | 1 280 px |
|-----------|--------|--------|----------|
| Accueil   | ![](docs/captures/accueil-360.png) | ![](docs/captures/accueil-768.png) | ![](docs/captures/accueil-1280.png) |
| Catégorie | ![](docs/captures/categorie-360.png) | ![](docs/captures/categorie-768.png) | ![](docs/captures/categorie-1280.png) |
| Produit   | ![](docs/captures/produit-360.png) | ![](docs/captures/produit-768.png) | ![](docs/captures/produit-1280.png) |

Mode sombre : ![](docs/captures/accueil-sombre-1280.png)

### Ce qui cassait et comment c’est réparé

| Problème | Correction |
|----------|------------|
| contenu collé aux bords | conteneur fluide `min(100% - 2rem, 70rem)` |
| lignes trop longues sur grand écran | largeur maximum 70rem, centrée |
| en-tête sur plusieurs lignes partout | Flexbox, logo poussé à gauche avec une marge auto |
| liens trop petits pour le doigt | `min-height: 44px` sur les liens |
| image du carrousel trop fine sur téléphone | `picture` : image carrée, puis large à 768 px |
| photos produit trop lourdes | `srcset` + `sizes` : 400 ou 800 px selon l’écran |
| fiche produit en une colonne perdue | `grid-template-areas` en 2 colonnes à partir de 1 024 px |
| tableau qui fait déborder la page | zone `overflow-x: auto`, 1re colonne `sticky` |

Détail des constats : [docs/responsive.md](docs/responsive.md).

### Scores Lighthouse

| Page      | Accessibilité | Performance |
|-----------|---------------|-------------|
| Accueil   | 100           |  99         |
| Catégorie | 99            | 99          |
| Produit   | 100           | 98          |

## Sécurité

CSP sur chaque page, formulaires de compte en `post`, liens externes en `https` avec `noopener`, `.gitignore`. Détail : [docs/securite.md](docs/securite.md).


## JavaScript (jour 3)

Un seul fichier est relié aux pages : `js/main.js`, le point d'entrée. Il importe les autres modules (`type="module"`, à ouvrir avec Live Server).

| Fichier | Rôle |
|---------|------|
| `js/main.js` | Le point d'entrée : branche tout le reste |
| `js/produits.js` | Les données : un objet par produit, et `trouverProduit(id)` |
| `js/tri.js` | Les tris : recommandé, prix croissant, prix décroissant (liste blanche) |
| `js/outils.js` | `formaterPrix` : 89.9 → 89,90 € |
| `js/catalogue.js` | Crée les cartes produit, avec `textContent` seulement |
| `js/panier.js` | L'état du panier, sauvegardé dans `localStorage` (id et quantité seulement) |
| `js/vue-panier.js` | L'affichage de la page Panier |
| `js/icone-panier.js` | Le point rouge et le texte caché du lien Panier |
| `js/menu.js` | Le menu burger (`aria-expanded`, touche Échap) |
| `js/carrousel.js` | Les boutons du carrousel et la pastille active |
| `js/fiche.js` | La fiche produit : achat bloqué si épuisé, quantité vérifiée |
| `js/avis.js` | Les avis clients, chargés avec `fetch` depuis `data/avis.json` |
| `js/recherche.js` | La recherche sans accent et les filtres lus dans l'adresse |
| `js/tests.js` | Les tests, lancés avec `categorie.html?tests` |

**La règle du tri** : les produits prioritaires en tête, les autres au milieu, les épuisés toujours à la fin, même dans le tri par prix.

**La règle de sécurité** : une donnée s'écrit toujours avec `textContent`, jamais avec `innerHTML`. Toute valeur venue de l'adresse, d'un champ ou du stockage est vérifiée avant d'être utilisée. Voir `docs/securite.md` et `docs/tests-js.md`.

## Jour 4 · Données, formulaires, langues, outils

| Fichier | Rôle |
|---------|------|
| `js/produits.js` | Le catalogue lu dans `public/data/produits.json` avec `fetch`, chaque produit vérifié |
| `js/chargement.js` | « Chargement… » pendant l’attente, un message clair et « Réessayer » en cas d’erreur |
| `js/recherche.js` | Recherche avancée : facettes, ordre de correspondance (Levenshtein), tris dans les deux sens |
| `js/validation.js` | Les règles des formulaires (nom, e-mail, 5 règles du mot de passe) |
| `js/formulaires.js` | Messages à côté de chaque champ, résumé des erreurs, connexion simulée |
| `js/langue.js` | Français, anglais, arabe (de droite à gauche) : `t()`, `tn()`, `Intl` |

## Installation

Prérequis : Node.js 20.19 ou plus, Git.

    git clone https://github.com/fsalaliserver-stack/althea-front.git
    cd althea-front
    git switch faezeh/recette
    npm install
    npm run dev        # serveur de développement : http://localhost:5173/
    npm run build      # site final dans dist/
    npm run preview    # tester le site final

Les tests se lancent en développement : `http://localhost:5173/categorie.html?tests` (la console doit afficher « Tests : 31 / 31 réussis »).

Les fichiers lus par `fetch` (données, traductions) et les images sont dans `public/`. Langues : `?lang=fr`, `?lang=en`, `?lang=ar`.
