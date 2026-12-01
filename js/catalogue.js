// js/catalogue.js : crée les cartes produit. Règle n° 1 : une donnée s’écrit avec textContent.
import { formaterPrix } from './outils.js';
import { t } from './langue.js';
import { ajouter } from './panier.js';
import { mettreAJourIcone } from './icone-panier.js';

export function creerCarte({ id, nom, prix, stock, image }) {
  const li = document.createElement('li');
  const article = document.createElement('article');
  article.className = 'produit';

  const img = document.createElement('img');
  img.src = `img/${image}`;
  img.alt = '';
  img.width = 400;
  img.height = 300;
  img.loading = 'lazy';

  const h3 = document.createElement('h3');
  const lien = document.createElement('a');
  lien.href = `produit.html?id=${encodeURIComponent(id)}`;
  lien.textContent = nom; // jamais lu comme du HTML
  h3.append(lien);

  const pPrix = document.createElement('p');
  pPrix.className = 'prix';
  pPrix.textContent = formaterPrix(prix);

  const pStock = document.createElement('p');
  pStock.className = 'stock';
  const bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.dataset.id = id;

  if (stock === 0) {
    pStock.classList.add('stock-rupture');
    pStock.textContent = t('rupture');
    bouton.disabled = true;
    bouton.textContent = t('indisponible');
  } else {
    pStock.textContent = t('en-stock');
    bouton.textContent = t('ajouter-panier');
  }

  article.append(img, h3, pPrix, pStock, bouton);
  li.append(article);
  return li;
}

export function afficherCatalogue(liste, produits) {
  liste.replaceChildren(); // on vide d’abord : pas de doublons
  produits.forEach((produit) => liste.append(creerCarte(produit)));
}

// délégation : un seul écouteur pour tous les boutons « Ajouter au panier » d’une liste
export function brancherAjout(liste) {
  liste.addEventListener('click', (event) => {
    const bouton = event.target.closest('button[data-id]');
    if (!bouton || bouton.disabled) return;
    ajouter(bouton.dataset.id);
    mettreAJourIcone();
  });
}
