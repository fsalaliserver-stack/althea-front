// js/icone-panier.js : le point rouge à côté de « Panier », sur toutes les pages
import { compterArticles } from './panier.js';
import { tn } from './langue.js';

export function mettreAJourIcone() {
  const n = compterArticles();
  document.querySelectorAll('.panier').forEach((lien) => {
    lien.classList.toggle('a-des-articles', n > 0);
    let texte = lien.querySelector('.visually-hidden');
    if (!texte) {
      texte = document.createElement('span');
      texte.className = 'visually-hidden';
      lien.append(texte);
    }
    texte.textContent = n > 0 ? ` ${tn('articles', n)}` : '';
  });
}
