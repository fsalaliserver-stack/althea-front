// js/carrousel.js : boutons Précédent / Suivant et pastille de la slide visible
export function initialiserCarrousel() {
  const zone = document.querySelector('#une-defile');
  if (!zone) return;

  // défilement doux seulement si la personne ne l’a pas refusé
  const doux = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // de droite à gauche (arabe), le défilement horizontal s’inverse
  const defiler = (sens) => {
    const rtl = getComputedStyle(zone).direction === 'rtl';
    zone.scrollBy({ left: sens * (rtl ? -1 : 1) * zone.clientWidth, behavior: doux() ? 'smooth' : 'auto' });
  };

  document.querySelector('.precedent')?.addEventListener('click', () => defiler(-1));
  document.querySelector('.suivant')?.addEventListener('click', () => defiler(1));

  const slides = [...zone.querySelectorAll(':scope > li')];
  const pastilles = [...document.querySelectorAll('.pastilles a')];

  const observateur = new IntersectionObserver((entrees) => {
    entrees.forEach((entree) => {
      if (!entree.isIntersecting) return;
      pastilles.forEach((a) => {
        if (a.hash === `#${entree.target.id}`) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { root: zone, threshold: 0.6 }); // visible à 60 %

  slides.forEach((slide) => observateur.observe(slide));
}
