// Carrousel de l'accueil : boutons Précédent / Suivant, et pastille de la slide visible
export function initialiserCarrousel() {
  const zone = document.querySelector('#une-defile');
  if (!zone) return;                                   // pas de carrousel : on s'arrête

  const precedent = document.querySelector('.precedent');
  const suivant = document.querySelector('.suivant');

  // Défilement doux seulement si la personne n'a pas demandé moins d'animations
  const doux = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  // sens : -1 = en arrière, 1 = en avant ; une largeur de zone = une slide
  // En arabe (rtl), le défilement horizontal s'inverse : « Suivant » va vers la gauche
  const defiler = (sens) => {
    const rtl = getComputedStyle(zone).direction === 'rtl';
    zone.scrollBy({ left: sens * (rtl ? -1 : 1) * zone.clientWidth, behavior: doux ? 'smooth' : 'auto' });
  };

  if (precedent) precedent.addEventListener('click', () => defiler(-1));
  if (suivant) suivant.addEventListener('click', () => defiler(1));

  // Pastille active : un observateur prévient quand une slide est visible à 60 %
  const pastilles = document.querySelectorAll('.pastilles a');
  const slides = zone.querySelectorAll('.slide');

  const observateur = new IntersectionObserver((entrees) => {
    entrees.forEach((entree) => {
      if (!entree.isIntersecting) return;              // la slide sort : rien
      const id = entree.target.id;                     // la slide qui entre, ex. 'une-2'
      pastilles.forEach((a) => {
        if (a.hash === `#${id}`) a.setAttribute('aria-current', 'true');   // la bonne pastille
        else a.removeAttribute('aria-current');                            // les autres
      });
    });
  }, { root: zone, threshold: 0.6 });

  slides.forEach((slide) => observateur.observe(slide));   // surveiller chaque slide
}