# jotahsec

Blog de seguridad de la información. Guías en español sobre certificaciones y
marcos de referencia de ciberseguridad: qué son, para qué sirven y cómo se
obtienen o adoptan.

Sitio estático (HTML, CSS y JavaScript sin dependencias ni paso de build),
pensado para publicarse en GitHub Pages.

## Estructura

```
index.html               Página principal
assets/css/styles.css    Estilos (modo claro y oscuro automático)
assets/js/icons.js       Iconos SVG genéricos propios
assets/js/app.js         Render de secciones, tarjetas y visor (dialog)
data/certificaciones.js  Sección "Certificaciones"
data/marcos.js           Sección "Marcos de referencia"
```

## Editar contenido

Cada archivo de `data/` agrega una sección con sus tarjetas. Cada tarjeta tiene:

| Campo         | Descripción                                                        |
|---------------|--------------------------------------------------------------------|
| `id`          | Identificador único; forma la URL del artículo (`#/seccion/id`).   |
| `titulo`      | Título de la tarjeta y del artículo.                               |
| `subtitulo`   | Texto secundario de la tarjeta.                                    |
| `icono`       | Nombre de un icono de `assets/js/icons.js`.                        |
| `privado`     | `true` muestra el candado "Privado" y oculta el botón "Ver".       |
| `actualizado` | Fecha de la última revisión del texto.                             |
| `contenido`   | HTML del artículo que se muestra en el visor.                      |

Para agregar una sección nueva, crea otro archivo en `data/` con la misma forma
y enlázalo en `index.html` antes de `assets/js/app.js`.

> **Importante sobre `privado`:** solo oculta la tarjeta en la interfaz. Como el
> repositorio es público, cualquier texto que esté en `data/` puede leerse en
> GitHub. No guardes aquí contenido que deba ser realmente confidencial.

Cada sección muestra 6 tarjetas y un botón "Ver todas" si hay más.

## Ver en local

Abre `index.html` en el navegador, o sirve la carpeta:

```bash
python3 -m http.server 8000
```

## Publicar en GitHub Pages

En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy
from a branch**, rama `main`, carpeta `/ (root)`. El sitio quedará en
`https://1mj0t4h.github.io/jotahsec/`.

## Licencias

- **Código** (HTML, CSS, JS, iconos): [MIT](LICENSE).
- **Contenido** (textos en `data/`): [CC BY 4.0](LICENSE-CONTENT.md).

## Aviso

jotahsec es un proyecto independiente con fines educativos. No está afiliado,
patrocinado ni respaldado por ISO, IEC, AICPA, PCI SSC, Cloud Security
Alliance, OWASP Foundation, The MITRE Corporation, NIST, CIS ni ninguna otra
organización mencionada. Los nombres citados son marcas o denominaciones de
sus titulares y se usan solo para identificarlos. No se usan logotipos
oficiales. El contenido no constituye asesoría legal, de auditoría ni de
cumplimiento.
