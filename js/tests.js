// Tests automatiques : lancés seulement avec ?tests dans l'adresse
import { formaterPrix } from './outils.js';
import { trierCatalogue, trierPar, lireTri } from './tri.js';
import { normaliser, lireCriteres, distance, correspondance, chercher } from './recherche.js';
import { verifierNom, verifierEmail, verifierMotDePasse, reglesManquantes } from './validation.js';

// Petits produits de test (indépendants du vrai catalogue)
const fabriquer = (id, nom, plus = {}) => ({
  id, nom, prix: 10, stock: 5, prioritaire: false, categorie: 'diagnostic',
  description: '', dateAjout: '2026-01-01', caracteristiques: [], ...plus,
});
const autre      = fabriquer('a', 'Autre', { categorie: 'soins' });
const prio       = fabriquer('p', 'Prioritaire', { prix: 30, prioritaire: true, dateAjout: '2026-03-01' });
const epuise     = fabriquer('e', 'Épuisé', { prix: 5, stock: 0, dateAjout: '2026-02-01' });
const epuisePrio = fabriquer('ep', 'Piège', { prix: 1, stock: 0, prioritaire: true });
const lampes = [
  fabriquer('l4', 'Superlampe'), fabriquer('l3', 'Lampeur'),
  fabriquer('l2', 'Lampes'), fabriquer('l1', 'Lampe'),
];

// Intl met une espace insécable avant « € » : on la remplace pour comparer
const espaces = (texte) => texte.replace(/\s/g, ' ');

const base = lireCriteres(new URLSearchParams(''));             // aucun critère
const ids = (liste) => liste.map((p) => p.id).join(',');

export function lancerTests() {
  const original = [epuise, autre];
  trierCatalogue(original);   // ne doit pas modifier le tableau d'origine

  // Chaque essai : [nom, vrai si le test passe]
  const essais = [
    // Jour 3 : prix et tri du catalogue
    ['prix 89.9 (fr)',                 espaces(formaterPrix(89.9, 'fr')) === '89,90 €'],
    ['prix 24 (fr)',                   espaces(formaterPrix(24, 'fr')) === '24,00 €'],
    ['prix 89.9 (en)',                 formaterPrix(89.9, 'en') === '€89.90'],
    ['épuisé à la fin',                trierCatalogue([epuise, autre])[1] === epuise],
    ['prioritaire en tête',            trierCatalogue([autre, prio])[0] === prio],
    ['épuisé prioritaire à la fin',    trierCatalogue([epuisePrio, autre])[1] === epuisePrio],
    ["tableau d'origine intact",       original[0] === epuise],
    ['tri par prix : épuisé à la fin', trierPar([epuise, autre], 'prix-croissant')[1] === epuise],
    ['tri inconnu = recommandé',       lireTri('nouveaute') === 'recommande'],
    ['normaliser sans accent',         normaliser(' StéThoscope ') === 'stethoscope'],

    // Étape 5 : critères et facettes
    ['catégorie inventée ignorée',     lireCriteres(new URLSearchParams('categorie[]=pirate')).categories.length === 0],
    ['prix « abc » ignoré',            lireCriteres(new URLSearchParams('prixMax=abc')).prixMax === Infinity],
    ['ordre inventé = croissant',      lireCriteres(new URLSearchParams('ordre=xx')).ordre === 'asc'],
    ['filtre prix maximum',            chercher([autre, prio], { ...base, prixMax: 20 }).length === 1],

    // Étape 6 : ordre de correspondance
    ['distance stetoscope',            distance('stetoscope', 'stethoscope') === 1],
    ['rang 1 : exact',                 correspondance('Otoscope à LED', 'otoscope') === 1],
    ['rang 2 : une lettre',            correspondance('Stéthoscope double pavillon', 'stetoscope') === 2],
    ['rang 3 : commence par',          correspondance('Oxymètre de pouls', 'oxy') === 3],
    ['rang 4 : contient',              correspondance('Tensiomètre de poignet', 'iomet') === 4],
    ['rang 0 : aucun',                 correspondance('Otoscope à LED', 'gants') === 0],
    ['ordre complet (lampe)',          ids(chercher(lampes, { ...base, titre: 'lampe' })) === 'l1,l2,l3,l4'],

    // Étape 7 : tris dans les deux sens
    ['prix décroissant',               chercher([autre, prio], { ...base, tri: 'prix', ordre: 'desc' })[0] === prio],
    ['nouveauté décroissante',         chercher([autre, prio, epuise], { ...base, tri: 'nouveaute', ordre: 'desc' })[0] === prio],
    ['disponibilité : en stock d’abord', chercher([epuise, autre], { ...base, tri: 'disponibilite' })[0] === autre],

    // Étape 8 : règles des formulaires
    ['nom « N’Diaye » accepté',        verifierNom('N’Diaye') === null],
    ['nom « 12345 » refusé',           verifierNom('12345') === 'erreur-nom'],
    ['e-mail sans @ refusé',           verifierEmail('nom.exemple.fr') === 'erreur-email'],
    ['mot de passe de 7 caractères',   reglesManquantes('Abcde1!').includes('regle-longueur')],
    ['« abcdefg1 » refusé',            verifierMotDePasse('abcdefg1') === 'erreur-mdp'],
    ['« Abcdef1! » accepté',           verifierMotDePasse('Abcdef1!') === null],

    // Étape 11 : le stockage ne garde que le panier et la langue
    ['stockage : panier et langue',    Object.keys(localStorage).every((cle) => ['althea-panier', 'althea-langue'].includes(cle))],
  ];

  essais.forEach(([nom, ok]) => console.assert(ok, `Échec : ${nom}`));
  const reussis = essais.filter(([, ok]) => ok).length;
  console.log(`Tests : ${reussis} / ${essais.length} réussis`);
}
