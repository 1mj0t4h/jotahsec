/* jotahsec · radar · lector mínimo de RSS 2.0 / Atom (sin dependencias).
   Código bajo licencia MIT (ver LICENSE). */
'use strict';

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };

function decode(s) {
  return String(s || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => (ENTITIES[n.toLowerCase()] != null ? ENTITIES[n.toLowerCase()] : m));
}

function stripTags(s) {
  // Se decodifica dos veces: muchos feeds escapan el HTML de la descripción.
  return decode(decode(s).replace(/<[^>]*>/g, ' ')).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function tag(block, names) {
  for (const n of names) {
    const m = block.match(new RegExp('<' + n + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + n + '>', 'i'));
    if (m) return m[1];
  }
  return '';
}

function link(block) {
  const alt = block.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/i) ||
    block.match(/<link[^>]*href=["']([^"']+)["'][^>]*rel=["']alternate["']/i);
  if (alt) return decode(alt[1]);
  const href = block.match(/<link[^>]*href=["']([^"']+)["']/i);
  if (href) return decode(href[1]);
  const txt = tag(block, ['link']);
  if (txt) return decode(txt).trim();
  const guid = tag(block, ['guid']);
  return /^https?:/i.test(guid.trim()) ? decode(guid).trim() : '';
}

function parseFeed(xml) {
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  return blocks.map((b) => {
    const date = tag(b, ['pubDate', 'published', 'dc:date', 'updated']);
    const t = Date.parse(decode(date).trim());
    return {
      title: stripTags(tag(b, ['title'])),
      url: link(b),
      published: isNaN(t) ? null : new Date(t).toISOString(),
      summary: stripTags(tag(b, ['description', 'summary', 'content:encoded', 'content'])),
      categories: (b.match(/<category[^>]*>([\s\S]*?)<\/category>/gi) || []).map((c) => stripTags(c))
    };
  }).filter((e) => e.title && /^https?:\/\//i.test(e.url));
}

module.exports = { parseFeed, stripTags };
