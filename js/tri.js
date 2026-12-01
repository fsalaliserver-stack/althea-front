// js/tri.js : le tri du cahier des charges (§ V et § VII)
// rang : 0 = prioritaire, 1 = autre, 2 = épuisé. L’épuisé est testé EN PREMIER.
const rang = ({ stock, prioritaire }) => {
  if (stock === 0) return 2;
  if (prioritaire) return 0;
  return 1;
};

// on trie une COPIE : sort modifie le tableau qu’on lui donne
export const trierCatalogue = (liste) => [...liste].sort((a, b) => rang(a) - rang(b));

// tri par prix : les épuisés restent quand même à la fin
const parPrix = (sens) => (liste) =>
  [...liste].sort((a, b) => (a.stock === 0) - (b.stock === 0) || sens * (a.prix - b.prix));

export const TRIS = {
  recommande: trierCatalogue,
  'prix-croissant': parPrix(1),
  'prix-decroissant': parPrix(-1),
};

// liste blanche : une valeur inconnue (venue de l’adresse) devient « recommande »
export const lireTri = (valeur) => (Object.hasOwn(TRIS, valeur) ? valeur : 'recommande');

export const trierPar = (liste, choix) => TRIS[lireTri(choix)](liste);
