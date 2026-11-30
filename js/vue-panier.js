// Affichage du panier : une seule fonction redessine tout, à partir de l'état
import { panier, changerQuantite, supprimer, calculerTotal } from './panier.js';
import { trouverProduit } from './produits.js';
import { formaterPrix } from './outils.js';
import { mettreAJourIcone } from './icone-panier.js';
import { t } from './langue.js';

// Une ligne : nom, quantité (avec son label), sous-total, bouton Supprimer
function creerLigne({ id, quantite }) {
  const produit = trouverProduit(id);

  const li = document.createElement('li');
  li.className = 'ligne-panier';
  li.dataset.id = id;

  const nom = document.createElement('p');
  nom.className = 'nom';
  nom.textContent = produit.nom;                       // textContent : règle n° 1

  const label = document.createElement('label');
  label.htmlFor = `qte-${id}`;
  label.textContent = t('quantite');

  const champ = document.createElement('input');
  champ.id = `qte-${id}`;
  champ.type = 'number';
  champ.min = '1';
  champ.max = '99';
  champ.value = quantite;

  const sousTotal = document.createElement('p');
  sousTotal.className = 'sous-total';
  sousTotal.textContent = t('sous-total', { prix: formaterPrix(produit.prix * quantite) });

  const bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.className = 'supprimer';
  bouton.textContent = t('supprimer');
  bouton.setAttribute('aria-label', t('supprimer-nom', { nom: produit.nom }));   // sinon : « Supprimer, Supprimer… »

  li.append(nom, label, champ, sousTotal, bouton);
  return li;
}

// Redessine tout : les lignes, le total, le message « vide », l'icône
export function afficherPanier() {
  const liste = document.querySelector('#lignes-panier');
  if (!liste) return;                                  // pas sur la page Panier

  liste.replaceChildren();
  panier.forEach((ligne) => liste.append(creerLigne(ligne)));

  const total = document.querySelector('#total');
  if (total) total.textContent = formaterPrix(calculerTotal());

  const vide = document.querySelector('#panier-vide');
  if (vide) vide.hidden = panier.length > 0;

  mettreAJourIcone();
}

// Les écouteurs de la page Panier (délégation : un seul par type d'événement)
export function initialiserVuePanier() {
  const liste = document.querySelector('#lignes-panier');
  if (!liste) return;
  const titre = document.querySelector('#titre-panier');

  // Une quantité change : on change l'état, puis on redessine
  liste.addEventListener('change', (event) => {
    const ligne = event.target.closest('li[data-id]');
    if (!ligne) return;
    const quantite = Number(event.target.value);       // texte → nombre
    if (Number.isInteger(quantite)) changerQuantite(ligne.dataset.id, Math.min(quantite, 99));
    afficherPanier();                                  // « abc » : on redessine l'ancienne valeur
  });

  // Un bouton Supprimer : on supprime, on redessine, et on met le focus sur le titre
  liste.addEventListener('click', (event) => {
    const bouton = event.target.closest('button.supprimer');
    if (!bouton) return;
    supprimer(bouton.closest('li[data-id]').dataset.id);
    afficherPanier();
    if (titre) titre.focus();                          // le bouton a disparu : le focus ne se perd pas
  });

  afficherPanier();                                    // premier affichage
}