// Point d'entrée : données d'abord, puis panier, puis affichage
import { produits, chargerProduits } from './produits.js';
import { trierPar, lireTri } from './tri.js';
import { afficherCatalogue } from './catalogue.js';
import { panier, ajouter, CLE, recharger, initialiserPanier } from './panier.js';
import { mettreAJourIcone } from './icone-panier.js';
import { initialiserMenu } from './menu.js';
import { initialiserCarrousel } from './carrousel.js';
import { initialiserFiche } from './fiche.js';
import { chargerAvis } from './avis.js';
import { initialiserRecherche } from './recherche.js';
import { initialiserVuePanier, afficherPanier } from './vue-panier.js';
import { montrerChargement, montrerErreurDonnees } from './chargement.js';
import { lancerTests } from './tests.js';

// 1. Les données : on attend le catalogue (await direct dans un module)
const fin = montrerChargement();
try {
  await chargerProduits();
} catch (erreur) {
  console.error(erreur);                 // le détail pour le développeur
  montrerErreurDonnees(erreur);          // un message clair pour le client
} finally {
  fin();                                 // toujours : on enlève « Chargement… »
}

// 2. Le panier : seulement maintenant, il peut vérifier que chaque produit existe
initialiserPanier();

// Page Panier : 2 produits de test, seulement si le panier est vide
if (document.querySelector('#lignes-panier') && panier.length === 0) {
  ajouter('oxymetre');
  ajouter('stethoscope');
}

// 3. L'affichage : chaque fonction vérifie elle-même si sa page est la bonne
mettreAJourIcone();
initialiserMenu();
initialiserCarrousel();
initialiserFiche();
chargerAvis();
initialiserRecherche();
initialiserVuePanier();

// Page Catégorie
const liste = document.querySelector('#liste-produits');
const caseDispo = document.querySelector('#dispo-seulement');
const choixTri = document.querySelector('#choix-tri');
const nbProduits = document.querySelector('#nb-produits');

// Refait tout, dans l'ordre : filtrer, trier, afficher, compter
const rafraichir = () => {
  const choisis = caseDispo && caseDispo.checked
    ? produits.filter((p) => p.stock > 0)
    : produits;
  const tri = choixTri ? choixTri.value : 'recommande';
  afficherCatalogue(liste, trierPar(choisis, tri));
  if (nbProduits) nbProduits.textContent = `${choisis.length} produits`;
};

if (liste) {
  if (choixTri) {
    choixTri.value = lireTri(new URLSearchParams(location.search).get('tri'));
    choixTri.addEventListener('change', () => {
      history.replaceState(null, '', `?tri=${choixTri.value}`);
      rafraichir();
    });
  }
  if (caseDispo) caseDispo.addEventListener('change', rafraichir);

  // Délégation : un seul écouteur sur la liste pour tous les boutons
  liste.addEventListener('click', (event) => {
    const bouton = event.target.closest('button[data-id]');
    if (!bouton) return;
    ajouter(bouton.dataset.id);
    mettreAJourIcone();
  });

  rafraichir();
}

// Un autre onglet a changé le panier → on relit et on redessine
window.addEventListener('storage', (event) => {
  if (event.key !== CLE) return;
  recharger();
  mettreAJourIcone();
  afficherPanier();
});

// Tests : seulement si l'adresse contient ?tests
if (new URLSearchParams(location.search).has('tests')) lancerTests();