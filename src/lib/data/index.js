import certificaciones from './certificaciones.js';
import marcos from './marcos.js';

/** Secciones en el orden en que aparecen en la página. */
export const secciones = [certificaciones, marcos];

/** Busca un artículo público por sección e id. */
export function buscar(seccionId, itemId) {
  const seccion = secciones.find((s) => s.id === seccionId);
  const item = seccion?.items.find((i) => i.id === itemId);
  return item && !item.privado ? { seccion, item } : null;
}
