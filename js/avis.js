// js/avis.js : les avis clients, chargés avec fetch (un avis est une DONNÉE : textContent)
import { t, tn, formaterNombre, chargerTraductions } from './langue.js';

function creerAvis({ auteur, note, texte }) {
  const li = document.createElement('li');

  const entete = document.createElement('p');
  const nom = document.createElement('strong');
  nom.textContent = auteur;
  const etoiles = document.createElement('span');
  etoiles.className = 'etoiles';
  etoiles.setAttribute('aria-hidden', 'true'); // un dessin : le lecteur d’écran l’ignore
  etoiles.textContent = '★'.repeat(note) + '☆'.repeat(5 - note);
  const lu = document.createElement('span');
  lu.className = 'visually-hidden';
  lu.textContent = ` ${t('sur-5', { n: note })}`;
  entete.append(nom, etoiles, lu);

  const corps = document.createElement('p');
  corps.textContent = texte;

  li.append(entete, corps);
  return li;
}

export async function chargerAvis() {
  const fiche = document.querySelector('.fiche');
  const liste = document.querySelector('#liste-avis');
  const etat = document.querySelector('#etat-avis');
  if (!fiche || !fiche.dataset.id || !liste || !etat) return; // pas de produit : pas d’avis

  try {
    const reponse = await fetch('data/avis.json');
    if (!reponse.ok) throw new Error(reponse.status); // 404 : on passe au catch
    const tous = await reponse.json();
    if (!Array.isArray(tous)) throw new Error('avis.json n’est pas un tableau');
    const miens = tous.filter((a) => a && a.produit === fiche.dataset.id
      && typeof a.auteur === 'string' && typeof a.texte === 'string'
      && Number.isInteger(a.note) && a.note >= 1 && a.note <= 5); // note impossible : écartée

    const traductions = await chargerTraductions('avis'); // le texte français sert de clé
    const traduire = (texte) => (typeof traductions[texte] === 'string' ? traductions[texte] : texte);
    liste.replaceChildren();
    miens.forEach((avis) => liste.append(creerAvis({ ...avis, auteur: traduire(avis.auteur), texte: traduire(avis.texte) })));

    if (miens.length === 0) {
      etat.textContent = t('avis-aucun');
    } else {
      const moyenne = miens.reduce((s, a) => s + a.note, 0) / miens.length;
      etat.textContent = t('avis-resume', { nombre: tn('avis', miens.length), moyenne: formaterNombre(moyenne) });
    }
  } catch (erreur) {
    console.error(erreur); // pour le développeur
    etat.textContent = t('avis-erreur'); // pour le client
  }
}
