// Point d'entrée : assemble les morceaux des autres fichiers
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
import { initialiserPanier as initialiserVuePanier, afficherPanier } from './vue-panier.js';
import { lancerTests } from './tests.js';
import { montrerChargement, montrerErreurDonnees } from './chargement.js';

// Les données d'abord : tout le reste en dépend
const fin = montrerChargement();
try { await chargerProduits(); }
catch (erreur) { console.error(erreur); montrerErreurDonnees(erreur); }
finally { fin(); }                      // toujours : on retire « Chargement… »
initialiserPanier();                    // seulement maintenant : les produits existent

// Page Panier : 2 produits de test, seulement si le panier est vide
// (sinon ils s'ajouteraient à chaque visite et le vrai panier grossirait tout seul)
if (document.querySelector('#lignes-panier') && panier.length === 0) {
  ajouter('oxymetre');
  ajouter('stethoscope');
}

// Toutes les pages : chaque fonction vérifie elle-même si sa page est la bonne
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
    ? produits.filter((p) => p.stock > 0)   // cochée : sans les épuisés
    : produits;                              // sinon : tous
  const tri = choixTri ? choixTri.value : 'recommande';
  afficherCatalogue(liste, trierPar(choisis, tri));
  if (nbProduits) nbProduits.textContent = `${choisis.length} produits`;
};

if (liste) {
  // Au chargement : reprendre le tri écrit dans l'adresse (liste blanche)
  if (choixTri) {
    choixTri.value = lireTri(new URLSearchParams(location.search).get('tri'));
    choixTri.addEventListener('change', () => {
      history.replaceState(null, '', `?tri=${choixTri.value}`);   // l'adresse change, sans recharger
      rafraichir();
    });
  }
  if (caseDispo) caseDispo.addEventListener('change', rafraichir);

  // Délégation : un seul écouteur sur la liste pour tous les boutons
  liste.addEventListener('click', (event) => {
    const bouton = event.target.closest('button[data-id]');
    if (!bouton) return;                 // clic ailleurs : rien
    ajouter(bouton.dataset.id);
    mettreAJourIcone();
  });

  rafraichir();   // premier affichage
}

// Étape 26 : un autre onglet a changé le panier → on relit et on redessine
window.addEventListener('storage', (event) => {
  if (event.key !== CLE) return;         // un autre réglage : on ignore
  recharger();
  mettreAJourIcone();
  afficherPanier();                      // ne fait rien si on n'est pas sur la page Panier
});

// Tests : seulement si l'adresse contient ?tests
if (new URLSearchParams(location.search).has('tests')) lancerTests();