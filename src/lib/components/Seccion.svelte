<script>
  import Tarjeta from './Tarjeta.svelte';
  import { icon } from '#lib/icons.js';

  /** Número de tarjetas visibles antes de pulsar "Ver todas". */
  const VISIBLES_INICIALES = 6;

  let { seccion } = $props();
  let expandida = $state(false);

  const total = $derived(seccion.items.length);
  const visibles = $derived(expandida ? seccion.items : seccion.items.slice(0, VISIBLES_INICIALES));
</script>

<section class="section" id={seccion.id} aria-labelledby="titulo-{seccion.id}">
  <div class="section-head">
    <h2 class="section-title" id="titulo-{seccion.id}">{seccion.titulo}</h2>
    <span class="count-badge" aria-label="{total} elementos">{total}</span>
  </div>
  {#if seccion.descripcion}
    <p class="section-desc">{seccion.descripcion}</p>
  {/if}

  <ul class="grid" id="grid-{seccion.id}">
    {#each visibles as item (item.id)}
      <li><Tarjeta {item} seccionId={seccion.id} /></li>
    {/each}
  </ul>

  {#if total > VISIBLES_INICIALES}
    <div class="show-more">
      <button
        type="button"
        class="link-btn"
        aria-expanded={expandida}
        aria-controls="grid-{seccion.id}"
        onclick={() => (expandida = !expandida)}
      >
        <span>{expandida ? 'Ver menos' : `Ver todas (${total})`}</span>
        {@html icon('arrowDown')}
      </button>
    </div>
  {/if}
</section>
