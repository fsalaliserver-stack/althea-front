// js/compte.js : la connexion. Rien n’est envoyé : le serveur viendra plus tard.
import { verifierConnexion } from './validation.js';
import { lire, marquer, resumer } from './formulaires.js';
import { t } from './langue.js';

// imite le serveur : 600 ms d’attente, puis il refuse (aucun compte n’existe encore)
const simulerServeur = () => new Promise((resolve) => { setTimeout(() => resolve({ ok: false }), 600); });

export function initialiserConnexion() {
  const form = document.querySelector('#form-connexion');
  if (!form) return;
  form.noValidate = true;
  const bouton = form.querySelector('button[type="submit"]');
  const message = form.querySelector('#message-connexion');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    message.textContent = '';
    const donnees = lire(form);
    const erreurs = verifierConnexion(donnees);
    marquer(form, erreurs, donnees);
    resumer(form, erreurs, donnees);
    if (Object.keys(erreurs).length > 0) return;

    bouton.disabled = true; // pas de double envoi
    bouton.textContent = t('connexion-en-cours');
    try {
      const reponse = await simulerServeur();
      if (!reponse.ok) {
        message.textContent = t('connexion-echec'); // sans dire lequel des deux est faux
        form.elements.mdp.value = '';
        form.elements.mdp.focus();
      }
    } finally {
      bouton.disabled = false;
      bouton.textContent = t('connexion-bouton');
    }
  });
}
