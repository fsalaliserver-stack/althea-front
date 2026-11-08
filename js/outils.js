
// 89.9 → "89,90 €"
export const formaterPrix = (prix) =>
  `${prix.toFixed(2).replace('.', ',')} €`;