export const produits = [
    {
        id: "thermometre",
        nom: "Thermomètre médical sans contact",
        prix: 29.90,
        stock: 8,
        prioritaire: true
    },
    {
        id: "oxymetre",
        nom: "Oxymètre de pouls",
        prix: 24.90,
        stock: 0,
        prioritaire: false
    },
    {
        id: "stethoscope",
        nom: "Stéthoscope double pavillon",
        prix: 39.90,
        stock: 12,
        prioritaire: false
    },
    {
        id: "otoscope",
        nom: "Otoscope de diagnostic",
        prix: 79.00,
        stock: 5,
        prioritaire: true
    },
    {
        id: "glucometre",
        nom: "Glucomètre avec bandelettes",
        prix: 19.99,
        stock: 0,
        prioritaire: false
    },
    {
        id: "tensiometre",
        nom: "Tensiomètre électronique de bras",
        prix: 49.90,
        stock: 0,
        prioritaire: true
    }
];

export function trouverProduit(id) { return produits.find(produit => produit.id === id); }
