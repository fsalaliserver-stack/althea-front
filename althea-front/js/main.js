import "./i18n.js";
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

async function demarrerCatalogue() {
    const message = document.createElement("p");
    message.setAttribute("role", "status");
    message.setAttribute("aria-live", "polite");

    if (liste) liste.before(message);
    else document.querySelector("main")?.prepend(message);

    while (true) {
        message.textContent = "Chargement des produits...";
        liste?.setAttribute("aria-busy", "true");

        try {
            await chargerProduits();
            message.remove();
            liste?.removeAttribute("aria-busy");

            if (!location.pathname.endsWith("recherche.html")) {
                initialiserCatalogue();
            }
            return;
        } catch (erreur) {
            liste?.removeAttribute("aria-busy");
            message.textContent = "Impossible de charger les produits. ";

            const bouton = document.createElement("button");
            bouton.type = "button";
            bouton.className = "btn";
            bouton.textContent = "Réessayer";
            message.append(bouton);

            await new Promise(resolve => {
                bouton.addEventListener("click", resolve, { once: true });
            });
        }
    }
}

await demarrerCatalogue();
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

