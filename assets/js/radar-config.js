/* jotahsec · configuración del radar.
   Código bajo licencia MIT (ver LICENSE). */
window.RADAR_CONFIG = {
  // Datos que publica el flujo de GitHub Actions (rama radar-data).
  remoto: 'https://raw.githubusercontent.com/1mj0t4h/jotahsec/radar-data/radar.json',
  // Copia incluida en el sitio: se usa si la remota no responde.
  local: 'data/radar/radar.json',
  // Cada cuánto se vuelve a leer el JSON del radar.
  intervaloMs: 60 * 1000,
  // Detección en vivo desde el navegador: cambios publicados en la CVE List
  // (se actualiza cada pocos minutos) entre ejecuciones del recolector.
  vivo: {
    activo: true,
    delta: 'https://raw.githubusercontent.com/CVEProject/cvelistV5/main/cves/delta.json',
    registro: 'https://raw.githubusercontent.com/CVEProject/cvelistV5/main/cves/',
    intervaloMs: 2 * 60 * 1000,
    maxPorCiclo: 25
  },
  // Nivel mínimo que dispara una notificación del navegador (si se activan).
  nivelAlerta: 'critica'
};
