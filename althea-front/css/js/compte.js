const formulaire = document.querySelector("#formulaire-inscription");

if (formulaire) {
    formulaire.addEventListener("submit", event => {
        const motDePasse = formulaire.querySelector('[name="motDePasse"]');
        const confirmation = formulaire.querySelector('[name="confirmation"]');
        const message = formulaire.querySelector("#message-inscription");

        if (!motDePasse || !confirmation) return;

        if (motDePasse.value !== confirmation.value) {
            event.preventDefault();

            if (message) {
                message.textContent = "Les mots de passe ne correspondent pas.";
            }

            confirmation.focus();
        }
    });
}