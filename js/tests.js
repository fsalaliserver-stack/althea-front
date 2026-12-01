// js/tests.js : tests automatiques, lancés seulement en développement avec ?tests dans l’adresse
import { formaterPrix } from './outils.js';
import { trierCatalogue, trierPar, lireTri } from './tri.js';
import { normaliser, lireNombre, lireCriteres, distance, correspondance, chercher } from './recherche.js';
import { produitValide } from './produits.js';
import {
  verifierNom, verifierEmail, verifierMotDePasse, reglesManquantes, verifierInscription, verifierConnexion,
} from './validation.js';
import { CLE } from './panier.js';
import { CLE_LANGUE } from './langue.js';

// un produit de test complet (les champs facultatifs ont leur valeur par défaut)
const fabriquer = (id, nom, extra = {}) => ({
  id, nom, prix: 10, stock: 5, prioritaire: false, description: '', categorie: 'diagnostic',
  dateAjout: '2026-01-01', caracteristiques: [], ...extra,
});

export function lancerTests() {
  const original = [
    { id: 'a', prix: 10, stock: 0, prioritaire: false },
    { id: 'b', prix: 30, stock: 5, prioritaire: false },
    { id: 'c', prix: 20, stock: 5, prioritaire: true },
    { id: 'd', prix: 5, stock: 0, prioritaire: true },
  ];
  const copie = JSON.stringify(original);
  const tries = trierCatalogue(original);

  // --- recherche : un petit catalogue de lampes ---
  const lampes = ['Superlampe', 'Lampeur', 'Lampes', 'Lampe'].map((nom, i) => fabriquer(`l${i}`, nom));
  const critere = (texte) => lireCriteres(new URLSearchParams(texte));
  const noms = (liste) => liste.map((p) => p.nom).join(',');
  const catalogue = [
    fabriquer('p1', 'Stéthoscope', { prix: 49, dateAjout: '2026-01-10' }),
    fabriquer('p2', 'Otoscope à LED', { prix: 78, stock: 0, dateAjout: '2026-03-01' }),
    fabriquer('p3', 'Gants', { prix: 12, categorie: 'consommables', dateAjout: '2026-02-01' }),
  ];

  // --- performance : 1 000 produits en moins de 100 ms ---
  const gros = Array.from({ length: 1000 }, (_, i) => fabriquer(`x${i}`, `Produit numéro ${i} de test`, { description: 'Une description assez longue pour la recherche' }));
  const debut = performance.now();
  chercher(gros, critere('titre=produit'));
  const duree = performance.now() - debut;

  const essais = [
    // --- jour 3 : prix, tri ---
    ['prix 89.9 en français', formaterPrix(89.9, 'fr-FR').replace(/\s/g, ' ') === '89,90 €'],
    ['prix 24 en français', formaterPrix(24, 'fr-FR').replace(/\s/g, ' ') === '24,00 €'],
    ['un épuisé va à la fin', tries.at(-1).stock === 0 && tries.at(-2).stock === 0],
    ['un prioritaire va en tête', tries[0].id === 'c'],
    ['un épuisé prioritaire va quand même à la fin', tries.at(-1).id === 'd' || tries.at(-2).id === 'd'],
    ['le tableau d’origine ne change pas', JSON.stringify(original) === copie],
    ['tri par prix : l’épuisé reste à la fin', trierPar(original, 'prix-croissant').map((p) => p.id).join('') === 'cbda'],
    ['un tri inconnu donne le tri recommandé', lireTri('<script>') === 'recommande'],
    ['normaliser enlève accents, majuscules, espaces', normaliser(' StéThoscope ') === 'stethoscope'],

    // --- étape 5 : critères lus dans l’adresse ---
    ['catégorie inventée ignorée', critere('categorie[]=pirate&categorie[]=consommables').categories.join() === 'consommables'],
    ['prix « abc » : pas de limite', lireNombre('abc', Infinity) === Infinity && critere('prixMax=abc').prixMax === Infinity],
    ['prix négatif refusé', critere('prixMin=-5').prixMin === 0],
    ['ordre inventé : croissant', critere('ordre=<script>').ordre === 'asc'],
    ['tri inventé : pertinence', critere('tri=hack').tri === 'pertinence'],
    ['50 € maximum + disponibles seulement', noms(chercher(catalogue, critere('prixMax=50&disponible=oui'))) === 'Stéthoscope,Gants'],
    ['facette vide : rien n’est enlevé', chercher(catalogue, critere('')).length === 3],

    // --- étape 6 : l’ordre de correspondance ---
    ['distance stetoscope / stethoscope = 1', distance('stetoscope', 'stethoscope') === 1],
    ['distance lampe / lampes = 1', distance('lampe', 'lampes') === 1],
    ['rang 1 : exact (dans un mot)', correspondance('Otoscope à LED', 'otoscope') === 1],
    ['rang 2 : un caractère de différence', correspondance('Stéthoscope', 'stetoscope') === 2],
    ['rang 3 : commence par', correspondance('Oxymètre de pouls', 'oxy') === 3],
    ['rang 4 : contient', correspondance('Tensiomètre', 'iomet') === 4],
    ['rang 0 : rien', correspondance('Gants', 'lampe') === 0],
    ['une recherche vide donne 4', correspondance('Gants', '') === 4],
    ['pas de rang 2 sous 4 lettres', correspondance('lampe', 'lam') === 3 && correspondance('abc', 'abd') === 0],
    ['ordre complet : lampe', noms(chercher(lampes, critere('titre=lampe'))) === 'Lampe,Lampes,Lampeur,Superlampe'],

    // --- étape 7 : les tris, dans les deux sens ---
    ['prix décroissant', noms(chercher(catalogue, critere('tri=prix&ordre=desc'))) === 'Otoscope à LED,Stéthoscope,Gants'],
    ['prix croissant', noms(chercher(catalogue, critere('tri=prix'))) === 'Gants,Stéthoscope,Otoscope à LED'],
    ['nouveauté décroissante', noms(chercher(catalogue, critere('tri=nouveaute&ordre=desc'))) === 'Otoscope à LED,Gants,Stéthoscope'],
    ['disponibilité : en stock d’abord', chercher(catalogue, critere('tri=disponibilite')).at(-1).stock === 0],
    ['1 000 produits cherchés en moins de 100 ms', duree < 100],

    // --- étape 8 : les règles des formulaires ---
    ['produit valide', produitValide({ id: 'otoscope', nom: 'Otoscope', prix: 78, stock: 7 })],
    ['produit : id invalide écarté', !produitValide({ id: 'Mon Id', nom: 'X', prix: 1, stock: 1 })],
    ['produit : prix « abc » écarté', !produitValide({ id: 'x', nom: 'X', prix: 'abc', stock: 1 })],
    ['nom « N’Diaye » accepté', verifierNom('N’Diaye') === null],
    ['nom « 12345 » refusé', verifierNom('12345') === 'erreur-nom'],
    ['e-mail sans @ refusé', verifierEmail('mohamed.exemple.fr') === 'erreur-email'],
    ['mot de passe de 7 caractères refusé', verifierMotDePasse('Abcde1!') === 'erreur-mdp'],
    ['« abcdefg1 » refusé (majuscule et spécial)', reglesManquantes('abcdefg1').join() === 'regle-majuscule,regle-special'],
    ['« Abcdef1! » accepté', verifierMotDePasse('Abcdef1!') === null],
    ['majuscule accentuée comptée', reglesManquantes('Édcdef1!').length === 0],
    ['prénom invalide : son propre message', verifierInscription({ prenom: '12', nom: 'Koné', courriel: 'a@b.fr', mdp: 'Abcdef1!', mdp2: 'Abcdef1!', cgu: true }).prenom === 'erreur-prenom'],
    ['inscription vide : 6 champs en erreur', Object.keys(verifierInscription({ prenom: '', nom: '', courriel: '', mdp: '', mdp2: '', cgu: false })).length === 6],
    ['inscription correcte : objet vide', Object.keys(verifierInscription({ prenom: 'Awa', nom: 'Koné', courriel: 'awa@exemple.fr', mdp: 'Abcdef1!', mdp2: 'Abcdef1!', cgu: true })).length === 0],
    ['confirmation différente refusée', verifierInscription({ prenom: 'A', nom: 'B', courriel: 'a@b.fr', mdp: 'Abcdef1!', mdp2: 'Abcdef1?', cgu: true }).mdp2 === 'erreur-confirmation'],
    ['champ vide : « obligatoire »', verifierNom('  ') === 'erreur-requis' && verifierEmail('') === 'erreur-requis' && verifierMotDePasse('') === 'erreur-requis'],
    ['connexion vide : 2 erreurs', Object.keys(verifierConnexion({ courriel: '', mdp: '' })).length === 2],

    // --- étape 11 : ce que le navigateur garde ---
    ['le stockage ne contient que le panier et la langue', Object.keys(localStorage).every((cle) => [CLE, CLE_LANGUE].includes(cle))],
  ];

  essais.forEach(([nom, ok]) => console.assert(ok, `Échec : ${nom}`));
  const reussis = essais.filter(([, ok]) => ok).length;
  console.log(`Tests : ${reussis} / ${essais.length} réussis`);
  return reussis === essais.length;
}
