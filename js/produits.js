// Le tableau reste exporté, mais vide : chargerProduits() le remplit.
export const produits = [];

// Le JSON ne donne pas d'image : on la retrouve par l'id.
const IMAGES = {
  'tensiometre-bras': 'img/tensiometre.webp',
  oxymetre: 'img/oxymetre.jpeg',
  stethoscope: 'img/stetoscope.jpeg',
  thermometre: 'img/thermometre.jpeg',
  otoscope: 'img/otoscope.jpeg',
  gants: 'img/glucometre.jpeg',
};
const IMAGE_PAR_DEFAUT = 'img/logo.png';

// Une erreur avec un type : reseau, absent, serveur ou format.
export const echec = (type, message) =>
  Object.assign(new Error(message), { type });

// Un produit reçu n'est jamais sûr : on vérifie chaque champ important.
export const produitValide = (p) =>
  p !== null && typeof p === 'object'
  && typeof p.id === 'string' && /^[a-z0-9-]+$/.test(p.id)
  && typeof p.nom === 'string' && p.nom.trim() !== ''
  && Number.isFinite(p.prix) && p.prix >= 0
  && Number.isInteger(p.stock) && p.stock >= 0;

// Valeurs par défaut pour les champs facultatifs.
const completer = (p) => ({
  id: p.id,
  nom: p.nom,
  prix: p.prix,
  stock: p.stock,
  prioritaire: p.prioritaire === true,
  categorie: typeof p.categorie === 'string' ? p.categorie : '',
  dateAjout: typeof p.dateAjout === 'string' ? p.dateAjout : '',
  description: typeof p.description === 'string' ? p.description : '',
  caracteristiques: Array.isArray(p.caracteristiques) ? p.caracteristiques : [],
  image: IMAGES[p.id] ?? IMAGE_PAR_DEFAUT,
});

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
    throw echec('format', 'le fichier n’est pas du JSON');
  }
  if (!Array.isArray(donnees)) throw echec('format', 'le fichier n’est pas un tableau');

  // splice remplace le contenu : les autres fichiers gardent le même tableau.
  produits.splice(0, produits.length, ...donnees.filter(produitValide).map(completer));
}

export const trouverProduit = (id) => produits.find((p) => p.id === id);