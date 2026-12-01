# Tests JavaScript · recette

Les tests automatiques ne tournent **qu’en développement** : `npm run dev`, puis `http://localhost:5173/categorie.html?tests` (résultat dans la console). Le site construit (`npm run build`) n’embarque pas `tests.js`.

Cochez chaque ligne (✔) après l’avoir testée vous-même, en refaisant le test après chaque correction.

| Test | Attendu | OK |
|------|---------|----|
| `categorie.html?tests` | « Tests : 48 / 48 réussis », aucune ligne rouge | ☐ |
| Ordre du catalogue | les produits en stock d’abord, les épuisés (tensiomètre de bras, brassard) à la fin | ☐ |
| Produit invalide ajouté à la main dans `produits.json` (id « Mon Id » ou prix « abc ») | écarté, avertissement dans la console, page intacte | ☐ |
| Produit piège « Gants nitrile » | nom affiché en texte, aucune alerte | ☐ |
| Chargement : « 3G lente » | « Chargement… » visible puis le catalogue | ☐ |
| Chargement : `produits.json` renommé | message « introuvable » + « Réessayer », rien en rouge dans la console (hors l’erreur de réseau 404) | ☐ |
| Chargement : une virgule en trop dans le JSON | message « illisible » | ☐ |
| Chargement : « Hors ligne » | message sur la connexion internet | ☐ |
| `recherche.html?q=otoscope`, `?q=stetoscope`, `?q=oxy`, `?q=iomet` | un produit chacun pour les 3 premiers ; `?q=iomet` : les deux tensiomètres | ☐ |
| `recherche.html?q=<img src=x onerror=alert(1)>` | affiché en texte, aucune alerte | ☐ |
| `?categorie[]=pirate&prixMax=abc&tri=x&ordre=x` | aucune erreur, tous les produits, tri « pertinence » | ☐ |
| « 50 € maximum » + « Disponibles seulement » | ni produit épuisé ni produit à plus de 50 € | ☐ |
| Tris prix / nouveauté / disponibilité | chacun dans les deux sens | ☐ |
| Frappe dans « Nom du produit » | les résultats suivent après une pause de 200 ms, l’adresse change, le focus reste | ☐ |
| Inscription envoyée vide | le résumé reçoit le focus, 6 erreurs, chaque lien mène à son champ | ☐ |
| Mot de passe « Abcdef1! » | les 5 règles passent à ✓ ; « abcdefg1 » : il manque majuscule et caractère spécial | ☐ |
| Connexion | bouton bloqué 600 ms, puis « E-mail ou mot de passe incorrect. », champ vidé | ☐ |
| `?lang=en`, puis changement de page | la langue reste ; cartes, panier et erreurs traduits | ☐ |
| `?lang=ar` à 360 puis 1 280 px | `dir="rtl"`, rien ne dépasse, « Suivant » du carrousel avance | ☐ |
| `?lang=xx` | reste en français | ☐ |
| `?lang=en` puis `?lang=ar` : tout le texte, y compris noms, descriptions, caractéristiques et avis des produits | rien en français (hors noms propres : Althea Systems, LED, OLED) | ☐ |
| Une image supprimée de `public/img/` | image de remplacement, avertissement « Image introuvable » avec le chemin dans la console | ☐ |
| Onglet Application | seulement `althea-panier` et `althea-langue` | ☐ |
| `npm run build` puis `npm run preview` | 7 pages, 3 langues ; `?tests` ne lance rien | ☐ |
| Menu burger à 360 px | s’ouvre, se ferme, Échap ferme et le focus revient sur « Menu » | ☐ |
| Fiche produit : quantité | 3 ajoute 3 ; 0 et « abc » refusés | ☐ |
| Panier : total | oxymètre ×2 = 69,00 € ; comparé à un calcul à la main | ☐ |
| Panier : suppression | le focus va sur le titre ; panier vide : message affiché, pastille du panier disparue | ☐ |
| Rechargement | le panier est toujours là ; `"abc"` dans Local Storage : la ligne est ignorée | ☐ |
| Deux onglets | un ajout dans le catalogue change le panier de l’autre onglet | ☐ |
| Mode sombre | lignes du panier, erreurs et règles du mot de passe lisibles | ☐ |
| Recherche VS Code | aucun `innerHTML` avec une donnée, aucun `onclick`, aucun `style="` | ☐ |

## Ce que le point d’arrêt m’a montré

À compléter : posez un point d’arrêt dans `ajouter` (onglet Sources) et notez une chose observée.
