import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import pkg from './node_modules/svelte/package.json' with { type: 'json' };

// Vite-Konfiguration: Svelte-Compiler + Tailwind CSS v4.
// base: './' sorgt dafür, dass der Build auch in einem Unterordner läuft (z. B. GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [tailwindcss(), svelte()],
  define: {
    __SVELTE_VERSION__: JSON.stringify(pkg.version)
  }
});
