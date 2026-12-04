// Page Recherche (§ VII) : facettes, ordre de correspondance, tris dans les deux sens
import { produits } from './produits.js';
import { trierCatalogue } from './tri.js';
import { afficherCatalogue } from './catalogue.js';
import { attendre } from './outils.js';
import { t, tn } from './langue.js';

// Sans accents, sans majuscules, sans espaces autour : « StéThoscope » → « stethoscope »
export const normaliser = (texte) =>
  texte.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

// Un nombre venu de l'adresse : un vrai nombre positif, sinon la valeur par défaut
export const lireNombre = (texte, parDefaut) => {
  const n = Number(texte);
  return texte && Number.isFinite(n) && n >= 0 ? n : parDefaut;
};

// Listes blanches : seules ces valeurs peuvent venir de l'adresse
const CATEGORIES = ['diagnostic', 'soins', 'mobilier', 'consommables'];
const TRIS = ['pertinence', 'prix', 'nouveaute', 'disponibilite'];

// Étape 5 : tous les critères lus dans l'adresse, vérifiés
export const lireCriteres = (params) => ({
  titre: (params.get('titre') || params.get('q') || '').trim(),
  description: (params.get('description') || '').trim(),
  caracteristique: (params.get('caracteristique') || '').trim(),
  prixMin: lireNombre(params.get('prixMin'), 0),
  prixMax: lireNombre(params.get('prixMax'), Infinity),
  categories: params.getAll('categorie[]').filter((c) => CATEGORIES.includes(c)),
  dispo: params.has('disponible'),
  tri: TRIS.includes(params.get('tri')) ? params.get('tri') : 'pertinence',
  ordre: params.get('ordre') === 'desc' ? 'desc' : 'asc',
});

// Étape 6 : distance de Levenshtein (lettres à changer, ajouter ou enlever)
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

// Rang : 1 exact, 2 un seul caractère de différence, 3 commence par, 4 contient, 0 rien
// On compare au texte entier et à chacun de ses mots. Une recherche vide donne 4.
export function correspondance(texte, recherche) {
  const r = normaliser(recherche);
  if (r === '') return 4;
  const t = normaliser(texte);
  const morceaux = [t, ...t.split(/[^a-z0-9]+/).filter(Boolean)];
  let meilleur = 0;
  for (const m of morceaux) {
    let rang = 0;
    if (m === r) rang = 1;
    else if (r.length >= 4 && distance(m, r) === 1) rang = 2;
    else if (m.startsWith(r)) rang = 3;
    else if (m.includes(r)) rang = 4;
    if (rang > 0 && (meilleur === 0 || rang < meilleur)) meilleur = rang;
  }
  return meilleur;
}

// Étape 7 : une fonction de comparaison par tri, écrite en croissant
const COMPARER = {
  prix: (a, b) => a.prix - b.prix,
  nouveaute: (a, b) => a.dateAjout.localeCompare(b.dateAjout),
  disponibilite: (a, b) => (b.stock > 0) - (a.stock > 0),          // en stock d'abord
};

// Filtre avec toutes les facettes (&&), classe par correspondance, puis trie
export function chercher(liste, c) {
  const carac = normaliser(c.caracteristique);
  const filtres = liste.filter((p) => p.prix >= c.prixMin
    && p.prix <= c.prixMax
    && (c.categories.length === 0 || c.categories.includes(p.categorie))   // aucune case = toutes
    && (!c.dispo || p.stock > 0)
    && (carac === '' || p.caracteristiques.some((x) => normaliser(x).includes(carac))));

  // Rang du nom et de la description ; 0 = sorti ; à égalité, l'ordre du catalogue
  const classes = trierCatalogue(filtres)
    .map((p) => ({ p, nom: correspondance(p.nom, c.titre), desc: correspondance(p.description, c.description) }))
    .filter((x) => x.nom > 0 && x.desc > 0)
    .sort((a, b) => a.nom - b.nom || a.desc - b.desc)
    .map((x) => x.p);

  if (c.tri === 'pertinence') return classes;
  const sens = c.ordre === 'desc' ? -1 : 1;                           // × -1 pour décroissant
  return [...classes].sort((a, b) => sens * COMPARER[c.tri](a, b));
}

// Remet chaque choix dans le formulaire : le client voit quels filtres sont actifs
function remplirFormulaire(c) {
  const valeur = (sel, v) => { const el = document.querySelector(sel); if (el) el.value = v; };
  valeur('#q', c.titre);
  valeur('#f-titre', c.titre);
  valeur('#f-description', c.description);
  valeur('#f-carac', c.caracteristique);
  valeur('#f-min', c.prixMin > 0 ? c.prixMin : '');
  valeur('#f-max', c.prixMax !== Infinity ? c.prixMax : '');
  valeur('#f-tri', c.tri);
  valeur('#f-ordre', c.ordre);
  const dispo = document.querySelector('#f-dispo');
  if (dispo) dispo.checked = c.dispo;
  document.querySelectorAll('input[name="categorie[]"]').forEach((cas) => {
    cas.checked = c.categories.includes(cas.value);
  });
}

// Cherche, affiche, écrit le titre ; vérifie la promesse des 100 ms
export function afficherResultats(c) {
  const liste = document.querySelector('#resultats-produits');
  if (!liste) return;
  const debut = performance.now();

  const trouves = chercher(produits, c);
  afficherCatalogue(liste, trouves);

  const titre = document.querySelector('#titre-resultats');
  if (titre) {
    titre.textContent = c.titre                                      // textContent : XSS « réfléchi »
      ? t('resultats-pour', { mot: c.titre, nombre: tn('produits', trouves.length) })
      : t('tous-produits', { nombre: tn('produits', trouves.length) });
  }
  const aucun = document.querySelector('#aucun-resultat');
  if (aucun) aucun.hidden = trouves.length > 0;

  const duree = performance.now() - debut;
  if (duree > 100) console.warn(`Recherche lente : ${Math.round(duree)} ms (plus de 100 ms)`);
}

export function initialiserRecherche() {
  if (!document.querySelector('#resultats-produits')) return;      // pas sur la page Recherche

  const criteres = lireCriteres(new URLSearchParams(location.search));
  remplirFormulaire(criteres);
  afficherResultats(criteres);

  // Tous les résultats tiennent sur une page : la pagination tromperait le client
  const pagination = document.querySelector('.pagination');
  if (pagination) pagination.hidden = true;

  // Recherche pendant la frappe : 200 ms de pause, l'adresse suit, sans rechargement
  const champTitre = document.querySelector('#f-titre');
  if (champTitre) {
    champTitre.addEventListener('input', attendre(() => {
      const params = new URLSearchParams(location.search);
      params.delete('q');
      params.set('titre', champTitre.value);
      history.replaceState(null, '', `?${params}`);
      afficherResultats(lireCriteres(params));
    }, 200));
  }
}
