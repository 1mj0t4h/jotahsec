<script>
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
</script>

<svelte:head>
  <title>Página no encontrada · jotahsec</title>
</svelte:head>

<section class="not-found">
  <h2>{page.status === 404 ? 'Página no encontrada' : 'Algo salió mal'}</h2>
  <p>El contenido que buscas no existe o no está disponible. <a href={resolve('/')}>Volver al inicio</a></p>
</section>
