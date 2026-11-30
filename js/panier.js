// État du panier : une ligne { id, quantite } par produit, sauvegardée dans le navigateur
import { trouverProduit } from './produits.js';

// Une seule clé pour le stockage : un seul nom, pas de faute de frappe
export const CLE = 'althea-panier';

// Tableau → texte : le navigateur ne garde que du texte
const sauvegarder = () => localStorage.setItem(CLE, JSON.stringify(panier));

// Texte → tableau, en vérifiant chaque ligne (règle n° 2 : une donnée relue n'est pas sûre)
function charger() {
  try {
    const lignes = JSON.parse(localStorage.getItem(CLE)) ?? [];
    return lignes
      .filter((l) => trouverProduit(l.id)                       // le produit existe ?
        && Number.isInteger(l.quantite) && l.quantite >= 1 && l.quantite <= 99)   // un vrai nombre ?
      .map(({ id, quantite }) => ({ id, quantite }));           // seulement id et quantité
  } catch {
    return [];                                                  // texte abîmé : panier vide
  }
}

// Vide au départ : on le remplit seulement quand les produits sont arrivés
export const panier = [];

// À appeler après chargerProduits() : charger() vérifie que chaque produit existe
export function initialiserPanier() {
  recharger();
}

// Ajoute 1 exemplaire : +1 si le produit est déjà là, sinon nouvelle ligne
export function ajouter(id) {
  if (!trouverProduit(id)) return;      // produit inconnu : on ne l'ajoute pas
  const ligne = panier.find((l) => l.id === id);
  if (ligne) ligne.quantite += 1;
  else panier.push({ id, quantite: 1 });
  sauvegarder();
}

// Supprime la ligne de ce produit
export function supprimer(id) {
  const index = panier.findIndex((l) => l.id === id);
  if (index !== -1) panier.splice(index, 1);
  sauvegarder();
}

// Change la quantité ; 0 ou moins : on supprime la ligne
export function changerQuantite(id, quantite) {
  if (quantite <= 0) {
    supprimer(id);
    return;
  }
  const ligne = panier.find((l) => l.id === id);
  if (ligne) ligne.quantite = quantite;
  sauvegarder();
}

// Relit le stockage (un autre onglet l'a changé) : on remplace le contenu, pas le tableau
export function recharger() {
  panier.splice(0, panier.length, ...charger());
}

// Nombre total d'articles (pour l'icône du panier)
export const compterArticles = () =>
  panier.reduce((somme, l) => somme + l.quantite, 0);

// Total : somme de prix × quantité (le prix vient toujours des données, jamais du stockage)
export const calculerTotal = () =>
  panier.reduce((somme, { id, quantite }) => somme + trouverProduit(id).prix * quantite, 0);