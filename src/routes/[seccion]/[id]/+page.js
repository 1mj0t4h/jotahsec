import { error } from '@sveltejs/kit';
import { secciones, buscar } from '#lib/data/index.js';

/** Genera una página estática por cada artículo público. */
export function entries() {
  return secciones.flatMap((s) =>
    s.items.filter((i) => !i.privado).map((i) => ({ seccion: s.id, id: i.id }))
  );
}

export function load({ params }) {
  const encontrado = buscar(params.seccion, params.id);
  if (!encontrado) error(404, 'Artículo no encontrado');
  return { seccionId: encontrado.seccion.id, item: encontrado.item };
}
