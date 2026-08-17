import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';

// https://astro.build/config
export default defineConfig({
  // Dominio de producción (Dokploy). El QR de /admin/qr usa
  // window.location.origin, así que funciona igual en local y en prod.
  site: 'https://onepris.somosmandalo.com',
  integrations: [
    react(),
    tailwind({ applyBaseStyles: false }),
  ],
});
