// Vite : un site à plusieurs pages ; base './' pour que le site marche dans n'importe quel dossier
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    target: 'es2022',                     // await direct dans les modules (main.js)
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
