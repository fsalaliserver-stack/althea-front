// js/menu.js : le menu burger (l’état est dans aria-expanded)
export function initialiserMenu() {
  const bouton = document.querySelector('.menu-bouton');
  if (!bouton) return;

  bouton.setAttribute('aria-expanded', 'false');
  bouton.addEventListener('click', () => {
    const ouvert = bouton.getAttribute('aria-expanded') === 'true'; // du texte → booléen
    bouton.setAttribute('aria-expanded', String(!ouvert));
  });

  document.addEventListener('keydown', (event) => {
    const visible = getComputedStyle(bouton).display !== 'none';
    if (event.key === 'Escape' && visible && bouton.getAttribute('aria-expanded') === 'true') {
      bouton.setAttribute('aria-expanded', 'false');
      bouton.focus(); // on ne perd pas sa place
    }
  });
}
