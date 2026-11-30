// js/recherche.js · recherche et filtres, tout vient de l'adresse (jamais crue sur parole)
import { produits } from './produits.js';
import { afficherCatalogue } from './catalogue.js';
import { trierCatalogue } from './tri.js';
import { attendre } from './outils.js';

// Listes blanches : les seules valeurs acceptées venant de l'adresse
const CATEGORIES = ['diagnostic', 'soins', 'mobilier', 'consommables'];
const TRIS = ['pertinence', 'prix', 'nouveaute', 'disponibilite'];

export const normaliser = (texte) =>
  String(texte).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Un vrai nombre positif, sinon la valeur par défaut (« abc » et « » sont ignorés)
export const lireNombre = (texte, parDefaut) => {
  if (texte === null || texte === '') return parDefaut;
  const n = Number(texte);
  return Number.isFinite(n) && n >= 0 ? n : parDefaut;
};

// Tous les critères, chacun avec une valeur par défaut sûre
export const lireCriteres = (params) => ({
  titre: params.get('titre') ?? params.get('q') ?? '',
  description: params.get('description') ?? '',
  caracteristique: params.get('caracteristique') ?? '',
  prixMin: lireNombre(params.get('prixMin'), 0),
  prixMax: lireNombre(params.get('prixMax'), Infinity),
  categories: params.getAll('categorie[]').filter((c) => CATEGORIES.includes(c)),
  dispo: params.get('dispo') === 'oui',
  tri: TRIS.includes(params.get('tri')) ? params.get('tri') : 'pertinence',
  ordre: params.get('ordre') === 'desc' ? 'desc' : 'asc',
});

// Distance de Levenshtein : nombre de lettres à changer, ajouter ou enlever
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

// Rang d'un morceau de texte (déjà normalisé) : 1 exact, 2 un caractère de différence,
// 3 commence par, 4 contient, 0 aucune correspondance
const rangDuMorceau = (morceau, recherche) => {
  if (morceau === recherche) return 1;
  if (recherche.length >= 4
      && Math.abs(morceau.length - recherche.length) <= 1
      && distance(morceau, recherche) === 1) return 2;
  if (morceau.startsWith(recherche)) return 3;
  if (morceau.includes(recherche)) return 4;
  return 0;
};

// Le meilleur rang, sur le texte entier et sur chacun de ses mots. Une recherche vide donne 4.
export function correspondance(texte, recherche) {
  const r = normaliser(recherche);
  if (r === '') return 4;
  const t = normaliser(texte);
  const rangs = [t, ...t.split(/\s+/)]
    .map((morceau) => rangDuMorceau(morceau, r))
    .filter((rang) => rang > 0);
  return rangs.length ? Math.min(...rangs) : 0;
}

// Une caractéristique peut être un texte ou un objet : on en tire du texte
const texteCaracteristique = (x) =>
  typeof x === 'string' ? x : Object.values(x ?? {}).join(' ');

// Un tri = une fonction de comparaison, écrite une fois en croissant
const COMPARER = {
  prix: (a, b) => a.prix - b.prix,
  nouveaute: (a, b) => a.dateAjout.localeCompare(b.dateAjout),
  disponibilite: (a, b) => Number(b.stock > 0) - Number(a.stock > 0),   // en stock d'abord
};

// Garde les produits qui passent TOUTES les facettes, classés par rang (titre, puis description),
// puis dans l'ordre du catalogue à égalité (le tri de JavaScript est stable)
export function chercher(liste, c) {
  const classes = trierCatalogue(liste)
    .map((p) => ({
      p,
      rangTitre: correspondance(p.nom, c.titre),
      rangDescription: correspondance(p.description, c.description),
    }))
    .filter(({ p, rangTitre, rangDescription }) =>
      rangTitre > 0
      && rangDescription > 0
      && p.prix >= c.prixMin
      && p.prix <= c.prixMax
      && (c.categories.length === 0 || c.categories.includes(p.categorie))
      && (!c.dispo || p.stock > 0)
      && (c.caracteristique === ''
          || p.caracteristiques.some((x) =>
            normaliser(texteCaracteristique(x)).includes(normaliser(c.caracteristique)))))
    .sort((a, b) => a.rangTitre - b.rangTitre || a.rangDescription - b.rangDescription)
    .map(({ p }) => p);

  // Pertinence : on garde l'ordre de correspondance. Autre tri : × -1 pour décroissant.
  if (c.tri === 'pertinence') return classes;
  const sens = c.ordre === 'desc' ? -1 : 1;
  return [...classes].sort((a, b) => sens * COMPARER[c.tri](a, b));
}

// Cherche, affiche, et vérifie la promesse du cahier des charges : moins de 100 ms
export function afficherResultats(criteres) {
  const resultats = document.querySelector('#resultats-produits');
  if (!resultats) return;

  const debut = performance.now();
  const trouves = chercher(produits, criteres);
  const duree = performance.now() - debut;
  console.info(`Recherche effectuée en ${duree.toFixed(2)} ms`);
  if (duree > 100) console.warn(`Recherche trop lente : ${duree.toFixed(0)} ms (limite : 100 ms)`);

  afficherCatalogue(resultats, trouves);

  const nb = `${trouves.length} produit${trouves.length > 1 ? 's' : ''}`;
  document.querySelector('#titre-resultats').textContent =
    criteres.titre ? `Résultats pour « ${criteres.titre} » : ${nb}` : `Résultats : ${nb}`;
  document.querySelector('#aucun-resultat').hidden = trouves.length > 0;

}

export function initialiserRecherche() {
  if (!document.querySelector('#resultats-produits')) return;

  const criteres = lireCriteres(new URLSearchParams(location.search));
  afficherResultats(criteres);

  const pagination = document.querySelector('.pagination');
  if (pagination) pagination.hidden = true;

  // On remet les choix dans les champs : après l'envoi, le client voit les filtres actifs
  const champ = document.querySelector('#q');
  if (champ) champ.value = criteres.titre;

  const formulaire = document.querySelector('.facettes');
  if (!formulaire) return;

  const regler = (nom, valeur) => {
    if (formulaire.elements[nom]) formulaire.elements[nom].value = valeur;
  };
  regler('titre', criteres.titre);
  regler('description', criteres.description);
  regler('caracteristique', criteres.caracteristique);
  regler('prixMin', criteres.prixMin > 0 ? criteres.prixMin : '');
  regler('prixMax', Number.isFinite(criteres.prixMax) ? criteres.prixMax : '');
  regler('tri', criteres.tri);
  regler('ordre', criteres.ordre);
  if (formulaire.elements.dispo) formulaire.elements.dispo.checked = criteres.dispo;
  formulaire.querySelectorAll('input[name="categorie[]"]').forEach((c) => {
    c.checked = criteres.categories.includes(c.value);
  });

  // Chercher pendant la frappe : 200 ms de pause, sans recharger la page (le focus reste dans le champ)
  formulaire.elements.titre?.addEventListener('input', attendre(() => {
    const params = new URLSearchParams(new FormData(formulaire));
    history.replaceState(null, '', `?${params}`);
    afficherResultats(lireCriteres(params));
  }, 200));
}
