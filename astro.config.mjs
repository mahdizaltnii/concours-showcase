import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://mahdizaltnii.github.io',
  // GitHub Pages serves the site under the repository name. Vercel serves it at the root.
  base: process.env.VERCEL ? '/' : '/concours-showcase',
  trailingSlash: 'always',
  vite: { plugins: [tailwindcss()] },
});
