// Point d'entrée : données d'abord, puis panier, puis affichage
import { initialiserLangue, tn } from './langue.js';
import { produits, chargerProduits } from './produits.js';
import { trierPar, lireTri } from './tri.js';
import { afficherCatalogue } from './catalogue.js';
import { ajouter, CLE, recharger, initialiserPanier } from './panier.js';
import { mettreAJourIcone } from './icone-panier.js';
import { initialiserMenu } from './menu.js';
import { initialiserCarrousel } from './carrousel.js';
import { initialiserFiche } from './fiche.js';
import { chargerAvis } from './avis.js';
import { initialiserRecherche } from './recherche.js';
import { initialiserVuePanier, afficherPanier } from './vue-panier.js';
import { montrerChargement, montrerErreurDonnees } from './chargement.js';
import { initialiserInscription, initialiserConnexion } from './formulaires.js';

// 0. La langue en premier : le chargement et les erreurs ont besoin des textes
await initialiserLangue();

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

// 3. L'affichage : chaque fonction vérifie elle-même si sa page est la bonne
mettreAJourIcone();
initialiserMenu();
initialiserCarrousel();
initialiserFiche();
chargerAvis();
initialiserRecherche();
initialiserVuePanier();
initialiserInscription();
initialiserConnexion();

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
  if (nbProduits) nbProduits.textContent = tn('produits', choisis.length);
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

  rafraichir();
}

// Délégation : un seul écouteur par liste, sur le catalogue ET sur les résultats de recherche
document.querySelectorAll('#liste-produits, #resultats-produits').forEach((zone) => {
  zone.addEventListener('click', (event) => {
    const bouton = event.target.closest('button[data-id]');
    if (!bouton) return;                 // clic ailleurs : rien
    ajouter(bouton.dataset.id);
    mettreAJourIcone();
  });
});

// Un autre onglet a changé le panier → on relit et on redessine
window.addEventListener('storage', (event) => {
  if (event.key !== CLE) return;
  recharger();
  mettreAJourIcone();
  afficherPanier();
});

// Tests : seulement en développement (npm run dev) et avec ?tests dans l'adresse
if (import.meta.env?.DEV && location.search.includes('tests')) {
  const { lancerTests } = await import('./tests.js');
  lancerTests();
}
