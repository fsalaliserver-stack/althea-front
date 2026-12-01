// js/formulaires.js : erreurs à côté de chaque champ, résumé en haut, règles du mot de passe à l’écran
import { verifierInscription, REGLES_MDP, reglesManquantes } from './validation.js';
import { t, tn } from './langue.js';

// le texte d’une erreur ; pour le mot de passe : ce qu’il reste à ajouter
function texteErreur(code, donnees) {
  if (code === 'erreur-mdp') {
    const manque = reglesManquantes(donnees.mdp ?? '').map((cle) => t(cle)).join(t('separateur'));
    return t('erreur-mdp', { manque });
  }
  return t(code);
}

// lit les champs du formulaire : texte, ou true/false pour une case
export function lire(form) {
  const donnees = {};
  [...form.elements].forEach((el) => {
    if (!el.name) return;
    donnees[el.name] = el.type === 'checkbox' ? el.checked : el.value;
  });
  return donnees;
}

// aria-invalid + le message dans le span relié par aria-describedby
export function marquer(form, erreurs, donnees = lire(form)) {
  [...form.elements].forEach((champ) => {
    if (!champ.name || !champ.id) return;
    const message = form.querySelector(`#erreur-${champ.id}`);
    if (erreurs[champ.name]) {
      champ.setAttribute('aria-invalid', 'true');
      if (message) message.textContent = texteErreur(erreurs[champ.name], donnees);
    } else {
      champ.removeAttribute('aria-invalid');
      if (message) message.textContent = '';
    }
  });
}

// le résumé reçoit le focus ; chaque lien mène au champ
export function resumer(form, erreurs, donnees = lire(form)) {
  const zone = form.querySelector('.resume-erreurs');
  if (!zone) return;
  const champs = Object.keys(erreurs);
  zone.replaceChildren();
  zone.hidden = champs.length === 0;
  if (champs.length === 0) return;

  const titre = document.createElement('p');
  titre.className = 'resume-titre';
  titre.textContent = tn('resume', champs.length);
  const liste = document.createElement('ul');
  champs.forEach((nom) => {
    const champ = form.elements[nom];
    const li = document.createElement('li');
    const lien = document.createElement('a');
    lien.href = `#${champ.id}`;
    // le nom du champ d’abord : « Prénom : Ce champ est obligatoire. »
    const libelle = form.querySelector(`label[for="${champ.id}"]`)?.textContent.replace(/\s*\([^)]*\)\s*$/, '').trim();
    lien.textContent = libelle ? `${libelle} : ${texteErreur(erreurs[nom], donnees)}` : texteErreur(erreurs[nom], donnees);
    lien.addEventListener('click', (event) => {
      event.preventDefault();
      champ.focus();
    });
    li.append(lien);
    liste.append(li);
  });
  zone.append(titre, liste);
  zone.focus();
}

// ✓ / ✗ + texte caché : jamais la couleur seule
export function suivreRegles(champ) {
  const liste = document.querySelector('#regles-mdp');
  if (!liste) return;
  REGLES_MDP.forEach((regle) => {
    const li = liste.querySelector(`[data-regle="${regle.cle}"]`);
    if (!li) return;
    const respectee = regle.test(champ.value);
    li.classList.toggle('ok', respectee);
    const etat = li.querySelector('.etat-regle');
    if (etat) etat.textContent = ` ${t(respectee ? 'regle-ok' : 'regle-manque')}`;
  });
}

export function initialiserInscription() {
  const form = document.querySelector('#form-inscription');
  if (!form) return;
  form.noValidate = true; // nos messages, pas les bulles du navigateur
  const mdp = form.elements.mdp;
  const message = form.querySelector('#message-compte');

  mdp.addEventListener('input', () => suivreRegles(mdp));
  suivreRegles(mdp);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    message.textContent = '';
    const donnees = lire(form);
    const erreurs = verifierInscription(donnees);
    marquer(form, erreurs, donnees);
    resumer(form, erreurs, donnees);
    if (Object.keys(erreurs).length > 0) return;
    // rien n’est envoyé ni gardé : le serveur viendra plus tard (et il refera toutes les vérifications)
    message.textContent = t('inscription-ok');
  });
}
