// Menu mobile
const boutonMenu = document.querySelector(".menu-bouton");
const menu = document.querySelector(".menu");

if (boutonMenu && menu) {
  boutonMenu.addEventListener("click", () => {
    const ouvert = boutonMenu.getAttribute("aria-expanded") === "true";

    boutonMenu.setAttribute("aria-expanded", String(!ouvert));
    menu.hidden = ouvert;
  });
}

// Quantité du panier
const compteurPanier = document.querySelector(".compteur-panier");
const formulaireAchat = document.querySelector(".achat");

if (formulaireAchat && compteurPanier) {
  formulaireAchat.addEventListener("submit", (event) => {
    event.preventDefault();

    const quantite = Number(
      formulaireAchat.querySelector('input[type="number"]').value
    );

    const total = Number(compteurPanier.textContent) + quantite;
    compteurPanier.textContent = total;
  });
}

