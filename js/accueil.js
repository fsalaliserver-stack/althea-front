// js/accueil.js : « Top produits » de l’accueil (les 4 premiers du tri recommandé)
import { produits } from './produits.js';
import { trierCatalogue } from './tri.js';
import { afficherCatalogue, brancherAjout } from './catalogue.js';

export function initialiserAccueil() {
  const liste = document.querySelector('#top-produits');
  if (!liste) return;
  afficherCatalogue(liste, trierCatalogue(produits).slice(0, 4));
  brancherAjout(liste);
}
