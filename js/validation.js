// js/validation.js : les règles du § X. Une règle est une fonction pure :
// elle reçoit une valeur et renvoie un code d’erreur (une clé du dictionnaire), ou null si tout est bon.

const vide = (valeur) => typeof valeur !== 'string' || valeur.trim() === '';

// lettres (accents et arabe compris), espaces, tirets, apostrophes ; 50 au plus
export function verifierNom(valeur) {
  if (vide(valeur)) return 'erreur-requis';
  return valeur.length <= 50 && /^[\p{L}\p{M}][\p{L}\p{M}\s'’-]*$/u.test(valeur.trim()) ? null : 'erreur-nom';
}

export function verifierEmail(valeur) {
  if (vide(valeur)) return 'erreur-requis';
  return valeur.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valeur) ? null : 'erreur-email';
}

// les 5 règles du mot de passe : une clé (la même que dans la page et les dictionnaires) et un test
export const REGLES_MDP = [
  { cle: 'regle-longueur', test: (m) => m.length >= 8 },
  { cle: 'regle-majuscule', test: (m) => /\p{Lu}/u.test(m) },          // majuscule, accents compris
  { cle: 'regle-minuscule', test: (m) => /\p{Ll}/u.test(m) },
  { cle: 'regle-chiffre', test: (m) => /[0-9]/.test(m) },
  { cle: 'regle-special', test: (m) => /[^\p{L}\p{M}\p{N}\s]/u.test(m) }, // ni lettre, ni chiffre, ni espace
];

export const reglesManquantes = (mdp) => REGLES_MDP.filter((r) => !r.test(mdp)).map((r) => r.cle);

export function verifierMotDePasse(mdp) {
  if (typeof mdp !== 'string' || mdp === '') return 'erreur-requis';
  return mdp.length <= 128 && reglesManquantes(mdp).length === 0 ? null : 'erreur-mdp';
}

// elles renvoient seulement les champs en erreur : un objet vide = tout est bon
export function verifierInscription(d) {
  const erreurs = {};
  const ajouter = (champ, code) => { if (code) erreurs[champ] = code; };
  const prenom = verifierNom(d.prenom);
  ajouter('prenom', prenom === 'erreur-nom' ? 'erreur-prenom' : prenom);
  ajouter('nom', verifierNom(d.nom));
  ajouter('courriel', verifierEmail(d.courriel));
  ajouter('mdp', verifierMotDePasse(d.mdp));
  if (vide(d.mdp2)) ajouter('mdp2', 'erreur-requis');
  else ajouter('mdp2', d.mdp2 === d.mdp ? null : 'erreur-confirmation');
  ajouter('cgu', d.cgu === true ? null : 'erreur-cgu');
  return erreurs;
}

export function verifierConnexion(d) {
  const erreurs = {};
  const courriel = verifierEmail(d.courriel);
  if (courriel) erreurs.courriel = courriel;
  if (vide(d.mdp)) erreurs.mdp = 'erreur-requis';
  return erreurs;
}
