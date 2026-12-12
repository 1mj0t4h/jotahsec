# jotahsec

Seguridad de la información en español. La página principal es un **radar de
amenazas en tiempo real**: reúne vulnerabilidades (CVE) nuevas y explotadas,
noticias y actividad maliciosa de fuentes públicas, las deduplica, las
clasifica, les asigna una prioridad y las muestra en un panel con mapa. Además
incluye guías sobre certificaciones y marcos de referencia (`conocimiento.html`).

Sitio estático (HTML, CSS y JavaScript sin dependencias ni paso de build),
pensado para publicarse en GitHub Pages.

## Estructura

```
index.html                 Radar de amenazas (página principal)
conocimiento.html          Guías: certificaciones y marcos de referencia
assets/css/styles.css      Estilos base (modo claro y oscuro automático)
assets/css/radar.css       Estilos del radar
assets/js/radar-config.js  Origen de datos e intervalos del radar
assets/js/radar-core.js    Normalización, deduplicación, clasificación y prioridad
                           (compartido entre el navegador y el recolector)
assets/js/radar-world.js   Mapa base (generado por scripts/radar/build-world.js)
assets/js/radar.js         Panel: mapa, en vivo, gráficos, lista y detalle
assets/js/icons.js         Iconos SVG genéricos propios
assets/js/app.js           Render de las guías y visor (dialog)
data/certificaciones.js    Sección "Certificaciones"
data/marcos.js             Sección "Marcos de referencia"
data/radar/radar.json      Copia de respaldo de los datos del radar
scripts/radar/             Recolector (Node 18+, sin dependencias)
.github/workflows/radar.yml  Recolección automática cada 15 minutos
```

## Radar de amenazas

### Cómo funciona

1. **Recolección** (`scripts/radar/collect.js`): un flujo de GitHub Actions lo
   ejecuta cada 15 minutos. Consulta todas las fuentes en paralelo, conserva lo
   visto en la ejecución anterior (7 días) y publica `radar.json` en la rama
   `radar-data` como un único commit que se reemplaza, para no llenar el
   historial de `main`.
2. **Normalización y deduplicación**: cada fuente se convierte a un formato
   común; una misma CVE que llega por varias fuentes (CVE List, KEV, NVD,
   GitHub) se fusiona en un solo elemento. Las noticias con el mismo titular
   también se agrupan, y las CVE que citan suman "eco mediático".
3. **Clasificación**: tipo de ataque por CWE y palabras clave (ejecución remota,
   inyección SQL, bypass de autenticación, ransomware, día cero…) y países
   mencionados (para el mapa).
4. **Prioridad (0-100)**: pesa más lo que se está explotando hoy que el CVSS
   teórico. Combina CVSS, explotación activa confirmada (catálogo KEV o SSVC),
   uso en ransomware, PoC pública, si es automatizable, EPSS, novedad y
   menciones en noticias. Niveles: crítica (≥80), alta (≥60), media (≥40),
   baja (≥20) e info.
5. **Panel** (`index.html`): lee el JSON cada minuto y, entre ejecuciones del
   recolector, detecta directamente desde el navegador las CVE recién
   publicadas en la CVE List. Opcionalmente avisa con notificaciones del
   navegador cuando aparece algo crítico (botón "Alertas").

### Fuentes

| Fuente | Qué aporta |
|---|---|
| CVE List (CVE Program, `CVEProject/cvelistV5`) | CVE nuevas y actualizadas cada pocos minutos, con CVSS, CWE y SSVC de CISA |
| CISA KEV | Vulnerabilidades con explotación activa confirmada y uso en ransomware |
| NVD (NIST) | CVSS de NIST para las CVE de la ventana |
| GitHub Advisory Database | Vulnerabilidades en paquetes de código abierto |
| EPSS (FIRST) | Probabilidad de explotación en 30 días |
| abuse.ch Feodo Tracker | Servidores de mando y control (C2) de botnets por país |
| ransomware.live | Actividad de grupos de ransomware por país y sector (sin nombres de víctimas) |
| Noticias (RSS/Atom) | Medios y CERT definidos en `scripts/radar/feeds.json` |

Si una fuente falla, el resto sigue funcionando y el panel la marca en rojo.

### Agregar fuentes

- **Un feed de noticias**: añade una entrada en `scripts/radar/feeds.json`.
- **Otra fuente**: crea un módulo en `scripts/radar/sources/` que exporte
  `{ id, name, kind, home, collect(ctx) }` y devuelva elementos con la forma
  descrita al inicio de `assets/js/radar-core.js`; regístralo en
  `scripts/radar/sources/index.js`. Para fuentes que solo completan datos
  (como EPSS) exporta `enrich(items, ctx)` en lugar de `collect`.

### Ejecutar en local

```bash
node scripts/radar/collect.js --out data/radar/radar.json
python3 -m http.server 8000   # y abre http://localhost:8000
```

Opciones: `--hours 48` (ventana), `--only kev,cve-list` (solo esas fuentes),
`--previous archivo.json` (datos anteriores que conservar).

### Configuración en GitHub

- El flujo `.github/workflows/radar.yml` necesita permiso de escritura en el
  contenido (ya lo declara). Puedes lanzarlo a mano desde **Actions → Radar de
  amenazas → Run workflow**.
- Opcional: crea el secreto `NVD_API_KEY` (gratuito en nvd.nist.gov) para que
  la consulta a NVD tenga un límite de peticiones mayor.
- El panel lee los datos de
  `https://raw.githubusercontent.com/1mj0t4h/jotahsec/radar-data/radar.json`
  (configurable en `assets/js/radar-config.js`) y, si no responde, usa la copia
  `data/radar/radar.json`.

## Guías: editar contenido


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
y enlázalo en `conocimiento.html` antes de `assets/js/app.js`.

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
