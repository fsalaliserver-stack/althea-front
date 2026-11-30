
// 89.9 → "89,90 €"
export const formaterPrix = (prix) =>
  `${prix.toFixed(2).replace('.', ',')} €`;
// Attend une pause de la frappe avant d'agir (ici : 200 ms) pour ne pas calculer à chaque lettre
export const attendre = (fonction, delai) => {
  let minuteur;
  return (...args) => {
    clearTimeout(minuteur);
    minuteur = setTimeout(() => fonction(...args), delai);
  };
};