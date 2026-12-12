#!/usr/bin/env node
/* jotahsec · radar · recolector.
   Código bajo licencia MIT (ver LICENSE).

   Consulta todas las fuentes, normaliza, deduplica, enriquece, clasifica y
   prioriza, y escribe un único JSON que consume el panel (assets/js/radar.js).

   Uso:
     node scripts/radar/collect.js [--out data/radar/radar.json]
                                   [--previous radar-anterior.json]
                                   [--hours 48] [--only kev,cve-list]

   Variables de entorno opcionales: GITHUB_TOKEN, NVD_API_KEY. Requiere Node 18+. */
'use strict';

const fs = require('fs');
const path = require('path');
const core = require('../../assets/js/radar-core.js');
const http = require('./lib/http.js');
const { collectors, enrichers } = require('./sources/index.js');
const cveList = require('./sources/cve-list.js');

const LIMITS = {
  cveRecords: 700,       // registros de CVE descargados por ejecución
  kevDays: 30,           // altas del catálogo de explotadas que se muestran
  newsHours: 72,         // antigüedad máxima de noticias
  ransomwareDays: 7,
  retentionDays: 7,      // cuánto se conserva un elemento ya visto
  maxVulns: 600,
  maxNews: 200,
  mentionLookups: 40,    // CVE citadas en noticias que se buscan si faltan
  cvssLookups: 150       // vulnerabilidades sin CVSS que se completan
};

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  return i > -1 ? process.argv[i + 1] : def;
}

function readJsonSafe(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return null; }
}

async function run() {
  const started = Date.now();
  const now = started;
  const hours = Number(arg('hours', 48));
  const out = arg('out', 'data/radar/radar.json');
  const only = arg('only', '') ? arg('only').split(',') : null;
  const previous = readJsonSafe(arg('previous', out));

  const ctx = {
    now,
    since: new Date(now - hours * 36e5),
    limits: LIMITS,
    env: process.env,
    fetchJson: http.fetchJson,
    fetchText: http.fetchText,
    pool: http.pool,
    log: (m) => console.log('  · ' + m)
  };

  const status = [];
  let items = [];

  const active = collectors.filter((s) => !only || only.includes(s.id));
  console.log(`Radar: ${active.length} fuentes, ventana ${hours} h`);

  await Promise.all(active.map(async (src) => {
    const t0 = Date.now();
    try {
      const got = await src.collect(ctx);
      items = items.concat(got);
      status.push({ id: src.id, name: src.name, kind: src.kind, home: src.home, ok: true, count: got.length, ms: Date.now() - t0 });
    } catch (err) {
      console.warn(`  ! ${src.id}: ${err.message}`);
      status.push({ id: src.id, name: src.name, kind: src.kind, home: src.home, ok: false, count: 0, ms: Date.now() - t0, error: String(err.message).slice(0, 200) });
    }
  }));

  // Elementos de la ejecución anterior que siguen vigentes.
  const prevById = {};
  const retention = now - LIMITS.retentionDays * 864e5;
  if (previous && Array.isArray(previous.items)) {
    previous.items.forEach((it) => {
      prevById[it.id] = it;
      const last = Math.max(Date.parse(it.updated || 0) || 0, Date.parse(it.firstSeen || 0) || 0, Date.parse(it.published || 0) || 0);
      const keep = last >= retention || (it.kev && Date.parse(it.kev.dateAdded) >= now - LIMITS.kevDays * 864e5);
      // Las fuentes que fallaron conservan lo que ya tenían.
      if (keep) items.push(Object.assign({}, it, { mentions: it.kind === 'news' ? it.mentions : [] }));
    });
  }

  items = core.dedupe(items);

  // Noticias → menciones en las vulnerabilidades que citan.
  const byId = {};
  items.forEach((it) => { byId[it.id] = it; });
  const missing = new Set();
  items.filter((it) => it.kind === 'news').forEach((n) => {
    (n.cves || []).forEach((cve) => {
      const v = byId[cve];
      const mention = { title: n.title, url: n.url, source: (n.mentions && n.mentions[0] && n.mentions[0].source) || '' };
      if (v) v.mentions = core.merge({ mentions: v.mentions }, { mentions: [mention] }).mentions;
      else missing.add(cve);
    });
  });

  // Se completan con su registro oficial: CVE citadas en noticias que no
  // estaban en la ventana y vulnerabilidades sin CVSS (p. ej. altas de KEV).
  if (!only || only.includes('cve-list')) {
    const noCvss = items.filter((it) => it.kind === 'vuln' && /^CVE-/.test(it.id) && !it.cvss && !(prevById[it.id] && prevById[it.id].cvss));
    items.forEach((it) => { if (it.kind === 'vuln' && !it.cvss && prevById[it.id] && prevById[it.id].cvss) it.cvss = prevById[it.id].cvss; });
    const ids = [...missing].slice(0, LIMITS.mentionLookups).concat(noCvss.slice(0, LIMITS.cvssLookups).map((it) => it.id));
    const recs = await http.pool(ids, 10, (id) => http.fetchJson(cveList.recordUrl(id), { retries: 0, timeout: 12000 }));
    let added = 0;
    recs.forEach((rec) => {
      const v = core.parseCveRecord(rec);
      if (!v) return;
      if (byId[v.id]) {
        byId[v.id] = core.merge(byId[v.id], v);
        return;
      }
      v.mentions = items.filter((n) => n.kind === 'news' && (n.cves || []).includes(v.id))
        .map((n) => ({ title: n.title, url: n.url, source: (n.mentions && n.mentions[0] && n.mentions[0].source) || '' }));
      byId[v.id] = v;
      added++;
    });
    items = Object.keys(byId).map((k) => byId[k]);
    console.log(`  · ${recs.filter(Boolean).length} registros CVE consultados (${added} citadas en noticias)`);
  }

  // Enriquecimiento (EPSS…).
  for (const en of enrichers) {
    if (only && !only.includes(en.id)) continue;
    const t0 = Date.now();
    try {
      const n = await en.enrich(items, ctx);
      status.push({ id: en.id, name: en.name, kind: en.kind, home: en.home, ok: true, count: n, ms: Date.now() - t0 });
    } catch (err) {
      console.warn(`  ! ${en.id}: ${err.message}`);
      // Conserva la EPSS anterior si la fuente falla.
      items.forEach((it) => { if (!it.epss && prevById[it.id] && prevById[it.id].epss) it.epss = prevById[it.id].epss; });
      status.push({ id: en.id, name: en.name, kind: en.kind, home: en.home, ok: false, count: 0, ms: Date.now() - t0, error: String(err.message).slice(0, 200) });
    }
  }

  // Primera vez que el radar vio cada elemento.
  const nowIso = new Date(now).toISOString();
  items.forEach((it) => {
    const prev = prevById[it.id];
    // Sin historial: cuándo pasó a ser relevante (publicación, alta en KEV o
    // actualización con datos de explotación si la publicación es antigua).
    let since = it.published;
    if (it.kev && it.kev.dateAdded && (!since || it.kev.dateAdded > since)) since = new Date(it.kev.dateAdded + 'T00:00:00Z').toISOString();
    else if (since && Date.parse(since) < ctx.since.getTime() && it.updated) since = it.updated;
    it.firstSeen = (prev && prev.firstSeen) || since || nowIso;
    if (Date.parse(it.firstSeen) > now) it.firstSeen = nowIso;
  });

  items = core.processItems(items, now);
  items = core.sortItems(items);

  const vulns = items.filter((i) => i.kind === 'vuln');
  const keepVulns = vulns.filter((v, idx) => idx < LIMITS.maxVulns || v.exploited);
  const news = items.filter((i) => i.kind === 'news').slice(0, LIMITS.maxNews);
  const infra = items.filter((i) => i.kind === 'infra');
  items = core.sortItems(keepVulns.concat(news, infra));

  const payload = {
    schema: 1,
    generatedAt: nowIso,
    windowHours: hours,
    durationMs: Date.now() - started,
    sources: status.sort((a, b) => a.id.localeCompare(b.id)),
    stats: buildStats(items, now),
    items: items.map(slim)
  };

  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(payload));
  const ok = status.filter((s) => s.ok).length;
  console.log(`Listo: ${items.length} elementos (${keepVulns.length} vulns, ${news.length} noticias, ${infra.length} infra), ` +
    `${ok}/${status.length} fuentes OK, ${(fs.statSync(out).size / 1024).toFixed(0)} KB → ${out}`);
  if (!ok) process.exitCode = 1;
}

function slim(it) {
  // Quita campos vacíos para aligerar el JSON.
  const out = {};
  Object.keys(it).forEach((k) => {
    const v = it[k];
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) return;
    out[k] = v;
  });
  return out;
}

function buildStats(items, now) {
  const day = now - 864e5;
  const byLevel = {};
  const byKind = {};
  const geo = {};
  const tags = {};
  const vendors = {};
  core.LEVELS.forEach((l) => { byLevel[l.id] = 0; });
  let new24 = 0;
  let exploited = 0;
  let critical24 = 0;

  // Línea de tiempo: elementos nuevos por hora en las últimas 48 h.
  const hourNow = Math.floor(now / 36e5);
  const timeline = Array.from({ length: 48 }, (_, i) => ({ t: new Date((hourNow - 47 + i) * 36e5).toISOString(), n: 0, c: 0 }));

  items.forEach((it) => {
    byLevel[it.level]++;
    byKind[it.kind] = (byKind[it.kind] || 0) + 1;
    const seen = Date.parse(it.firstSeen || it.published || 0);
    if (seen >= day) {
      new24++;
      if (it.level === 'critica') critical24++;
    }
    if (it.exploited) exploited++;
    const h = hourNow - Math.floor(seen / 36e5);
    if (h >= 0 && h < 48) {
      timeline[47 - h].n++;
      if (it.level === 'critica' || it.level === 'alta') timeline[47 - h].c++;
    }
    (it.geo || []).forEach((g) => {
      if (!geo[g.cc]) geo[g.cc] = { vuln: 0, news: 0, infra: 0, total: 0 };
      geo[g.cc][it.kind] += g.count || 1;
      geo[g.cc].total += g.count || 1;
    });
    (it.tags || []).forEach((t) => { tags[t] = (tags[t] || 0) + 1; });
    if (it.kind === 'vuln' && it.vendor) vendors[it.vendor] = (vendors[it.vendor] || 0) + 1;
  });

  const top = (obj, n) => Object.keys(obj).sort((a, b) => obj[b] - obj[a]).slice(0, n).map((k) => ({ id: k, n: obj[k] }));

  return { total: items.length, new24, critical24, exploited, byLevel, byKind, geo, timeline, tags: top(tags, 12), vendors: top(vendors, 10) };
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
