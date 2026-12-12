/* jotahsec · radar · fuente: actividad de grupos de ransomware (ransomware.live).
   Código bajo licencia MIT (ver LICENSE).

   Publicaciones recientes en sitios de filtración. Se agregan por grupo con el
   reparto por país y sector; no se publican nombres de víctimas. */
'use strict';

module.exports = {
  id: 'ransomware-live',
  name: 'ransomware.live (víctimas recientes)',
  kind: 'infra',
  home: 'https://www.ransomware.live/',
  async collect(ctx) {
    const list = await ctx.fetchJson('https://api.ransomware.live/v2/recentvictims', { timeout: 30000 });
    const since = ctx.now - ctx.limits.ransomwareDays * 864e5;
    const groups = {};
    (Array.isArray(list) ? list : []).forEach((v) => {
      const date = Date.parse(v.discovered || v.attackdate || v.published || '');
      if (isNaN(date) || date < since) return;
      const name = v.group || v.group_name || 'desconocido';
      if (!groups[name]) groups[name] = { count: 0, geo: {}, sectors: {}, last: 0, first: Infinity };
      const g = groups[name];
      g.count++;
      const cc = String(v.country || '').toUpperCase();
      if (/^[A-Z]{2}$/.test(cc)) g.geo[cc] = (g.geo[cc] || 0) + 1;
      const sector = v.activity || v.sector;
      if (sector && !/not found/i.test(sector)) g.sectors[sector] = (g.sectors[sector] || 0) + 1;
      g.last = Math.max(g.last, date);
      g.first = Math.min(g.first, date);
    });
    const items = Object.keys(groups).map((name) => {
      const g = groups[name];
      const geo = Object.keys(g.geo).map((cc) => ({ cc, count: g.geo[cc] })).sort((a, b) => b.count - a.count);
      const sectors = Object.keys(g.sectors).sort((a, b) => g.sectors[b] - g.sectors[a]).slice(0, 3);
      return {
        id: 'ransomware:' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        kind: 'infra',
        title: `Ransomware ${name}: ${g.count} ${g.count === 1 ? 'víctima publicada' : 'víctimas publicadas'}`,
        summary: `Publicaciones del grupo ${name} en su sitio de filtración en los últimos ${ctx.limits.ransomwareDays} días.` +
          (geo.length ? ` Países: ${geo.slice(0, 5).map((x) => x.cc + ' (' + x.count + ')').join(', ')}.` : '') +
          (sectors.length ? ` Sectores: ${sectors.join(', ')}.` : ''),
        url: 'https://www.ransomware.live/group/' + encodeURIComponent(name),
        published: new Date(g.first).toISOString(),
        updated: new Date(g.last).toISOString(),
        count: g.count,
        geo,
        tags: ['ransomware'],
        sources: ['ransomware-live']
      };
    });
    ctx.log(`ransomware-live: ${items.length} grupos activos`);
    return items;
  }
};
