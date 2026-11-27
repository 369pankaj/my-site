import { defineConfig, passthroughImageService } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

const isAndroid = process.platform === 'android';

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://pankaj-adhikary.pages.dev',
  integrations: [
    react(),
    tailwind({ applyBaseStyles: false }),
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/404/') && !page.includes('/offline/'),
    }),
  ],
  image: {
    service: isAndroid ? passthroughImageService() : undefined,
  },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'bn', 'hi'],
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
  vite: {
    build: {
      chunkSizeWarningLimit: 800,
    },
  },
});
