// Création des cartes produit, sans innerHTML (règle de sécurité n° 1)
import { formaterPrix } from './outils.js';
import { t } from './langue.js';

export function creerCarte({ id, nom, prix, stock }) {
  // li > article.produit
  const li = document.createElement('li');
  const article = document.createElement('article');
  article.className = 'produit';

  // Image : le nom du fichier vient de l'id
  const img = document.createElement('img');
  img.src = `img/${id}.jpg`;
  img.alt = '';
  img.width = 400;
  img.height = 300;
  img.loading = 'lazy';

  // h3 > a : le nom du produit, écrit comme du texte
  const h3 = document.createElement('h3');
  const lien = document.createElement('a');
  lien.href = 'produit.html';
  lien.textContent = nom;
  h3.append(lien);

  // p.prix > data : le prix à la française
  const pPrix = document.createElement('p');
  pPrix.className = 'prix';
  const data = document.createElement('data');
  data.value = prix;
  data.textContent = formaterPrix(prix);
  pPrix.append(data);

  // p.stock : en stock, ou en rupture
  const pStock = document.createElement('p');
  pStock.className = 'stock';
  if (stock === 0) {
    pStock.classList.add('stock-rupture');
    pStock.textContent = t('rupture');
  } else {
    pStock.textContent = t('en-stock');
  }

  // Bouton « Ajouter au panier » : data-id garde l'id du produit
  const bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.className = 'ajouter';
  bouton.dataset.id = id;
  if (stock === 0) {
    bouton.disabled = true;
    bouton.textContent = t('indisponible');
  } else {
    bouton.textContent = t('ajouter-panier');
  }


  // Assemblage : chaque morceau dans son parent
  article.append(img, h3, pPrix, pStock, bouton);
    li.append(article);
  return li;
}

// Vide la liste, puis ajoute une carte par produit
export function afficherCatalogue(liste, produits) {
  liste.replaceChildren();                                  // vider d'abord
  produits.forEach((p) => liste.append(creerCarte(p)));    // une carte par produit
}