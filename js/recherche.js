// Page Recherche : les critères viennent de l'adresse, jamais crus sur parole
import { produits } from './produits.js';
import { trierCatalogue } from './tri.js';
import { afficherCatalogue } from './catalogue.js';
import { attendre } from './outils.js';

// Listes blanches : seules ces valeurs peuvent venir de l'adresse
const CATEGORIES = ['diagnostic', 'soins', 'mobilier', 'consommables'];
const TRIS = ['pertinence', 'prix', 'nouveaute', 'disponibilite'];

// Étape 7 : chaque tri est écrit une seule fois, en croissant
const COMPARER = {
  prix: (a, b) => a.prix - b.prix,
  nouveaute: (a, b) => (a.dateAjout ?? '').localeCompare(b.dateAjout ?? ''),
  disponibilite: (a, b) => (b.stock > 0) - (a.stock > 0),   // croissant : en stock d'abord
};

// Sans accents, sans majuscules, sans espaces autour : « StéThoscope » → « stethoscope »
export const normaliser = (texte) =>
  String(texte ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

// Un nombre venu de l'adresse : un vrai nombre positif, sinon la valeur par défaut
export const lireNombre = (texte, parDefaut) => {
  const n = Number(texte);
  return texte && Number.isFinite(n) && n >= 0 ? n : parDefaut;
};

// Étape 5 : tous les critères d'un coup, chacun vérifié par une liste blanche
export const lireCriteres = (params) => ({
  titre: params.get('titre') || params.get('q') || '',       // ?q= vient de l'en-tête
  description: params.get('description') || '',
  caracteristique: params.get('caracteristique') || '',
  prixMin: lireNombre(params.get('prixMin'), 0),
  prixMax: lireNombre(params.get('prixMax'), Infinity),
  categories: params.getAll('categorie[]').filter((c) => CATEGORIES.includes(c)),
  dispo: params.has('disponible'),                           // case cochée : le paramètre est là
  tri: TRIS.includes(params.get('tri')) ? params.get('tri') : 'pertinence',
  ordre: params.get('ordre') === 'desc' ? 'desc' : 'asc',
});

// Étape 6 : distance de Levenshtein = lettres à changer, ajouter ou enlever
export function distance(a, b) {
  let avant = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const ligne = [i];
    for (let j = 1; j <= b.length; j++) {
      const cout = a[i - 1] === b[j - 1] ? 0 : 1;
      ligne[j] = Math.min(avant[j] + 1, ligne[j - 1] + 1, avant[j - 1] + cout);
    }
    avant = ligne;
  }
  return avant[b.length];
}

// Le rang : 1 exact, 2 un seul caractère de différence, 3 commence par, 4 contient, 0 rien.
// On compare au texte entier et à chacun de ses mots. Une recherche vide donne 4.
export function correspondance(texte, recherche) {
  const mot = normaliser(recherche);
  if (mot === '') return 4;
  const cible = normaliser(texte);
  const morceaux = [cible, ...cible.split(/[^a-z0-9]+/).filter(Boolean)];
  let meilleur = 0;
  for (const morceau of morceaux) {
    let rang = 0;
    if (morceau === mot) rang = 1;
    else if (mot.length >= 4 && Math.abs(morceau.length - mot.length) <= 1
      && distance(morceau, mot) === 1) rang = 2;             // la distance, seulement à partir de 4 lettres
    else if (morceau.startsWith(mot)) rang = 3;
    else if (morceau.includes(mot)) rang = 4;
    if (rang !== 0 && (meilleur === 0 || rang < meilleur)) meilleur = rang;
  }
  return meilleur;
}

// Filtrer (toutes les facettes en même temps), puis trier
export function chercher(liste, criteres) {
  const { titre, description, caracteristique, prixMin, prixMax, categories, dispo, tri, ordre } = criteres;
  const carac = normaliser(caracteristique);
  const gardes = [];

  for (const p of trierCatalogue(liste)) {                   // l'ordre du catalogue départage les égalités
    if (p.prix < prixMin || p.prix > prixMax) continue;
    if (categories.length > 0 && !categories.includes(p.categorie)) continue;   // aucune case = toutes
    if (dispo && p.stock <= 0) continue;
    if (carac && !(p.caracteristiques ?? []).some((t) => normaliser(t).includes(carac))) continue;
    const rangNom = correspondance(p.nom, titre);
    const rangDescription = correspondance(p.description, description);
    if (rangNom === 0 || rangDescription === 0) continue;    // 0 = sorti des résultats
    gardes.push({ p, rangNom, rangDescription });
  }

  if (tri === 'pertinence') {
    gardes.sort((a, b) => a.rangNom - b.rangNom || a.rangDescription - b.rangDescription);
  } else {
    const sens = ordre === 'desc' ? -1 : 1;                  // × -1 pour décroissant
    gardes.sort((a, b) => sens * COMPARER[tri](a.p, b.p));
  }
  return gardes.map((g) => g.p);
}

// Chercher, afficher, écrire le titre ; avertir si la recherche dépasse 100 ms (§ VII)
function afficherResultats(criteres) {
  const liste = document.querySelector('#resultats-produits');
  const debut = performance.now();
  const trouves = chercher(produits, criteres);
  afficherCatalogue(liste, trouves);
  const duree = performance.now() - debut;
  if (duree > 100) console.warn(`Recherche trop lente : ${Math.round(duree)} ms (limite : 100 ms)`);

  // Titre : toujours textContent (le mot vient de l'adresse : XSS « réfléchi »)
  const n = trouves.length;
  const nombre = `${n} ${n > 1 ? 'produits' : 'produit'}`;
  const titre = document.querySelector('#titre-resultats');
  if (titre) {
    titre.textContent = criteres.titre
      ? `Résultats pour « ${criteres.titre} » : ${nombre}`
      : `Résultats : ${nombre}`;
  }
  const aucun = document.querySelector('#aucun-resultat');
  if (aucun) aucun.hidden = n > 0;
}

// Remettre chaque choix dans le formulaire : le client voit quels filtres sont actifs
function remettreDansFormulaire(c) {
  const champ = (id) => document.querySelector(id);
  if (champ('#q')) champ('#q').value = c.titre;
  if (champ('#f-titre')) champ('#f-titre').value = c.titre;
  if (champ('#f-description')) champ('#f-description').value = c.description;
  if (champ('#f-carac')) champ('#f-carac').value = c.caracteristique;
  if (champ('#f-min') && c.prixMin > 0) champ('#f-min').value = c.prixMin;
  if (champ('#f-max') && c.prixMax !== Infinity) champ('#f-max').value = c.prixMax;
  document.querySelectorAll('input[name="categorie[]"]').forEach((caseCat) => {
    caseCat.checked = c.categories.includes(caseCat.value);
  });
  if (champ('#f-dispo')) champ('#f-dispo').checked = c.dispo;
  if (champ('#f-tri')) champ('#f-tri').value = c.tri;
  if (champ('#f-ordre')) champ('#f-ordre').value = c.ordre;
}

export function initialiserRecherche() {
  const liste = document.querySelector('#resultats-produits');
  if (!liste) return;                                        // pas sur la page Recherche

  const criteres = lireCriteres(new URLSearchParams(location.search));
  remettreDansFormulaire(criteres);
  afficherResultats(criteres);

  // Tous les résultats tiennent sur une page : la pagination tromperait le client
  const pagination = document.querySelector('.pagination');
  if (pagination) pagination.hidden = true;

  // Chercher pendant la frappe : l'adresse suit (replaceState), sans recharger la page
  const formulaire = document.querySelector('.facettes');
  if (!formulaire) return;
  const mettreAJour = () => {
    const params = new URLSearchParams(new FormData(formulaire));
    for (const [cle, valeur] of [...params]) if (valeur === '') params.delete(cle);   // champs vides : rien
    const texte = String(params);
    history.replaceState(null, '', texte ? `?${texte}` : location.pathname);
    afficherResultats(lireCriteres(params));                 // le focus reste dans le champ
  };
  formulaire.addEventListener('input', attendre(mettreAJour, 200));   // 200 ms de pause
  formulaire.addEventListener('submit', (event) => {
    event.preventDefault();                                  // pas de rechargement
    mettreAJour();
  });
}