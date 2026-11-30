// Indicateur de chargement et message d'erreur, en haut du contenu
import { MESSAGES } from './messages.js';

// Affiche « Chargement… » ; renvoie une fonction qui l'enlève
export function montrerChargement(zone = document.querySelector('main')) {
  const etat = document.createElement('p');
  etat.className = 'etat-chargement';
  etat.setAttribute('role', 'status');               // le lecteur d'écran l'annonce
  etat.textContent = MESSAGES.chargement;
  zone.setAttribute('aria-busy', 'true');
  zone.prepend(etat);
  return () => { etat.remove(); zone.removeAttribute('aria-busy'); };
}

// Message clair selon le type d'erreur, avec un bouton « Réessayer »
export function montrerErreurDonnees(erreur, zone = document.querySelector('main')) {
  const alerte = document.createElement('div');
  alerte.className = 'alerte-site';
  alerte.setAttribute('role', 'alert');              // annoncé tout de suite

  const texte = document.createElement('p');
  texte.textContent = MESSAGES[`donnees-${erreur.type}`] ?? MESSAGES['donnees-serveur'];

  const bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.className = 'btn';
  bouton.textContent = MESSAGES.reessayer;
  bouton.addEventListener('click', () => location.reload());

  alerte.append(texte, bouton);
  zone.prepend(alerte);
}