// Tests automatiques : lancés seulement avec ?tests dans l'adresse
import { formaterPrix } from './outils.js';
import { trierCatalogue, trierPar, lireTri } from './tri.js';
import { normaliser, filtrerProduits } from './recherche.js';

// Petits produits de test (indépendants du vrai catalogue)
const autre      = { id: 'a',  nom: 'Autre',      prix: 10, stock: 5, prioritaire: false };
const prio       = { id: 'p',  nom: 'Prioritaire', prix: 30, stock: 5, prioritaire: true  };
const epuise     = { id: 'e',  nom: 'Épuisé',     prix: 5,  stock: 0, prioritaire: false };
const epuisePrio = { id: 'ep', nom: 'Piège',      prix: 1,  stock: 0, prioritaire: true  };

export function lancerTests() {
  const original = [epuise, autre];
  trierCatalogue(original);   // ne doit pas modifier le tableau d'origine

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
    ['filtre prix maximum',            filtrerProduits([autre, prio], { prixMax: 20 }).length === 1],
  ];

  essais.forEach(([nom, ok]) => console.assert(ok, `Échec : ${nom}`));
  const reussis = essais.filter(([, ok]) => ok).length;
  console.log(`Tests : ${reussis} / ${essais.length} réussis`);
}