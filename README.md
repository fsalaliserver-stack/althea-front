# Althea Systems · front-end

Site vitrine en HTML, CSS et JavaScript (ES6), sans framework. Projet fil rouge du module « HTML, CSS et JavaScript ES6 », Bachelor CPI Dev 2026-2027.

**7 pages** : Accueil (`index.html`), Catalogue (`categorie.html`), Produit (`produit.html?id=…`), Recherche (`recherche.html`), Panier (`panier.html`), Inscription (`inscription.html`), Connexion (`connexion.html`).
**3 langues** : français, anglais, arabe (de droite à gauche), avec `?lang=fr`, `?lang=en`, `?lang=ar`.

## Prérequis

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) **20.19 ou plus** (`node -v` pour vérifier) ; npm est installé avec Node.

## Installation

```bash
git clone <adresse-du-depot>
cd althea-front
npm install
```

## Commandes

| Commande | Ce qu’elle fait |
|----------|-----------------|
| `npm run dev` | serveur de développement (Vite) : une adresse s’affiche, la page se recharge toute seule |
| `npm run build` | construit le site (regroupé et minifié) dans `dist/` |
| `npm run preview` | sert `dist/` pour tester ce qui sera mis en ligne |

> Ouvrez le site avec `npm run dev` ou `npm run preview`, pas en double-cliquant sur un fichier : les données sont lues avec `fetch`, qui demande un serveur.

## Tests

Les tests automatiques ne tournent qu’en développement. Lancez `npm run dev`, puis ouvrez par exemple `http://localhost:5173/categorie.html?tests` : la console doit afficher « Tests : 48 / 48 réussis ». La recette complète (à cocher) est dans `docs/tests-js.md`. Le site construit n’embarque pas les tests.

## Organisation

```
index.html … connexion.html   les 7 pages (aucun CSS ni JavaScript dans le HTML)
css/                          variables.css (thème clair/sombre) et style.css
js/                           un module par sujet (main.js est le point d’entrée)
public/                       copié tel quel dans dist/ : img/, data/ (produits.json, avis.json),
                              i18n/ (dictionnaires fr, en, ar + traductions des produits et des avis en, ar)
docs/                         analyse, responsive, sécurité, tests, intersession, démonstration
vite.config.js                la liste des 7 pages et base « ./ »
```

Les modules JavaScript, dans l’ordre où `js/main.js` les lance : `langue.js` (dictionnaires, `t()`, `tn()`), `produits.js` (catalogue lu dans le JSON et vérifié), `chargement.js` (« Chargement… » et erreurs), `panier.js`, puis les pages : `accueil.js`, `categorie.js`, `fiche.js`, `avis.js`, `recherche.js`, `vue-panier.js`, `formulaires.js`, `compte.js`.

## Ajouter un produit ou une langue

- **Un produit** : une entrée dans `public/data/produits.json`, une image dans `public/img/` (et son nom dans la table `IMAGES` de `js/produits.js` si le fichier ne s’appelle pas `<id>.jpg`), puis sa traduction dans `public/i18n/produits.en.json` et `produits.ar.json` (sans traduction, le texte reste en français).
- **Une langue** : un dictionnaire `public/i18n/<code>.json` avec les mêmes clés, les traductions des produits et des avis, et le code dans `LANGUES` (`js/langue.js`).

## Règles du projet

- Jamais de CSS ni de JavaScript dans le HTML.
- Toute donnée extérieure (JSON, adresse, saisie) est vérifiée par une liste blanche et écrite avec `textContent`.
- La validation dans le navigateur aide ; seul le serveur protège (voir `docs/securite.md`).
- Aucun secret dans le front : tout `dist/` est public.

## Équipe

| Membre | Contribution |
|--------|--------------|
| …… | …… |

Chaque membre commite à son nom : `git shortlog -sn`.
