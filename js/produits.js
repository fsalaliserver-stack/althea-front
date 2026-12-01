// js/produits.js : le catalogue, lu dans data/produits.json (jour 4)
// Le tableau reste exporté sous le même nom : les autres fichiers n’ont rien à changer.
import { chargerTraductions } from './langue.js';

export const produits = [];

// le fichier de données ne dit pas quelle image va avec quel produit : un champ « image » s’il existe, sinon cette table
const IMAGES = {
  'tensiometre-bras': 'tensiometre.jpg',
  oxymetre: 'oxymetre.png',
  stethoscope: 'stethoscope.jpg',
  thermometre: 'thermometre.jpg',
  otoscope: 'otoscope.jpg',
  poignet: 'tension_table.jpeg',
  brassard: 'brassard.jpg',
  gants: 'gants.jpg',
};

// une erreur qui porte son type : reseau, absent, serveur ou format
export const echec = (type, message) => Object.assign(new Error(message), { type });

const estTexte = (v) => typeof v === 'string';
const estNombrePositif = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;

// une donnée reçue n’est jamais sûre : on vérifie chaque produit
export const produitValide = (p) =>
  p !== null && typeof p === 'object'
  && estTexte(p.id) && /^[a-z0-9-]+$/.test(p.id)   // l’id sert dans les adresses
  && estTexte(p.nom) && p.nom.trim() !== ''
  && estNombrePositif(p.prix)                      // un prix « abc » casserait le total
  && Number.isInteger(p.stock) && p.stock >= 0;

// les champs facultatifs reçoivent une valeur par défaut
const completer = (p, tr = {}) => ({
  id: p.id,
  nom: estTexte(tr.nom) && tr.nom.trim() !== '' ? tr.nom : p.nom,
  prix: p.prix,
  stock: p.stock,
  prioritaire: p.prioritaire === true,
  description: estTexte(tr.description) ? tr.description : (estTexte(p.description) ? p.description : ''),
  categorie: estTexte(p.categorie) ? p.categorie : '',
  dateAjout: estTexte(p.dateAjout) ? p.dateAjout : '1970-01-01',
  image: estTexte(p.image) && /^[\w.-]+$/.test(p.image) ? p.image : (IMAGES[p.id] ?? `${p.id}.jpg`),
  caracteristiques: Array.isArray(tr.caracteristiques) ? tr.caracteristiques.filter(estTexte)
    : (Array.isArray(p.caracteristiques) ? p.caracteristiques.filter(estTexte) : []),
});

export async function chargerProduits() {
  let reponse;
  try {
    reponse = await fetch('data/produits.json');
  } catch {
    throw echec('reseau', 'pas de réseau');            // la seule fois où fetch lui-même échoue
  }
  if (reponse.status === 404) throw echec('absent', 'fichier absent');
  if (!reponse.ok) throw echec('serveur', `erreur du serveur (${reponse.status})`);

  let donnees;
  try {
    donnees = await reponse.json();
  } catch {
    throw echec('format', 'le fichier n’est pas du JSON');
  }
  if (!Array.isArray(donnees)) throw echec('format', 'le fichier n’est pas un tableau');

  // un produit invalide est écarté, il ne casse pas la page
  const valides = donnees.filter(produitValide);
  if (valides.length < donnees.length) console.warn(`${donnees.length - valides.length} produit(s) écarté(s)`);
  const traductions = await chargerTraductions('produits'); // noms, descriptions, caractéristiques dans la langue choisie
  produits.splice(0, produits.length, ...valides.map((p) => completer(p, traductions[p.id]))); // remplacer le contenu, pas le tableau
}

export const trouverProduit = (id) => produits.find((p) => p.id === id);
