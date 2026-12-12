/* jotahsec · radar · detección de países en texto (inglés y español).
   Código bajo licencia MIT (ver LICENSE). */
'use strict';

const WORLD = require('../../../assets/js/radar-world.js');

// Nombres ambiguos (estados, nombres propios, palabras comunes) que se omiten.
const SKIP = new Set(['Georgia', 'Jordan', 'Chad', 'Guinea', 'Niger', 'Turkey', 'Jersey', 'Man', 'Isle of Man', 'Wallis and Futuna', 'Christmas Island', 'Norfolk Island', 'Heard Island and McDonald Islands']);

// Gentilicios y alias habituales en noticias de ciberseguridad.
const ALIASES = {
  US: ['U.S.', 'US', 'USA', 'United States', 'American', 'America', 'Estados Unidos', 'EE.UU.', 'EEUU'],
  GB: ['UK', 'U.K.', 'United Kingdom', 'Britain', 'British', 'England', 'Reino Unido'],
  RU: ['Russia', 'Russian', 'Kremlin', 'Rusia', 'ruso', 'rusos'],
  CN: ['China', 'Chinese', 'Beijing', 'PRC', 'chino', 'chinos'],
  KP: ['North Korea', 'North Korean', 'DPRK', 'Pyongyang', 'Corea del Norte', 'norcoreano'],
  KR: ['South Korea', 'South Korean', 'Corea del Sur'],
  IR: ['Iran', 'Iranian', 'Tehran', 'Irán', 'iraní'],
  IL: ['Israel', 'Israeli', 'israelí'],
  UA: ['Ukraine', 'Ukrainian', 'Kyiv', 'Ucrania', 'ucraniano'],
  TR: ['Türkiye', 'Turkish', 'Turquía'],
  TW: ['Taiwan', 'Taiwanese', 'Taiwán'],
  IN: ['India', 'Indian'],
  PK: ['Pakistan', 'Pakistani'],
  VN: ['Vietnam', 'Vietnamese'],
  BR: ['Brazil', 'Brazilian', 'Brasil'],
  MX: ['Mexico', 'Mexican', 'México'],
  DE: ['Germany', 'German', 'Alemania'],
  FR: ['France', 'French', 'Francia'],
  JP: ['Japan', 'Japanese', 'Japón'],
  ES: ['Spain', 'Spanish', 'España'],
  IT: ['Italy', 'Italian', 'Italia'],
  NL: ['Netherlands', 'Dutch', 'Países Bajos'],
  CA: ['Canada', 'Canadian', 'Canadá'],
  AU: ['Australia', 'Australian'],
  SG: ['Singapore', 'Singapur'],
  GE: ['Georgian government', 'Tbilisi'],
  JO: ['Jordanian', 'Amman'],
  VE: ['Venezuela', 'Venezuelan'],
  AR: ['Argentina', 'Argentine'],
  CO: ['Colombia', 'Colombian'],
  CL: ['Chile', 'Chilean'],
  PE: ['Peru', 'Peruvian', 'Perú'],
  SA: ['Saudi', 'Saudi Arabia', 'Arabia Saudita'],
  AE: ['UAE', 'Emirati', 'United Arab Emirates', 'Emiratos Árabes Unidos']
};

function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

const entries = [];
Object.keys(WORLD.countries).forEach((cc) => {
  const c = WORLD.countries[cc];
  if (!c.c) return;
  [c.en, c.n].forEach((name) => { if (name && name.length > 3 && !SKIP.has(name)) entries.push([name, cc]); });
});
Object.keys(ALIASES).forEach((cc) => ALIASES[cc].forEach((a) => entries.push([a, cc])));

// Más largos primero para que "South Korea" gane a "Korea".
entries.sort((a, b) => b[0].length - a[0].length);
const seen = new Set();
const patterns = [];
entries.forEach(([name, cc]) => {
  if (seen.has(name)) return;
  seen.add(name);
  // Siglas cortas en mayúsculas (US, UK): sensibles a mayúsculas.
  const caseSensitive = name.length <= 4 && name === name.toUpperCase();
  patterns.push({ cc, re: new RegExp('(^|[^\\p{L}])' + escapeRe(name) + '(?=$|[^\\p{L}])', caseSensitive ? 'u' : 'iu') });
});

function detectCountries(text) {
  let rest = String(text || '');
  const found = {};
  patterns.forEach(({ cc, re }) => {
    if (re.test(rest)) {
      found[cc] = (found[cc] || 0) + 1;
      rest = rest.replace(new RegExp(re.source, re.flags + 'g'), '$1 ');
    }
  });
  return Object.keys(found).map((cc) => ({ cc, count: 1 }));
}

module.exports = { detectCountries };
