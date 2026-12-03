const langues = ["fr", "en", "ar"];
const param = new URLSearchParams(location.search).get("lang");
const choix = param || localStorage.getItem("althea-lang");
const langue = langues.includes(choix) ? choix : "fr";

document.documentElement.lang = langue;
document.documentElement.dir = langue === "ar" ? "rtl" : "ltr";
localStorage.setItem("althea-lang", langue);

document.querySelectorAll(".langues a[hreflang]").forEach(lien => {
    const code = lien.hreflang;
    if (!langues.includes(code)) return;
    const url = new URL(location.href);
    url.searchParams.set("lang", code);
    lien.href = url.href;
    lien.removeAttribute("aria-current");
    if (code === langue) lien.setAttribute("aria-current", "true");
});

async function traduire() {
    try {
        const fichiers = {
            fr: new URL("../i18n/fr.json", import.meta.url),
            en: new URL("../i18n/en.json", import.meta.url),
            ar: new URL("../i18n/ar.json", import.meta.url)
        };
        const reponse = await fetch(fichiers[langue]);
        if (!reponse.ok) throw new Error("Traduction indisponible");
        const dictionnaire = JSON.parse((await reponse.text()).replace(/^\uFEFF/, ""));
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let noeud;
        while ((noeud = walker.nextNode())) {
            const cle = noeud.textContent.trim();
            if (Object.hasOwn(dictionnaire, cle)) {
                noeud.textContent = noeud.textContent.replace(cle, dictionnaire[cle]);
            }
        }
    } catch (erreur) {
        console.error(erreur);
    }
}

traduire();
