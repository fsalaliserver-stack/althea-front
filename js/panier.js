// js/panier.js : l’état du panier (données), séparé de l’affichage
import { trouverProduit } from './produits.js';

export const CLE = 'althea-panier';

// on relit le stockage SANS lui faire confiance (règle n° 2)
function charger() {
  try {
    const lus = JSON.parse(localStorage.getItem(CLE)) ?? [];
    if (!Array.isArray(lus)) return [];
    return lus
      .filter((l) => l && typeof l.id === 'string' && trouverProduit(l.id)
        && Number.isInteger(l.quantite) && l.quantite >= 1 && l.quantite <= 99)
      .map(({ id, quantite }) => ({ id, quantite })); // seulement id et quantité
  } catch {
    return []; // texte abîmé : on repart d’un panier vide
  }
}

// vide au départ : initialiserPanier() le remplit une fois les produits chargés
export const panier = [];

function sauvegarder() {
  try {
    localStorage.setItem(CLE, JSON.stringify(panier)); // jamais de prix ni de donnée personnelle
  } catch {
    /* stockage plein ou refusé : le panier reste valable dans cette page */
  }
}

export function ajouter(id) {
  if (!trouverProduit(id)) return;
  const ligne = panier.find((l) => l.id === id);
  if (ligne) ligne.quantite = Math.min(99, ligne.quantite + 1);
  else panier.push({ id, quantite: 1 });
  sauvegarder();
}

export function supprimer(id) {
  const index = panier.findIndex((l) => l.id === id);
  if (index >= 0) panier.splice(index, 1);
  sauvegarder();
}

export function changerQuantite(id, quantite) {
  if (!Number.isInteger(quantite)) return; // « abc » : on ignore
  if (quantite <= 0) { supprimer(id); return; }
  const ligne = panier.find((l) => l.id === id);
  if (ligne) ligne.quantite = Math.min(99, quantite);
  sauvegarder();
}

export const compterArticles = () => panier.reduce((somme, l) => somme + l.quantite, 0);

// le prix vient de produits.js, jamais du stockage
export const calculerTotal = () =>
  panier.reduce((somme, l) => somme + trouverProduit(l.id).prix * l.quantite, 0);

// remplace le contenu SANS changer le tableau (d’autres fichiers l’importent)
export function recharger() {
  panier.splice(0, panier.length, ...charger());
}

// à appeler APRÈS chargerProduits() : le panier vérifie que chaque produit existe
export function initialiserPanier() {
  recharger();
}
