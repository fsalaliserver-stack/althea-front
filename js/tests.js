// Tests automatiques : lancés seulement avec ?tests dans l'adresse
import { formaterPrix } from './outils.js';
import { trierCatalogue, trierPar, lireTri } from './tri.js';
import { normaliser, distance, correspondance, lireCriteres, chercher } from './recherche.js';

// Petits produits de test (indépendants du vrai catalogue)
const autre      = { id: 'a',  nom: 'Autre',      prix: 10, stock: 5, prioritaire: false };
const prio       = { id: 'p',  nom: 'Prioritaire', prix: 30, stock: 5, prioritaire: true  };
const epuise     = { id: 'e',  nom: 'Épuisé',     prix: 5,  stock: 0, prioritaire: false };
const epuisePrio = { id: 'ep', nom: 'Piège',      prix: 1,  stock: 0, prioritaire: true  };

// Un produit complet pour les tests de recherche
const fabriquer = (id, nom, extra = {}) => ({
  id, nom, prix: 10, stock: 5, prioritaire: false,
  description: '', categorie: 'diagnostic', dateAjout: '2026-01-01', caracteristiques: [], ...extra,
});
const criteres = (adresse) => lireCriteres(new URLSearchParams(adresse));

export function lancerTests() {
  const original = [epuise, autre];
  trierCatalogue(original);   // ne doit pas modifier le tableau d'origine

  // Étape 6 : l'ordre complet (exact, un caractère, commence par, contient)
  const lampes = [
    fabriquer('l4', 'Superlampe'), fabriquer('l3', 'Lampeur'),
    fabriquer('l2', 'Lampes'), fabriquer('l1', 'Lampe'), fabriquer('x', 'Autre'),
  ];

  // Étape 7 : trois produits pour vérifier chaque tri dans les deux sens
  const tris = [
    fabriquer('a', 'A', { prix: 30, dateAjout: '2026-03-01', stock: 0 }),
    fabriquer('b', 'B', { prix: 10, dateAjout: '2026-09-01', stock: 5 }),
    fabriquer('c', 'C', { prix: 20, dateAjout: '2026-06-01', stock: 5 }),
  ];
  const ids = (adresse) => chercher(tris, criteres(adresse)).map((p) => p.id).join();

  // Rapidité (§ VII : moins de 100 ms) sur 2 000 produits
  const gros = Array.from({ length: 2000 }, (_, i) => fabriquer(`p${i}`, `Produit numéro ${i}`, { prix: i, stock: i % 3 }));
  const debut = performance.now();
  chercher(gros, criteres('titre=produit&tri=prix&ordre=desc'));
  const duree = performance.now() - debut;

  // Chaque essai : [nom, vrai si le test passe] ; chacun vérifie une règle du cahier des charges
  const essais = [
    ['prix 89.9',                      formaterPrix(89.9) === '89,90 €'],
    ['prix 24',                        formaterPrix(24) === '24,00 €'],
    ['épuisé à la fin',                trierCatalogue([epuise, autre])[1] === epuise],
    ['prioritaire en tête',            trierCatalogue([autre, prio])[0] === prio],
    ['épuisé prioritaire à la fin',    trierCatalogue([epuisePrio, autre])[1] === epuisePrio],
    ["tableau d'origine intact",       original[0] === epuise],
    ['tri par prix : épuisé à la fin', trierPar([epuise, autre], 'prix-croissant')[1] === epuise],
    ['tri inconnu = recommandé',       lireTri('nouveaute') === 'recommande'],
    ['normaliser sans accent',         normaliser(' StéThoscope ') === 'stethoscope'],

    // Étape 5 : les pièges simples à taper dans une adresse
    ['catégorie inventée ignorée',     criteres('categorie[]=pirate').categories.length === 0],
    ['catégorie connue gardée',        criteres('categorie[]=soins&categorie[]=pirate').categories.join() === 'soins'],
    ['prix « abc » = pas de limite',   criteres('prixMax=abc').prixMax === Infinity],
    ['prix négatif = pas de minimum',  criteres('prixMin=-5').prixMin === 0],
    ['ordre inventé = croissant',      criteres('ordre=bizarre').ordre === 'asc'],
    ['tri inventé = pertinence',       criteres('tri=nimporte').tri === 'pertinence'],
    ['filtre prix maximum',            chercher([autre, prio], criteres('prixMax=20')).length === 1],
    ['disponibles seulement',          chercher([autre, epuise], criteres('disponible=1')).length === 1],

    // Étape 6 : distance et rang
    ['distance stetoscope',            distance('stetoscope', 'stethoscope') === 1],
    ['distance lampe / lampes',        distance('lampe', 'lampes') === 1],
    ['rang 1 : exact (un mot)',        correspondance('Otoscope à LED', 'otoscope') === 1],
    ['rang 2 : un caractère',          correspondance('Lampes', 'lampe') === 2],
    ['rang 3 : commence par',          correspondance('Lampeur', 'lampe') === 3],
    ['rang 4 : contient',              correspondance('Superlampe', 'lampe') === 4],
    ['rang 0 : rien',                  correspondance('Autre', 'lampe') === 0],
    ['recherche vide = rang 4',        correspondance('Autre', '') === 4],
    ['ordre complet des rangs',        chercher(lampes, criteres('titre=lampe')).map((p) => p.id).join() === 'l1,l2,l3,l4'],

    // Étape 7 : chaque tri dans les deux sens
    ['prix croissant',                 ids('tri=prix') === 'b,c,a'],
    ['prix décroissant',               ids('tri=prix&ordre=desc') === 'a,c,b'],
    ['nouveauté décroissante',         ids('tri=nouveaute&ordre=desc') === 'b,c,a'],
    ['disponibilité : en stock d’abord', ids('tri=disponibilite') === 'b,c,a'],
    ['disponibilité décroissante',     ids('tri=disponibilite&ordre=desc') === 'a,b,c'],
    ['recherche en moins de 100 ms',   duree < 100],
  ];

  essais.forEach(([nom, ok]) => console.assert(ok, `Échec : ${nom}`));
  const reussis = essais.filter(([, ok]) => ok).length;
  console.log(`Tests : ${reussis} / ${essais.length} réussis`);
}