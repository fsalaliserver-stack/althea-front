
// 89.9 → "89,90 €"
export const formaterPrix = (prix) =>
  `${prix.toFixed(2).replace('.', ',')} €`;

// « 1 produit », « 2 produits » : le « s » seulement à partir de 2
export const nombreProduits = (n) => `${n} produit${n > 1 ? 's' : ''}`;