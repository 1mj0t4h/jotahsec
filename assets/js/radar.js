/* jotahsec · panel del radar de amenazas
   Código bajo licencia MIT (ver LICENSE).

   Lee el JSON que genera scripts/radar/collect.js (vía GitHub Actions), lo
   vuelve a leer cada minuto y, entre ejecuciones, detecta CVE recién
   publicadas directamente desde el navegador.

   Todo el texto de las fuentes se trata como no confiable: se inserta con
   textContent y solo se enlazan URL http(s). */
(function () {
  'use strict';

  // Enlaces antiguos a artículos (#/seccion/id) → página de guías.
  function redirigirGuia() {
    if (!/^#\/[^/]+\/[^/]+/.test(location.hash)) return false;
    location.replace('conocimiento.html' + location.hash);
    return true;
  }
  if (redirigirGuia()) return;
  window.addEventListener('hashchange', redirigirGuia);

  var CFG = window.RADAR_CONFIG;
  var Core = window.RadarCore;
  var WORLD = window.JotahWorld;
  var SVGNS = 'http://www.w3.org/2000/svg';
  var POR_PAGINA = 25;

  var state = {
    data: null,
    items: [],
    byId: {},
    vivos: {},          // elementos detectados en el navegador
    vistos: null,       // ids ya mostrados (para marcar novedades)
    nuevos: {},         // id → instante en que apareció
    origen: null,
    ultimaCarga: 0,
    error: null,
    deltaVisto: null,
    capa: 'total',
    filtros: { q: '', tipo: '', niveles: {}, explotadas: false, pais: '', tag: '' },
    limite: POR_PAGINA,
    alertas: false,
    sinLeer: 0
  };

  /* ---------- Utilidades ---------- */

  function $(id) { return document.getElementById(id); }

  function h(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === 'text') node.textContent = v;
        else if (k === 'onclick') node.addEventListener('click', v);
        else node.setAttribute(k, v === true ? '' : v);
      });
    }
    (children || []).forEach(function (c) {
      if (c == null) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  }

  function s(tag, attrs) {
    var node = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    return node;
  }

  function safeUrl(u) {
    try {
      var url = new URL(u);
      return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
    } catch (e) { return null; }
  }

  function link(u, text) {
    var href = safeUrl(u);
    if (!href) return h('span', { text: text });
    return h('a', { href: href, target: '_blank', rel: 'noopener noreferrer', text: text });
  }

  var rtf = window.Intl && Intl.RelativeTimeFormat ? new Intl.RelativeTimeFormat('es', { numeric: 'auto' }) : null;
  function hace(iso) {
    var t = Date.parse(iso);
    if (isNaN(t)) return '';
    var sec = Math.round((t - Date.now()) / 1000);
    var abs = Math.abs(sec);
    if (!rtf) return new Date(t).toLocaleString('es');
    if (abs < 60) return rtf.format(Math.min(sec, 0) || 0, 'second');
    if (abs < 3600) return rtf.format(Math.round(sec / 60), 'minute');
    if (abs < 86400) return rtf.format(Math.round(sec / 3600), 'hour');
    return rtf.format(Math.round(sec / 86400), 'day');
  }

  function fecha(iso) {
    var t = Date.parse(iso);
    return isNaN(t) ? '' : new Date(t).toLocaleString('es', { dateStyle: 'medium', timeStyle: 'short' });
  }

  function nivelLabel(id) {
    for (var i = 0; i < Core.LEVELS.length; i++) if (Core.LEVELS[i].id === id) return Core.LEVELS[i].label;
    return id;
  }

  function pais(cc) {
    var c = WORLD.countries[cc];
    return c ? c.n : cc;
  }

  function fuenteNombre(id) {
    var list = (state.data && state.data.sources) || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].name;
    if (id === 'cve-list-live') return 'CVE List (en vivo)';
    return id;
  }

  function nivelRank(id) {
    for (var i = 0; i < Core.LEVELS.length; i++) if (Core.LEVELS[i].id === id) return i;
    return 9;
  }

  /* ---------- Carga de datos ---------- */

  function getJson(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  function cargar() {
    setEstado('cargando');
    var urls = [CFG.remoto, CFG.local].filter(Boolean);
    var i = 0;
    var intentos = [];
    function siguiente() {
      if (i >= urls.length) return Promise.reject(new Error(intentos.join(' · ')));
      var url = urls[i++];
      return getJson(url).then(function (d) {
        if (!d || !Array.isArray(d.items)) throw new Error('formato no válido');
        // Si la copia local es más reciente que la remota (p. ej. en local), gana.
        return { data: d, origen: url };
      }).catch(function (e) {
        intentos.push(url + ': ' + e.message);
        return siguiente();
      });
    }
    return siguiente().then(function (res) {
      if (state.data && Date.parse(res.data.generatedAt) < Date.parse(state.data.generatedAt)) {
        state.ultimaCarga = Date.now();
        setEstado('ok');
        return;
      }
      aplicar(res.data, res.origen);
    }).catch(function (e) {
      state.error = e;
      setEstado('error');
    });
  }

  function aplicar(data, origen) {
    var primera = !state.data;
    state.data = data;
    state.origen = origen;
    state.error = null;
    state.ultimaCarga = Date.now();

    var nuevosIds = [];
    data.items.forEach(function (it) {
      if (state.vistos && !state.vistos[it.id] && !state.vivos[it.id]) nuevosIds.push(it.id);
    });
    if (!state.vistos) state.vistos = {};
    data.items.forEach(function (it) { state.vistos[it.id] = true; });
    nuevosIds.forEach(function (id) { state.nuevos[id] = Date.now(); });

    // Los detectados en vivo que ya trae el recolector se sustituyen.
    Object.keys(state.vivos).forEach(function (id) {
      if (data.items.some(function (it) { return it.id === id; })) delete state.vivos[id];
    });

    reconstruir();
    if (!primera) avisar(nuevosIds.map(function (id) { return state.byId[id]; }));
    setEstado('ok');
  }

  function reconstruir() {
    var list = (state.data ? state.data.items : []).slice();
    Object.keys(state.vivos).forEach(function (id) { list.push(state.vivos[id]); });
    state.items = Core.sortItems(list);
    state.byId = {};
    state.items.forEach(function (it) { state.byId[it.id] = it; });
    render();
  }

  /* ---------- Detección en vivo (navegador) ---------- */

  function vivo() {
    if (!CFG.vivo || !CFG.vivo.activo || !state.data) return;
    getJson(CFG.vivo.delta).then(function (delta) {
      if (state.deltaVisto === delta.fetchTime) return;
      state.deltaVisto = delta.fetchTime;
      var ids = (delta['new'] || []).map(function (c) { return c.cveId; })
        .filter(function (id) { return !state.byId[id]; })
        .slice(0, CFG.vivo.maxPorCiclo);
      return Promise.all(ids.map(function (id) {
        var p = id.split('-');
        var url = CFG.vivo.registro + p[1] + '/' + p[2].slice(0, -3) + 'xxx/' + id + '.json';
        return getJson(url).then(Core.parseCveRecord).catch(function () { return null; });
      })).then(function (recs) {
        var nuevos = [];
        recs.forEach(function (it) {
          if (!it || state.byId[it.id]) return;
          it.sources = ['cve-list-live'];
          it.firstSeen = new Date().toISOString();
          it.live = true;
          Core.score(Core.classify(it));
          state.vivos[it.id] = it;
          state.nuevos[it.id] = Date.now();
          nuevos.push(it);
        });
        if (nuevos.length) {
          reconstruir();
          avisar(nuevos);
        }
      });
    }).catch(function () { /* la detección en vivo es opcional */ });
  }

  /* ---------- Alertas ---------- */

  function avisar(items) {
    items = items.filter(Boolean);
    if (!items.length) return;
    if (document.hidden) {
      state.sinLeer += items.length;
      document.title = '(' + state.sinLeer + ') Radar de amenazas · jotahsec';
    }
    if (!state.alertas || !('Notification' in window) || Notification.permission !== 'granted') return;
    var min = nivelRank(CFG.nivelAlerta || 'critica');
    items.filter(function (it) { return nivelRank(it.level) <= min; }).slice(0, 3).forEach(function (it) {
      try {
        var n = new Notification(nivelLabel(it.level) + ' · ' + it.id, { body: it.title, tag: it.id });
        n.onclick = function () { window.focus(); abrir(it.id); };
      } catch (e) { /* algunos navegadores no permiten notificaciones aquí */ }
    });
  }

  function toggleAlertas() {
    var btn = $('btn-alertas');
    if (!('Notification' in window)) {
      btn.textContent = 'Sin soporte';
      btn.disabled = true;
      return;
    }
    if (state.alertas) {
      state.alertas = false;
    } else if (Notification.permission === 'granted') {
      state.alertas = true;
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(function (p) {
        state.alertas = p === 'granted';
        pintarAlertas();
      });
      return;
    }
    pintarAlertas();
  }

  function pintarAlertas() {
    var btn = $('btn-alertas');
    btn.setAttribute('aria-pressed', String(state.alertas));
    btn.textContent = state.alertas ? 'Alertas activas' : 'Alertas';
    try { localStorage.setItem('radar-alertas', state.alertas ? '1' : '0'); } catch (e) { /* sin almacenamiento */ }
  }

  /* ---------- Estado ---------- */

  function setEstado(tipo) {
    var punto = $('estado-punto');
    var titulo = $('estado-titulo');
    var detalle = $('estado-detalle');
    punto.className = 'live-dot is-' + tipo;
    if (tipo === 'cargando' && !state.data) {
      titulo.textContent = 'Conectando…';
      detalle.textContent = 'Cargando datos';
      return;
    }
    if (tipo === 'error' && !state.data) {
      titulo.textContent = 'Sin conexión';
      detalle.textContent = 'No se pudieron leer los datos. Reintentando…';
      return;
    }
    if (!state.data) return;
    var edad = (Date.now() - Date.parse(state.data.generatedAt)) / 60000;
    var viejo = edad > 90;
    punto.className = 'live-dot is-' + (tipo === 'error' ? 'error' : viejo ? 'stale' : 'ok');
    titulo.textContent = tipo === 'error' ? 'Reintentando' : viejo ? 'Datos con retraso' : 'En vivo';
    detalle.textContent = 'Recolección ' + hace(state.data.generatedAt) + (state.origen === CFG.local ? ' · copia local' : '');
    detalle.title = 'Generado: ' + fecha(state.data.generatedAt);
  }

  /* ---------- Render ---------- */

  function render() {
    if (!state.data) return;
    var st = state.data.stats || {};
    var vivos = Object.keys(state.vivos).map(function (k) { return state.vivos[k]; });
    $('kpi-nuevas').textContent = String((st.new24 || 0) + vivos.length);
    $('kpi-criticas').textContent = String((st.critical24 || 0) + vivos.filter(function (v) { return v.level === 'critica'; }).length);
    $('kpi-explotadas').textContent = String(st.exploited || 0);
    $('kpi-total').textContent = String(state.items.length);
    var src = state.data.sources || [];
    $('kpi-fuentes').textContent = src.filter(function (x) { return x.ok; }).length + '/' + src.length;

    renderMapa();
    renderVivo();
    renderLinea(st.timeline || []);
    renderBarras('tipos', (st.tags || []).map(function (t) { return { id: t.id, label: Core.TAG_LABELS[t.id] || t.id, n: t.n }; }), 'tag');
    renderBarras('fabricantes', (st.vendors || []).map(function (v) { return { id: v.id, label: v.id, n: v.n }; }), 'q');
    renderNiveles();
    renderLista();
    renderFuentes();
  }

  // Mapa ---------------------------------------------------------------

  var mapa = null;

  function crearMapa() {
    var wrap = $('mapa');
    var svg = s('svg', { viewBox: '0 12 1000 410', 'class': 'map', role: 'img', 'aria-label': 'Mapa mundial de actividad' });
    var grid = s('g', { 'class': 'map-grid' });
    for (var lon = -150; lon <= 150; lon += 30) grid.appendChild(s('line', { x1: (lon + 180) / 360 * 1000, x2: (lon + 180) / 360 * 1000, y1: 0, y2: 500 }));
    for (var lat = -60; lat <= 80; lat += 20) grid.appendChild(s('line', { x1: 0, x2: 1000, y1: (90 - lat) / 180 * 500, y2: (90 - lat) / 180 * 500 }));
    svg.appendChild(grid);
    var land = s('g', { 'class': 'map-land' });
    var paths = {};
    Object.keys(WORLD.countries).forEach(function (cc) {
      var c = WORLD.countries[cc];
      if (!c.d) return;
      var p = s('path', { d: c.d, 'data-cc': cc });
      paths[cc] = p;
      land.appendChild(p);
    });
    svg.appendChild(land);
    var dots = s('g', { 'class': 'map-dots' });
    svg.appendChild(dots);
    wrap.insertBefore(svg, wrap.firstChild);

    var tip = $('mapa-tip');
    function ccFrom(e) {
      var t = e.target;
      while (t && t !== svg) {
        if (t.getAttribute && t.getAttribute('data-cc')) return t.getAttribute('data-cc');
        t = t.parentNode;
      }
      return null;
    }
    svg.addEventListener('mousemove', function (e) {
      var cc = ccFrom(e);
      if (!cc) { tip.hidden = true; return; }
      var g = (state.data.stats.geo || {})[cc] || { total: 0, news: 0, infra: 0, vuln: 0 };
      tip.textContent = '';
      tip.appendChild(h('strong', { text: pais(cc) }));
      tip.appendChild(h('span', { text: g.total ? (g.news + ' en noticias · ' + g.infra + ' en infraestructura') : 'Sin actividad registrada' }));
      var r = wrap.getBoundingClientRect();
      tip.hidden = false;
      var x = e.clientX - r.left + 14;
      if (x + 220 > r.width) x = e.clientX - r.left - 230;
      tip.style.left = x + 'px';
      tip.style.top = (e.clientY - r.top + 10) + 'px';
    });
    svg.addEventListener('mouseleave', function () { tip.hidden = true; });
    svg.addEventListener('click', function (e) {
      var cc = ccFrom(e);
      if (!cc) return;
      state.filtros.pais = state.filtros.pais === cc ? '' : cc;
      state.limite = POR_PAGINA;
      renderMapa();
      renderLista();
      $('titulo-prioridad').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    mapa = { svg: svg, paths: paths, dots: dots };
  }

  function renderMapa() {
    if (!mapa) crearMapa();
    var geo = state.data.stats.geo || {};
    var capa = state.capa;
    var max = 0;
    Object.keys(geo).forEach(function (cc) { max = Math.max(max, geo[cc][capa] || 0); });
    Object.keys(mapa.paths).forEach(function (cc) {
      var v = geo[cc] ? geo[cc][capa] || 0 : 0;
      var lvl = !v ? 0 : Math.min(5, 1 + Math.floor(4 * Math.log(v) / Math.log(Math.max(2, max))));
      mapa.paths[cc].setAttribute('class', 'heat-' + lvl + (state.filtros.pais === cc ? ' is-selected' : ''));
    });

    // Puntos: países con actividad reciente (< 6 h) laten.
    var recientes = {};
    var limite = Date.now() - 6 * 36e5;
    state.items.forEach(function (it) {
      if (Date.parse(it.firstSeen || it.updated || 0) < limite) return;
      if (capa !== 'total' && it.kind !== capa) return;
      (it.geo || []).forEach(function (g) { recientes[g.cc] = true; });
    });
    while (mapa.dots.firstChild) mapa.dots.removeChild(mapa.dots.firstChild);
    Object.keys(geo).forEach(function (cc) {
      var v = geo[cc][capa] || 0;
      var c = WORLD.countries[cc];
      if (!v || !c || !c.c) return;
      var x = (c.c[0] + 180) / 360 * 1000;
      var y = (90 - c.c[1]) / 180 * 500;
      var r = 2.5 + Math.min(9, Math.sqrt(v) * 1.6);
      var g = s('g', { 'data-cc': cc, 'class': recientes[cc] ? 'dot is-recent' : 'dot' });
      if (recientes[cc]) g.appendChild(s('circle', { cx: x, cy: y, r: r, 'class': 'dot-pulse' }));
      g.appendChild(s('circle', { cx: x, cy: y, r: r, 'class': 'dot-core' }));
      mapa.dots.appendChild(g);
    });

    var ley = $('mapa-leyenda');
    ley.textContent = '';
    ley.appendChild(h('span', { text: 'Menos' }));
    for (var i = 1; i <= 5; i++) ley.appendChild(h('i', { 'class': 'heat-sw heat-' + i }));
    ley.appendChild(h('span', { text: 'Más' }));
    ley.appendChild(h('span', { 'class': 'pulse-sw', text: 'Actividad < 6 h' }));
  }

  // En vivo -------------------------------------------------------------

  function renderVivo() {
    var ol = $('vivo');
    ol.textContent = '';
    var recientes = state.items.slice().sort(function (a, b) {
      return Date.parse(b.firstSeen || 0) - Date.parse(a.firstSeen || 0);
    }).slice(0, 14);
    recientes.forEach(function (it) {
      var nuevo = state.nuevos[it.id] && Date.now() - state.nuevos[it.id] < 10 * 60000;
      var li = h('li', { 'class': 'live-item' + (nuevo ? ' is-new' : '') }, [
        h('span', { 'class': 'lvl lvl-' + it.level, text: nivelLabel(it.level) }),
        h('button', { type: 'button', 'class': 'live-title', onclick: function () { abrir(it.id); } }, [
          h('span', { 'class': 'live-id', text: it.kind === 'vuln' ? it.id : Core.KINDS[it.kind] }),
          h('span', { text: it.title })
        ]),
        h('span', { 'class': 'live-time', text: (it.live ? 'en vivo · ' : '') + hace(it.firstSeen) })
      ]);
      ol.appendChild(li);
    });
  }

  // Línea de tiempo -----------------------------------------------------

  function renderLinea(tl) {
    var box = $('linea');
    box.textContent = '';
    if (!tl.length) return;
    var W = 480;
    var H = 140;
    var pad = { l: 28, b: 20, t: 8 };
    var max = Math.max.apply(null, tl.map(function (x) { return x.n; }).concat([1]));
    var paso = (W - pad.l) / tl.length;
    var bw = Math.max(2, paso - 2);
    var y = function (v) { return H - pad.b - (v / max) * (H - pad.b - pad.t); };
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'tl', role: 'img', 'aria-label': 'Elementos nuevos por hora en las últimas 48 horas' });
    [0, Math.round(max / 2), max].forEach(function (v) {
      svg.appendChild(s('line', { x1: pad.l, x2: W, y1: y(v), y2: y(v), 'class': 'tl-grid' }));
      var t = s('text', { x: pad.l - 6, y: y(v) + 3, 'class': 'tl-axis', 'text-anchor': 'end' });
      t.textContent = String(v);
      svg.appendChild(t);
    });
    tl.forEach(function (b, i) {
      var x = pad.l + i * paso + 1;
      var g = s('g', { 'class': 'tl-bar' });
      var title = s('title');
      var hora = new Date(b.t);
      title.textContent = hora.toLocaleString('es', { weekday: 'short', hour: '2-digit', minute: '2-digit' }) + ': ' + b.n + ' nuevos (' + b.c + ' críticos o altos)';
      g.appendChild(title);
      g.appendChild(s('rect', { x: x - 1, y: pad.t, width: paso, height: H - pad.b - pad.t, 'class': 'tl-hit' }));
      var lo = b.n - b.c;
      if (lo > 0) g.appendChild(s('rect', { x: x, y: y(b.n), width: bw, height: Math.max(1, y(b.c) - y(b.n) - (b.c ? 1 : 0)), rx: 1.5, 'class': 'tl-lo' }));
      if (b.c > 0) g.appendChild(s('rect', { x: x, y: y(b.c), width: bw, height: Math.max(1, y(0) - y(b.c)), rx: 1.5, 'class': 'tl-hi' }));
      svg.appendChild(g);
      if (i % 12 === 0) {
        var lbl = s('text', { x: x, y: H - 5, 'class': 'tl-axis' });
        lbl.textContent = hora.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
        svg.appendChild(lbl);
      }
    });
    box.appendChild(svg);
  }

  // Barras --------------------------------------------------------------

  function renderBarras(id, rows, filtro) {
    var ul = $(id);
    ul.textContent = '';
    var max = Math.max.apply(null, rows.map(function (r) { return r.n; }).concat([1]));
    rows.slice(0, 8).forEach(function (r) {
      var fill = h('span', { 'class': 'bar-fill' });
      fill.style.width = Math.max(3, (r.n / max) * 100) + '%';
      var btn = h('button', {
        type: 'button',
        'class': 'bar-row',
        title: 'Filtrar por ' + r.label,
        onclick: function () {
          if (filtro === 'tag') state.filtros.tag = state.filtros.tag === r.id ? '' : r.id;
          else { state.filtros.q = r.label; $('filtro-q').value = r.label; }
          state.limite = POR_PAGINA;
          renderLista();
          $('titulo-prioridad').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, [
        h('span', { 'class': 'bar-label', text: r.label }),
        h('span', { 'class': 'bar-track' }, [fill]),
        h('span', { 'class': 'bar-n', text: String(r.n) })
      ]);
      ul.appendChild(h('li', null, [btn]));
    });
    if (!rows.length) ul.appendChild(h('li', { 'class': 'muted small', text: 'Sin datos todavía.' }));
  }

  // Lista priorizada ----------------------------------------------------

  function renderNiveles() {
    var box = $('filtro-nivel');
    if (box.childNodes.length) return;
    Core.LEVELS.forEach(function (l) {
      var b = h('button', { type: 'button', 'class': 'chip lvl-chip lvl-' + l.id, 'aria-pressed': 'false', text: l.label });
      b.addEventListener('click', function () {
        state.filtros.niveles[l.id] = !state.filtros.niveles[l.id];
        b.setAttribute('aria-pressed', String(!!state.filtros.niveles[l.id]));
        state.limite = POR_PAGINA;
        renderLista();
      });
      box.appendChild(b);
    });
  }

  function filtrar() {
    var f = state.filtros;
    var q = f.q.trim().toLowerCase();
    var niveles = Object.keys(f.niveles).filter(function (k) { return f.niveles[k]; });
    return state.items.filter(function (it) {
      if (f.tipo && it.kind !== f.tipo) return false;
      if (niveles.length && niveles.indexOf(it.level) < 0) return false;
      if (f.explotadas && !it.exploited) return false;
      if (f.tag && (it.tags || []).indexOf(f.tag) < 0) return false;
      if (f.pais && !(it.geo || []).some(function (g) { return g.cc === f.pais; })) return false;
      if (q) {
        var hay = [it.id, it.title, it.summary, it.vendor, it.product, it.ecosystem].concat(it.cves || []).join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
  }

  function renderActivos() {
    var box = $('filtros-activos');
    box.textContent = '';
    var f = state.filtros;
    function quitar(label, fn) {
      box.appendChild(h('button', { type: 'button', 'class': 'chip chip-on', onclick: function () { fn(); state.limite = POR_PAGINA; renderMapa(); renderLista(); } }, [label + ' ×']));
    }
    if (f.pais) quitar('País: ' + pais(f.pais), function () { f.pais = ''; });
    if (f.tag) quitar(Core.TAG_LABELS[f.tag] || f.tag, function () { f.tag = ''; });
  }

  function tagsVisibles(it) {
    return (it.tags || []).filter(function (t) { return !(t === 'ransomware' && it.kev && it.kev.ransomware); });
  }

  function flags(it) {
    var out = [];
    if (it.kev) out.push(h('span', { 'class': 'flag flag-kev', text: 'Explotada' }));
    else if (it.ssvc && it.ssvc.exploitation === 'active') out.push(h('span', { 'class': 'flag flag-kev', text: 'Explotación activa' }));
    else if (it.ssvc && it.ssvc.exploitation === 'poc') out.push(h('span', { 'class': 'flag', text: 'PoC pública' }));
    if (it.kev && it.kev.ransomware) out.push(h('span', { 'class': 'flag flag-rw', text: 'Ransomware' }));
    if (it.epss && it.epss.score >= 0.05) out.push(h('span', { 'class': 'flag', title: 'Probabilidad de explotación en 30 días', text: 'EPSS ' + (it.epss.score * 100).toFixed(it.epss.score < 0.1 ? 1 : 0) + '%' }));
    if (it.live) out.push(h('span', { 'class': 'flag flag-live', text: 'Recién publicada' }));
    return out;
  }

  function renderLista() {
    renderActivos();
    var items = filtrar();
    var ol = $('lista');
    ol.textContent = '';
    items.slice(0, state.limite).forEach(function (it) {
      var meta = [];
      if (it.kind === 'vuln') meta.push(it.id);
      else meta.push(Core.KINDS[it.kind]);
      var prod = [it.vendor, it.product].filter(Boolean).join(' · ');
      if (prod) meta.push(prod);
      if (it.cvss && it.cvss.score != null) meta.push('CVSS ' + it.cvss.score);
      meta.push(hace(it.firstSeen || it.published));
      meta.push((it.sources || []).map(fuenteNombre).join(', '));

      var score = h('span', { 'class': 'score lvl-' + it.level, title: 'Prioridad ' + it.score + '/100' }, [
        h('strong', { text: String(it.score) }),
        h('small', { text: nivelLabel(it.level) })
      ]);
      var tags = h('span', { 'class': 'tags' }, tagsVisibles(it).slice(0, 4).map(function (t) {
        return h('span', { 'class': 'tag', text: Core.TAG_LABELS[t] || t });
      }));
      var nuevo = state.nuevos[it.id] && Date.now() - state.nuevos[it.id] < 10 * 60000;
      var row = h('button', { type: 'button', 'class': 'threat' + (nuevo ? ' is-new' : ''), onclick: function () { abrir(it.id); } }, [
        score,
        h('span', { 'class': 'threat-body' }, [
          h('span', { 'class': 'threat-title', text: it.title }),
          h('span', { 'class': 'threat-meta', text: meta.join(' · ') }),
          h('span', { 'class': 'threat-flags' }, flags(it).concat([tags]))
        ])
      ]);
      ol.appendChild(h('li', null, [row]));
    });
    if (!items.length) ol.appendChild(h('li', { 'class': 'empty', text: 'No hay elementos con estos filtros.' }));
    $('resultado').textContent = items.length + (items.length === 1 ? ' elemento' : ' elementos');
    var mas = $('ver-mas');
    mas.hidden = items.length <= state.limite;
    mas.textContent = 'Ver más (' + (items.length - state.limite) + ' restantes)';
  }

  // Fuentes -------------------------------------------------------------

  function renderFuentes() {
    var ul = $('fuentes');
    ul.textContent = '';
    var src = (state.data.sources || []).slice().sort(function (a, b) { return (a.ok === b.ok ? 0 : a.ok ? 1 : -1) || a.name.localeCompare(b.name); });
    src.forEach(function (x) {
      ul.appendChild(h('li', { 'class': 'source' + (x.ok ? '' : ' is-down'), title: x.ok ? '' : x.error || '' }, [
        h('span', { 'class': 'source-dot', 'aria-hidden': 'true' }),
        x.home ? link(x.home, x.name) : h('span', { text: x.name }),
        h('span', { 'class': 'source-n', text: x.ok ? String(x.count) : 'sin respuesta' })
      ]));
    });
    $('fuentes-nota').textContent = 'Recolección cada 15 minutos · última en ' + Math.round((state.data.durationMs || 0) / 1000) + ' s';
  }

  /* ---------- Detalle ---------- */

  var dlg = $('detalle');
  var ultimoFoco = null;

  function fila(label, value) {
    if (value == null || value === '') return null;
    return h('div', { 'class': 'kv' }, [h('dt', { text: label }), h('dd', null, [typeof value === 'string' ? document.createTextNode(value) : value])]);
  }

  function abrir(id) {
    var it = state.byId[id];
    if (!it) return;
    ultimoFoco = document.activeElement;
    var body = $('detalle-cuerpo');
    body.textContent = '';
    $('detalle-titulo').textContent = it.kind === 'vuln' ? it.id : Core.KINDS[it.kind];

    body.appendChild(h('div', { 'class': 'detail-head' }, [
      h('span', { 'class': 'score score-lg lvl-' + it.level }, [h('strong', { text: String(it.score) }), h('small', { text: nivelLabel(it.level) })]),
      h('div', null, [
        h('h1', { text: it.title }),
        h('p', { 'class': 'threat-flags' }, flags(it).concat(tagsVisibles(it).map(function (t) { return h('span', { 'class': 'tag', text: Core.TAG_LABELS[t] || t }); })))
      ])
    ]));
    if (it.summary) body.appendChild(h('p', { 'class': 'detail-summary', text: it.summary }));

    if (it.reasons && it.reasons.length) {
      body.appendChild(h('h2', { text: 'Por qué esta prioridad' }));
      body.appendChild(h('ul', { 'class': 'reasons' }, it.reasons.map(function (r) { return h('li', { text: r }); })));
    }

    var dl = h('dl', { 'class': 'kvs' });
    [
      fila('Identificador', it.id),
      fila('CVE relacionadas', it.kind !== 'vuln' && it.cves && it.cves.length ? it.cves.join(', ') : null),
      fila('Fabricante', it.vendor),
      fila('Producto', it.product),
      fila('CVSS', it.cvss ? [it.cvss.score != null ? it.cvss.score : '', it.cvss.severity ? '(' + it.cvss.severity + ')' : '', it.cvss.version ? 'v' + it.cvss.version : ''].join(' ').trim() : null),
      fila('Vector', it.cvss && it.cvss.vector),
      fila('EPSS', it.epss ? (it.epss.score * 100).toFixed(2) + '% · percentil ' + Math.round((it.epss.percentile || 0) * 100) : null),
      fila('En catálogo de explotadas', it.kev ? 'Desde ' + it.kev.dateAdded + (it.kev.dueDate ? ' · plazo de corrección ' + it.kev.dueDate : '') : null),
      fila('SSVC', it.ssvc ? ['explotación: ' + (it.ssvc.exploitation || '—'), 'automatizable: ' + (it.ssvc.automatable || '—'), 'impacto: ' + (it.ssvc.impact || '—')].join(' · ') : null),
      fila('Debilidad', it.cwe && it.cwe.length ? it.cwe.join(', ') : null),
      fila('Países', it.geo && it.geo.length ? it.geo.slice(0, 10).map(function (g) { return pais(g.cc) + (g.count > 1 ? ' (' + g.count + ')' : ''); }).join(', ') : null),
      fila('Publicado', fecha(it.published)),
      fila('Detectado', fecha(it.firstSeen)),
      fila('Fuentes', (it.sources || []).map(fuenteNombre).join(', ')),
      fila('Acción requerida', it.action)
    ].forEach(function (r) { if (r) dl.appendChild(r); });
    body.appendChild(dl);

    var mentions = (it.mentions || []).filter(function (m) { return it.kind !== 'news' || m.url !== it.url; });
    if (mentions.length) {
      body.appendChild(h('h2', { text: 'En las noticias' }));
      body.appendChild(h('ul', { 'class': 'links' }, mentions.map(function (m) {
        return h('li', null, [link(m.url, m.title), m.source ? h('span', { 'class': 'muted', text: ' · ' + m.source }) : null]);
      })));
    }

    var refs = [it.url].concat(it.references || []).filter(Boolean);
    if (refs.length) {
      body.appendChild(h('h2', { text: 'Enlaces' }));
      body.appendChild(h('ul', { 'class': 'links' }, Core.uniq(refs).slice(0, 10).map(function (u) { return h('li', null, [link(u, u)]); })));
    }

    if (!dlg.open) dlg.showModal();
    body.scrollTop = 0;
    body.focus();
  }

  dlg.querySelector('[data-cerrar]').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { if (ultimoFoco && document.contains(ultimoFoco)) ultimoFoco.focus(); });

  /* ---------- Controles ---------- */

  function segmentado(boxId, attr, fn) {
    var box = $(boxId);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button[' + attr + ']');
      if (!b) return;
      box.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      fn(b.getAttribute(attr));
    });
  }

  segmentado('capas', 'data-capa', function (v) { state.capa = v; renderMapa(); });
  segmentado('filtro-tipo', 'data-tipo', function (v) { state.filtros.tipo = v; state.limite = POR_PAGINA; renderLista(); });

  var tq;
  $('filtro-q').addEventListener('input', function (e) {
    clearTimeout(tq);
    tq = setTimeout(function () { state.filtros.q = e.target.value; state.limite = POR_PAGINA; renderLista(); }, 150);
  });
  $('filtro-explotadas').addEventListener('change', function (e) { state.filtros.explotadas = e.target.checked; state.limite = POR_PAGINA; renderLista(); });
  $('ver-mas').addEventListener('click', function () { state.limite += POR_PAGINA; renderLista(); });
  $('btn-actualizar').addEventListener('click', function () { cargar().then(vivo); });
  $('btn-alertas').addEventListener('click', toggleAlertas);

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) {
      state.sinLeer = 0;
      document.title = 'Radar de amenazas · jotahsec';
      if (Date.now() - state.ultimaCarga > CFG.intervaloMs) cargar();
    }
  });

  try {
    state.alertas = localStorage.getItem('radar-alertas') === '1' && 'Notification' in window && Notification.permission === 'granted';
  } catch (e) { /* sin almacenamiento */ }
  pintarAlertas();
  $('anio').textContent = String(new Date().getFullYear());

  /* ---------- Ciclo ---------- */

  cargar().then(vivo);
  setInterval(function () { if (!document.hidden) cargar(); }, CFG.intervaloMs);
  if (CFG.vivo && CFG.vivo.activo) setInterval(function () { if (!document.hidden) vivo(); }, CFG.vivo.intervaloMs);
  // Refresca los "hace X minutos" sin volver a pedir datos.
  setInterval(function () { if (!document.hidden && state.data) { setEstado(state.error ? 'error' : 'ok'); renderVivo(); } }, 30000);
})();
