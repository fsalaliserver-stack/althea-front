import { trierPar } from "./tri.js";
import { produits } from "./produits.js";
import { afficherCatalogue } from "./catalogue.js";

function normaliser(texte) {
    return texte
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

export function initialiserRecherche() {
    const formulaire = document.querySelector("#formulaire-recherche");
    const liste = document.querySelector("#liste-produits");
    const nombre = document.querySelector("#nombre-resultats");

    if (!formulaire || !liste) return;

    function rechercher(event) {
        event?.preventDefault();

        const donnees = new FormData(formulaire);

        const nom = normaliser(String(donnees.get("nom") || ""));
        const description = normaliser(String(donnees.get("description") || ""));
        const caracteristique = normaliser(String(donnees.get("caracteristique") || ""));

        const prixMin = Number(donnees.get("prixMin")) || 0;
        const prixMax = donnees.get("prixMax")
            ? Number(donnees.get("prixMax"))
            : Infinity;

        const categories = donnees.getAll("categorie[]");
        const disponibles = donnees.has("disponibles");

        const resultat = produits.filter(produit => {
            const texteNom = normaliser(produit.nom);
            const correspondNom = !nom || texteNom.includes(nom);
            const correspondDescription = !description || normaliser(produit.description || "").includes(description);
            const correspondCaracteristique = !caracteristique ||
                (produit.caracteristiques || []).some(valeur => normaliser(valeur).includes(caracteristique));

            const correspondPrix =
                produit.prix >= prixMin && produit.prix <= prixMax;

            const correspondStock = !disponibles || produit.stock > 0;

            const correspondCategorie = categories.length === 0 ||
                categories.includes(produit.categorie);

            return correspondNom &&
                correspondDescription &&
                correspondCaracteristique &&
                correspondPrix &&
                correspondStock &&
                correspondCategorie;
        });

        const choix = donnees.get("tri");
        const tries = choix === "nouveaute"
            ? [...resultat].sort((a, b) => b.dateAjout.localeCompare(a.dateAjout))
            : trierPar(resultat, choix);
        afficherCatalogue(tries, liste);

        if (nombre) {
            nombre.textContent = `${resultat.length} produit(s) trouvé(s).`;
        }
    }

    formulaire.addEventListener("input", rechercher);
    formulaire.addEventListener("change", rechercher);
    formulaire.addEventListener("submit", rechercher);

    rechercher();
}

