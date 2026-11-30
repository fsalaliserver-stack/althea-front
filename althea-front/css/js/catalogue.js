
import { formaterPrix } from "./outils.js";

export function creerCarte(produit) {
  const li = document.createElement("li");
  const article = document.createElement("article");
  const titre = document.createElement("h3");
  const lien = document.createElement("a");
  const prix = document.createElement("p");
  const stock = document.createElement("p");

  article.className = "produit";
  article.dataset.id = produit.id;

  lien.href = `produit.html?id=${encodeURIComponent(produit.id)}`;
  lien.textContent = produit.nom;

  titre.append(lien);

  prix.className = "prix";
  prix.textContent = formaterPrix(produit.prix);

  if (produit.stock > 0) {
    stock.className = "stock";
    stock.textContent = `En stock : ${produit.stock}`;
  } else {
    stock.className = "stock stock-rupture";
    stock.textContent = "En rupture de stock";
  }

  article.append(titre, prix, stock);
  li.append(article);

  return li;
}

export function afficherCatalogue(liste, conteneur) {
  if (!conteneur) return;

  const fragment = document.createDocumentFragment();

  liste.forEach((produit) => {
    fragment.append(creerCarte(produit));
  });

  conteneur.replaceChildren(fragment);
}
