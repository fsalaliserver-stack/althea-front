# Sécurité du front · Althea Systems

| Protection                          | Où                                  | Contre quoi                                          |
|-------------------------------------|-------------------------------------|------------------------------------------------------|
| CSP `default-src 'self'`            | `<head>` de chaque page             | scripts et styles injectés ou venus d’un autre site  |
| `object-src 'none'`                 | CSP                                 | plugins (Flash, applets)                             |
| `base-uri 'self'`                   | CSP                                 | détournement de l’adresse de base des liens          |
| `form-action 'self'`                | CSP                                 | formulaires envoyés vers un site pirate              |
| `referrer strict-origin-when-cross-origin` | `<head>` de chaque page      | fuite de l’adresse complète vers les autres sites    |
| `method="post"`                     | Connexion, Inscription              | mot de passe visible dans l’adresse et l’historique  |
| `autocomplete` + `type="password"`  | Connexion, Inscription              | mots de passe faibles, saisie visible                |
| `required`, `minlength`, `maxlength`| formulaires                         | erreurs de saisie (aide seulement, pas une sécurité) |
| liens `https://`                    | pied de page                        | lecture ou modification de la page sur le réseau     |
| `rel="noopener noreferrer"`         | liens `target="_blank"`             | prise de contrôle de l’onglet Althea (tabnabbing)    |
| `.gitignore`                        | racine du dépôt                     | secrets (.env, clés) envoyés sur le dépôt            |

## Limites

- La CSP en balise `meta` est une première protection. En production, le serveur enverra la CSP dans un en-tête HTTP (plus complet : `frame-ancestors`, rapports).
- Les contrôles HTML (`required`, `minlength`) peuvent être retirés dans l’inspecteur : le serveur devra tout revérifier.


## XSS (cross-site scripting)

**Le risque** : un texte saisi par quelqu'un (nom de produit, avis, recherche) peut contenir du code. Si la page écrit ce texte avec `innerHTML`, le navigateur le lit comme du HTML et exécute le code. Sur un vrai site, ce code pourrait voler la session d'un client.

**La règle** : une donnée s'écrit toujours avec `textContent`, jamais avec `innerHTML`. Les caractères `<` et `>` restent du texte.

**Le test** : le produit `gants` dans `public/data/produits.json` a un nom piégé (`<img src="x" onerror="alert(1)">`). Avec `textContent`, le nom s'affiche en entier. Si quelqu'un remet `innerHTML`, une image cassée apparaît et la CSP signale l'erreur dans la console.

**Deuxième protection** : la CSP (`default-src 'self'`) bloque aussi les scripts écrits dans le HTML, comme `onerror="..."`.
## Formulaires : ce que le navigateur ne protège pas

La validation dans le navigateur aide le client ; seul le serveur protège. `required` et `novalidate` se retirent dans l’inspecteur, et le JavaScript peut être désactivé.

À la connexion, le message d’échec reste vague (« E-mail ou mot de passe incorrect. ») pour ne jamais dire si une adresse existe, et le mot de passe est effacé.

On ne garde jamais dans le navigateur : carte bancaire, mot de passe, donnée personnelle. `localStorage` contient seulement `althea-panier` (id et quantité) et `althea-langue`. Un test le vérifie.
