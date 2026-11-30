import { produits, trouverProduit } from "./produits.js";

const CLE_PANIER = "althea-panier";

export function obtenirPanier() {
    try {
        return JSON.parse(localStorage.getItem(CLE_PANIER)) || [];
    } catch {
        return [];
    }
}

function sauvegarderPanier(panier) {
    localStorage.setItem(CLE_PANIER, JSON.stringify(panier));
    window.dispatchEvent(new Event("panier-modifie"));
}

export function ajouterAuPanier(id, quantite) {
    const produit = trouverProduit(id);

    if (!produit || produit.stock === 0) return false;

    const panier = obtenirPanier();
    const article = panier.find(item => item.id === id);
    const nouvelleQuantite = (article?.quantite || 0) + quantite;

    if (nouvelleQuantite > produit.stock) return false;

    if (article) {
        article.quantite = nouvelleQuantite;
    } else {
        panier.push({ id, quantite });
    }

    sauvegarderPanier(panier);
    return true;
}

export function modifierQuantite(id, quantite) {
    const produit = trouverProduit(id);
    const panier = obtenirPanier();

    if (!produit || !Number.isInteger(quantite) || quantite < 1) return;

    if (quantite > produit.stock) return;

    const article = panier.find(item => item.id === id);
    if (!article) return;

    article.quantite = quantite;
    sauvegarderPanier(panier);
}

export function supprimerDuPanier(id) {
    const panier = obtenirPanier().filter(item => item.id !== id);
    sauvegarderPanier(panier);
}

export function viderPanier() {
    sauvegarderPanier([]);
}

export function calculerTotal() {
    return obtenirPanier().reduce((total, article) => {
        const produit = trouverProduit(article.id);
        return total + (produit ? produit.prix * article.quantite : 0);
    }, 0);
}

export function nombreArticles() {
    return obtenirPanier().reduce((total, article) => total + article.quantite, 0);
}

export function synchroniserPanier() {
    const compteur = document.querySelector("#compteur-panier");
    if (compteur) compteur.textContent = nombreArticles();
}

window.addEventListener("storage", synchroniserPanier);
window.addEventListener("panier-modifie", synchroniserPanier);

synchroniserPanier();