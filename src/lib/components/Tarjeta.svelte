<script>
  import { resolve } from '$app/paths';
  import { icon } from '#lib/icons.js';

  let { item, seccionId } = $props();
</script>

<article class="card">
  <div class="card-main">
    <div class="card-icon" aria-hidden="true">{@html icon(item.icono)}</div>
    <div class="card-text">
      <h3 class="card-title">{item.titulo}</h3>
      {#if item.subtitulo}<p class="card-subtitle">{item.subtitulo}</p>{/if}
    </div>
  </div>
  <div class="card-foot">
    {#if item.privado}
      <span class="private-tag">{@html icon('lock')}<span>Privado</span></span>
    {:else}
      <a
        class="btn"
        href={resolve(`${seccionId}/${item.id}/`)}
        data-sveltekit-noscroll
        data-item="{seccionId}/{item.id}"
        aria-label="Ver {item.titulo}"
      >
        {@html icon('eye')}<span>Ver</span>
      </a>
    {/if}
  </div>
</article>
