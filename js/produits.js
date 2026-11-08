// Catalogue Althea · catégorie Diagnostic
// Un objet par produit : id, nom, prix (nombre), stock (0 = épuisé), prioritaire
export const produits = [
  { id: 'thermometre', nom: 'Thermomètre médical sans contact', prix: 29.9, stock: 25, prioritaire: false },
  { id: 'oxymetre',    nom: 'Oxymètre de pouls',                prix: 24.9, stock: 18, prioritaire: true  },
  { id: 'stethoscope', nom: 'Stéthoscope double pavillon',      prix: 39.9, stock: 12, prioritaire: false },
  { id: 'otoscope',    nom: 'Otoscope de diagnostic',           prix: 79,   stock: 0,  prioritaire: false }, // épuisé
  { id: 'glucometre',  nom: 'Glucomètre avec bandelettes',      prix: 19.9, stock: 30, prioritaire: false },
  { id: 'tensiometre', nom: 'Tensiomètre électronique de bras', prix: 49.9, stock: 0,  prioritaire: true  }, // prioritaire ET épuisé : le piège
// Produit piège (test XSS permanent) : son nom contient du code
  { id: 'gants-nitrile', nom: 'Gants nitrile <img src="x" onerror="alert(1)">', prix: 12.9, stock: 0, prioritaire: false },
];

// Renvoie le produit qui a cet id (ou undefined s'il n'existe pas)
export const trouverProduit = (id) => produits.find((p) => p.id === id);