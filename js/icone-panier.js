// Icône du panier : le point rouge et le texte caché, sur toutes les pages
import { compterArticles } from './panier.js';
import { tn } from './langue.js';

export function mettreAJourIcone() {
  const lien = document.querySelector('.panier');
  if (!lien) return;                                   // pas de lien panier : on s'arrête

  const n = compterArticles();
  lien.classList.toggle('a-des-articles', n > 0);      // la classe seulement s'il y a des articles

  const texte = lien.querySelector('.visually-hidden');
  if (texte) texte.textContent = tn('articles', n);              // pour le lecteur d'écran
}