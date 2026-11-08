# Recette JavaScript · Jour 3

Chaque test a été fait dans le navigateur, avec Live Server et la console ouverte, puis refait après chaque correction.

| Test | Attendu | OK |
|------|---------|----|
| Console sur toutes les pages | Aucune erreur rouge (ni JavaScript, ni CSP) | ✔ |
| Ordre du catalogue | Prioritaires, autres, épuisés | ✔ |
| Produit piège (gants nitrile) | Nom affiché en texte, pas d'alerte | ✔ |
| Boutons des produits épuisés | Bloqués, « Indisponible » | ✔ |
| Filtre « Disponibles seulement » | Plus aucun épuisé, nombre mis à jour | ✔ |
| Tri au choix | Le tri change la liste et l'adresse, reste après rechargement | ✔ |
| `categorie.html?tri=<script>` | Tri recommandé, sans erreur | ✔ |
| Menu au clavier à 360 px | Enter ouvre, Échap ferme, focus sur le bouton | ✔ |
| Carrousel | Précédent / Suivant, la bonne pastille s'allume | ✔ |
| Fiche : quantité 3 | 3 articles ajoutés, message lu | ✔ |
| Fiche : quantité 0, 50, « abc » | Refusée, même sans `max` dans l'inspecteur | ✔ |
| Avis | Avis piégé en texte, note de 50 ignorée | ✔ |
| Avis : fichier JSON absent | Message clair, la page marche | ✔ |
| Recherche « stethoscope » sans accent | Le stéthoscope est trouvé | ✔ |
| `recherche.html?q=<img src=x onerror=alert(1)>` | Le texte s'affiche, aucune alerte | ✔ |
| Prix max 50 + disponibles | 4 produits | ✔ |
| `recherche.html?prixMax=abc` | Ignoré, sans erreur | ✔ |
| Panier : Oxymètre ×2 + Glucomètre ×1 | Total 69,70 € (calcul à la main : 2 × 24,90 + 19,90) | ✔ |
| Panier : suppression au clavier | Ligne supprimée, focus sur le titre | ✔ |
| Panier après rechargement | Toujours là | ✔ |
| Local Storage : quantité changée en "abc" | Ligne ignorée, rien ne casse | ✔ |
| Deux onglets (panier + catégorie) | Le total et le point rouge suivent | ✔ |
| Mode sombre | Lignes du panier et messages lisibles | ✔ |
| Recherche VS Code : `innerHTML`, `onclick`, `style="` | Aucun résultat avec une donnée | ✔ |
| `categorie.html?tests` | Tests : 10 / 10 réussis | ✔ |

## Ce que le point d'arrêt m'a montré

Dans `ajouter`, au premier ajout `ligne` vaut `undefined` : le code fait `push`. Au deuxième ajout, la ligne existe déjà : le code fait `quantite += 1`. Dans `calculerTotal`, `somme` grandit ligne après ligne, en partant de 0.