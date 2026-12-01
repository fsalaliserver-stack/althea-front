// js/main.js : le point d’entrée, chargé par toutes les pages.
// Dans l’ordre : langue, données, panier, affichage.
import { initialiserLangue } from './langue.js';
import { initialiserMenu } from './menu.js';
import { initialiserCarrousel } from './carrousel.js';
import { chargerProduits } from './produits.js';
import { montrerChargement, montrerErreurDonnees } from './chargement.js';
import { initialiserPanier, recharger, CLE } from './panier.js';
import { initialiserVuePanier, afficherPanier } from './vue-panier.js';
import { mettreAJourIcone } from './icone-panier.js';
import { initialiserAccueil } from './accueil.js';
import { initialiserCategorie } from './categorie.js';
import { initialiserFiche } from './fiche.js';
import { chargerAvis } from './avis.js';
import { initialiserRecherche } from './recherche.js';
import { initialiserInscription } from './formulaires.js';
import { initialiserConnexion } from './compte.js';

// une image introuvable ne laisse pas un trou : une image de remplacement, et le chemin fautif dans la console
document.addEventListener('error', (event) => {
  const img = event.target;
  if (!(img instanceof HTMLImageElement) || img.dataset.repli) return;
  console.warn('Image introuvable :', img.currentSrc || img.src);
  img.dataset.repli = 'oui';
  img.src = 'img/placeholder.svg';
}, true);

// 1. la langue d’abord : le chargement et les erreurs ont besoin des textes
await initialiserLangue();
initialiserMenu();
initialiserCarrousel();
initialiserInscription();
initialiserConnexion();

// 2. les données : on attend les produits avant tout ce qui en a besoin
const fin = montrerChargement();
let donneesLues = true;
try {
  await chargerProduits();
} catch (erreur) {
  donneesLues = false;
  console.error(erreur);          // le détail technique pour la console…
  montrerErreurDonnees(erreur);   // …un message clair pour le client
} finally {
  fin();                          // dans tous les cas
}

// 3. le panier, seulement maintenant (il vérifie que chaque produit existe)
initialiserPanier();

// 4. l’affichage
if (donneesLues) {
  initialiserAccueil();
  initialiserCategorie();
  initialiserFiche();
  chargerAvis();
  initialiserRecherche();
} else {
  document.querySelectorAll('.fiche, .avis').forEach((zone) => { zone.hidden = true; });
}
initialiserVuePanier();
mettreAJourIcone();

// un autre onglet a modifié le panier : on se met à jour sans recharger
window.addEventListener('storage', (event) => {
  if (event.key !== CLE) return;
  recharger();
  mettreAJourIcone();
  afficherPanier();
});

// les tests : seulement en développement (le site construit n’embarque pas tests.js)
if (import.meta.env?.DEV && new URLSearchParams(location.search).has('tests')) {
  const { lancerTests } = await import('./tests.js');
  lancerTests();
}
