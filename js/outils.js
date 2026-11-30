// js/outils.js · petites fonctions utiles partout
export const formaterPrix = (prix) => 
    `${prix.toFixed(2).replace('.', ',')} €`;

// Attend un délai avant d'exécuter la fonction
export const attendre = (fonction, delai) => {
  let minuterie;

  return (...args) => {
    clearTimeout(minuterie);

    minuterie = setTimeout(() => {
      fonction(...args);
    }, delai);
  };
};