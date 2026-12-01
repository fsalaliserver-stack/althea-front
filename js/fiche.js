// js/fiche.js : la fiche produit, remplie depuis le catalogue (règle n° 2 : on revérifie la saisie)
import { produits, trouverProduit } from './produits.js';
import { ajouter } from './panier.js';
import { mettreAJourIcone } from './icone-panier.js';
import { formaterPrix } from './outils.js';
import { t } from './langue.js';

// les produits qui ont un tableau de tailles de brassard
const AVEC_TAILLES = ['tensiometre-bras', 'brassard'];

export function initialiserFiche() {
  const fiche = document.querySelector('.fiche');
  if (!fiche) return;

  // l’id vient de l’adresse : on le cherche dans le catalogue (liste blanche), sinon on s’arrête
  const params = new URLSearchParams(location.search);
  const demande = params.has('id') ? params.get('id') : produits[0]?.id;
  const produit = trouverProduit(demande);
  if (!produit) {
    fiche.hidden = true;
    document.querySelector('.avis')?.setAttribute('hidden', '');
    document.querySelector('#fiche-introuvable').hidden = false;
    return;
  }
  fiche.dataset.id = produit.id; // avis.js s’en sert

  // tout ce qui vient des données s’écrit avec textContent
  document.title = `${produit.nom} · Althea Systems`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', produit.description);
  fiche.querySelector('#fiche-nom').textContent = produit.nom;
  fiche.querySelector('#fiche-prix').textContent = formaterPrix(produit.prix);
  fiche.querySelector('#fiche-description').textContent = produit.description;

  const img = document.createElement('img');
  img.src = `img/${produit.image}`;
  img.alt = t('photo-de', { nom: produit.nom });
  img.width = 400;
  img.height = 300;
  const photo = document.createElement('li');
  photo.append(img);
  fiche.querySelector('.galerie').replaceChildren(photo);

  fiche.querySelector('#fiche-carac').replaceChildren(...produit.caracteristiques.map((texte) => {
    const li = document.createElement('li');
    li.textContent = texte;
    return li;
  }));
  fiche.querySelector('#bloc-tailles').hidden = !AVEC_TAILLES.includes(produit.id);

  const form = fiche.querySelector('.achat');
  const champ = form.querySelector('input[type="number"]');
  const bouton = form.querySelector('button');
  const message = form.querySelector('.message-achat');
  const epuise = produit.stock === 0;
  const maximum = Math.min(10, produit.stock);

  const stock = fiche.querySelector('#fiche-stock');
  stock.textContent = epuise ? t('dispo-rupture') : t('dispo-stock');
  stock.classList.toggle('stock-rupture', epuise);
  form.querySelector('label').textContent = t('quantite-label', { max: Math.max(1, maximum) });
  champ.max = String(Math.max(1, maximum));
  champ.disabled = epuise;
  bouton.disabled = epuise;
  bouton.textContent = epuise ? t('indisponible') : t('ajouter-panier');

  form.addEventListener('submit', (event) => {
    event.preventDefault(); // pas de rechargement
    if (epuise) return;
    const quantite = Number(champ.value); // le texte devient un nombre
    if (!Number.isInteger(quantite) || quantite < 1 || quantite > maximum) {
      message.textContent = t('erreur-quantite', { max: maximum });
      champ.focus();
      return;
    }
    for (let i = 0; i < quantite; i++) ajouter(produit.id);
    mettreAJourIcone();
    message.textContent = t('achat-ok', { quantite, nom: produit.nom });
  });
}
