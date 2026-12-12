/* jotahsec · radar · fuente: servidores C2 de botnets (abuse.ch Feodo Tracker).
   Código bajo licencia MIT (ver LICENSE).

   Lista pública de servidores de mando y control activos con su país. Se
   agrupa por familia de malware: un elemento por familia, con el reparto por
   país para el mapa (no se publican IP sueltas en el panel). */
'use strict';

// "2026-12-11" o "2021-01-17 07:44:46" (UTC) → ISO 8601.
function toIso(v) {
  if (!v) return null;
  const t = Date.parse(String(v).trim().replace(' ', 'T') + (String(v).length <= 10 ? 'T00:00:00Z' : 'Z'));
  return isNaN(t) ? null : new Date(t).toISOString();
}

module.exports = {
  id: 'feodo',
  name: 'abuse.ch Feodo Tracker',
  kind: 'infra',
  home: 'https://feodotracker.abuse.ch/',
  async collect(ctx) {
    const list = await ctx.fetchJson('https://feodotracker.abuse.ch/downloads/ipblocklist.json', { timeout: 30000 });
    const families = {};
    (Array.isArray(list) ? list : []).forEach((e) => {
      const fam = e.malware || 'Desconocido';
      if (!families[fam]) families[fam] = { count: 0, online: 0, geo: {}, last: null, first: null };
      const f = families[fam];
      f.count++;
      if (String(e.status).toLowerCase() === 'online') f.online++;
      if (e.country) f.geo[e.country] = (f.geo[e.country] || 0) + 1;
      const last = toIso(e.last_online);
      if (last && (!f.last || last > f.last)) f.last = last;
      const first = toIso(e.first_seen);
      if (first && (!f.first || first > f.first)) f.first = first;
    });
    const items = Object.keys(families).map((fam) => {
      const f = families[fam];
      const geo = Object.keys(f.geo).map((cc) => ({ cc, count: f.geo[cc] })).sort((a, b) => b.count - a.count);
      return {
        id: 'c2:' + fam.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        kind: 'infra',
        title: `${fam}: ${f.count} servidores de mando y control (C2)`,
        summary: `Servidores C2 de la familia ${fam} listados como maliciosos (${f.online} en línea). ` +
          `Países principales: ${geo.slice(0, 5).map((g) => g.cc + ' (' + g.count + ')').join(', ')}.`,
        url: 'https://feodotracker.abuse.ch/browse/',
        published: f.first,
        updated: f.last || f.first,
        count: f.count,
        geo,
        tags: ['malware'],
        sources: ['feodo']
      };
    });
    ctx.log(`feodo: ${items.length} familias`);
    return items;
  }
};
