import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import impossibleCaseSEO from './ic-seo/index.mjs';

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://www.readimpossiblecase.com',
  output: 'static',
  integrations: [
    react(),
    mdx(),
    sitemap({
      filter: (page) => !page.includes('placeholder'),
      customPages: [
        'https://www.readimpossiblecase.com/wide-awake/',
        'https://www.readimpossiblecase.com/fr/wide-awake/',
        'https://www.readimpossiblecase.com/bullet-with-no-exit/',
        'https://www.readimpossiblecase.com/fr/la-balle-sans-sortie/',
      ],
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en-US',
          fr: 'fr-FR',
        },
      },
    }),
    impossibleCaseSEO(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
