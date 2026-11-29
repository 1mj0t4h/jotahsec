/* jotahsec · lógica de la página
   Código bajo licencia MIT (ver LICENSE).

   Los datos viven en /data/*.js. Cada archivo agrega una sección a
   window.JOTAHSEC_SECCIONES con esta forma:

   {
     id: 'certificaciones',
     titulo: 'Certificaciones',
     descripcion: 'Texto opcional bajo el título',
     items: [
       {
         id: 'iso-27001',            // único dentro de la sección; se usa en la URL
         titulo: 'ISO/IEC 27001',
         subtitulo: 'Seguridad de la información',
         icono: 'seal',              // nombre de un icono de assets/js/icons.js
         privado: false,             // true = muestra "Privado" y no se puede abrir
         contenido: '<h2>…</h2>'     // HTML del artículo (contenido propio)
       }
     ]
   }
*/
(function () {
  'use strict';

  var VISIBLES_INICIALES = 6;

  var secciones = window.JOTAHSEC_SECCIONES || [];
  var contenedor = document.getElementById('secciones');
  var visor = document.getElementById('visor');
  var visorTitulo = document.getElementById('visor-titulo');
  var visorCuerpo = document.getElementById('visor-cuerpo');
  var icon = window.JotahIcons.get;
  var ultimoFoco = null;

  document.getElementById('anio').textContent = String(new Date().getFullYear());

  function el(tag, attrs, html) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    }
    if (html != null) node.innerHTML = html;
    return node;
  }

  function texto(tag, attrs, value) {
    var node = el(tag, attrs);
    node.textContent = value;
    return node;
  }

  function crearCard(seccion, item) {
    var li = el('li');
    var card = el('article', { 'class': 'card' });

    var main = el('div', { 'class': 'card-main' });
    main.appendChild(el('div', { 'class': 'card-icon', 'aria-hidden': 'true' }, icon(item.icono)));
    var txt = el('div', { 'class': 'card-text' });
    txt.appendChild(texto('h3', { 'class': 'card-title' }, item.titulo));
    if (item.subtitulo) txt.appendChild(texto('p', { 'class': 'card-subtitle' }, item.subtitulo));
    main.appendChild(txt);
    card.appendChild(main);

    var foot = el('div', { 'class': 'card-foot' });
    if (item.privado) {
      foot.appendChild(el('span', { 'class': 'private-tag' }, icon('lock') + '<span>Privado</span>'));
    } else {
      var btn = el('button', {
        type: 'button',
        'class': 'btn',
        'aria-label': 'Ver ' + item.titulo
      }, icon('eye') + '<span>Ver</span>');
      btn.addEventListener('click', function () {
        ultimoFoco = btn;
        location.hash = '#/' + seccion.id + '/' + item.id;
      });
      foot.appendChild(btn);
    }
    card.appendChild(foot);
    li.appendChild(card);
    return li;
  }

  function crearSeccion(seccion) {
    var sec = el('section', { 'class': 'section', id: seccion.id, 'aria-labelledby': 'titulo-' + seccion.id });
    var head = el('div', { 'class': 'section-head' });
    head.appendChild(texto('h2', { 'class': 'section-title', id: 'titulo-' + seccion.id }, seccion.titulo));
    head.appendChild(texto('span', { 'class': 'count-badge', 'aria-label': seccion.items.length + ' elementos' }, String(seccion.items.length)));
    sec.appendChild(head);
    if (seccion.descripcion) sec.appendChild(texto('p', { 'class': 'section-desc' }, seccion.descripcion));

    var grid = el('ul', { 'class': 'grid', id: 'grid-' + seccion.id });
    var extras = [];
    seccion.items.forEach(function (item, i) {
      var card = crearCard(seccion, item);
      if (i >= VISIBLES_INICIALES) {
        card.hidden = true;
        extras.push(card);
      }
      grid.appendChild(card);
    });
    sec.appendChild(grid);

    if (extras.length) {
      var wrap = el('div', { 'class': 'show-more' });
      var toggle = el('button', {
        type: 'button',
        'class': 'link-btn',
        'aria-expanded': 'false',
        'aria-controls': 'grid-' + seccion.id
      });
      var setLabel = function (abierto) {
        toggle.innerHTML = '<span>' + (abierto ? 'Ver menos' : 'Ver todas (' + seccion.items.length + ')') + '</span>' + icon('arrowDown');
        toggle.setAttribute('aria-expanded', String(abierto));
      };
      setLabel(false);
      toggle.addEventListener('click', function () {
        var abrir = toggle.getAttribute('aria-expanded') !== 'true';
        extras.forEach(function (c) { c.hidden = !abrir; });
        setLabel(abrir);
      });
      wrap.appendChild(toggle);
      sec.appendChild(wrap);
    }
    return sec;
  }

  function buscar(seccionId, itemId) {
    for (var i = 0; i < secciones.length; i++) {
      if (secciones[i].id !== seccionId) continue;
      for (var j = 0; j < secciones[i].items.length; j++) {
        if (secciones[i].items[j].id === itemId) return secciones[i].items[j];
      }
    }
    return null;
  }

  function abrir(item) {
    visorTitulo.textContent = item.titulo;
    visorCuerpo.innerHTML = '<h1></h1><p class="meta"></p>' + item.contenido;
    visorCuerpo.querySelector('h1').textContent = item.titulo;
    var meta = [item.subtitulo, item.actualizado ? 'Revisado: ' + item.actualizado : ''].filter(Boolean).join(' · ');
    visorCuerpo.querySelector('.meta').textContent = meta;
    visorCuerpo.querySelectorAll('a[href^="http"]').forEach(function (a) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    });
    visorCuerpo.scrollTop = 0;
    document.title = item.titulo + ' · jotahsec';
    if (!visor.open) visor.showModal();
    visorCuerpo.focus();
  }

  function cerrarVisor() {
    if (location.hash.indexOf('#/') === 0) {
      history.pushState('', document.title, location.pathname + location.search);
    }
    sincronizar();
  }

  function sincronizar() {
    var partes = location.hash.replace(/^#\//, '').split('/');
    var item = partes.length === 2 ? buscar(partes[0], partes[1]) : null;
    if (item && !item.privado) {
      abrir(item);
    } else if (visor.open) {
      visor.close();
    }
    if (!item || item.privado) {
      document.title = 'jotahsec · Seguridad de la información';
    }
  }

  // Render
  contenedor.innerHTML = '';
  secciones.forEach(function (s) { contenedor.appendChild(crearSeccion(s)); });

  // Eventos del visor
  visor.querySelector('[data-cerrar]').addEventListener('click', cerrarVisor);
  visor.addEventListener('cancel', function (e) {
    e.preventDefault();
    cerrarVisor();
  });
  visor.addEventListener('click', function (e) {
    if (e.target === visor) cerrarVisor(); // clic en el fondo
  });
  visor.addEventListener('close', function () {
    if (ultimoFoco && document.contains(ultimoFoco)) ultimoFoco.focus();
  });

  window.addEventListener('hashchange', sincronizar);
  window.addEventListener('popstate', sincronizar);
  sincronizar();
})();
