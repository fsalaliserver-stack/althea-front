// js/chargement.js : message d'attente et message d'erreur
import { MESSAGES } from './messages.js';

const zonePrincipale = () => document.querySelector('main');

export function montrerChargement(zone = zonePrincipale()) {
  const etat = document.createElement('p');
  etat.setAttribute('role', 'status');
  etat.className = 'etat-chargement';
  etat.textContent = MESSAGES.chargement;
  zone.setAttribute('aria-busy', 'true');
  zone.before(etat);
  return () => { etat.remove(); zone.removeAttribute('aria-busy'); };
}

export function montrerErreurDonnees(erreur, zone = zonePrincipale()) {
  const cle = `donnees-${erreur?.type ?? 'serveur'}`;
  const alerte = document.createElement('div');
  alerte.setAttribute('role', 'alert');
  alerte.className = 'alerte-site';

  const texte = document.createElement('p');
  texte.textContent = MESSAGES[cle] ?? MESSAGES['donnees-serveur'];

  const bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.textContent = MESSAGES.reessayer;
  bouton.addEventListener('click', () => location.reload());

  alerte.append(texte, bouton);
  zone.before(alerte);
}