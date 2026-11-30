// js/produits.js
// Catalogue Althea : lu depuis data/produits.json, vérifié produit par produit
export const produits = []; // vide au départ, rempli par chargerProduits()

export const echec = (type, message) =>
  Object.assign(new Error(message), { type });

export function produitValide(p) {
  return (
    p !== null && typeof p === 'object' &&
    typeof p.id === 'string' && /^[a-z0-9-]+$/.test(p.id) &&
    typeof p.nom === 'string' && p.nom.trim() !== '' &&
    Number.isFinite(p.prix) && p.prix >= 0 &&
    Number.isInteger(p.stock) && p.stock >= 0
  );
}

export async function chargerProduits() {
  let reponse;
  try {
    reponse = await fetch('data/produits.json');
  } catch {
    throw echec('reseau', 'pas de réseau');
  }
  if (reponse.status === 404) throw echec('absent', 'fichier absent');
  if (!reponse.ok) throw echec('serveur', `erreur serveur ${reponse.status}`);

  let donnees;
  try {
    donnees = await reponse.json();
  } catch {
    throw echec('format', 'JSON invalide');
  }
  if (!Array.isArray(donnees)) throw echec('format', 'un tableau est attendu');

  const valides = donnees
    .filter(produitValide)
    .map((p) => ({
      description: '',
      categorie: '',
      dateAjout: '',
      prioritaire: false,
      caracteristiques: [],
      ...p,
    }));

  produits.splice(0, produits.length, ...valides);
}

// Renvoie le produit qui a cet id (ou undefined s'il n'existe pas)
export const trouverProduit = (id) => produits.find((p) => p.id === id);