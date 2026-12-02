export async function chargerAvis() {
    const liste = document.querySelector("#liste-avis");
    const etat = document.querySelector("#etat-avis");

    if (!liste || !etat) return;

    try {
        const reponse = await fetch("./data/avis.json");

        if (!reponse.ok) {
            throw new Error("Impossible de charger les avis.");
        }

        const avis = await reponse.json();
        liste.replaceChildren();

        avis.forEach(element => {
            const item = document.createElement("li");
            const auteur = document.createElement("strong");
            const commentaire = document.createElement("p");

            auteur.textContent = element.auteur;
            commentaire.textContent = element.commentaire;

            item.append(auteur, commentaire);
            liste.append(item);
        });

        etat.textContent = `${avis.length} avis affiché(s).`;
    } catch {
        etat.textContent = "Les avis ne sont pas disponibles.";
    }
}