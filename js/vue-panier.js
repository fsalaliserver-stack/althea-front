// js/vue-panier.js : l’affichage de la page Panier (une seule fonction redessine tout)
import { panier, changerQuantite, supprimer, calculerTotal } from './panier.js';
import { trouverProduit } from './produits.js';
import { formaterPrix } from './outils.js';
import { t } from './langue.js';
import { mettreAJourIcone } from './icone-panier.js';

export function afficherPanier() {
  const liste = document.querySelector('#lignes-panier');
  if (!liste) return;
  liste.replaceChildren();

  panier.forEach(({ id, quantite }) => {
    const produit = trouverProduit(id);
    if (!produit) return;

    const li = document.createElement('li');
    li.className = 'ligne-panier';
    li.dataset.id = id;

    const nom = document.createElement('span');
    nom.className = 'ligne-nom';
    nom.textContent = produit.nom;

    const label = document.createElement('label');
    label.className = 'visually-hidden';
    label.htmlFor = `qte-${id}`;
    label.textContent = t('quantite-de', { nom: produit.nom });
    const champ = document.createElement('input');
    champ.id = `qte-${id}`;
    champ.type = 'number';
    champ.min = '1';
    champ.max = '99';
    champ.value = String(quantite);

    const sousTotal = document.createElement('span');
    sousTotal.textContent = formaterPrix(produit.prix * quantite);

    const supprimerBtn = document.createElement('button');
    supprimerBtn.type = 'button';
    supprimerBtn.dataset.action = 'supprimer';
    supprimerBtn.textContent = t('supprimer');
    supprimerBtn.setAttribute('aria-label', t('supprimer-nom', { nom: produit.nom }));

    li.append(nom, label, champ, sousTotal, supprimerBtn);
    liste.append(li);
  });

  document.querySelector('#total').textContent = formaterPrix(calculerTotal());
  document.querySelector('#panier-vide').hidden = panier.length > 0;
  mettreAJourIcone();
}

export function initialiserVuePanier() {
  const liste = document.querySelector('#lignes-panier');
  if (!liste) return;

  // action → on change l’état → on redessine
  liste.addEventListener('change', (event) => {
    const li = event.target.closest('li');
    if (!li || !event.target.matches('input')) return;
    const texte = event.target.value.trim();
    changerQuantite(li.dataset.id, texte === '' ? NaN : Number(texte));
    afficherPanier();
  });

  liste.addEventListener('click', (event) => {
    const bouton = event.target.closest('button[data-action="supprimer"]');
    if (!bouton) return;
    supprimer(bouton.closest('li').dataset.id);
    afficherPanier();
    document.querySelector('#titre-panier').focus(); // le bouton a disparu : le focus ne se perd pas
  });

  afficherPanier();
}
