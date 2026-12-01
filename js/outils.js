// js/outils.js : petites fonctions utiles partout
import { locale } from './langue.js';

// 89.9 → « 89,90 € » (fr) ou « €89.90 » (en) : Intl écrit le prix selon la langue
export const formaterPrix = (prix, langue = locale()) =>
  new Intl.NumberFormat(langue, { style: 'currency', currency: 'EUR' }).format(prix);

// attendre(f, 200) : f ne s’exécute qu’après 200 ms sans nouvel appel (pause de frappe)
export function attendre(fonction, delai) {
  let minuteur;
  return (...arguments_) => {
    clearTimeout(minuteur);
    minuteur = setTimeout(() => fonction(...arguments_), delai);
  };
}
