
const bouton = document.querySelector(".menu-bouton");
const menu = document.querySelector("#menu-principal");

if (bouton && menu) {
  function fermerMenu() {
    bouton.setAttribute("aria-expanded", "false");
    menu.hidden = true;
  }

  function ouvrirMenu() {
    bouton.setAttribute("aria-expanded", "true");
    menu.hidden = false;
  }

  bouton.addEventListener("click", () => {
    const ouvert = bouton.getAttribute("aria-expanded") === "true";
    ouvert ? fermerMenu() : ouvrirMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      fermerMenu();
      bouton.focus();
    }
  });
}
