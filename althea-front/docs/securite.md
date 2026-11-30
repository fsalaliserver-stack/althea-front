
# Sécurité du projet Althea Systems

| Protection | Emplacement | Objectif |
|---|---|---|
| method="post" | Connexion et inscription | Protéger les mots de passe dans l'adresse |
| required | Formulaires | Vérifier les champs obligatoires |
| autocomplete | Formulaires | Faciliter le remplissage sécurisé |
| HTTPS | Liens externes | Sécuriser les communications |
| rel="noopener noreferrer" | Liens externes | Protéger l'onglet d'origine |
| .gitignore | Racine du projet | Ne pas envoyer les secrets |
| CSP | Toutes les pages | Limiter les ressources autorisées |

## Limite

En production, la politique CSP doit être envoyée par le serveur dans un en-tête HTTP.
