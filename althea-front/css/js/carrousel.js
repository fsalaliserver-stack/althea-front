
const defile = document.querySelector("#une-defile");
const precedent = document.querySelector("#precedent");
const suivant = document.querySelector("#suivant");
const pastilles = document.querySelectorAll(".pastilles a");

if (defile && precedent && suivant) {
  const slides = [...defile.querySelectorAll(".slide")];

  function indexActif() {
    const largeur = defile.clientWidth;
    return Math.round(defile.scrollLeft / largeur);
  }

  function afficherPastille() {
    const index = indexActif();

    pastilles.forEach((pastille, i) => {
      if (i === index) {
        pastille.setAttribute("aria-current", "true");
      } else {
        pastille.removeAttribute("aria-current");
      }
    });
  }

  function allerA(index) {
    const cible = Math.max(0, Math.min(index, slides.length - 1));
    slides[cible].scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "start"
    });
  }

  precedent.addEventListener("click", () => {
    allerA(indexActif() - 1);
  });

  suivant.addEventListener("click", () => {
    allerA(indexActif() + 1);
  });

  defile.addEventListener("scroll", afficherPastille);

  pastilles.forEach((pastille, index) => {
    pastille.addEventListener("click", (event) => {
      event.preventDefault();
      allerA(index);
    });
  });
}
