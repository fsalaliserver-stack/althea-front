// Petites fonctions utiles partout
import { locale } from './langue.js';

// 89.9 → « 89,90 € » en français, « €89.90 » en anglais : Intl suit la langue
export const formaterPrix = (prix, langue) =>
  new Intl.NumberFormat(locale(langue), { style: 'currency', currency: 'EUR' }).format(prix);

// Attend une pause de « delai » ms avant d'appeler la fonction (pas un calcul à chaque lettre)
export const attendre = (fonction, delai) => {
  let minuteur;
  return (...valeurs) => {
    clearTimeout(minuteur);
    minuteur = setTimeout(() => fonction(...valeurs), delai);
  };
};
