/* jotahsec · radar · fuente: catálogo de vulnerabilidades explotadas (CISA KEV).
   Código bajo licencia MIT (ver LICENSE).

   Se usa la réplica oficial en GitHub (cisagov/kev-data) y, si falla, el
   archivo publicado en cisa.gov. Se incluyen las altas recientes. */
'use strict';

const URLS = [
  'https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json',
  'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json'
];

module.exports = {
  id: 'kev',
  name: 'CISA KEV (explotadas)',
  kind: 'vuln',
  home: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog',
  async collect(ctx) {
    let data;
    let lastErr;
    for (const url of URLS) {
      try { data = await ctx.fetchJson(url, { timeout: 45000 }); break; } catch (e) { lastErr = e; }
    }
    if (!data) throw lastErr;

    const since = Date.now() - ctx.limits.kevDays * 864e5;
    const items = (data.vulnerabilities || [])
      .filter((v) => Date.parse(v.dateAdded) >= since)
      .map((v) => ({
        id: v.cveID,
        kind: 'vuln',
        title: v.vulnerabilityName || v.cveID,
        summary: v.shortDescription || '',
        url: 'https://www.cve.org/CVERecord?id=' + v.cveID,
        published: new Date(v.dateAdded + 'T00:00:00Z').toISOString(),
        cves: [v.cveID],
        vendor: v.vendorProject || null,
        product: v.product || null,
        cwe: v.cwes || [],
        kev: {
          dateAdded: v.dateAdded,
          dueDate: v.dueDate || null,
          ransomware: String(v.knownRansomwareCampaignUse || '').toLowerCase() === 'known'
        },
        action: v.requiredAction || null,
        sources: ['kev']
      }));
    ctx.log(`kev: catálogo ${data.catalogVersion || '?'} (${data.count || '?'}), ${items.length} altas en ${ctx.limits.kevDays} días`);
    return items;
  }
};
