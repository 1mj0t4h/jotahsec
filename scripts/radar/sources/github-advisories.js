/* jotahsec · radar · fuente: GitHub Advisory Database (avisos revisados).
   Código bajo licencia MIT (ver LICENSE).

   Vulnerabilidades en paquetes de código abierto (npm, PyPI, Maven, Go…).
   En GitHub Actions usa GITHUB_TOKEN para un límite de peticiones mayor. */
'use strict';

const core = require('../../../assets/js/radar-core.js');

module.exports = {
  id: 'github-advisories',
  name: 'GitHub Advisory Database',
  kind: 'vuln',
  home: 'https://github.com/advisories',
  async collect(ctx) {
    const headers = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    if (ctx.env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + ctx.env.GITHUB_TOKEN;
    const since = ctx.since.toISOString().slice(0, 10);
    const items = [];
    for (let page = 1; page <= 3; page++) {
      const url = `https://api.github.com/advisories?type=reviewed&sort=published&direction=desc&per_page=100&page=${page}&published=%3E%3D${since}`;
      const list = await ctx.fetchJson(url, { headers });
      list.forEach((a) => {
        const pkgs = (a.vulnerabilities || []).map((v) => v.package).filter(Boolean);
        const pkg = pkgs[0] || {};
        const score = a.cvss_severities && a.cvss_severities.cvss_v4 && a.cvss_severities.cvss_v4.score
          ? { score: a.cvss_severities.cvss_v4.score, version: '4.0', vector: a.cvss_severities.cvss_v4.vector_string }
          : a.cvss && a.cvss.score
            ? { score: a.cvss.score, version: '3.1', vector: a.cvss.vector_string }
            : null;
        const cvss = score
          ? Object.assign(score, { severity: core.severityFromScore(score.score) })
          : a.severity ? { score: null, version: null, vector: null, severity: a.severity === 'moderate' ? 'medium' : a.severity } : null;
        const epss = Array.isArray(a.epss) && a.epss[0] && a.epss[0].percentage != null
          ? { score: Number(a.epss[0].percentage), percentile: Number(a.epss[0].percentile) }
          : null;
        items.push({
          id: a.cve_id || a.ghsa_id,
          kind: 'vuln',
          title: core.clip(a.summary || a.ghsa_id, 160),
          summary: core.clip(a.description || a.summary || '', 600),
          url: a.html_url,
          published: a.published_at,
          updated: a.updated_at,
          cves: a.cve_id ? [a.cve_id] : [],
          ghsa: [a.ghsa_id],
          vendor: pkg.ecosystem || null,
          product: pkg.name || null,
          ecosystem: pkg.ecosystem || null,
          cwe: (a.cwes || []).map((c) => c.cwe_id),
          cvss,
          epss,
          sources: ['github-advisories']
        });
      });
      if (list.length < 100) break;
    }
    ctx.log(`github-advisories: ${items.length} avisos`);
    return items;
  }
};
