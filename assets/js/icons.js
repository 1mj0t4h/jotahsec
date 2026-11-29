/* jotahsec · iconos genéricos (SVG propios, sin logotipos de terceros).
   Código bajo licencia MIT (ver LICENSE). */
(function () {
  'use strict';

  var open = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var close = '</svg>';

  var paths = {
    // Sello de certificación
    seal: '<circle cx="12" cy="10" r="6"/><path d="m9.5 10 1.7 1.7 3.3-3.4"/><path d="M8.5 15.2 7 21l5-2.5 5 2.5-1.5-5.8"/>',
    // Nube con candado (seguridad cloud)
    cloud: '<path d="M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.1 11 3.5 3.5 0 0 0 7 18Z"/><rect x="10" y="12.5" width="4" height="3.2" rx=".6"/><path d="M10.8 12.5v-1a1.2 1.2 0 0 1 2.4 0v1"/>',
    // Persona con escudo (privacidad)
    privacy: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 9.2-4"/><path d="M17 12.5l3.5 1.4v2.3c0 2.1-1.5 3.6-3.5 4.3-2-.7-3.5-2.2-3.5-4.3v-2.3Z"/>',
    // Chip (IA)
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9.5 9.5h5v5h-5z"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
    // Flechas circulares (continuidad)
    continuity: '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20v-4h-4"/><path d="M12 9v3l2 1.5"/>',
    // Informe con check (atestación)
    report: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/><path d="m9 14 2 2 4-4"/>',
    // Informe público (globo)
    publicReport: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4"/><path d="M14 3v5h5v3"/><circle cx="17" cy="17" r="4"/><path d="M13 17h8M17 13c1.2 1.1 1.2 6.9 0 8M17 13c-1.2 1.1-1.2 6.9 0 8"/>',
    // Tarjeta de pago
    card: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18"/><path d="M7 15h3"/>',
    // Estrella con nube (registro cloud)
    star: '<path d="m12 3.5 2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8Z"/>',
    // Código con escudo (seguridad de aplicaciones)
    appsec: '<path d="m8 8-4 4 4 4"/><path d="m16 8 4 4-4 4"/><path d="m13.5 5-3 14"/>',
    // Red neuronal con diana (amenazas a IA)
    aiThreat: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    // Matriz (tácticas y técnicas)
    matrix: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 4v16M15 4v16"/><path d="M5.5 13h1M11.5 15h1M17.5 12h1"/>',
    // Libro de estándares
    standards: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M9 8h7M9 11.5h5"/>',
    // Lista de controles
    checklist: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="m3.5 6 1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/>',

    // UI
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    lock: '<rect x="4.5" y="11" width="15" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>'
  };

  window.JotahIcons = {
    get: function (name) {
      return open + (paths[name] || paths.standards) + close;
    }
  };
})();
