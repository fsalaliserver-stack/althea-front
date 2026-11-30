
// js/tests.js · lancés seulement avec ?tests dans l'adresse

import { formaterPrix } from './outils.js';
import { trierCatalogue, trierPar, lireTri } from './tri.js';
import {
  normaliser,
  lireCriteres,
  chercher,
  distance,
  correspondance
} from './recherche.js';

import {
  verifierNom,
  verifierEmail,
  reglesManquantes,
  verifierMotDePasse,
} from './validation.js';


export function lancerTests() {
  const ech = [
    {
      id: 'a',
      nom: 'A',
      description: '',
      categorie: 'soins',
      caracteristiques: [],
      prix: 10,
      stock: 0,
      prioritaire: true,
      dateAjout: '2026-01-01'
    },
    {
      id: 'b',
      nom: 'B',
      description: '',
      categorie: 'soins',
      caracteristiques: [],
      prix: 30,
      stock: 5,
      prioritaire: false,
      dateAjout: '2026-04-01'
    },
    {
      id: 'c',
      nom: 'C',
      description: '',
      categorie: 'diagnostic',
      caracteristiques: [],
      prix: 20,
      stock: 5,
      prioritaire: true,
      dateAjout: '2026-03-01'
    },
    {
      id: 'd',
      nom: 'D',
      description: '',
      categorie: 'mobilier',
      caracteristiques: [],
      prix: 5,
      stock: 0,
      prioritaire: false,
      dateAjout: '2026-02-01'
    }
  ];

  const tri = trierCatalogue(ech);

  const crit = (adresse) =>
    lireCriteres(new URLSearchParams(adresse));

  // Pour l'ordre de correspondance :
  // produits volontairement donnés dans le désordre
  const lampes = [
    'Superlampe',
    'Lampeur',
    'Lampes',
    'Lampe'
  ].map((nom, i) => ({
    id: `l${i}`,
    nom,
    description: '',
    categorie: 'mobilier',
    caracteristiques: [],
    prix: 10,
    stock: 5,
    prioritaire: false
  }));

  const essais = [
    // Formatage des prix
    ['prix 89.9', formaterPrix(89.9) === '89,90 €'],
    ['prix 24', formaterPrix(24) === '24,00 €'],

    // Tri du catalogue
    ['épuisés à la fin', tri.slice(-2).every((p) => p.stock === 0)],
    ['prioritaire en tête', tri[0].id === 'c'],
    ['épuisé prioritaire à la fin', tri.slice(2).some((p) => p.id === 'a')],
    ['tableau d’origine intact', ech.map((p) => p.id).join() === 'a,b,c,d'],
    [
      'tri par prix, épuisés à la fin',
      trierPar(ech, 'prix-croissant').map((p) => p.id).join() === 'c,b,d,a'
    ],
    ['tri inconnu = recommande', lireTri('<script>') === 'recommande'],

    // Normalisation et filtres
    ['normaliser', normaliser(' StéThoscope ') === 'stethoscope'],
    ['filtre prix max', chercher(ech, crit('prixMax=20')).length === 3],
    [
      'filtre catégorie',
      chercher(ech, crit('categorie[]=soins'))
        .map((p) => p.id)
        .sort()
        .join() === 'a,b'
    ],
    [
      'filtre disponibles',
      chercher(ech, crit('dispo=oui')).every((p) => p.stock > 0)
    ],

    // Étape 5 : sécurité des paramètres
    [
      'catégorie inventée ignorée',
      crit('categorie[]=pirate').categories.length === 0
    ],
    [
      'prix « abc » = pas de limite',
      crit('prixMax=abc').prixMax === Infinity
    ],
    [
      'ordre inventé = asc',
      crit('ordre=zzz').ordre === 'asc'
    ],

    // Étape 6 : ordre de correspondance
    [
      'distance stetoscope / stethoscope',
      distance('stetoscope', 'stethoscope') === 1
    ],
    [
      'rang 1 : exact (un mot)',
      correspondance('Otoscope à LED', 'otoscope') === 1
    ],
    [
      'rang 2 : un caractère de différence',
      correspondance('Stéthoscope', 'stetoscope') === 2
    ],
    [
      'rang 3 : commence par',
      correspondance('Lampadaire', 'lamp') === 3
    ],
    [
      'rang 4 : contient',
      correspondance('Superlampe', 'lampe') === 4
    ],
    [
      'rang 0 : aucune correspondance',
      correspondance('Thermomètre', 'xyz') === 0
    ],
    [
      'recherche vide = 4',
      correspondance('Oxymètre', '') === 4
    ],
    [
      'ordre complet pour « lampe »',
      chercher(lampes, crit('titre=lampe'))
        .map((p) => p.nom)
        .join() === 'Lampe,Lampes,Lampeur,Superlampe'
    ],

    // Étape 7 : tris avancés
    [
      'prix décroissant',
      chercher(ech, crit('tri=prix&ordre=desc'))
        .map((p) => p.id)
        .join() === 'b,c,a,d'
    ],
    [
      'prix croissant',
      chercher(ech, crit('tri=prix&ordre=asc'))
        .map((p) => p.id)
        .join() === 'd,a,c,b'
    ],
    [
      'nouveauté décroissante',
      chercher(ech, crit('tri=nouveaute&ordre=desc'))
        .map((p) => p.id)
        .join() === 'b,c,d,a'
    ],
    [
      'nouveauté croissante',
      chercher(ech, crit('tri=nouveaute&ordre=asc'))
        .map((p) => p.id)
        .join() === 'a,d,c,b'
    ],
    [
      'disponibilité : en stock d’abord',
      chercher(ech, crit('tri=disponibilite'))
        .slice(0, 2)
        .every((p) => p.stock > 0)
    ],
    [
      'disponibilité décroissante : épuisés d’abord',
      chercher(ech, crit('tri=disponibilite&ordre=desc'))
        .slice(0, 2)
        .every((p) => p.stock === 0)
    ],

      // Étape 8 : validation des formulaires
    ['e-mail sans @ refusé',
      verifierEmail('francky.example.com') !== null],

    ['mot de passe de 7 caractères incomplet',
      reglesManquantes('Abcdef1').includes('longueur')],

    ['mot de passe abcdefg1 refusé',
      verifierMotDePasse('abcdefg1') !== null],

    ['mot de passe de 12 caractères accepté',
      verifierMotDePasse('Abcdefgh1!XY') === null],

    ['nom N’Diaye accepté',
      verifierNom('N’Diaye') === null],

    ['nom 12345 refusé',
      verifierNom('12345') !== null],


  ];

  // Exécution des tests
  essais.forEach(([nom, ok]) => {
    console.assert(ok, `Échec : ${nom}`);
  });

  const reussis = essais.filter(([, ok]) => ok).length;

  console.log(`Tests : ${reussis} / ${essais.length} réussis`);
}
