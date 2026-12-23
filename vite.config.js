import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'path';

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        explore: resolve(__dirname, 'explore.html'),
        corridor: resolve(__dirname, 'corridor.html'),
        property: resolve(__dirname, 'property.html'),
        about: resolve(__dirname, 'about.html'),
        farmlands: resolve(__dirname, 'farmlands.html'),
        resale: resolve(__dirname, 'resale.html'),
        partnership: resolve(__dirname, 'partnership.html'),
        contact: resolve(__dirname, 'contact.html'),
        legal: resolve(__dirname, 'legal.html'),
        privacy: resolve(__dirname, 'privacy.html'),
        blog: resolve(__dirname, 'blog.html'),
        gallery: resolve(__dirname, 'gallery.html'),
        notFound: resolve(__dirname, '404.html'),
        admin: resolve(__dirname, 'admin/index.html'),
      },
    },
  },
});
