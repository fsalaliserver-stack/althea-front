// Gestion de l'affichage et des événements des formulaires.
// Les règles pures restent dans validation.js.
import { MESSAGES } from './messages.js';
import { verifierConnexion, verifierInscription } from './validation.js';

const CHAMPS = ['prenom', 'nom', 'courriel', 'mdp', 'mdp2', 'cgu'];

const lireDonnees = (formulaire) => ({
  prenom: formulaire.elements.prenom?.value,
  nom: formulaire.elements.nom?.value,
  courriel: formulaire.elements.courriel?.value,
  mdp: formulaire.elements.mdp?.value,
  mdp2: formulaire.elements.mdp2?.value,
  cgu: formulaire.elements.cgu?.checked === true,
});

const trouverErreurs = (formulaire) =>
  formulaire.elements.prenom
    ? verifierInscription(lireDonnees(formulaire))
    : verifierConnexion(lireDonnees(formulaire));

function messageErreur(nom, code) {
  if (code === 'obligatoire' && nom === 'cgu') return MESSAGES['erreur-cgu'];
  if (code === 'obligatoire') return MESSAGES['erreur-obligatoire'];
  if (code === 'mot-de-passe-invalide') return MESSAGES['erreur-mdp'];
  if (code === 'confirmation-differente') return MESSAGES['erreur-confirmation-differente'];
  if (code === 'format-invalide' && MESSAGES[`erreur-${nom}`]) {
    return MESSAGES[`erreur-${nom}`];
  }
  return MESSAGES[`erreur-${code}`] ?? 'Vérifiez cette valeur.';
}

function afficherErreurChamp(formulaire, nom, code) {
  const champ = formulaire.elements[nom];
  if (!champ) return;

  const paragraphe = champ.closest('p');
  const message = paragraphe?.querySelector('.erreur');
  if (!message) return;

  message.id ||= `${champ.id}-erreur`;
  message.textContent = code ? messageErreur(nom, code) : '';
  paragraphe.classList.toggle('champ-invalide', Boolean(code));

  if (code) {
    champ.setAttribute('aria-invalid', 'true');
    const ids = new Set((champ.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean));
    ids.add(message.id);
    champ.setAttribute('aria-describedby', [...ids].join(' '));
    return;
  }

  champ.removeAttribute('aria-invalid');
  const ids = (champ.getAttribute('aria-describedby') ?? '').split(/\s+/)
    .filter((id) => id && id !== message.id);
  if (ids.length) champ.setAttribute('aria-describedby', ids.join(' '));
  else champ.removeAttribute('aria-describedby');
}

function afficherResume(formulaire, erreurs) {
  const resume = formulaire.querySelector('.resume-erreurs');
  if (!resume) return;

  resume.replaceChildren();
  const noms = CHAMPS.filter((nom) => erreurs[nom]);
  resume.hidden = noms.length === 0;
  if (!noms.length) return;

  const titre = document.createElement('p');
  titre.textContent = `Le formulaire contient ${noms.length} erreur${noms.length > 1 ? 's' : ''} :`;
  const liste = document.createElement('ul');

  noms.forEach((nom) => {
    const champ = formulaire.elements[nom];
    const etiquette = formulaire.querySelector(`label[for="${champ.id}"]`);
    const lien = document.createElement('a');
    lien.href = `#${champ.id}`;
    lien.textContent = `${etiquette?.textContent.trim() ?? nom} : ${messageErreur(nom, erreurs[nom])}`;
    const item = document.createElement('li');
    item.append(lien);
    liste.append(item);
  });

  resume.append(titre, liste);
}

function brancherFormulaire(formulaire) {
  const resume = formulaire.querySelector('.resume-erreurs');
  let statut = formulaire.querySelector('.confirmation-formulaire');

  if (!statut) {
    statut = document.createElement('p');
    statut.className = 'confirmation-formulaire';
    statut.setAttribute('role', 'status');
    statut.hidden = true;
    formulaire.append(statut);
  }

  // Les erreurs personnalisées remplacent la bulle native après le chargement du module.
  formulaire.noValidate = true;

  formulaire.addEventListener('submit', (event) => {
    event.preventDefault();
    const erreurs = trouverErreurs(formulaire);
    CHAMPS.forEach((nom) => afficherErreurChamp(formulaire, nom, erreurs[nom]));
    afficherResume(formulaire, erreurs);

    if (Object.keys(erreurs).length) {
      statut.hidden = true;
      resume?.focus();
      return;
    }

    // Le projet est statique : aucun mot de passe n'est envoyé sans serveur.
    statut.textContent = formulaire.elements.prenom
      ? 'Les champs sont valides. La création du compte nécessite un serveur.'
      : 'Les champs sont valides. La connexion nécessite un serveur.';
    statut.hidden = false;
  });

  const actualiserApresCorrection = (event) => {
    statut.hidden = true;
    if (!CHAMPS.includes(event.target.name)
        || !CHAMPS.some((nom) => formulaire.elements[nom]?.hasAttribute('aria-invalid'))) return;

    const erreurs = trouverErreurs(formulaire);
    CHAMPS.forEach((nom) => afficherErreurChamp(formulaire, nom, erreurs[nom]));
    afficherResume(formulaire, erreurs);
  };

  formulaire.addEventListener('input', actualiserApresCorrection);
  formulaire.addEventListener('change', actualiserApresCorrection);
}

export function initialiserFormulaires() {
  document.querySelectorAll('form.formulaire').forEach(brancherFormulaire);
}
