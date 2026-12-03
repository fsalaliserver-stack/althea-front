export const REGLES_MDP = [
    { cle: "longueur", texte: "8 caracteres minimum", test: m => m.length >= 8 },
    { cle: "majuscule", texte: "Une majuscule", test: m => /\p{Lu}/u.test(m) },
    { cle: "minuscule", texte: "Une minuscule", test: m => /\p{Ll}/u.test(m) },
    { cle: "chiffre", texte: "Un chiffre", test: m => /[0-9]/.test(m) },
    { cle: "special", texte: "Un caractere special", test: m => /[^\p{L}\p{N}\s]/u.test(m) }
];

export function verifierNom(nom) {
    return nom && nom.length <= 50 && /^[\p{L}\p{M} '\u2019-]+$/u.test(nom.trim())
        ? null : "nom-invalide";
}

export function verifierEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ? null : "email-invalide";
}

export function reglesManquantes(mdp) {
    return REGLES_MDP.filter(r => !r.test(mdp)).map(r => r.cle);
}

export function verifierMotDePasse(mdp) {
    return reglesManquantes(mdp).length ? "mot-de-passe-invalide" : null;
}

export function verifierInscription(d) {
    const erreurs = {};
    if (verifierNom(d.prenom)) erreurs.prenom = "Prenom invalide.";
    if (verifierNom(d.nom)) erreurs.nom = "Nom invalide.";
    if (verifierEmail(d.email)) erreurs.email = "Adresse e-mail invalide.";
    if (verifierMotDePasse(d.motDePasse)) erreurs["mot-de-passe"] = "Mot de passe invalide.";
    if (d.confirmation !== d.motDePasse) erreurs.confirmation = "Les mots de passe ne correspondent pas.";
    if (!d.acceptation) erreurs.acceptation = "Acceptez les CGU.";
    return erreurs;
}

export function verifierConnexion(d) {
    const erreurs = {};
    if (verifierEmail(d.email)) erreurs.email = "Adresse e-mail invalide.";
    if (!d.motDePasse) erreurs["mot-de-passe"] = "Saisissez votre mot de passe.";
    return erreurs;
}
