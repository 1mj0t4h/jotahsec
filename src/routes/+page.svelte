<script>
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { buscar } from '#lib/data/index.js';

  // Compatibilidad con los enlaces antiguos del tipo #/seccion/id
  onMount(() => {
    const partes = location.hash.replace(/^#\//, '').split('/');
    if (partes.length === 2 && buscar(partes[0], partes[1])) {
      goto(resolve(`${partes[0]}/${partes[1]}/`), { replaceState: true, noScroll: true });
    }
  });
</script>

<svelte:head>
  <title>jotahsec · Seguridad de la información</title>
  <meta name="description" content="jotahsec: blog de seguridad de la información. Guías sobre certificaciones y marcos de referencia de ciberseguridad." />
</svelte:head>
