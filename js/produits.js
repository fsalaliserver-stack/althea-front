// Catalogue : lu dans data/produits.json, chaque produit vérifié
export const produits = [];                            // même nom exporté, vide au départ

// Une erreur avec un type : reseau, absent, serveur ou format
export const echec = (type, message) => Object.assign(new Error(message), { type });

// Un produit valide : id en minuscules, chiffres et tirets ; nom non vide ; prix et stock positifs
const ID = /^[a-z0-9-]+$/;
export const produitValide = (p) => p !== null && typeof p === 'object'
  && typeof p.id === 'string' && ID.test(p.id)
  && typeof p.nom === 'string' && p.nom.trim() !== ''
  && Number.isFinite(p.prix) && p.prix >= 0
  && Number.isInteger(p.stock) && p.stock >= 0;

// Valeurs par défaut pour les champs facultatifs : le reste du code n'a plus à vérifier
const avecDefauts = (p) => ({
  ...p,
  prioritaire: p.prioritaire === true,
  categorie: typeof p.categorie === 'string' ? p.categorie : '',
  description: typeof p.description === 'string' ? p.description : '',
  dateAjout: typeof p.dateAjout === 'string' ? p.dateAjout : '',
  caracteristiques: Array.isArray(p.caracteristiques)
    ? p.caracteristiques.filter((c) => typeof c === 'string') : [],
});

// Lit le fichier ; chaque façon de rater reçoit son type
export async function chargerProduits() {
  let reponse;
  try {
    reponse = await fetch('data/produits.json');
  } catch {
    throw echec('reseau', 'pas de réseau');
  }
  if (reponse.status === 404) throw echec('absent', 'fichier absent');
  if (!reponse.ok) throw echec('serveur', `erreur ${reponse.status}`);

  let donnees;
  try {
    donnees = await reponse.json();
  } catch {
    throw echec('format', 'pas du JSON');
  }
  if (!Array.isArray(donnees)) throw echec('format', 'pas un tableau');

  // On remplace le contenu, pas le tableau : les autres fichiers gardent le bon
  produits.splice(0, produits.length, ...donnees.filter(produitValide).map(avecDefauts));
}

// Renvoie le produit qui a cet id (ou undefined s'il n'existe pas)
export const trouverProduit = (id) => produits.find((p) => p.id === id);
