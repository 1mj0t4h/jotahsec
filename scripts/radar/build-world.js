#!/usr/bin/env node
/* jotahsec · genera assets/js/radar-world.js (mapa base del radar).
   Código bajo licencia MIT (ver LICENSE).

   Solo hace falta ejecutarlo si se quiere regenerar el mapa. Necesita los
   paquetes npm "world-atlas" (geometría de Natural Earth, dominio público)
   e "i18n-iso-countries" (nombres y códigos ISO), descomprimidos en local:

     npm pack world-atlas@2 i18n-iso-countries@7
     node scripts/radar/build-world.js \
       --atlas <ruta>/world-atlas/package \
       --iso <ruta>/i18n-iso-countries/package \
       --out assets/js/radar-world.js
*/
'use strict';

const fs = require('fs');
const path = require('path');

function arg(name) {
  const i = process.argv.indexOf('--' + name);
  return i > -1 ? process.argv[i + 1] : null;
}

const atlasDir = arg('atlas');
const isoDir = arg('iso');
const out = arg('out') || 'assets/js/radar-world.js';
if (!atlasDir || !isoDir) {
  console.error('Uso: build-world.js --atlas <dir> --iso <dir> [--out archivo]');
  process.exit(1);
}

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const codes = readJson(path.join(isoDir, 'codes.json'));
const es = readJson(path.join(isoDir, 'langs', 'es.json')).countries;
const en = readJson(path.join(isoDir, 'langs', 'en.json')).countries;

const numToA2 = {};
codes.forEach(([a2, , num]) => { numToA2[num] = a2; });

const first = (v) => (Array.isArray(v) ? v[0] : v);

// Proyección equirectangular en un lienzo de 1000 x 500.
const W = 1000;
const H = 500;
const px = (lon) => ((lon + 180) / 360) * W;
const py = (lat) => ((90 - lat) / 180) * H;

function decodeArcs(topo) {
  const [sx, sy] = topo.transform.scale;
  const [tx, ty] = topo.transform.translate;
  return topo.arcs.map((arc) => {
    let x = 0;
    let y = 0;
    return arc.map(([dx, dy]) => {
      x += dx;
      y += dy;
      return [x * sx + tx, y * sy + ty];
    });
  });
}

function ringCoords(arcs, ring) {
  const pts = [];
  ring.forEach((idx) => {
    const a = idx < 0 ? arcs[~idx].slice().reverse() : arcs[idx];
    a.forEach((p, i) => { if (i > 0 || pts.length === 0) pts.push(p); });
  });
  // Anillos que cruzan el antimeridiano (Rusia, Fiyi…): se "desenrollan" para
  // que no aparezcan líneas horizontales; lo que pase de 180° queda recortado.
  let wraps = false;
  for (let i = 1; i < pts.length; i++) {
    if (Math.abs(pts[i][0] - pts[i - 1][0]) > 180) { wraps = true; break; }
  }
  if (wraps) {
    const east = pts.filter((p) => p[0] > 0).length >= pts.length / 2;
    return pts.map(([lon, lat]) => [east ? (lon < 0 ? lon + 360 : lon) : (lon > 0 ? lon - 360 : lon), lat]);
  }
  return pts;
}

function polygons(geom, arcs) {
  if (geom.type === 'Polygon') return [geom.arcs.map((r) => ringCoords(arcs, r))];
  if (geom.type === 'MultiPolygon') return geom.arcs.map((p) => p.map((r) => ringCoords(arcs, r)));
  return [];
}

function ringArea(ring) {
  let a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    a += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  }
  return a / 2;
}

function ringCentroid(ring) {
  let a = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const f = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
    a += f;
    cx += (ring[j][0] + ring[i][0]) * f;
    cy += (ring[j][1] + ring[i][1]) * f;
  }
  if (!a) return ring[0];
  return [cx / (3 * a), cy / (3 * a)];
}

function centroid(polys) {
  let best = null;
  let bestArea = -1;
  polys.forEach((p) => {
    const area = Math.abs(ringArea(p[0]));
    if (area > bestArea) { bestArea = area; best = p[0]; }
  });
  // El atlas no corta en el antimeridiano: se acota la longitud para que el
  // centroide no caiga fuera del mapa (p. ej. Rusia).
  return best ? ringCentroid(best.map(([lon, lat]) => [Math.max(-180, Math.min(180, lon)), lat])) : null;
}

const r1 = (n) => Math.round(n * 10) / 10;

function toPath(polys) {
  let d = '';
  polys.forEach((poly) => {
    poly.forEach((ring) => {
      let prev = '';
      let seg = '';
      let count = 0;
      ring.forEach(([lon, lat]) => {
        const pt = r1(px(lon)) + ' ' + r1(py(lat));
        if (pt === prev) return;
        seg += (count === 0 ? 'M' : 'L') + pt;
        prev = pt;
        count++;
      });
      if (count > 2) d += seg + 'Z';
    });
  });
  return d;
}

function load(file) {
  const topo = readJson(path.join(atlasDir, file));
  const arcs = decodeArcs(topo);
  return topo.objects.countries.geometries.map((g) => ({
    a2: numToA2[g.id],
    name: g.properties && g.properties.name,
    polys: polygons(g, arcs)
  }));
}

const coarse = load('countries-110m.json');
const fine = load('countries-50m.json');

const countries = {};
function entry(a2) {
  if (!countries[a2]) {
    countries[a2] = {
      n: first(es[a2]) || first(en[a2]) || a2,
      en: first(en[a2]) || a2
    };
  }
  return countries[a2];
}

fine.forEach((c) => {
  if (!c.a2 || !c.polys.length) return;
  const ct = centroid(c.polys);
  if (ct) entry(c.a2).c = [r1(ct[0]), r1(ct[1])];
});

coarse.forEach((c) => {
  if (!c.a2 || !c.polys.length) return;
  const e = entry(c.a2);
  e.d = toPath(c.polys);
  if (!e.c) {
    const ct = centroid(c.polys);
    if (ct) e.c = [r1(ct[0]), r1(ct[1])];
  }
});

// Países sin geometría en el atlas: solo nombre (útil para etiquetas).
codes.forEach(([a2]) => { if (!countries[a2]) entry(a2); });
// Kosovo no tiene código numérico ISO en el atlas.
entry('XK').c = entry('XK').c || [20.9, 42.6];

const header = '/* jotahsec · mapa base del radar (generado por scripts/radar/build-world.js).\n' +
  '   Geometría: Natural Earth (dominio público) vía world-atlas (ISC).\n' +
  '   Nombres de países: i18n-iso-countries (MIT).\n' +
  '   Proyección equirectangular en un lienzo de 1000 x 500. No editar a mano. */\n';

const body = '(function (root) {\n  \'use strict\';\n  var WORLD = ' + JSON.stringify({ width: W, height: H, countries }) + ';\n' +
  '  if (typeof module === \'object\' && module.exports) module.exports = WORLD;\n' +
  '  else root.JotahWorld = WORLD;\n})(typeof self !== \'undefined\' ? self : this);\n';

fs.writeFileSync(out, header + body);
console.log('Escrito', out, (fs.statSync(out).size / 1024).toFixed(1) + ' KB,', Object.keys(countries).length, 'países');
