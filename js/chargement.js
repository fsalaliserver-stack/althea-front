// js/chargement.js : « Chargement… » pendant l’attente, un message clair si ça échoue
import { t } from './langue.js';

export function montrerChargement(zone = document.querySelector('main')) {
  const etat = document.createElement('p');
  etat.className = 'etat-chargement';
  etat.setAttribute('role', 'status');
  const rond = document.createElement('span');
  rond.className = 'rond';
  rond.setAttribute('aria-hidden', 'true');
  const texte = document.createElement('span');
  texte.textContent = t('chargement');
  etat.append(rond, texte);
  zone.setAttribute('aria-busy', 'true');
  zone.prepend(etat);
  return () => { etat.remove(); zone.removeAttribute('aria-busy'); }; // de quoi l’enlever
}

// le type d’erreur choisit le message ; le détail technique reste dans la console
export function montrerErreurDonnees(erreur, zone = document.querySelector('main')) {
  zone.querySelector('.alerte-site')?.remove();
  const types = ['reseau', 'absent', 'serveur', 'format'];
  const cle = `donnees-${types.includes(erreur?.type) ? erreur.type : 'serveur'}`;

  const alerte = document.createElement('div');
  alerte.className = 'alerte-site';
  alerte.setAttribute('role', 'alert');
  const message = document.createElement('p');
  message.textContent = t(cle);
  const bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.textContent = t('reessayer');
  bouton.addEventListener('click', () => location.reload());
  alerte.append(message, bouton);
  zone.prepend(alerte);
}
