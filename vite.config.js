// vite.config.js : la liste des 7 pages (sans elle, seul l’accueil serait construit)
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',                 // les adresses restent relatives : dist/ marche dans n’importe quel dossier
  build: {
    target: 'es2022',         // les modules utilisent « await » au premier niveau
    rollupOptions: {
      input: {
        index: 'index.html',
        categorie: 'categorie.html',
        produit: 'produit.html',
        recherche: 'recherche.html',
        panier: 'panier.html',
        inscription: 'inscription.html',
        connexion: 'connexion.html',
      },
    },
  },
});
