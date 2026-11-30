import { MESSAGES } from './messages.js';

const zonePrincipale = () => document.querySelector('main') ?? document.body;

// Affiche « Chargement… » et renvoie la fonction qui l'enlève
export function montrerChargement(zone = zonePrincipale()) {
  const etat = document.createElement('p');
  etat.className = 'etat-chargement';
  etat.setAttribute('role', 'status');          // annoncé au lecteur d'écran
  etat.textContent = MESSAGES.chargement;
  zone.setAttribute('aria-busy', 'true');
  zone.prepend(etat);
  return () => {
    etat.remove();
    zone.removeAttribute('aria-busy');
  };
}

// Message clair pour le client ; le détail technique reste dans la console
export function montrerErreurDonnees(erreur, zone = zonePrincipale()) {
  const cle = `erreur-${erreur?.type ?? 'format'}`;
  const alerte = document.createElement('div');
  alerte.className = 'alerte-site';
  alerte.setAttribute('role', 'alert');         // lu tout de suite

  const texte = document.createElement('p');
  texte.textContent = MESSAGES[cle] ?? MESSAGES['erreur-format'];

  const bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.className = 'btn';
  bouton.textContent = MESSAGES.reessayer;
  bouton.addEventListener('click', () => location.reload());

  alerte.append(texte, bouton);
  zone.prepend(alerte);
}