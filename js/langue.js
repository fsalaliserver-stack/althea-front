// js/langue.js : les langues (§ XVI). Un dictionnaire JSON par langue, les mêmes clés partout.
export const LANGUES = { fr: 'ltr', en: 'ltr', ar: 'rtl' };
const LOCALES = { fr: 'fr-FR', en: 'en-GB', ar: 'ar' };
export const CLE_LANGUE = 'althea-langue';

let langue = 'fr';
let dico = {};

export const locale = () => LOCALES[langue];
export const langueCourante = () => langue;

// liste blanche : seule une langue connue est acceptée
const valide = (code) => typeof code === 'string' && Object.hasOwn(LANGUES, code);

// 1. l’adresse, 2. le choix gardé, 3. le navigateur, 4. le français
export function choisirLangue() {
  const demandee = new URLSearchParams(location.search).get('lang');
  if (valide(demandee)) {
    try { localStorage.setItem(CLE_LANGUE, demandee); } catch { /* stockage refusé : la langue vaut pour cette page */ }
    return demandee;
  }
  try {
    const gardee = localStorage.getItem(CLE_LANGUE);
    if (valide(gardee)) return gardee;
  } catch { /* stockage refusé */ }
  const navigateur = (navigator.language ?? '').slice(0, 2).toLowerCase();
  return valide(navigateur) ? navigateur : 'fr';
}

// t('menu') → le texte ; t('ajoute', { nom: 'X' }) remplace {nom}
export const t = (cle, valeurs = {}) =>
  (dico[cle] ?? cle).replace(/\{(\w+)\}/g, (reste, nom) => (nom in valeurs ? String(valeurs[nom]) : reste));

// tn('produits', 3) → cherche produits.one, produits.two, … produits.other selon la langue
export function tn(cle, n, valeurs = {}) {
  const categorie = new Intl.PluralRules(locale()).select(n);
  const choisie = `${cle}.${categorie}` in dico ? `${cle}.${categorie}` : `${cle}.other`;
  return t(choisie, { n, ...valeurs });
}

// un nombre écrit selon la langue (note moyenne : 4,5 ou 4.5)
export const formaterNombre = (n, decimales = 1) =>
  new Intl.NumberFormat(locale(), { minimumFractionDigits: decimales, maximumFractionDigits: decimales }).format(n);

export function appliquerTextes(racine = document) {
  // le texte de l’élément (textContent : une traduction reste du texte)
  racine.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  // les attributs : data-i18n-attr="placeholder:cle;aria-label:autre-cle"
  racine.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((paire) => {
      const [attribut, cle] = paire.split(':').map((s) => s.trim());
      if (attribut && cle) el.setAttribute(attribut, t(cle));
    });
  });
}

// les liens de langue gardent les autres paramètres de l’adresse
function brancherSelecteur() {
  document.querySelectorAll('.langues a[data-langue]').forEach((lien) => {
    const params = new URLSearchParams(location.search);
    params.set('lang', lien.dataset.langue);
    lien.setAttribute('href', `?${params}`);
    if (lien.dataset.langue === langue) lien.setAttribute('aria-current', 'true');
    else lien.removeAttribute('aria-current');
  });
}

// les données (produits, avis) sont écrites en français : un fichier i18n/<nom>.<langue>.json les traduit.
// Pas de fichier ou fichier abîmé : on garde le français, ce n’est pas une erreur grave.
export async function chargerTraductions(nom) {
  if (langue === 'fr') return {};
  try {
    const reponse = await fetch(`i18n/${nom}.${langue}.json`);
    if (!reponse.ok) throw new Error(`i18n/${nom}.${langue}.json : ${reponse.status}`);
    const donnees = await reponse.json();
    return donnees !== null && typeof donnees === 'object' && !Array.isArray(donnees) ? donnees : {};
  } catch (erreur) {
    console.warn(erreur);
    return {};
  }
}

export async function initialiserLangue() {
  langue = choisirLangue();
  document.documentElement.lang = langue;
  document.documentElement.dir = LANGUES[langue];
  try {
    const reponse = await fetch(`i18n/${langue}.json`);
    if (!reponse.ok) throw new Error(`i18n/${langue}.json : ${reponse.status}`);
    dico = await reponse.json();
  } catch (erreur) {
    console.error(erreur); // sans dictionnaire, t() renvoie la clé : la page reste utilisable
    dico = {};
  }
  appliquerTextes();
  brancherSelecteur();
}
