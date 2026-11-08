// Avis clients : chargés avec fetch, vérifiés, écrits avec textContent
export async function chargerAvis() {
  const fiche = document.querySelector('.fiche');
  const liste = document.querySelector('#liste-avis');
  const etat = document.querySelector('#etat-avis');
  if (!fiche || !liste || !etat) return;               // pas sur la fiche : on s'arrête

  const id = fiche.dataset.id;

  try {
    const reponse = await fetch('data/avis.json');     // attendre la réponse
    if (!reponse.ok) throw new Error(reponse.status);  // 404 → on passe au catch
    const tous = await reponse.json();                 // texte JSON → tableau

    // Seulement les avis de ce produit, avec une note entière de 1 à 5
    const avis = tous.filter((a) => a.produit === id
      && Number.isInteger(a.note) && a.note >= 1 && a.note <= 5);

    liste.replaceChildren();
    avis.forEach((a) => liste.append(creerAvis(a)));

    // Résumé : nombre d'avis et note moyenne
    if (avis.length === 0) {
      etat.textContent = 'Aucun avis pour ce produit.';
    } else {
      const moyenne = avis.reduce((s, a) => s + a.note, 0) / avis.length;
      etat.textContent = `${avis.length} avis · note moyenne ${moyenne.toFixed(1).replace('.', ',')} sur 5`;
    }
  } catch (erreur) {
    console.error(erreur);                             // pour le développeur
    etat.textContent = 'Les avis ne sont pas disponibles pour le moment.';   // pour le client
  }
}

// Un avis : l'auteur en gras, les étoiles (cachées au lecteur d'écran), la note en texte, le texte
function creerAvis({ auteur, note, texte }) {
  const li = document.createElement('li');

  const nom = document.createElement('strong');
  nom.textContent = auteur;                            // jamais innerHTML : règle n° 1

  const etoiles = document.createElement('span');
  etoiles.setAttribute('aria-hidden', 'true');
  etoiles.textContent = ' ' + '★'.repeat(note) + '☆'.repeat(5 - note);

  const noteTexte = document.createElement('span');
  noteTexte.className = 'visually-hidden';
  noteTexte.textContent = `${note} sur 5`;

  const p = document.createElement('p');
  p.textContent = texte;

  li.append(nom, etoiles, noteTexte, p);
  return li;
}