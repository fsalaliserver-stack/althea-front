export const produits = [
    {
        id: "tensiometre",
        nom: "Tensiomètre électronique de bras",
        prix: 49.90,
        stock: 12,
        prioritaire: true,
        categorie: "diagnostic"
    },
    {
        id: "stethoscope",
        nom: "Stéthoscope médical",
        prix: 35.90,
        stock: 20,
        prioritaire: true,
        categorie: "diagnostic"
    },
    {
        id: "thermometre",
        nom: "Thermomètre médical",
        prix: 19.90,
        stock: 15,
        prioritaire: false,
        categorie: "diagnostic"
    },
    {
        id: "oxymetre",
        nom: "Oxymètre de pouls",
        prix: 24.90,
        stock: 0,
        prioritaire: false,
        categorie: "diagnostic"
    },
    {
        id: "otoscope",
        nom: "Otoscope professionnel",
        prix: 78.90,
        stock: 0,
        prioritaire: true,
        categorie: "diagnostic"
    },
    {
        id: "balance",
        nom: "Balance médicale",
        prix: 89.90,
        stock: 8,
        prioritaire: false,
        categorie: "mobilier"
    }
];

export const trouverProduit = id =>
    produits.find(produit => produit.id === id);