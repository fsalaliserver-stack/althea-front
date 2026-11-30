// Page Recherche : le mot et les filtres viennent de l'adresse, jamais crus sur parole
import { produits } from './produits.js';
import { trierPar, lireTri } from './tri.js';
import { afficherCatalogue } from './catalogue.js';
import { nombreProduits } from './outils.js';

// Sans accents, sans majuscules, sans espaces autour : « StéThoscope » → « stethoscope »
export const normaliser = (texte) =>
  texte.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Un nombre venu de l'adresse : un vrai nombre positif, sinon la valeur par défaut
export const lireNombre = (texte, parDefaut) => {
  const n = Number(texte);
  return texte && Number.isFinite(n) && n >= 0 ? n : parDefaut;
};

// Tous les critères d'un coup ; les valeurs par défaut rendent chaque critère facultatif
export const filtrerProduits = (liste, { mot = '', prixMin = 0, prixMax = Infinity, dispo = false } = {}) =>
  liste.filter((p) => normaliser(p.nom).includes(normaliser(mot))
    && p.prix >= prixMin
    && p.prix <= prixMax
    && (!dispo || p.stock > 0));

export function initialiserRecherche() {
  const liste = document.querySelector('#resultats-produits');
  if (!liste) return;                                    // pas sur la page Recherche

  // Lire l'adresse : ?q=... (en-tête) ou ?nom=... (filtres)
  const params = new URLSearchParams(location.search);
  const mot = params.get('q') || params.get('nom') || '';
  const prixMin = lireNombre(params.get('prixMin'), 0);
  const prixMax = lireNombre(params.get('prixMax'), Infinity);
  const dispo = params.has('disponible');                // case cochée : le paramètre est là
  const tri = lireTri(params.get('tri'));                // liste blanche de l'étape 10

  // Filtrer, trier, afficher (on réutilise la page Catégorie)
  const trouves = filtrerProduits(produits, { mot, prixMin, prixMax, dispo });
  afficherCatalogue(liste, trierPar(trouves, tri));

  // Titre : toujours textContent (le mot vient de l'adresse : XSS « réfléchi »)
  const titre = document.querySelector('#titre-resultats');
  if (titre) {
    titre.textContent = mot
      ? `Résultats pour « ${mot} » : ${nombreProduits(trouves.length)}`
      : `Résultats : ${nombreProduits(trouves.length)}`;
  }
  const aucun = document.querySelector('#aucun-resultat');
  if (aucun) aucun.hidden = trouves.length > 0;

  // Remettre les choix dans les champs : le client voit ce qu'il a cherché
  const champQ = document.querySelector('#q');
  const champNom = document.querySelector('#f-nom');
  const champMin = document.querySelector('#f-min');
  const champMax = document.querySelector('#f-max');
  const caseDispo = document.querySelector('#f-dispo');
  const choixTri = document.querySelector('#f-tri');
  if (champQ) champQ.value = mot;
  if (champNom) champNom.value = mot;
  if (champMin && prixMin > 0) champMin.value = prixMin;
  if (champMax && prixMax !== Infinity) champMax.value = prixMax;
  if (caseDispo) caseDispo.checked = dispo;
  if (choixTri) choixTri.value = tri;

  // Tous les résultats tiennent sur une page : la pagination tromperait le client
  const pagination = document.querySelector('.pagination');
  if (pagination) pagination.hidden = true;
}