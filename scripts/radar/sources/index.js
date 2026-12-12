/* jotahsec · radar · registro de fuentes.
   Código bajo licencia MIT (ver LICENSE).

   Para agregar una fuente: crea un módulo en esta carpeta que exporte
   { id, name, kind, home, collect(ctx) } (o enrich(items, ctx) si solo
   completa datos) y añádelo a la lista. Los feeds de noticias se agregan en
   scripts/radar/feeds.json sin tocar código. */
'use strict';

module.exports = {
  collectors: [
    require('./cve-list.js'),
    require('./kev.js'),
    require('./nvd.js'),
    require('./github-advisories.js'),
    require('./feodo.js'),
    require('./ransomware.js'),
    ...require('./news.js')
  ],
  enrichers: [
    require('./epss.js')
  ]
};
