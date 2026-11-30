import {
    obtenirPanier,
    modifierQuantite,
    supprimerDuPanier,
    viderPanier,
    calculerTotal
} from "./panier.js";

import { trouverProduit } from "./produits.js";
import { formaterPrix } from "./outils.js";

export function initialiserVuePanier() {
    const conteneur = document.querySelector("#contenu-panier");
    const total = document.querySelector("#total-panier");
    const boutonVider = document.querySelector("#vider-panier");

    if (!conteneur || !total) return;

    function afficher() {
        const panier = obtenirPanier();
        conteneur.replaceChildren();

        if (panier.length === 0) {
            const message = document.createElement("p");
            message.textContent = "Votre panier est vide.";
            conteneur.append(message);
            total.textContent = formaterPrix(0);
            return;
        }

        panier.forEach(article => {
            const produit = trouverProduit(article.id);
            if (!produit) return;

            const ligne = document.createElement("article");
            const nom = document.createElement("h3");
            const prix = document.createElement("p");
            const quantite = document.createElement("input");
            const supprimer = document.createElement("button");

            nom.textContent = produit.nom;
            prix.textContent = formaterPrix(produit.prix);
            quantite.type = "number";
            quantite.min = "1";
            quantite.max = String(produit.stock);
            quantite.value = String(article.quantite);
            quantite.setAttribute("aria-label", `Quantité de ${produit.nom}`);

            supprimer.type = "button";
            supprimer.textContent = "Supprimer";

            quantite.addEventListener("change", () => {
                const valeur = Number(quantite.value);

                if (!Number.isInteger(valeur) || valeur < 1 || valeur > produit.stock) {
                    quantite.value = String(article.quantite);
                    return;
                }

                modifierQuantite(article.id, valeur);
                afficher();
            });

            supprimer.addEventListener("click", () => {
                supprimerDuPanier(article.id);
                afficher();
            });

            ligne.append(nom, prix, quantite, supprimer);
            conteneur.append(ligne);
        });

        total.textContent = formaterPrix(calculerTotal());
    }

    boutonVider?.addEventListener("click", () => {
        viderPanier();
        afficher();
    });

    window.addEventListener("panier-modifie", afficher);
    window.addEventListener("storage", afficher);

    afficher();
}