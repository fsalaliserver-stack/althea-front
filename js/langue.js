// Langues (§ XVI) : dictionnaires JSON, sélecteur, direction de la page
const LANGUES = { fr: 'ltr', en: 'ltr', ar: 'rtl' };          // liste blanche
const CLE = 'althea-langue';
const FORMATS = { fr: 'fr-FR', en: 'en-IE', ar: 'ar' };       // pour Intl (prix en euros)

let dico = {};
let active = 'fr';

export const langue = () => active;
export const locale = (l = active) => FORMATS[l] ?? 'fr-FR';

// Lit le stockage sans jamais planter (navigation privée, stockage refusé…)
const lireStockage = () => { try { return localStorage.getItem(CLE); } catch { return null; } };
const ecrireStockage = (l) => { try { localStorage.setItem(CLE, l); } catch { /* rien */ } };

// L'adresse, puis le choix gardé, puis la langue du navigateur, sinon le français
export function choisirLangue() {
  const demandee = new URLSearchParams(location.search).get('lang');
  if (Object.hasOwn(LANGUES, demandee)) {
    ecrireStockage(demandee);
    return demandee;
  }
  const gardee = lireStockage();
  if (Object.hasOwn(LANGUES, gardee)) return gardee;
  const navigateur = (navigator.language || '').slice(0, 2);
  return Object.hasOwn(LANGUES, navigateur) ? navigateur : 'fr';
}

// Un texte traduit, avec des valeurs : t('achat-ok', { quantite: 2, nom: 'Otoscope' })
export const t = (cle, valeurs = {}) =>
  (dico[cle] ?? cle).replace(/\{(\w+)\}/g, (tout, nom) => valeurs[nom] ?? tout);

// Un texte qui dépend d'un nombre : tn('produits', 3) → « 3 produits » (règles de chaque langue)
export function tn(cle, n, valeurs = {}) {
  const forme = new Intl.PluralRules(locale()).select(n);       // one, two, few, other…
  const choisie = dico[`${cle}.${forme}`] !== undefined ? `${cle}.${forme}` : `${cle}.other`;
  return t(choisie, { n, ...valeurs });
}

async function lireDico(l) {
  const reponse = await fetch(`i18n/${l}.json`);
  if (!reponse.ok) throw new Error(`dictionnaire ${l} absent`);
  return reponse.json();
}

// À appeler en premier : le chargement et les erreurs ont besoin des textes
export async function initialiserLangue() {
  active = choisirLangue();
  try {
    dico = await lireDico(active);
  } catch (erreur) {
    console.error(erreur);
    active = 'fr';
    try { dico = await lireDico('fr'); } catch { dico = {}; }
  }

  document.documentElement.lang = active;
  document.documentElement.dir = LANGUES[active];

  // Textes communs : textContent, jamais innerHTML (règle n° 1)
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-label]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nLabel));
  });

  // Le lien de la langue active est marqué
  document.querySelectorAll('.langues a[hreflang]').forEach((a) => {
    if (a.hreflang === active) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
}
