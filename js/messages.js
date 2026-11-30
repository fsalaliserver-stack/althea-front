
// Tous les textes affichés au client.
// La partie 5 les remplacera par i18n/*.json.

export const MESSAGES = {
  // Messages du catalogue
  chargement: 'Chargement des produits…',
  'erreur-reseau': 'Connexion impossible. Vérifiez votre réseau, puis réessayez.',
  'erreur-absent': 'Le catalogue est introuvable pour le moment.',
  'erreur-serveur': 'Le service rencontre un problème. Réessayez dans quelques instants.',
  'erreur-format': 'Les données du catalogue sont illisibles.',
  reessayer: 'Réessayer',

  // Messages des formulaires
  'erreur-obligatoire': 'Ce champ est obligatoire.',
  'erreur-trop-long': 'Ce champ contient trop de caractères.',
  'erreur-format-invalide': 'Le format saisi est invalide.',
  'erreur-mot-de-passe-invalide': 'Le mot de passe ne respecte pas toutes les règles.',
  'erreur-confirmation-differente': 'Les deux mots de passe ne correspondent pas.',

  // Messages spécifiques aux champs
  'erreur-prenom': 'Écrivez votre prénom, 50 caractères au plus.',
  'erreur-nom': 'Écrivez votre nom, 50 caractères au plus.',
  'erreur-courriel': 'Écrivez une adresse e-mail valide.',
  'erreur-mdp': 'Le mot de passe ne respecte pas les règles indiquées.',
  'erreur-mdp2': 'Écrivez à nouveau le même mot de passe.',
  'erreur-cgu': 'Vous devez accepter les CGU pour continuer.',

  // Les cinq règles du mot de passe
  'regle-longueur': '12 caractères au minimum',
  'regle-majuscule': 'Une lettre majuscule',
  'regle-minuscule': 'Une lettre minuscule',
  'regle-chiffre': 'Un chiffre',
  'regle-special': 'Un caractère spécial',
};
