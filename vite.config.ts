import fs from 'node:fs';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { defineConfig, type Plugin } from 'vite';

function staticRouteFallbacksPlugin(): Plugin {
  return {
    name: 'static-route-fallbacks',
    closeBundle() {
      const distDir = path.resolve(new URL('./dist', import.meta.url).pathname);
      const indexHtmlPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexHtmlPath)) return;

      const html = fs.readFileSync(indexHtmlPath, 'utf-8');
      // Se 404.html viene aperto direttamente senza hash, forza la rotta #/404
      const notFoundHtml = html.replace(
        '<head>',
        '<head><script>if(!location.hash)location.replace("#/404");</script>',
      );
      fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml);

      // Rimuove eventuali vecchie sottocartelle di BrowserRouter
      for (const route of ['eventi', 'galleria', 'newsletter', 'admin']) {
        const routeDir = path.join(distDir, route);
        if (fs.existsSync(routeDir)) {
          fs.rmSync(routeDir, { recursive: true, force: true });
        }
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), viteSingleFile(), staticRouteFallbacksPlugin()],
  build: {
    // Required for viteSingleFile to inline everything
    assetsInlineLimit: 100_000_000,
    chunkSizeWarningLimit: 100_000_000,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
  resolve: {
    alias: {
      '@': new URL('./src', import.meta.url).pathname,
    },
  },
});
