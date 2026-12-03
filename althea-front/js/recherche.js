import { trierPar } from "./tri.js";
import { produits } from "./produits.js";
import { afficherCatalogue } from "./catalogue.js";

function distance(a, b) {
    let ligne = Array.from({length: b.length + 1}, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        const suivante = [i];
        for (let j = 1; j <= b.length; j++) {
            suivante[j] = Math.min(
                ligne[j] + 1,
                suivante[j - 1] + 1,
                ligne[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
            );
        }
        ligne = suivante;
    }
    return ligne[b.length];
}

function correspond(texte, mot) {
    return texte.includes(mot) ||
        (mot.length >= 3 && texte.split(/\s+/).some(t => distance(t, mot) <= 1));
}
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

    const params = new URLSearchParams(location.search);
    for (const champ of formulaire.elements) {
        if (!champ.name) continue;
        if (champ.type === "checkbox" || champ.type === "radio") {
            champ.checked = params.getAll(champ.name).includes(champ.value);
        } else if (params.has(champ.name)) {
            champ.value = params.get(champ.name);
        } else if (champ.name === "nom" && params.has("q")) {
            champ.value = params.get("q");
        }
    }
    function rechercher(event) {
        event?.preventDefault();

        const donnees = new FormData(formulaire);
        const adresse = new URL(location.href);
        for (const champ of formulaire.elements) {
            if (champ.name) adresse.searchParams.delete(champ.name);
        }
        adresse.searchParams.delete("q");
        for (const [cle, valeur] of donnees) {
            if (valeur) adresse.searchParams.append(cle, valeur);
        }
        history.replaceState(null, "", adresse);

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
            const correspondNom = !nom || correspond(texteNom, nom);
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


