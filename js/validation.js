// Règles des formulaires (§ X) : des fonctions pures, qui renvoient un code d'erreur ou null

// Lettres (accents compris), espaces, tirets, apostrophes ; au moins une lettre ; 50 au plus
const NOM = /^(?=.*\p{L})[\p{L} '’-]{1,50}$/u;
export const verifierNom = (nom) => {
  if (nom === '') return 'erreur-requis';
  return NOM.test(nom) ? null : 'erreur-nom';
};

// Quelque chose, un @, quelque chose, un point, quelque chose ; sans espace
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const verifierEmail = (email) => {
  if (email === '') return 'erreur-requis';
  return EMAIL.test(email) ? null : 'erreur-email';
};

// Les 5 règles du mot de passe : une clé (la même que dans le HTML) et un test
export const REGLES_MDP = [
  { cle: 'regle-longueur', test: (m) => m.length >= 8 },
  { cle: 'regle-majuscule', test: (m) => /\p{Lu}/u.test(m) },
  { cle: 'regle-minuscule', test: (m) => /\p{Ll}/u.test(m) },
  { cle: 'regle-chiffre', test: (m) => /[0-9]/.test(m) },
  { cle: 'regle-special', test: (m) => /[^\p{L}0-9]/u.test(m) },
];

// Les clés des règles qui ne sont pas encore respectées
export const reglesManquantes = (mdp) =>
  REGLES_MDP.filter((r) => !r.test(mdp)).map((r) => r.cle);

export const verifierMotDePasse = (mdp) => {
  if (mdp === '') return 'erreur-requis';
  return reglesManquantes(mdp).length === 0 ? null : 'erreur-mdp';
};

// Garde seulement les champs en erreur : un objet vide = tout est bon
const enErreur = (resultats) =>
  Object.fromEntries(Object.entries(resultats).filter(([, code]) => code !== null));

export const verifierInscription = (d) => enErreur({
  prenom: verifierNom(d.prenom),
  nom: verifierNom(d.nom),
  email: verifierEmail(d.email),
  mdp: verifierMotDePasse(d.mdp),
  mdp2: d.mdp2 === '' ? 'erreur-requis' : (d.mdp2 === d.mdp ? null : 'erreur-confirmation'),
  cgu: d.cgu ? null : 'erreur-cgu',
});

export const verifierConnexion = (d) => enErreur({
  email: verifierEmail(d.email),
  mdp: d.mdp === '' ? 'erreur-requis' : null,
});
