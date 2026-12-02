
export const rang = ({ stock, prioritaire }) => {
  if (stock === 0) return 2;
  if (prioritaire) return 0;
  return 1;
};

export const trierCatalogue = (liste) =>
  [...liste].sort((a, b) => rang(a) - rang(b));

export const trierPar = (liste, choix = "priorite") => {
  const copie = [...liste];

  switch (choix) {
    case "prix-asc":
      return copie.sort((a, b) => a.prix - b.prix);

    case "prix-desc":
      return copie.sort((a, b) => b.prix - a.prix);

    case "nom":
      return copie.sort((a, b) => a.nom.localeCompare(b.nom, "fr"));

    case "disponibilite":
      return copie.sort((a, b) => b.stock - a.stock);

    default:
      return trierCatalogue(copie);
  }
};
