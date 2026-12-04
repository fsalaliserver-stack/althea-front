// Menu burger : ouvrir, fermer, et dire son état (aria-expanded)
export function initialiserMenu() {
  const bouton = document.querySelector('.menu-bouton');
  if (!bouton) return;                                  // pas de bouton : on s'arrête

  // Au départ : menu fermé (sans JavaScript, il reste ouvert grâce au HTML)
  bouton.setAttribute('aria-expanded', 'false');

  // Au clic : la valeur inverse
  bouton.addEventListener('click', () => {
    const ouvert = bouton.getAttribute('aria-expanded') === 'true';   // texte → booléen
    bouton.setAttribute('aria-expanded', String(!ouvert));            // l'inverse
  });

  // Touche Échap : fermer le menu et remettre le focus sur le bouton
  document.addEventListener('keydown', (event) => {
    const ouvert = bouton.getAttribute('aria-expanded') === 'true';
    if (event.key === 'Escape' && ouvert) {
      bouton.setAttribute('aria-expanded', 'false');   // fermer
      bouton.focus();                                   // retour au bouton
    }
  });
}