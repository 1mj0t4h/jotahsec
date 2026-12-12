/* jotahsec · núcleo del radar de amenazas
   Código bajo licencia MIT (ver LICENSE).

   Lógica compartida entre el recolector (Node, scripts/radar/) y el navegador
   (assets/js/radar.js): normalización de registros, fusión/deduplicación,
   clasificación y priorización. Sin dependencias.

   Forma de un elemento normalizado:

   {
     id: 'CVE-2026-1234' | 'GHSA-xxxx' | 'news:<hash>' | 'c2:<familia>',
     kind: 'vuln' | 'news' | 'infra',
     title, summary, url,
     published, updated, firstSeen,         // ISO 8601
     cves: ['CVE-…'],                       // CVE relacionadas
     vendor, product, ecosystem,
     cwe: ['CWE-79'],
     cvss: { score, version, vector, severity },
     epss: { score, percentile },
     kev: { dateAdded, dueDate, ransomware },
     ssvc: { exploitation, automatable, impact },
     geo: [{ cc, count, label }],           // países relacionados
     tags: ['rce', …],
     mentions: [{ title, url, source }],    // noticias que citan el elemento
     sources: ['cve-list', 'kev', …],
     score: 0-100, level: 'critica' | 'alta' | 'media' | 'baja' | 'info'
   }
*/
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RadarCore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LEVELS = [
    { id: 'critica', label: 'Crítica', min: 80 },
    { id: 'alta', label: 'Alta', min: 60 },
    { id: 'media', label: 'Media', min: 40 },
    { id: 'baja', label: 'Baja', min: 20 },
    { id: 'info', label: 'Info', min: 0 }
  ];

  var KINDS = {
    vuln: 'Vulnerabilidad',
    news: 'Noticia',
    infra: 'Infraestructura'
  };

  // Clasificación por tipo de ataque: CWE + palabras clave.
  var TAGS = [
    { id: 'rce', label: 'Ejecución remota', cwe: [94, 95, 77, 78, 502, 1336], re: /remote code execution|\brce\b|arbitrary code|command injection|code injection|execute arbitrary/i },
    { id: 'sqli', label: 'Inyección SQL', cwe: [89, 564], re: /sql injection|\bsqli\b/i },
    { id: 'xss', label: 'XSS', cwe: [79, 80], re: /cross[- ]site scripting|\bxss\b/i },
    { id: 'auth', label: 'Bypass de autenticación', cwe: [287, 288, 290, 294, 306, 307, 798, 862, 863, 639], re: /authentication bypass|bypass authentication|missing authorization|improper authori[sz]ation|hard-?coded (credential|password)|unauthenticated access/i },
    { id: 'privesc', label: 'Escalada de privilegios', cwe: [269, 250, 266, 274], re: /privilege escalation|escalate privileges|elevation of privilege/i },
    { id: 'memory', label: 'Corrupción de memoria', cwe: [119, 120, 121, 122, 125, 416, 415, 787, 476, 190, 843], re: /buffer overflow|use[- ]after[- ]free|out[- ]of[- ]bounds|heap overflow|memory corruption|type confusion|double free/i },
    { id: 'traversal', label: 'Path traversal', cwe: [22, 23, 35, 36, 73], re: /path traversal|directory traversal/i },
    { id: 'ssrf', label: 'SSRF', cwe: [918], re: /server[- ]side request forgery|\bssrf\b/i },
    { id: 'deserial', label: 'Deserialización', cwe: [502], re: /deserializ/i },
    { id: 'upload', label: 'Subida de archivos', cwe: [434], re: /unrestricted (file )?upload|arbitrary file upload/i },
    { id: 'csrf', label: 'CSRF', cwe: [352], re: /cross[- ]site request forgery|\bcsrf\b/i },
    { id: 'info', label: 'Fuga de información', cwe: [200, 201, 209, 532, 538], re: /information disclosure|sensitive information|exposure of sensitive/i },
    { id: 'dos', label: 'Denegación de servicio', cwe: [400, 770, 674, 835, 1333], re: /denial of service|\bdos\b|resource exhaustion/i },
    { id: 'ransomware', label: 'Ransomware', cwe: [], re: /ransomware/i },
    { id: 'zeroday', label: 'Día cero', cwe: [], re: /zero[- ]day|0-day/i },
    { id: 'apt', label: 'APT / actor estatal', cwe: [], re: /\bapt ?\d+|state[- ]sponsored|nation[- ]state|threat actor/i },
    { id: 'malware', label: 'Malware', cwe: [], re: /malware|botnet|trojan|backdoor|infostealer|stealer|loader|\bc2\b|command[- ]and[- ]control/i },
    { id: 'phishing', label: 'Phishing', cwe: [], re: /phishing|smishing|credential harvest/i },
    { id: 'breach', label: 'Brecha de datos', cwe: [], re: /data breach|leak(ed)? data|exposed records|stolen data/i },
    { id: 'supply', label: 'Cadena de suministro', cwe: [], re: /supply[- ]chain|malicious package|typosquat/i }
  ];

  var TAG_LABELS = {};
  TAGS.forEach(function (t) { TAG_LABELS[t.id] = t.label; });

  var SEVERITY_BASE = { critical: 9.5, high: 7.8, medium: 5.5, moderate: 5.5, low: 3, none: 0 };

  function severityFromScore(s) {
    if (s == null) return null;
    if (s >= 9) return 'critical';
    if (s >= 7) return 'high';
    if (s >= 4) return 'medium';
    if (s > 0) return 'low';
    return 'none';
  }

  function levelFor(score) {
    for (var i = 0; i < LEVELS.length; i++) if (score >= LEVELS[i].min) return LEVELS[i].id;
    return 'info';
  }

  function hoursSince(iso, now) {
    if (!iso) return Infinity;
    var t = Date.parse(iso);
    return isNaN(t) ? Infinity : (now - t) / 36e5;
  }

  function uniq(list) {
    var seen = {};
    var out = [];
    (list || []).forEach(function (v) {
      if (v == null || v === '') return;
      var k = typeof v === 'string' ? v : JSON.stringify(v);
      if (!seen[k]) { seen[k] = true; out.push(v); }
    });
    return out;
  }

  var CVE_RE = /CVE-\d{4}-\d{4,7}/gi;

  function findCves(text) {
    return uniq(String(text || '').match(CVE_RE) || []).map(function (c) { return c.toUpperCase(); });
  }

  function clip(text, max) {
    text = String(text || '').replace(/\s+/g, ' ').trim();
    return text.length > max ? text.slice(0, max - 1).trim() + '…' : text;
  }

  /* ---------- CVE JSON 5.x (CVE Program) ---------- */

  function pickMetric(metrics) {
    var order = ['cvssV4_0', 'cvssV3_1', 'cvssV3_0', 'cvssV2_0'];
    for (var o = 0; o < order.length; o++) {
      for (var i = 0; i < (metrics || []).length; i++) {
        var m = metrics[i][order[o]];
        if (m && typeof m.baseScore === 'number') {
          return {
            score: m.baseScore,
            version: m.version || order[o].replace('cvssV', '').replace('_', '.'),
            vector: m.vectorString || null,
            severity: (m.baseSeverity || severityFromScore(m.baseScore) || '').toLowerCase() || null
          };
        }
      }
    }
    return null;
  }

  function readSsvc(metrics) {
    for (var i = 0; i < (metrics || []).length; i++) {
      var other = metrics[i].other;
      if (!other || other.type !== 'ssvc' || !other.content) continue;
      var res = {};
      (other.content.options || []).forEach(function (opt) {
        Object.keys(opt).forEach(function (k) {
          var key = k.toLowerCase().replace(/\s+/g, '');
          var val = String(opt[k]).toLowerCase();
          if (key === 'exploitation') res.exploitation = val;
          else if (key === 'automatable') res.automatable = val;
          else if (key === 'technicalimpact') res.impact = val;
        });
      });
      return res;
    }
    return null;
  }

  function readKevFromAdp(metrics) {
    for (var i = 0; i < (metrics || []).length; i++) {
      var other = metrics[i].other;
      if (other && other.type === 'kev' && other.content) {
        return { dateAdded: other.content.dateAdded || null, dueDate: null, ransomware: false };
      }
    }
    return null;
  }

  function parseCveRecord(rec) {
    if (!rec || !rec.cveMetadata) return null;
    var meta = rec.cveMetadata;
    if (meta.state && meta.state !== 'PUBLISHED') return null;
    var cna = (rec.containers && rec.containers.cna) || {};
    var adps = (rec.containers && rec.containers.adp) || [];

    var desc = '';
    (cna.descriptions || []).some(function (d) {
      if (/^en/i.test(d.lang || '')) { desc = d.value; return true; }
      return false;
    });
    if (!desc && cna.descriptions && cna.descriptions[0]) desc = cna.descriptions[0].value;

    var cvss = pickMetric(cna.metrics);
    var ssvc = null;
    var kev = null;
    adps.forEach(function (adp) {
      if (!cvss) cvss = pickMetric(adp.metrics);
      ssvc = ssvc || readSsvc(adp.metrics);
      kev = kev || readKevFromAdp(adp.metrics);
    });

    var cwe = [];
    (cna.problemTypes || []).forEach(function (pt) {
      (pt.descriptions || []).forEach(function (d) { if (d.cweId) cwe.push(d.cweId); });
    });
    adps.forEach(function (adp) {
      (adp.problemTypes || []).forEach(function (pt) {
        (pt.descriptions || []).forEach(function (d) { if (d.cweId) cwe.push(d.cweId); });
      });
    });

    var aff = (cna.affected || [])[0] || {};
    var vendor = aff.vendor && !/^n\/?a$/i.test(aff.vendor) ? aff.vendor : null;
    var product = aff.product && !/^n\/?a$/i.test(aff.product) ? aff.product : null;

    var title = cna.title || [vendor, product].filter(Boolean).join(' ') || meta.cveId;

    return {
      id: meta.cveId,
      kind: 'vuln',
      title: clip(title, 160),
      summary: clip(desc, 600),
      url: 'https://www.cve.org/CVERecord?id=' + meta.cveId,
      published: meta.datePublished || null,
      updated: meta.dateUpdated || null,
      cves: [meta.cveId],
      vendor: vendor,
      product: product,
      cwe: uniq(cwe),
      cvss: cvss,
      ssvc: ssvc,
      kev: kev,
      references: uniq((cna.references || []).slice(0, 8).map(function (r) { return r.url; })),
      sources: ['cve-list']
    };
  }

  /* ---------- Fusión / deduplicación ---------- */

  function newer(a, b) {
    if (!a) return b;
    if (!b) return a;
    return Date.parse(a) >= Date.parse(b) ? a : b;
  }

  function older(a, b) {
    if (!a) return b;
    if (!b) return a;
    return Date.parse(a) <= Date.parse(b) ? a : b;
  }

  function better(a, b) {
    // Prefiere la métrica con versión CVSS más reciente.
    if (!a) return b;
    if (!b) return a;
    return parseFloat(b.version || 0) > parseFloat(a.version || 0) ? b : a;
  }

  function mergeGeo(a, b) {
    var map = {};
    (a || []).concat(b || []).forEach(function (g) {
      if (!g || !g.cc) return;
      if (!map[g.cc]) map[g.cc] = { cc: g.cc, count: 0, label: g.label || null };
      map[g.cc].count += g.count || 1;
    });
    return Object.keys(map).map(function (k) { return map[k]; });
  }

  function mergeMentions(a, b) {
    var seen = {};
    return (a || []).concat(b || []).filter(function (m) {
      if (!m || !m.url || seen[m.url]) return false;
      seen[m.url] = true;
      return true;
    }).slice(0, 12);
  }

  function merge(a, b) {
    if (!a) return b;
    if (!b) return a;
    var out = {};
    Object.keys(a).forEach(function (k) { out[k] = a[k]; });
    Object.keys(b).forEach(function (k) { if (out[k] == null || out[k] === '') out[k] = b[k]; });
    // Títulos de CNA suelen ser mejores que "Vendor Product"; los del catálogo
    // de explotadas, más descriptivos que el ID. Se queda el más largo razonable.
    if (b.title && (!a.title || a.title === a.id)) out.title = b.title;
    if (b.summary && (!a.summary || b.summary.length > a.summary.length + 40)) out.summary = b.summary;
    out.published = older(a.published, b.published);
    out.updated = newer(a.updated, b.updated);
    out.firstSeen = older(a.firstSeen, b.firstSeen);
    out.cvss = better(a.cvss, b.cvss);
    out.epss = b.epss || a.epss || null;
    out.kev = a.kev || b.kev ? {
      dateAdded: (a.kev && a.kev.dateAdded) || (b.kev && b.kev.dateAdded) || null,
      dueDate: (a.kev && a.kev.dueDate) || (b.kev && b.kev.dueDate) || null,
      ransomware: !!((a.kev && a.kev.ransomware) || (b.kev && b.kev.ransomware))
    } : null;
    out.ssvc = a.ssvc || b.ssvc || null;
    out.cves = uniq((a.cves || []).concat(b.cves || []));
    out.cwe = uniq((a.cwe || []).concat(b.cwe || []));
    out.tags = uniq((a.tags || []).concat(b.tags || []));
    out.references = uniq((a.references || []).concat(b.references || [])).slice(0, 10);
    out.sources = uniq((a.sources || []).concat(b.sources || []));
    out.geo = mergeGeo(a.geo, b.geo);
    out.mentions = mergeMentions(a.mentions, b.mentions);
    out.ghsa = uniq((a.ghsa || []).concat(b.ghsa || []));
    return out;
  }

  function dedupe(items) {
    var map = {};
    var order = [];
    // Alias: un aviso GHSA con CVE se fusiona en la CVE.
    items.forEach(function (it) {
      if (!it || !it.id) return;
      var key = it.kind === 'vuln' && it.cves && it.cves[0] ? it.cves[0] : it.id;
      if (!map[key]) { order.push(key); map[key] = Object.assign({}, it, { id: key }); }
      else map[key] = merge(map[key], it);
    });
    return order.map(function (k) { return map[k]; });
  }

  /* ---------- Clasificación y prioridad ---------- */

  function classify(item) {
    var text = [item.title, item.summary].join(' ');
    var cweNums = (item.cwe || []).map(function (c) { return parseInt(String(c).replace(/\D/g, ''), 10); });
    var tags = (item.tags || []).slice();
    TAGS.forEach(function (t) {
      var byCwe = t.cwe.some(function (n) { return cweNums.indexOf(n) > -1; });
      if (byCwe || t.re.test(text)) tags.push(t.id);
    });
    if (item.kev && item.kev.ransomware) tags.push('ransomware');
    item.tags = uniq(tags);
    item.exploited = !!(item.kev || (item.ssvc && item.ssvc.exploitation === 'active'));
    return item;
  }

  /* Puntuación 0-100. Pesa más lo que se explota hoy que el CVSS teórico:
     - Gravedad CVSS (hasta 55)
     - Explotación activa confirmada (+25) o PoC pública (+8)
     - Uso en ransomware (+5), automatizable (+4), impacto total (+3)
     - EPSS: probabilidad de explotación en 30 días (hasta +10)
     - Novedad (hasta +5) y eco en noticias (hasta +6) */
  function score(item, now) {
    now = now || Date.now();
    var s = 0;
    var reasons = [];

    if (item.kind === 'vuln') {
      var base = item.cvss && typeof item.cvss.score === 'number'
        ? item.cvss.score
        : (item.cvss && SEVERITY_BASE[item.cvss.severity]) != null ? SEVERITY_BASE[item.cvss.severity] : 4.5;
      s += base * 5.5;
      if (item.cvss) reasons.push('CVSS ' + base);

      if (item.kev) { s += 25; reasons.push('Explotación activa confirmada'); }
      else if (item.ssvc && item.ssvc.exploitation === 'active') { s += 22; reasons.push('Explotación activa (SSVC)'); }
      else if (item.ssvc && item.ssvc.exploitation === 'poc') { s += 8; reasons.push('Prueba de concepto pública'); }

      if (item.kev && item.kev.ransomware) { s += 5; reasons.push('Usada en ransomware'); }
      if (item.ssvc && item.ssvc.automatable === 'yes') { s += 4; reasons.push('Automatizable'); }
      if (item.ssvc && item.ssvc.impact === 'total') s += 3;

      if (item.epss && typeof item.epss.score === 'number') {
        s += Math.min(10, item.epss.score * 25);
        if (item.epss.score >= 0.1) reasons.push('EPSS ' + Math.round(item.epss.score * 100) + '%');
      }
    } else if (item.kind === 'news') {
      s = 30;
      var t = item.tags || [];
      if (t.indexOf('zeroday') > -1) s += 20;
      if (t.indexOf('ransomware') > -1) s += 12;
      if (t.indexOf('rce') > -1) s += 8;
      if (t.indexOf('apt') > -1) s += 8;
      if (t.indexOf('breach') > -1) s += 6;
      if (t.indexOf('supply') > -1) s += 6;
      if (/actively exploited|exploited in the wild|under (active )?attack|mass exploitation/i.test(item.title + ' ' + item.summary)) {
        s += 15; reasons.push('Explotación reportada');
      }
      if ((item.cves || []).length) s += 4;
    } else if (item.kind === 'infra') {
      s = 35 + Math.min(20, (item.count || 0) / 2);
      reasons.push((item.count || 0) + ' servidores activos');
    }

    var h = hoursSince(item.firstSeen || item.published, now);
    if (h < 6) s += 5; else if (h < 24) s += 3; else if (h < 72) s += 1;

    var m = (item.mentions || []).length;
    if (m) { s += Math.min(6, m * 3); reasons.push(m + (m === 1 ? ' noticia' : ' noticias')); }

    item.score = Math.max(0, Math.min(100, Math.round(s)));
    item.level = levelFor(item.score);
    item.reasons = reasons;
    return item;
  }

  function processItems(items, now) {
    return dedupe(items).map(function (it) { return score(classify(it), now); });
  }

  function sortItems(items) {
    return items.slice().sort(function (a, b) {
      return (b.score - a.score) || (Date.parse(b.firstSeen || b.published || 0) - Date.parse(a.firstSeen || a.published || 0));
    });
  }

  return {
    LEVELS: LEVELS,
    KINDS: KINDS,
    TAGS: TAGS,
    TAG_LABELS: TAG_LABELS,
    severityFromScore: severityFromScore,
    levelFor: levelFor,
    findCves: findCves,
    clip: clip,
    uniq: uniq,
    hoursSince: hoursSince,
    parseCveRecord: parseCveRecord,
    merge: merge,
    dedupe: dedupe,
    classify: classify,
    score: score,
    processItems: processItems,
    sortItems: sortItems
  };
});
