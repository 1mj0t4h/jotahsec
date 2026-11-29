import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// En GitHub Pages el sitio vive en /jotahsec; el workflow define BASE_PATH.
// En local se deja vacío para servir desde la raíz.
const base = /** @type {'' | `/${string}`} */ (process.env.BASE_PATH ?? '');

export default defineConfig({
  plugins: [
    sveltekit({
      adapter: adapter({ fallback: '404.html' }),
      paths: { base },
      csp: {
        mode: 'hash',
        directives: {
          'default-src': ['self'],
          'script-src': ['self'],
          // Única excepción: el estilo en línea del anunciador de navegación de
          // SvelteKit (accesibilidad). app.css lo replica por si cambia el hash.
          'style-src': ['self', 'unsafe-hashes', 'sha256-S8qMpvofolR8Mpjy4kQvEm7m1q8clzU4dfDH0AmvZjo='],
          'img-src': ['self', 'data:'],
          'font-src': ['self'],
          'connect-src': ['self'],
          'object-src': ['none'],
          'base-uri': ['none'],
          'form-action': ['none']
        }
      }
    })
  ]
});
