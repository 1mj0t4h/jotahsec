/* jotahsec · radar · utilidades HTTP (fetch nativo de Node 18+).
   Código bajo licencia MIT (ver LICENSE). */
'use strict';

const UA = 'jotahsec-radar/1.0 (+https://github.com/1mj0t4h/jotahsec)';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function request(url, opts = {}) {
  const { timeout = 25000, retries = 2, headers = {}, accept } = opts;
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeout);
    try {
      const res = await fetch(url, {
        headers: Object.assign({ 'User-Agent': UA, Accept: accept || '*/*' }, headers),
        signal: ctrl.signal,
        redirect: 'follow'
      });
      if (res.status === 429 || res.status >= 500) {
        throw Object.assign(new Error('HTTP ' + res.status), { retryable: true });
      }
      if (!res.ok) throw new Error('HTTP ' + res.status + ' en ' + url);
      return res;
    } catch (err) {
      lastErr = err.name === 'AbortError' ? new Error('Tiempo de espera agotado: ' + url) : err;
      if (attempt < retries && (err.retryable || err.name === 'AbortError' || err.cause)) {
        await sleep(1500 * (attempt + 1));
        continue;
      }
      throw lastErr;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr;
}

async function fetchJson(url, opts = {}) {
  const res = await request(url, Object.assign({ accept: 'application/json' }, opts));
  return res.json();
}

async function fetchText(url, opts = {}) {
  const res = await request(url, opts);
  return res.text();
}

/* Ejecuta tareas con concurrencia limitada. */
async function pool(items, limit, fn) {
  const out = new Array(items.length);
  let i = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      try { out[idx] = await fn(items[idx], idx); } catch (e) { out[idx] = null; }
    }
  });
  await Promise.all(workers);
  return out;
}

module.exports = { fetchJson, fetchText, pool, sleep, UA };
