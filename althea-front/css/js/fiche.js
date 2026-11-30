import { trouverProduit } from "./produits.js";
import { ajouterAuPanier } from "./panier.js";

export function initialiserFiche() {
    const formulaire = document.querySelector(".achat");
    const quantite = document.querySelector("#quantite");
    const message = document.querySelector(".message-achat");

    if (!formulaire || !quantite || !message) return;

    const id = document.querySelector("[data-id]")?.dataset.id;
    const produit = trouverProduit(id);

    if (!produit) {
        message.textContent = "Produit introuvable.";
        return;
    }

    quantite.max = produit.stock;
    quantite.disabled = produit.stock === 0;

    formulaire.addEventListener("submit", (event) => {
        event.preventDefault();

        const valeur = Number(quantite.value);

        if (!Number.isInteger(valeur) || valeur < 1) {
            message.textContent = "Saisissez une quantité valide.";
            return;
        }

        if (valeur > produit.stock) {
            message.textContent = "Stock insuffisant.";
            return;
        }

        ajouterAuPanier(produit.id, valeur);
        message.textContent = "Produit ajouté au panier.";
    });
}