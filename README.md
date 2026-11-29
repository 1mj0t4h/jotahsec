# jotahsec

Blog de seguridad de la información. Guías en español sobre certificaciones y
marcos de referencia de ciberseguridad: qué son, para qué sirven y cómo se
obtienen o adoptan.

Sitio estático construido con [SvelteKit](https://svelte.dev/docs/kit) y
`@sveltejs/adapter-static`: cada artículo se genera como una página HTML propia
(buena para SEO y para compartir enlaces) y se publica en GitHub Pages con
GitHub Actions.

## Estructura

```
src/app.html                     Plantilla HTML
src/app.css                      Estilos (modo claro y oscuro automático)
src/lib/icons.js                 Iconos SVG genéricos propios
src/lib/data/certificaciones.js  Sección "Certificaciones"
src/lib/data/marcos.js           Sección "Marcos de referencia"
src/lib/data/index.js            Orden de las secciones y búsqueda
src/lib/components/              Catálogo, sección, tarjeta y visor (dialog)
src/routes/                      Inicio y página de cada artículo
static/                          Favicon y archivos estáticos
.github/workflows/deploy.yml     Build y despliegue en GitHub Pages
```

## Editar contenido

Cada archivo de `src/lib/data/` exporta una sección con sus tarjetas. Cada
tarjeta tiene:

| Campo         | Descripción                                                          |
|---------------|----------------------------------------------------------------------|
| `id`          | Identificador único; forma la URL del artículo (`/seccion/id/`).     |
| `titulo`      | Título de la tarjeta y del artículo.                                 |
| `subtitulo`   | Texto secundario de la tarjeta.                                      |
| `icono`       | Nombre de un icono de `src/lib/icons.js`.                            |
| `privado`     | `true` muestra el candado "Privado", oculta "Ver" y no genera página. |
| `actualizado` | Fecha de la última revisión del texto.                               |
| `contenido`   | HTML del artículo que se muestra en el visor.                        |

Para agregar una sección nueva, crea otro archivo en `src/lib/data/` con la
misma forma y añádelo a la lista de `src/lib/data/index.js`.

> **Importante sobre `privado`:** oculta la tarjeta en el sitio, pero como el
> repositorio es público, cualquier texto que esté en `src/lib/data/` puede
> leerse en GitHub. No guardes aquí contenido que deba ser realmente
> confidencial.

Cada sección muestra 6 tarjetas y un botón "Ver todas" si hay más.

## Desarrollo local

Requiere Node.js 22.17 o superior.

```bash
npm install
npm run dev      # servidor de desarrollo
npm run check    # verificación de tipos y componentes
npm run build    # genera el sitio estático en build/
npm run preview  # sirve la build generada
```

## Publicar en GitHub Pages

En el repositorio: **Settings → Pages → Build and deployment → Source:
GitHub Actions**. Cada push a `main` ejecuta `.github/workflows/deploy.yml`,
que construye el sitio con la ruta base `/jotahsec` y lo publica en
`https://1mj0t4h.github.io/jotahsec/`. En los pull requests el workflow solo
verifica que el sitio compile.

## Licencias

- **Código** (Svelte, HTML, CSS, JS, iconos): [MIT](LICENSE).
- **Contenido** (textos en `src/lib/data/`): [CC BY 4.0](LICENSE-CONTENT.md).

## Aviso

jotahsec es un proyecto independiente con fines educativos. No está afiliado,
patrocinado ni respaldado por ISO, IEC, AICPA, PCI SSC, Cloud Security
Alliance, OWASP Foundation, The MITRE Corporation, NIST, CIS ni ninguna otra
organización mencionada. Los nombres citados son marcas o denominaciones de
sus titulares y se usan solo para identificarlos. No se usan logotipos
oficiales. El contenido no constituye asesoría legal, de auditoría ni de
cumplimiento.
