import { REGLES_MDP, verifierInscription, verifierConnexion } from "./validation.js";

const formulaire = document.querySelector("main form.formulaire");

if (formulaire) {
    const inscription = !!formulaire.querySelector("#confirmation");
    const mdp = formulaire.querySelector("#mot-de-passe");
    formulaire.noValidate = true;

    const message = document.createElement("p");
    message.setAttribute("role", "status");
    message.setAttribute("aria-live", "polite");
    formulaire.prepend(message);

    if (inscription) {
        const liste = document.createElement("ul");
        liste.setAttribute("aria-live", "polite");
        mdp.after(liste);

        function actualiserRegles() {
            liste.replaceChildren();
            REGLES_MDP.forEach(regle => {
                const li = document.createElement("li");
                li.textContent = (regle.test(mdp.value) ? "Valide : " : "A respecter : ") + regle.texte;
                liste.append(li);
            });
        }

        mdp.addEventListener("input", actualiserRegles);
        actualiserRegles();
    }

    formulaire.addEventListener("submit", event => {
        event.preventDefault();

        const d = Object.fromEntries(new FormData(formulaire));
        d.motDePasse = d["mot-de-passe"] || "";
        d.acceptation = formulaire.querySelector("#acceptation")?.checked;

        const erreurs = inscription
            ? verifierInscription(d)
            : verifierConnexion(d);

        formulaire.querySelectorAll("[aria-invalid]").forEach(c => c.removeAttribute("aria-invalid"));
        formulaire.querySelectorAll(".erreur-js").forEach(c => c.remove());

        for (const [cle, texte] of Object.entries(erreurs)) {
            const champ = formulaire.elements.namedItem(cle);
            if (!champ) continue;
            champ.setAttribute("aria-invalid", "true");
            const erreur = document.createElement("span");
            erreur.className = "erreur-js";
            erreur.textContent = texte;
            erreur.setAttribute("role", "alert");
            champ.after(erreur);
        }

        if (Object.keys(erreurs).length) {
            message.textContent = "Veuillez corriger les champs.";
            formulaire.querySelector('[aria-invalid="true"]')?.focus();
            return;
        }

        message.textContent = inscription
            ? "Inscription simulee avec succes."
            : "Connexion simulee avec succes.";

        if (!inscription) {
            sessionStorage.setItem("althea-session", "demo");
        }

        formulaire.reset();
        mdp.dispatchEvent(new Event("input"));
    });
}
