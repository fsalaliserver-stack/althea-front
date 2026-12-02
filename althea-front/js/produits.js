export const produits = [];

export async function chargerProduits() {
  const url = new URL("../data/produits.json", import.meta.url);
  const reponse = await fetch(url);

  if (!reponse.ok) {
    throw new Error(`Chargement du catalogue impossible (${reponse.status}).`);
  }

  const catalogue = await reponse.json();
  if (!Array.isArray(catalogue)) {
    throw new Error("Le catalogue doit contenir une liste de produits.");
  }

  produits.splice(0, produits.length, ...catalogue);
}

export function trouverProduit(id) {
  return produits.find(produit => produit.id === id);
}