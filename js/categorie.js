// js/categorie.js : la page Catalogue (filtre, tri au choix, ajout au panier)
import { produits } from './produits.js';
import { trierPar, lireTri } from './tri.js';
import { afficherCatalogue, brancherAjout } from './catalogue.js';
import { tn } from './langue.js';

export function initialiserCategorie() {
  const liste = document.querySelector('#liste-produits');
  if (!liste) return; // pas sur cette page

  const caseDispo = document.querySelector('#dispo-seulement');
  const select = document.querySelector('#choix-tri');
  const nb = document.querySelector('#nb-produits');

  // le tri vient de l’adresse : liste blanche
  select.value = lireTri(new URLSearchParams(location.search).get('tri'));

  const rafraichir = () => {
    const choisis = caseDispo.checked ? produits.filter((p) => p.stock > 0) : produits; // 1. filtrer
    afficherCatalogue(liste, trierPar(choisis, select.value));                           // 2. trier, 3. afficher
    nb.textContent = tn('produits', choisis.length);
  };

  caseDispo.addEventListener('change', rafraichir);
  select.addEventListener('change', () => {
    const params = new URLSearchParams(location.search);
    params.set('tri', select.value);
    history.replaceState(null, '', `?${params}`); // l’adresse change, sans recharger
    rafraichir();
  });

  brancherAjout(liste);
  rafraichir();
}
