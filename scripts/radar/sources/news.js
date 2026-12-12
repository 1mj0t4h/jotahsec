/* jotahsec · radar · fuentes de noticias (una por feed de feeds.json).
   Código bajo licencia MIT (ver LICENSE).

   Cada noticia se clasifica, se le detectan CVE citadas y países mencionados
   (para el mapa). Las CVE citadas suman "eco mediático" a su vulnerabilidad. */
'use strict';

const crypto = require('crypto');
const core = require('../../../assets/js/radar-core.js');
const { parseFeed } = require('../lib/feed.js');
const { detectCountries } = require('../lib/geo.js');
const { feeds } = require('../feeds.json');

function normUrl(u) {
  try {
    const url = new URL(u);
    url.hash = '';
    [...url.searchParams.keys()].forEach((k) => { if (/^utm_|^ref$|^source$/i.test(k)) url.searchParams.delete(k); });
    return url.toString().replace(/\/$/, '');
  } catch (e) { return u; }
}

function hash(s) {
  return crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);
}

function makeSource(feed) {
  return {
    id: feed.id,
    name: feed.name,
    kind: 'news',
    home: feed.home,
    async collect(ctx) {
      const xml = await ctx.fetchText(feed.url, { accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml', timeout: 20000 });
      const since = ctx.now - ctx.limits.newsHours * 36e5;
      const entries = parseFeed(xml).filter((e) => !e.published || Date.parse(e.published) >= since);
      return entries.slice(0, 40).map((e) => {
        const text = e.title + ' ' + e.summary;
        const url = normUrl(e.url);
        return {
          // Mismo titular en dos medios = misma historia (deduplicado por título).
          id: 'news:' + hash(e.title.toLowerCase().replace(/[^a-z0-9áéíóúñ]+/g, ' ').trim()),
          kind: 'news',
          title: core.clip(e.title, 200),
          summary: core.clip(e.summary, 400),
          url,
          published: e.published,
          cves: core.findCves(text),
          geo: detectCountries(e.title + ' ' + e.summary.slice(0, 300)),
          mentions: [{ title: e.title, url, source: feed.name }],
          sources: [feed.id]
        };
      });
    }
  };
}

module.exports = feeds.map(makeSource);
