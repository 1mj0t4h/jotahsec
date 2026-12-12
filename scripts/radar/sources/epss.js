/* jotahsec · radar · enriquecimiento: EPSS (FIRST).
   Código bajo licencia MIT (ver LICENSE).

   Probabilidad estimada de que una CVE se explote en los próximos 30 días. */
'use strict';

module.exports = {
  id: 'epss',
  name: 'EPSS (FIRST)',
  kind: 'enrich',
  home: 'https://www.first.org/epss/',
  async enrich(items, ctx) {
    const ids = [...new Set(items.filter((i) => i.kind === 'vuln' && /^CVE-/.test(i.id)).map((i) => i.id))];
    const scores = {};
    const batches = [];
    for (let i = 0; i < ids.length; i += 100) batches.push(ids.slice(i, i + 100));
    await ctx.pool(batches, 3, async (batch) => {
      const data = await ctx.fetchJson('https://api.first.org/data/v1/epss?cve=' + batch.join(','));
      (data.data || []).forEach((d) => { scores[d.cve] = { score: Number(d.epss), percentile: Number(d.percentile) }; });
    });
    let n = 0;
    items.forEach((it) => { if (scores[it.id]) { it.epss = scores[it.id]; n++; } });
    ctx.log(`epss: ${n} de ${ids.length} CVE con puntuación`);
    if (ids.length && !n) throw new Error('EPSS no devolvió datos');
    return n;
  }
};
