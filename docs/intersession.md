# Revue des pages d’intersession

Vérification point par point des pages Connexion et Inscription, avant d’ajouter le JavaScript des formulaires (jour 4, partie 4).

| Vérification | connexion.html | inscription.html |
|---|---|---|
| Un label relié à chaque champ (`for` = `id`) | ✔ | ✔ |
| Le bon `type` (email, password, checkbox) | ✔ | ✔ |
| `autocomplete` sur chaque champ | ✔ | ✔ |
| `method="post"` (le mot de passe ne part pas dans l’adresse) | ✔ | ✔ |
| « (obligatoire) » dans les labels | ✔ | ✔ |
| Champs de 44 px au moins | ✔ | ✔ |
| 0 erreur au validateur HTML | ✔ | ✔ |

## À corriger

- Mot de passe : `minlength="12"` devient 8 caractères avec 5 règles (cahier des charges § X), à l’étape 10. Fait.

## Relu par

Francky (page Connexion), le 30 novembre 2026.
