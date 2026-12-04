// Formulaires Inscription et Connexion : nos messages, à côté de chaque champ et dans un résumé
import { t, tn } from './langue.js';
import {
  REGLES_MDP, reglesManquantes, verifierInscription, verifierConnexion,
} from './validation.js';

// Lit les champs du formulaire : le texte (sans espaces autour), ou coché / pas coché
function lire(form) {
  const donnees = {};
  for (const champ of form.elements) {
    if (!champ.name) continue;
    if (champ.type === 'checkbox') donnees[champ.name] = champ.checked;
    else if (champ.type === 'password') donnees[champ.name] = champ.value;   // un espace compte
    else donnees[champ.name] = champ.value.trim();
  }
  return donnees;
}

// Le message d'un code ; pour le mot de passe : la liste de ce qui manque
function message(code, champ) {
  if (code === 'erreur-mdp') {
    const manque = reglesManquantes(champ.value).map((cle) => t(cle)).join(', ');
    return t('erreur-mdp', { manque });
  }
  return t(code);
}

// Marque chaque champ : aria-invalid et le message à côté (lu avec aria-describedby)
function marquer(form, erreurs) {
  for (const champ of form.elements) {
    if (!champ.name || !champ.id) continue;
    const code = erreurs[champ.name];
    const zone = form.querySelector(`#erreur-${champ.id}`);
    if (code) champ.setAttribute('aria-invalid', 'true');
    else champ.removeAttribute('aria-invalid');
    if (zone) zone.textContent = code ? message(code, champ) : '';
  }
}

// Le résumé en haut : le nombre de champs, un lien par champ, et le focus
function resumer(form, erreurs) {
  const resume = form.querySelector('.resume-erreurs');
  if (!resume) return;
  resume.replaceChildren();
  const noms = Object.keys(erreurs);
  if (noms.length === 0) {
    resume.hidden = true;
    return;
  }

  const titre = document.createElement('p');
  titre.textContent = tn('resume', noms.length);

  const liste = document.createElement('ul');
  noms.forEach((nom) => {
    const champ = form.elements[nom];
    const label = form.querySelector(`label[for="${champ.id}"]`);
    const li = document.createElement('li');
    const lien = document.createElement('a');
    lien.href = `#${champ.id}`;
    lien.textContent = label ? label.textContent.trim() : nom;
    lien.addEventListener('click', (event) => {
      event.preventDefault();
      champ.focus();                                 // le lien mène au champ
    });
    li.append(lien);
    liste.append(li);
  });

  resume.append(titre, liste);
  resume.hidden = false;
  resume.focus();                                    // le résumé reçoit le focus
}

// Étape 10 : coche chaque règle pendant la frappe (classe ok + texte caché)
function suivreRegles(champ) {
  const liste = document.querySelector('#regles-mdp');
  if (!liste) return;
  liste.querySelectorAll('li[data-regle]').forEach((li) => {
    const regle = REGLES_MDP.find((r) => r.cle === li.dataset.regle);
    if (!regle) return;
    const ok = regle.test(champ.value);
    li.classList.toggle('ok', ok);
    const cache = li.querySelector('.visually-hidden');
    if (cache) cache.textContent = ` ${t(ok ? 'regle-ok' : 'regle-manque')}`;
  });
}

// Étape 9 : la page Inscription
export function initialiserInscription() {
  const form = document.querySelector('#form-inscription');
  if (!form) return;
  form.noValidate = true;                            // nos messages, pas les bulles du navigateur

  const mdp = form.elements.mdp;
  if (mdp) {
    suivreRegles(mdp);
    mdp.addEventListener('input', () => suivreRegles(mdp));
  }

  const confirmation = form.querySelector('.message-formulaire');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const erreurs = verifierInscription(lire(form));
    marquer(form, erreurs);
    resumer(form, erreurs);
    if (confirmation) {
      confirmation.textContent = Object.keys(erreurs).length === 0 ? t('inscription-ok') : '';
    }
  });
}

// Étape 11 : imite le serveur (600 ms) ; sans serveur, la connexion échoue toujours
const simulerServeur = () =>
  new Promise((resoudre) => { setTimeout(() => resoudre({ ok: false }), 600); });

// Étape 11 : la page Connexion
export function initialiserConnexion() {
  const form = document.querySelector('#form-connexion');
  if (!form) return;
  form.noValidate = true;

  const bouton = form.querySelector('button[type="submit"]');
  const zone = form.querySelector('.message-formulaire');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const erreurs = verifierConnexion(lire(form));
    marquer(form, erreurs);
    resumer(form, erreurs);
    if (Object.keys(erreurs).length > 0) return;

    bouton.disabled = true;                          // pas de double envoi
    bouton.textContent = t('connexion-en-cours');
    if (zone) zone.textContent = '';
    const reponse = await simulerServeur();
    bouton.disabled = false;
    bouton.textContent = t('connexion-bouton');

    if (!reponse.ok) {
      if (zone) zone.textContent = t('connexion-echec');   // sans dire lequel est faux
      form.elements.mdp.value = '';                  // le mot de passe ne reste pas à l'écran
      form.elements.mdp.focus();
    }
  });
}
