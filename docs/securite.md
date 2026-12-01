# Sécurité · Althea Systems

| Protection | Où | Contre quoi |
|------------|----|-------------|
| CSP (`default-src 'self'` …) | `<head>` de chaque page | code injecté, scripts et styles venus d’ailleurs |
| `method="post"` + bons `autocomplete` / `type` | Connexion, Inscription | mot de passe dans l’adresse ou l’historique |
| `https://` + `rel="noopener noreferrer"` | liens externes du pied | page ouverte qui prend le contrôle de l’onglet |
| `.gitignore` | racine | secrets et fichiers de machine envoyés sur le dépôt |
| `textContent` seulement | `js/catalogue.js`, `js/avis.js`, `js/recherche.js`, `js/vue-panier.js`, `js/fiche.js`, `js/langue.js` | XSS |
| liste blanche du tri (`lireTri`) et de la recherche (`CATEGORIES`, `TRIS_RECHERCHE`) | `js/tri.js`, `js/recherche.js` | valeurs bricolées dans l’adresse |
| liste blanche de la langue (`LANGUES`) | `js/langue.js` | `?lang=../../x` ou `?lang=<script>` |
| liste blanche de l’id produit (`trouverProduit`) | `js/fiche.js` | `produit.html?id=<script>` |
| `lireNombre` et `Number.isFinite` | `js/recherche.js` | prix « abc » ou négatif dans l’adresse |
| `produitValide` : chaque produit du JSON est vérifié, sinon écarté | `js/produits.js` | fichier de données abîmé ou piégé |
| 4 types d’erreur (`reseau`, `absent`, `serveur`, `format`) | `js/produits.js`, `js/chargement.js` | page cassée ou vide sans explication |
| quantité revérifiée en JavaScript | `js/fiche.js`, `js/vue-panier.js` | `min` / `max` retirés dans l’inspecteur |
| relecture vérifiée du `localStorage` | `js/panier.js` | stockage modifié ou abîmé ; seuls `id` et `quantite` sont rangés, jamais le prix |
| message de connexion vague : « E-mail ou mot de passe incorrect. » | `js/compte.js` | un pirate qui teste quels e-mails existent |
| `dist/` : pas de `tests.js`, pas de secret | `js/main.js` (`import.meta.env.DEV`) | code de test et clés livrés au public |

## Le navigateur aide, seul le serveur protège

Le navigateur appartient au visiteur : il peut retirer `required` ou `novalidate`, modifier le JavaScript ou le désactiver. La validation des formulaires (`js/validation.js`) améliore le confort, **elle ne protège rien**. Le serveur refera toutes les vérifications : même règles, mêmes limites, sur chaque donnée reçue.

Expérience faite à l’étape 11 : dans l’inspecteur, retirer `novalidate` et `required`, désactiver le JavaScript, envoyer un formulaire vide → rien ne l’arrête côté navigateur.

## Ce qu’on ne garde jamais dans le navigateur

`localStorage` se lit avec l’inspecteur (onglet Application). Il ne contient que :

- `althea-panier` : des `id` et des quantités (jamais de prix) ;
- `althea-langue` : `fr`, `en` ou `ar`.

**Jamais** : numéro de carte bancaire, mot de passe, e-mail, nom, adresse, jeton de session. Le test « le stockage ne contient que le panier et la langue » (`?tests`) passe au rouge si une autre clé apparaît.

Tout `dist/` est public : aucun secret (clé d’API, mot de passe) dans le code du front.

## XSS

- **Le risque :** un texte saisi par quelqu’un (nom de produit, avis, mot cherché dans l’adresse) contient du code, et la page l’exécute.
- **La règle (OWASP) :** une donnée s’écrit comme du texte, avec `textContent`. Jamais `innerHTML` avec une donnée. Les traductions aussi s’écrivent avec `textContent`.
- **Le test permanent :** le produit « Gants nitrile `<img … onerror=…>` » de `public/data/produits.json`, et `recherche.html?q=<img src=x onerror=alert(1)>`. S’il y a une alerte, quelqu’un a remis `innerHTML`.

**Limite :** en production, le serveur enverra la CSP dans un en-tête HTTP (une balise `meta` ne fait pas tout).
