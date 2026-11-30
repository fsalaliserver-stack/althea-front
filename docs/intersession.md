# Revue des pages d'intersession

| Vérification                           | connexion.html | inscription.html |
|----------------------------------------|----------------|------------------|
| Un label relié à chaque champ (for/id) | ✔              | ✔                |
| type adapté                            | ✔              | ✔                |
| autocomplete correct                   | ✔              | ✔                |
| method="post"                          | ✔              | ✔                |
| « (obligatoire) » dans les labels      | ✔              | ✔                |
| Champs de 44 px de haut minimum        | ✔ (--cible)    | ✔ (--cible)      |
| 0 erreur au validateur HTML            | à vérifier     | à vérifier       |

## À traiter dans les parties suivantes
- Les messages d'erreur n'ont pas d'id et les champs n'ont pas d'aria-describedby : étape 9.
- Mot de passe : minlength="12" et le texte « 12 caractères au moins » ne correspondent pas au § X (8 caractères, 4 types) : étape 10.
