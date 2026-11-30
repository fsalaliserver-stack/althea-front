// Fiche produit : achat bloqué si épuisé, quantité vérifiée (règle de sécurité n° 2)
import { trouverProduit } from './produits.js';
import { ajouter } from './panier.js';
import { mettreAJourIcone } from './icone-panier.js';
import { formaterPrix } from './outils.js';

export function initialiserFiche() {
  const fiche = document.querySelector('.fiche');
  if (!fiche) return;                                   // pas de fiche : on s'arrête

  const produit = trouverProduit(fiche.dataset.id);     // data-id → le produit dans les données
  if (!produit) return;

    // Le prix vient des données, pas du HTML
  const prix = fiche.querySelector('.prix-fiche data');
  if (prix) {
    prix.value = produit.prix;
    prix.textContent = formaterPrix(produit.prix);
  }

  const form = fiche.querySelector('.achat');
  const champ = fiche.querySelector('#quantite');
  const bouton = form.querySelector('button[type="submit"]');
  const message = form.querySelector('.message-achat');
  const stock = fiche.querySelector('.stock');

  // Étape 18 : le stock vient des données, la page suit
  if (produit.stock === 0) {
    stock.classList.add('stock-rupture');
    stock.textContent = 'Disponibilité : en rupture de stock';
    bouton.disabled = true;
    champ.disabled = true;
    bouton.textContent = 'En rupture de stock';
    return;
  }
  stock.classList.remove('stock-rupture');
  stock.textContent = 'Disponibilité : en stock';

  // Étape 19 : envoi du formulaire, géré en JavaScript
  form.addEventListener('submit', (event) => {
    event.preventDefault();                             // pas de rechargement
    const quantite = Number(champ.value);               // texte → nombre

    if (!Number.isInteger(quantite) || quantite < 1 || quantite > 10) {
      message.textContent = 'Choisissez une quantité entre 1 et 10.';
      champ.focus();
      return;                                           // on refuse, et on s'arrête
    }

    for (let i = 0; i < quantite; i++) ajouter(produit.id);   // n fois la même règle
    message.textContent = `${quantite} × ${produit.nom} ajouté au panier.`;
    mettreAJourIcone();
  });
}