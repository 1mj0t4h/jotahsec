/* jotahsec · radar · fuente: NVD (API 2.0).
   Código bajo licencia MIT (ver LICENSE).

   Aporta las CVE modificadas en la ventana con la métrica CVSS de NIST. Sin
   clave la API limita a 5 peticiones cada 30 s; con NVD_API_KEY (secreto del
   repositorio) el límite sube. */
'use strict';

const core = require('../../../assets/js/radar-core.js');

const API = 'https://services.nvd.nist.gov/rest/json/cves/2.0';

function metric(m) {
  const order = ['cvssMetricV40', 'cvssMetricV31', 'cvssMetricV30', 'cvssMetricV2'];
  for (const k of order) {
    const list = (m && m[k]) || [];
    const pick = list.find((x) => x.type === 'Primary') || list[0];
    if (pick && pick.cvssData) {
      return {
        score: pick.cvssData.baseScore,
        version: pick.cvssData.version,
        vector: pick.cvssData.vectorString || null,
        severity: String(pick.cvssData.baseSeverity || pick.baseSeverity || core.severityFromScore(pick.cvssData.baseScore) || '').toLowerCase() || null
      };
    }
  }
  return null;
}

module.exports = {
  id: 'nvd',
  name: 'NVD (NIST)',
  kind: 'vuln',
  home: 'https://nvd.nist.gov/',
  async collect(ctx) {
    const end = new Date(ctx.now);
    const start = new Date(Math.max(ctx.since.getTime(), ctx.now - 119 * 864e5));
    const fmt = (d) => d.toISOString().replace('Z', '+00:00');
    const headers = ctx.env.NVD_API_KEY ? { apiKey: ctx.env.NVD_API_KEY } : {};
    const url = `${API}?pubStartDate=${encodeURIComponent(fmt(start))}&pubEndDate=${encodeURIComponent(fmt(end))}&resultsPerPage=2000`;
    const data = await ctx.fetchJson(url, { headers, timeout: 60000, retries: 2 });
    const items = (data.vulnerabilities || []).map(({ cve }) => {
      const en = (cve.descriptions || []).find((d) => d.lang === 'en');
      const cwe = [];
      (cve.weaknesses || []).forEach((w) => (w.description || []).forEach((d) => { if (/^CWE-\d+$/.test(d.value)) cwe.push(d.value); }));
      const item = {
        id: cve.id,
        kind: 'vuln',
        title: cve.id,
        summary: core.clip(en ? en.value : '', 600),
        url: 'https://nvd.nist.gov/vuln/detail/' + cve.id,
        published: cve.published ? cve.published + (cve.published.endsWith('Z') ? '' : 'Z') : null,
        updated: cve.lastModified ? cve.lastModified + (cve.lastModified.endsWith('Z') ? '' : 'Z') : null,
        cves: [cve.id],
        cwe,
        cvss: metric(cve.metrics),
        sources: ['nvd']
      };
      if (cve.cisaExploitAdd) {
        item.kev = { dateAdded: cve.cisaExploitAdd, dueDate: cve.cisaActionDue || null, ransomware: false };
      }
      return item;
    }).filter((it) => it.summary && !/^\*\* ?REJECT/i.test(it.summary));
    ctx.log(`nvd: ${items.length} CVE publicadas en la ventana`);
    return items;
  }
};
