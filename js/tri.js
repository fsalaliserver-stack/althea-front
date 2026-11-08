// Rang d'un produit : 0 = prioritaire, 1 = autre, 2 = épuisé
const rang = ({ stock, prioritaire }) => {
  if (stock === 0) return 2;     // épuisé : toujours à la fin (testé en premier)
  if (prioritaire) return 0;     // prioritaire : en tête
  return 1;                      // les autres : au milieu
};

// Tri recommandé : prioritaires, autres, épuisés
export const trierCatalogue = (liste) =>
  [...liste].sort((a, b) => rang(a) - rang(b));

// 1 si épuisé, 0 sinon : sert à garder les épuisés à la fin
const epuise = (p) => (p.stock === 0 ? 1 : 0);

// Une fonction de tri par option du select
export const TRIS = {
  recommande: trierCatalogue,
  'prix-croissant':   (liste) => [...liste].sort((a, b) => epuise(a) - epuise(b) || a.prix - b.prix),
  'prix-decroissant': (liste) => [...liste].sort((a, b) => epuise(a) - epuise(b) || b.prix - a.prix),
};

// Liste blanche : une valeur inconnue (venue de l'adresse) devient « recommande »
export const lireTri = (valeur) => (Object.hasOwn(TRIS, valeur) ? valeur : 'recommande');

// Trie la liste avec le choix demandé
export const trierPar = (liste, choix) => TRIS[lireTri(choix)](liste);