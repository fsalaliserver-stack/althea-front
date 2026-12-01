# Revue des pages d’intersession · Connexion et Inscription

Vérification point par point, avant le jour 4. ✔ = vérifié dans le code ; ☐ = à faire par vous (outil ou camarade).

| Vérification | connexion.html | inscription.html |
|--------------|:--------------:|:----------------:|
| Un `label` relié à chaque champ (`for` = `id`) | ✔ | ✔ |
| Le bon `type` (`email`, `password`, `text`, `checkbox`) | ✔ | ✔ |
| Le bon `autocomplete` (`email`, `current-password`, `new-password`, `given-name`, `family-name`) | ✔ | ✔ |
| `method="post"` (jamais de mot de passe dans l’adresse) | ✔ | ✔ |
| « (obligatoire) » dans chaque libellé obligatoire | ✔ | ✔ |
| Champs de 44 px de haut au moins (`min-height: 44px` dans `css/style.css`) | ✔ | ✔ |
| `maxlength` sur chaque champ texte | ✔ | ✔ |
| Mot de passe : `minlength="8"` (règle du § X) | — | ✔ |
| Un message d’erreur relié à chaque champ (`aria-describedby`) | ✔ | ✔ |
| 0 erreur au validateur HTML (validator.w3.org) | ☐ | ☐ |
| Relecture par un camarade | ☐ | ☐ |

## Corrections faites

- `inscription.html` : `minlength` du mot de passe passé de 12 à 8, comme demande le § X (8 caractères, avec majuscule, minuscule, chiffre et caractère spécial).
- Les deux pages : un `id` sur chaque message d’erreur et `aria-describedby` sur chaque champ ; une `div` pour le résumé des erreurs (`class="resume-erreurs"`).

## Relecture du camarade

À remplir : nom du camarade, date, ce qu’il a trouvé.
