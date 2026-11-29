<script>
  import { secciones } from '#lib/data/index.js';
  import Seccion from './Seccion.svelte';
</script>

<section class="intro">
  <h1>Centro de conocimiento</h1>
  <p>
    Guías prácticas sobre las certificaciones y los marcos de referencia más usados en
    ciberseguridad: qué son, para qué sirven y cómo se obtienen o adoptan.
  </p>
</section>

{#each secciones as seccion (seccion.id)}
  <Seccion {seccion} />
{/each}
