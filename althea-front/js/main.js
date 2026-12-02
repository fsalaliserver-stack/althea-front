import { produits, chargerProduits } from "./produits.js";
import { trierCatalogue, trierPar } from "./tri.js";
import { afficherCatalogue } from "./catalogue.js";
import { formaterPrix } from "./outils.js";

import "./menu.js";
import "./carrousel.js";
import "./panier.js";

const liste = document.querySelector("#liste-produits");
const selectTri = document.querySelector("#tri-catalogue");
const filtreDisponible = document.querySelector("#filtre-disponible");
const nombreResultats = document.querySelector("#nombre-resultats");

function initialiserCatalogue() {
    if (!liste) return;

    function actualiser() {
        let resultat = trierCatalogue(produits);

        if (filtreDisponible?.checked) {
            resultat = resultat.filter(produit => produit.stock > 0);
        }

        if (selectTri?.value) {
            resultat = trierPar(resultat, selectTri.value);
        }

        afficherCatalogue(resultat, liste);

        if (nombreResultats) {
            nombreResultats.textContent =
                `${resultat.length} produit(s) trouvé(s).`;
        }
    }

    selectTri?.addEventListener("change", actualiser);
    filtreDisponible?.addEventListener("change", actualiser);

    actualiser();
}

await chargerProduits();
initialiserCatalogue();
const page = window.location.pathname;

if (page.endsWith("recherche.html")) {
    import("./recherche.js").then(module => module.initialiserRecherche());
}

if (page.endsWith("produit.html")) {
    import("./fiche.js").then(module => module.initialiserFiche());
    import("./avis.js").then(module => module.chargerAvis());
}

if (page.endsWith("panier.html")) {
    import("./vue-panier.js").then(module => module.initialiserVuePanier());
}

if (page.endsWith("inscription.html")) {
    import("./compte.js");
}

export { formaterPrix };