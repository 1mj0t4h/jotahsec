<script>
  import '../app.css';
  import Catalogo from '#lib/components/Catalogo.svelte';
  import { resolve } from '$app/paths';

  let { children } = $props();
  const anio = new Date().getFullYear();
</script>

<a class="skip-link" href="#contenido">Saltar al contenido</a>

<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href={resolve('/')} data-sveltekit-noscroll aria-label="jotahsec, inicio">
      <span class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v5c0 4.4 3 8.3 7 10 4-1.7 7-5.6 7-10V6l-7-3Z" /><path d="M12 8v5" /><circle cx="12" cy="16" r=".6" fill="currentColor" /></svg>
      </span>
      <span class="brand-name">jotahsec</span>
    </a>
    <p class="brand-tagline">Seguridad de la información, explicada con claridad.</p>
  </div>
</header>

<main id="contenido" class="container">
  <Catalogo />
</main>

<footer class="site-footer">
  <div class="container footer-inner">
    <p class="disclaimer">
      <strong>Aviso:</strong> jotahsec es un proyecto independiente con fines educativos e informativos. No está afiliado, patrocinado ni respaldado por ISO, IEC, AICPA, PCI SSC, Cloud Security Alliance, OWASP Foundation, The MITRE Corporation, NIST, CIS ni ninguna otra organización mencionada. Los nombres de normas, marcos y organizaciones son marcas o denominaciones de sus respectivos titulares y se citan solo para identificarlos. El contenido no constituye asesoría legal, de auditoría ni de cumplimiento; consulta siempre las fuentes oficiales.
    </p>
    <p class="licenses">
      © {anio} jotahsec · Código bajo licencia
      <a href="https://github.com/1mj0t4h/jotahsec/blob/main/LICENSE" rel="noopener noreferrer">MIT</a>
      · Contenido bajo
      <a href="https://creativecommons.org/licenses/by/4.0/deed.es" rel="license noopener noreferrer">CC BY 4.0</a>
    </p>
  </div>
</footer>

<!-- El artículo abierto (si lo hay) se muestra encima del catálogo. -->
{@render children()}
