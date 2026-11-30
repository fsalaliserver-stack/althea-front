
// js/validation.js
// Règles de validation des formulaires Althea Systems

// Vérifie un prénom ou un nom
export function verifierNom(nom) {
  const valeur = String(nom ?? '').trim();

  if (!valeur) return 'obligatoire';
  if (valeur.length > 50) return 'trop-long';

  // Lettres accentuées, espaces, tirets et apostrophes
  const formatValide = /^[\p{L}]+(?:[ '\u2019-][\p{L}]+)*$/u;

  return formatValide.test(valeur) ? null : 'format-invalide';
}

// Vérifie une adresse e-mail
export function verifierEmail(email) {
  const valeur = String(email ?? '').trim();

  if (!valeur) return 'obligatoire';

  const formatValide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return valeur.length <= 254 && formatValide.test(valeur)
    ? null
    : 'format-invalide';
}

// Les cinq règles du mot de passe
export const REGLES_MDP = [
  {
    cle: 'longueur',
    test: (mdp) => mdp.length >= 12,
  },
  {
    cle: 'majuscule',
    test: (mdp) => /\p{Lu}/u.test(mdp),
  },
  {
    cle: 'minuscule',
    test: (mdp) => /\p{Ll}/u.test(mdp),
  },
  {
    cle: 'chiffre',
    test: (mdp) => /[0-9]/.test(mdp),
  },
  {
    cle: 'special',
    test: (mdp) => /[\p{P}\p{S}]/u.test(mdp),
  },
];

// Retourne les clés des règles non respectées
export function reglesManquantes(mdp) {
  const valeur = String(mdp ?? '');

  return REGLES_MDP
    .filter((regle) => !regle.test(valeur))
    .map((regle) => regle.cle);
}

// Vérifie le mot de passe
export function verifierMotDePasse(mdp) {
  return reglesManquantes(mdp).length === 0
    ? null
    : 'mot-de-passe-invalide';
}

// Vérifie tous les champs de l'inscription
export function verifierInscription(d) {
  const erreurs = {};

  const erreurPrenom = verifierNom(d.prenom);
  if (erreurPrenom) erreurs.prenom = erreurPrenom;

  const erreurNom = verifierNom(d.nom);
  if (erreurNom) erreurs.nom = erreurNom;

  const erreurEmail = verifierEmail(d.courriel);
  if (erreurEmail) erreurs.courriel = erreurEmail;

  const erreurMdp = !d.mdp ? 'obligatoire' : verifierMotDePasse(d.mdp);
  if (erreurMdp) erreurs.mdp = erreurMdp;

  if (!d.mdp2) {
    erreurs.mdp2 = 'obligatoire';
  } else if (d.mdp2 !== d.mdp) {
    erreurs.mdp2 = 'confirmation-differente';
  }

  if (d.cgu !== true) {
    erreurs.cgu = 'obligatoire';
  }

  return erreurs;
}

// Vérifie les champs de connexion
export function verifierConnexion(d) {
  const erreurs = {};

  const erreurEmail = verifierEmail(d.courriel);
  if (erreurEmail) erreurs.courriel = erreurEmail;

  if (!d.mdp) {
    erreurs.mdp = 'obligatoire';
  }

  return erreurs;
}
