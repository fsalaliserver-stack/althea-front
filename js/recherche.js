// js/recherche.js : la page Recherche (§ VII). L’adresse n’est jamais crue sur parole.
import { produits } from './produits.js';
import { afficherCatalogue, brancherAjout } from './catalogue.js';
import { trierCatalogue } from './tri.js';
import { attendre } from './outils.js';
import { t, tn } from './langue.js';

// --- listes blanches : seules ces valeurs peuvent venir de l’adresse ---
export const CATEGORIES = ['diagnostic', 'consommables'];
export const TRIS_RECHERCHE = ['pertinence', 'prix', 'nouveaute', 'disponibilite'];

// sans accents, sans majuscules : « Stéthoscope » et « stethoscope » se ressemblent
export const normaliser = (texte) =>
  String(texte).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// un nombre venu de l’adresse : un vrai nombre positif, sinon la valeur par défaut
export const lireNombre = (texte, parDefaut) => {
  const n = Number(texte);
  return texte && Number.isFinite(n) && n >= 0 ? n : parDefaut;
};

const lireTexte = (valeur) => String(valeur ?? '').slice(0, 100);

// toutes les facettes, le tri et l’ordre, en listes blanches
export const lireCriteres = (params) => ({
  titre: lireTexte(params.get('titre') || params.get('q')),
  description: lireTexte(params.get('description')),
  caracteristique: lireTexte(params.get('caracteristique')),
  prixMin: lireNombre(params.get('prixMin'), 0),
  prixMax: lireNombre(params.get('prixMax'), Infinity),
  categories: params.getAll('categorie[]').filter((c) => CATEGORIES.includes(c)),
  dispo: params.get('disponible') === 'oui',
  tri: TRIS_RECHERCHE.includes(params.get('tri')) ? params.get('tri') : 'pertinence',
  ordre: params.get('ordre') === 'desc' ? 'desc' : 'asc',
});

// --- la distance de Levenshtein : combien de lettres changer, ajouter ou enlever ---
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

// le rang d’un morceau de texte : 1 exact, 2 un caractère de différence, 3 commence par, 4 contient, 0 rien
function rangMorceau(morceau, recherche) {
  if (morceau === recherche) return 1;
  if (recherche.length >= 4 && Math.abs(morceau.length - recherche.length) <= 1
    && distance(morceau, recherche) === 1) return 2;
  if (morceau.startsWith(recherche)) return 3;
  if (morceau.includes(recherche)) return 4;
  return 0;
}

// le meilleur rang, sur le texte entier et sur chacun de ses mots. Recherche vide : 4.
export function correspondance(texte, recherche) {
  const voulu = normaliser(recherche);
  if (voulu === '') return 4;
  const entier = normaliser(texte);
  const morceaux = [entier, ...entier.split(/[^\p{L}\p{N}]+/u).filter(Boolean)];
  let meilleur = 0;
  morceaux.forEach((morceau) => {
    const rang = rangMorceau(morceau, voulu);
    if (rang !== 0 && (meilleur === 0 || rang < meilleur)) meilleur = rang;
  });
  return meilleur;
}

// un tri = une comparaison écrite UNE fois en croissant ; × -1 pour décroissant
export const COMPARER = {
  prix: (a, b) => a.prix - b.prix,
  nouveaute: (a, b) => a.dateAjout.localeCompare(b.dateAjout),
  disponibilite: (a, b) => (b.stock > 0) - (a.stock > 0), // en stock d’abord
};

export function chercher(liste, criteres) {
  const caracVoulue = normaliser(criteres.caracteristique);
  const gardes = [];
  // on part de l’ordre du catalogue : à égalité de rang, il est conservé (le tri est stable)
  trierCatalogue(liste).forEach((p) => {
    const rangNom = correspondance(p.nom, criteres.titre);
    const rangDescription = correspondance(p.description, criteres.description);
    if (rangNom === 0 || rangDescription === 0) return;                // 0 = sorti des résultats
    if (p.prix < criteres.prixMin || p.prix > criteres.prixMax) return;
    if (criteres.categories.length > 0 && !criteres.categories.includes(p.categorie)) return; // aucune case = toutes
    if (criteres.dispo && p.stock <= 0) return;
    if (caracVoulue && !p.caracteristiques.some((c) => normaliser(c).includes(caracVoulue))) return;
    gardes.push({ p, rangNom, rangDescription });
  });

  if (criteres.tri === 'pertinence') {
    gardes.sort((a, b) => a.rangNom - b.rangNom || a.rangDescription - b.rangDescription);
  } else {
    const sens = criteres.ordre === 'desc' ? -1 : 1;
    gardes.sort((a, b) => sens * COMPARER[criteres.tri](a.p, b.p));
  }
  return gardes.map((g) => g.p);
}

// --- l’affichage ---
export function afficherResultats(criteres) {
  const debut = performance.now();
  const liste = document.querySelector('#resultats-produits');
  const trouves = chercher(produits, criteres);
  afficherCatalogue(liste, trouves);

  // le mot vient de l’adresse : textContent (XSS « réfléchi »)
  const nombre = tn('produits', trouves.length);
  document.querySelector('#titre-resultats').textContent = criteres.titre
    ? t('resultats-pour', { mot: criteres.titre, nombre })
    : t('tous-produits', { nombre });
  document.querySelector('#aucun-resultat').hidden = trouves.length > 0;

  const duree = performance.now() - debut;
  if (duree > 100) console.warn(`Recherche trop lente : ${duree.toFixed(0)} ms (le cahier des charges demande moins de 100 ms)`);
}

// on remet les choix dans le formulaire : le client voit quels filtres sont actifs
function remplirFormulaire(c) {
  const champ = (id) => document.querySelector(id);
  champ('#q').value = c.titre;
  champ('#f-titre').value = c.titre;
  champ('#f-description').value = c.description;
  champ('#f-carac').value = c.caracteristique;
  champ('#f-min').value = c.prixMin > 0 ? String(c.prixMin) : '';
  champ('#f-max').value = Number.isFinite(c.prixMax) ? String(c.prixMax) : '';
  document.querySelectorAll('input[name="categorie[]"]').forEach((boite) => {
    boite.checked = c.categories.includes(boite.value);
  });
  champ('#f-dispo').checked = c.dispo;
  champ('#f-tri').value = c.tri;
  champ('#f-ordre').value = c.ordre;
}

export function initialiserRecherche() {
  const liste = document.querySelector('#resultats-produits');
  if (!liste) return;
  const form = document.querySelector('.facettes');

  const criteres = lireCriteres(new URLSearchParams(location.search));
  remplirFormulaire(criteres);
  afficherResultats(criteres);
  brancherAjout(liste);

  // tous les résultats tiennent sur une page : la pagination tromperait le client
  const pagination = document.querySelector('.resultats .pagination');
  if (pagination) pagination.hidden = true;

  // pendant la frappe : on attend 200 ms de pause, l’adresse suit, sans recharger (le focus reste dans le champ)
  const mettreAJour = attendre(() => {
    const params = new URLSearchParams(new FormData(form));
    const lang = new URLSearchParams(location.search).get('lang');
    if (lang) params.set('lang', lang);
    history.replaceState(null, '', `?${params}`);
    afficherResultats(lireCriteres(params));
  }, 200);
  form.addEventListener('input', mettreAJour);
}
