<script>
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';

  let { item, seccionId } = $props();

  /** @type {HTMLDialogElement} */
  let dialogo;
  /** @type {HTMLElement} */
  let cuerpo;

  const meta = $derived(
    [item.subtitulo, item.actualizado ? `Revisado: ${item.actualizado}` : ''].filter(Boolean).join(' · ')
  );

  onMount(() => {
    dialogo.showModal();
    cuerpo.focus();
  });

  // Al cambiar de artículo, volver arriba y abrir enlaces externos en otra pestaña.
  $effect(() => {
    item;
    if (cuerpo) cuerpo.scrollTop = 0;
    cuerpo?.querySelectorAll('a[href^="http"]').forEach((a) => {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    });
  });

  async function cerrar() {
    const origen = `${seccionId}/${item.id}`;
    await goto(resolve('/'), { noScroll: true });
    /** @type {HTMLElement | null} */ (
      document.querySelector(`[data-item="${CSS.escape(origen)}"]`)
    )?.focus();
  }

  /** @param {Event} e */
  function alCancelar(e) {
    e.preventDefault(); // Esc: cerramos nosotros para actualizar la URL
    cerrar();
  }

  /** @param {MouseEvent} e */
  function alClic(e) {
    if (e.target === dialogo) cerrar(); // clic en el fondo
  }
</script>

<dialog bind:this={dialogo} class="viewer" aria-labelledby="visor-titulo" oncancel={alCancelar} onclick={alClic}>
  <div class="viewer-bar">
    <p id="visor-titulo" class="viewer-bar-title">{item.titulo}</p>
    <button type="button" class="icon-btn" aria-label="Cerrar" onclick={cerrar}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
    </button>
  </div>
  <article bind:this={cuerpo} class="viewer-body prose" tabindex="-1">
    <h1>{item.titulo}</h1>
    <p class="meta">{meta}</p>
    {@html item.contenido}
  </article>
</dialog>
