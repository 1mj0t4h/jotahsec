<script>
  import Visor from '#lib/components/Visor.svelte';

  let { data } = $props();

  const resumen = $derived(
    `${data.item.titulo}: ${data.item.subtitulo}. Qué es, para qué sirve y cómo obtenerla o adoptarla.`
  );
</script>

<svelte:head>
  <title>{data.item.titulo} · jotahsec</title>
  <meta name="description" content={resumen} />
</svelte:head>

<Visor item={data.item} seccionId={data.seccionId} />
