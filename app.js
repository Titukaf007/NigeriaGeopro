/* ═══════════════════════════════════════════════════════
   NigeriaGeo Pro — app.js
   Survey Coordinate Transformation & Validation System
   All geodetic math, UI logic, map handling, batch CSV
   ═══════════════════════════════════════════════════════ */

'use strict';

// ═══════════════════════════════════════════════════════
//  CRS DEFINITIONS
// ═══════════════════════════════════════════════════════
const CRS_DEF = {
  nno: {
    name: "Nigerian National Origin (NNO)",
    short: "NNO",
    type: "Projected",
    datum: "Minna (Clarke 1880)",
    epsg: "EPSG:26391",
    units: "Metres",
    coordType: "projected",
    // NNO: CM 4°30'E, origin lat 4°N, FE=230738.26, FN=0 — same TM as West Belt
    falseEasting: 230738.26,
    falseNorthing: 0,
    centralMeridian: 4.5,
    scaleFactor: 0.99975,
    latOrigin: 4.0,
    areaOfUse: "Western Nigeria",
    extentLon: [2.5, 6.5],
    extentLat: [4.0, 14.5],
    projection: "Transverse Mercator",
    color: "#1a5c35"
  },
  west: {
    name: "Nigeria West Belt",
    short: "West Belt",
    type: "Projected",
    datum: "Minna (Clarke 1880)",
    epsg: "EPSG:26391",
    units: "Metres",
    coordType: "projected",
    // EPSG:26391 — FE=230738.26m, FN=0, CM=4°30'E, latOrigin=4°N, k0=0.99975
    falseEasting: 230738.26,
    falseNorthing: 0,
    centralMeridian: 4.5,
    scaleFactor: 0.99975,
    latOrigin: 4.0,
    areaOfUse: "West Nigeria (Lon 2.5° – 6.5°)",
    extentLon: [2.5, 6.5],
    extentLat: [4.0, 14.5],
    projection: "Transverse Mercator",
    color: "#2980b9"
  },
  mid: {
    name: "Nigeria Mid Belt",
    short: "Mid Belt",
    type: "Projected",
    datum: "Minna (Clarke 1880)",
    epsg: "EPSG:26392",
    units: "Metres",
    coordType: "projected",
    // EPSG:26392 — FE=670553.98m, FN=0, CM=8°30'E, latOrigin=4°N, k0=0.99975
    falseEasting: 670553.98,
    falseNorthing: 0,
    centralMeridian: 8.5,
    scaleFactor: 0.99975,
    latOrigin: 4.0,
    areaOfUse: "Central Nigeria (Lon 6.5° – 10.5°)",
    extentLon: [6.5, 10.5],
    extentLat: [4.0, 14.5],
    projection: "Transverse Mercator",
    color: "#8e44ad"
  },
  east: {
    name: "Nigeria East Belt",
    short: "East Belt",
    type: "Projected",
    datum: "Minna (Clarke 1880)",
    epsg: "EPSG:26393",
    units: "Metres",
    coordType: "projected",
    // EPSG:26393 — FE=1110369.70m, FN=0, CM=12°30'E, latOrigin=4°N, k0=0.99975
    falseEasting: 1110369.70,
    falseNorthing: 0,
    centralMeridian: 12.5,
    scaleFactor: 0.99975,
    latOrigin: 4.0,
    areaOfUse: "Eastern Nigeria (Lon 10.5° – 14.5°)",
    extentLon: [10.5, 14.5],
    extentLat: [4.0, 14.5],
    projection: "Transverse Mercator",
    color: "#c0392b"
  },
  wgs84: {
    name: "WGS84 (Geographic)",
    short: "WGS84",
    type: "Geographic",
    datum: "World Geodetic System 1984",
    epsg: "EPSG:4326",
    units: "Decimal Degrees",
    coordType: "geographic",
    areaOfUse: "World",
    extentLon: [-180, 180],
    extentLat: [-90, 90],
    projection: "Geographic (no projection)",
    color: "#27ae60"
  },
  utm31n: {
    name: "UTM Zone 31N (WGS84)",
    short: "UTM 31N",
    type: "Projected",
    datum: "WGS84",
    epsg: "EPSG:32631",
    units: "Metres",
    coordType: "projected",
    falseEasting: 500000,
    falseNorthing: 0,
    centralMeridian: 3.0,
    scaleFactor: 0.9996,
    latOrigin: 0.0,
    areaOfUse: "West Nigeria (Lon 0° – 6°)",
    extentLon: [0, 6],
    extentLat: [0, 84],
    projection: "Transverse Mercator (UTM)",
    color: "#e67e22"
  },
  utm32n: {
    name: "UTM Zone 32N (WGS84)",
    short: "UTM 32N",
    type: "Projected",
    datum: "WGS84",
    epsg: "EPSG:32632",
    units: "Metres",
    coordType: "projected",
    falseEasting: 500000,
    falseNorthing: 0,
    centralMeridian: 9.0,
    scaleFactor: 0.9996,
    latOrigin: 0.0,
    areaOfUse: "East Nigeria (Lon 6° – 12°)",
    extentLon: [6, 12],
    extentLat: [0, 84],
    projection: "Transverse Mercator (UTM)",
    color: "#d35400"
  },
  webmerc: {
    name: "Web Mercator (Pseudo-Mercator)",
    short: "Web Mercator",
    type: "Projected",
    datum: "WGS84 (spherical)",
    epsg: "EPSG:3857",
    units: "Metres",
    coordType: "projected",
    areaOfUse: "World (web mapping)",
    extentLon: [-180, 180],
    extentLat: [-85.06, 85.06],
    projection: "Pseudo-Mercator",
    color: "#7f8c8d"
  }
};

// ═══════════════════════════════════════════════════════
//  ELLIPSOID PARAMETERS
//  Clarke 1880 (RGS) for Minna datum — exact EPSG values
//  a=6378249.145, b=6356514.870, 1/f=293.465
// ═══════════════════════════════════════════════════════
const ELLIPSOIDS = {
  minna: { a: 6378249.145, b: 6356514.870 },
  wgs84: { a: 6378137.0,   b: 6356752.314245 }
};

function ellipsoidParams(key) {
  const { a, b } = ELLIPSOIDS[key];
  const e2  = 1 - (b * b) / (a * a);       // first eccentricity squared
  const ep2 = (a * a - b * b) / (b * b);   // second eccentricity squared
  return { a, b, e2, ep2 };
}

// ═══════════════════════════════════════════════════════
//  DATUM SHIFT PARAMETERS  Minna → WGS84
//  EPSG:1061  Minna to WGS 84 (1)  dx=-92  dy=-93  dz=122  (metres)
// ═══════════════════════════════════════════════════════
const DATUM_SHIFT = { dx: -92, dy: -93, dz: 122 };

// ═══════════════════════════════════════════════════════
//  MATH UTILITIES
// ═══════════════════════════════════════════════════════
const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;
const sq  = x => x * x;

function toRad(d) { return d * DEG; }
function toDeg(r) { return r * RAD; }

// ═══════════════════════════════════════════════════════
//  MERIDIAN ARC  (Helmert series — matches EPSG guidance)
// ═══════════════════════════════════════════════════════
function meridianArc(lat, e2) {
  const e4 = e2 * e2, e6 = e2 * e4, e8 = e4 * e4;
  return (
      (1 - e2/4  - 3*e4/64   - 5*e6/256   - 175*e8/16384) * lat
    - (3*e2/8  + 3*e4/32   + 45*e6/1024  + 105*e8/4096 ) * Math.sin(2*lat)
    + (15*e4/256 + 45*e6/1024 + 525*e8/16384)              * Math.sin(4*lat)
    - (35*e6/3072 + 175*e8/12288)                           * Math.sin(6*lat)
    + 315*e8/131072                                          * Math.sin(8*lat)
  );
}

// ═══════════════════════════════════════════════════════
//  TM FORWARD  (Lat/Lon → E/N)   — EPSG Guidance Note 7
// ═══════════════════════════════════════════════════════
function tmProject(latDeg, lonDeg, def, ellKey) {
  const { a, e2 } = ellipsoidParams(ellKey);
  const k0   = def.scaleFactor;
  const lon0 = toRad(def.centralMeridian);
  const lat0 = toRad(def.latOrigin);
  const FE   = def.falseEasting;
  const FN   = def.falseNorthing || 0;

  const lat    = toRad(latDeg);
  const lon    = toRad(lonDeg);
  const sinLat = Math.sin(lat);
  const cosLat = Math.cos(lat);
  const tanLat = Math.tan(lat);

  const N  = a / Math.sqrt(1 - e2 * sinLat * sinLat);
  const T  = tanLat * tanLat;
  const C  = (e2 / (1 - e2)) * cosLat * cosLat;
  const A  = cosLat * (lon - lon0);
  const M  = a * meridianArc(lat,  e2);
  const M0 = a * meridianArc(lat0, e2);

  const A2=A*A, A3=A2*A, A4=A2*A2, A5=A4*A, A6=A4*A2;

  const easting = FE + k0 * N * (
      A
    + A3/6   * (1 - T + C)
    + A5/120 * (5 - 18*T + T*T + 72*C - 58*(e2/(1-e2)))
  );

  const northing = FN + k0 * (
      (M - M0)
    + N * tanLat * (
        A2/2
      + A4/24  * (5  - T + 9*C + 4*C*C)
      + A6/720 * (61 - 58*T + T*T + 600*C - 330*(e2/(1-e2)))
    )
  );

  return { easting, northing };
}

// ═══════════════════════════════════════════════════════
//  TM INVERSE  (E/N → Lat/Lon)   — EPSG Guidance Note 7
// ═══════════════════════════════════════════════════════
function tmInverse(easting, northing, def, ellKey) {
  const { a, e2 } = ellipsoidParams(ellKey);
  const k0   = def.scaleFactor;
  const lon0 = toRad(def.centralMeridian);
  const lat0 = toRad(def.latOrigin);
  const FE   = def.falseEasting;
  const FN   = def.falseNorthing || 0;

  // Footpoint latitude — recover M from northing, then invert the arc series
  const M0 = a * meridianArc(lat0, e2);
  const M1 = M0 + (northing - FN) / k0;

  // Series inversion for footpoint latitude
  const n  = (a - Math.sqrt(a*a*(1-e2))) / (a + Math.sqrt(a*a*(1-e2)));
  const n2 = n*n, n3 = n2*n, n4 = n2*n2;
  const mu = M1 / (a * (1 - e2/4 - 3*e2*e2/64 - 5*e2*e2*e2/256));

  const phi1 = mu
    + (3*n/2    - 27*n3/32)  * Math.sin(2*mu)
    + (21*n2/16 - 55*n4/32)  * Math.sin(4*mu)
    +  151*n3/96              * Math.sin(6*mu)
    + 1097*n4/512             * Math.sin(8*mu);

  const sinPhi1 = Math.sin(phi1);
  const cosPhi1 = Math.cos(phi1);
  const tanPhi1 = Math.tan(phi1);

  const N1 = a / Math.sqrt(1 - e2 * sinPhi1 * sinPhi1);
  const R1 = a * (1 - e2) / Math.pow(1 - e2 * sinPhi1 * sinPhi1, 1.5);
  const T1 = tanPhi1 * tanPhi1;
  const C1 = (e2 / (1 - e2)) * cosPhi1 * cosPhi1;
  const D  = (easting - FE) / (N1 * k0);
  const D2=D*D, D3=D2*D, D4=D2*D2, D5=D4*D, D6=D4*D2;

  const lat = phi1 - (N1 * tanPhi1 / R1) * (
      D2/2
    - D4/24  * (5 + 3*T1 + 10*C1 - 4*C1*C1 - 9*(e2/(1-e2)))
    + D6/720 * (61 + 90*T1 + 298*C1 + 45*T1*T1 - 252*(e2/(1-e2)) - 3*C1*C1)
  );

  const lon = lon0 + (
      D
    - D3/6   * (1 + 2*T1 + C1)
    + D5/120 * (5 - 2*C1 + 28*T1 - 3*C1*C1 + 8*(e2/(1-e2)) + 24*T1*T1)
  ) / cosPhi1;

  return { lat: toDeg(lat), lon: toDeg(lon) };
}

// ═══════════════════════════════════════════════════════
//  DATUM SHIFT: Minna → WGS84  (Standard Molodensky)
//  Full formula per EPSG Guidance Note 7 Part 2 §4.3.1
// ═══════════════════════════════════════════════════════
function minnaToWGS84(latDeg, lonDeg, h) {
  h = h || 0;
  const { a: aS, e2: e2S } = ellipsoidParams('minna');
  const { a: aT, e2: e2T } = ellipsoidParams('wgs84');

  const fS = 1 - Math.sqrt(1 - e2S);   // flattening source
  const fT = 1 - Math.sqrt(1 - e2T);   // flattening target
  const da = aT - aS;
  const df = fT - fS;

  const { dx, dy, dz } = DATUM_SHIFT;

  const lat    = toRad(latDeg);
  const lon    = toRad(lonDeg);
  const sinLat = Math.sin(lat), cosLat = Math.cos(lat);
  const sinLon = Math.sin(lon), cosLon = Math.cos(lon);

  const W  = Math.sqrt(1 - e2S * sinLat * sinLat);
  const NS = aS / W;                         // radius of curvature — prime vertical
  const RS = aS * (1 - e2S) / (W * W * W);  // radius of curvature — meridian

  const dLat = (
      -dx*sinLat*cosLon - dy*sinLat*sinLon + dz*cosLat
    + da*(NS*e2S*sinLat*cosLat)/aS
    + df*(RS/aS + NS*aS/RS)*sinLat*cosLat * 2
  ) / (RS + h);

  const dLon = (-dx*sinLon + dy*cosLon) / ((NS + h) * cosLat);

  return { lat: latDeg + toDeg(dLat), lon: lonDeg + toDeg(dLon) };
}

// ═══════════════════════════════════════════════════════
//  DATUM SHIFT: WGS84 → Minna  (reverse Molodensky)
// ═══════════════════════════════════════════════════════
function wgs84ToMinna(latDeg, lonDeg, h) {
  h = h || 0;
  const { a: aS, e2: e2S } = ellipsoidParams('wgs84');
  const { a: aT, e2: e2T } = ellipsoidParams('minna');

  const fS = 1 - Math.sqrt(1 - e2S);
  const fT = 1 - Math.sqrt(1 - e2T);
  const da = aT - aS;
  const df = fT - fS;

  // Reverse shift: negate translation parameters
  const dx = DATUM_SHIFT.dx * -1;
  const dy = DATUM_SHIFT.dy * -1;
  const dz = DATUM_SHIFT.dz * -1;

  const lat    = toRad(latDeg);
  const lon    = toRad(lonDeg);
  const sinLat = Math.sin(lat), cosLat = Math.cos(lat);
  const sinLon = Math.sin(lon), cosLon = Math.cos(lon);

  const W  = Math.sqrt(1 - e2S * sinLat * sinLat);
  const NS = aS / W;
  const RS = aS * (1 - e2S) / (W * W * W);

  const dLat = (
      -dx*sinLat*cosLon - dy*sinLat*sinLon + dz*cosLat
    + da*(NS*e2S*sinLat*cosLat)/aS
    + df*(RS/aS + NS*aS/RS)*sinLat*cosLat * 2
  ) / (RS + h);

  const dLon = (-dx*sinLon + dy*cosLon) / ((NS + h) * cosLat);

  return { lat: latDeg + toDeg(dLat), lon: lonDeg + toDeg(dLon) };
}

// ═══════════════════════════════════════════════════════
//  WEB MERCATOR  (EPSG:3857)
// ═══════════════════════════════════════════════════════
function wgs84ToWebMerc(lat, lon) {
  const R = 6378137;
  const x = R * toRad(lon);
  const y = R * Math.log(Math.tan(Math.PI/4 + toRad(lat)/2));
  return { easting: x, northing: y };
}

function webMercToWGS84(x, y) {
  const R = 6378137;
  const lon = toDeg(x / R);
  const lat = toDeg(2 * Math.atan(Math.exp(y / R)) - Math.PI/2);
  return { lat, lon };
}

// ═══════════════════════════════════════════════════════
//  DETERMINE ELLIPSOID FROM CRS KEY
// ═══════════════════════════════════════════════════════
function getEllipsoid(crsKey) {
  return ['nno', 'west', 'mid', 'east'].includes(crsKey) ? 'minna' : 'wgs84';
}

// ═══════════════════════════════════════════════════════
//  MASTER TRANSFORMATION: any CRS → WGS84 geographic
// ═══════════════════════════════════════════════════════
function toWGS84(val1, val2, crsKey) {
  const def = CRS_DEF[crsKey];
  const ell = getEllipsoid(crsKey);

  if (crsKey === 'wgs84')   return { lat: parseFloat(val2), lon: parseFloat(val1) };
  if (crsKey === 'webmerc') return webMercToWGS84(val1, val2);

  // Projected → geographic on source ellipsoid, then datum shift if needed
  const geo = tmInverse(val1, val2, def, ell);
  if (ell === 'minna') return minnaToWGS84(geo.lat, geo.lon);
  return geo; // already on WGS84 ellipsoid
}

// ═══════════════════════════════════════════════════════
//  MASTER TRANSFORMATION: WGS84 geographic → any CRS
// ═══════════════════════════════════════════════════════
function fromWGS84(wgsLat, wgsLon, crsKey) {
  const def = CRS_DEF[crsKey];
  const ell = getEllipsoid(crsKey);

  if (crsKey === 'wgs84')   return { v1: wgsLon, v2: wgsLat };
  if (crsKey === 'webmerc') {
    const r = wgs84ToWebMerc(wgsLat, wgsLon);
    return { v1: r.easting, v2: r.northing };
  }

  // Datum shift to Minna if target is a Minna-based CRS
  let lat = wgsLat, lon = wgsLon;
  if (ell === 'minna') {
    const m = wgs84ToMinna(wgsLat, wgsLon);
    lat = m.lat;
    lon = m.lon;
  }
  const p = tmProject(lat, lon, def, ell);
  return { v1: p.easting, v2: p.northing };
}

// ═══════════════════════════════════════════════════════
//  FULL TRANSFORM: source CRS → target CRS
// ═══════════════════════════════════════════════════════
function transform(val1, val2, srcKey, tgtKey) {
  const warnings = [];
  const pipeline = buildPipeline(srcKey, tgtKey);

  const wgs    = toWGS84(val1, val2, srcKey);
  const result = fromWGS84(wgs.lat, wgs.lon, tgtKey);

  // ── Area-of-use warnings ──────────────────────────────
  const inNigeria = wgs.lat >= 4.0 && wgs.lat <= 14.5
                 && wgs.lon >= 2.5 && wgs.lon <= 15.0;
  if (!inNigeria) {
    warnings.push({ type: 'warning', msg: "Coordinates appear to be outside Nigeria's geographic extent (Lat 4–14.5°N, Lon 2.5–15°E). Verify input values." });
  }

  // ── Datum shift notification ──────────────────────────
  if (getEllipsoid(srcKey) !== getEllipsoid(tgtKey)) {
    const dir = getEllipsoid(srcKey) === 'minna'
      ? 'Minna (Clarke 1880) → WGS84'
      : 'WGS84 → Minna (Clarke 1880)';
    warnings.push({ type: 'info', msg: `Datum shift applied: ${dir} using 3-parameter Molodensky transformation (ΔX=-92m, ΔY=-93m, ΔZ=+122m).` });
  }

  // ── UTM zone mismatch ─────────────────────────────────
  if (tgtKey === 'utm31n' && (wgs.lon < 0 || wgs.lon > 6)) {
    warnings.push({ type: 'warning', msg: 'Longitude may fall outside UTM Zone 31N valid range (0°–6°E). Consider using UTM Zone 32N.' });
  }
  if (tgtKey === 'utm32n' && (wgs.lon < 6 || wgs.lon > 12)) {
    warnings.push({ type: 'warning', msg: 'Longitude may fall outside UTM Zone 32N valid range (6°–12°E). Consider using UTM Zone 31N.' });
  }

  // ── Belt mismatch ─────────────────────────────────────
  if (tgtKey === 'west' && (wgs.lon < 2.5 || wgs.lon > 6.5)) {
    warnings.push({ type: 'warning', msg: 'Coordinates may be outside the West Belt valid range (2.5°–6.5°E). Verify CRS selection.' });
  }
  if (tgtKey === 'mid' && (wgs.lon < 6.5 || wgs.lon > 10.5)) {
    warnings.push({ type: 'warning', msg: 'Coordinates may be outside the Mid Belt valid range (6.5°–10.5°E). Verify CRS selection.' });
  }
  if (tgtKey === 'east' && (wgs.lon < 10.5 || wgs.lon > 14.5)) {
    warnings.push({ type: 'warning', msg: 'Coordinates may be outside the East Belt valid range (10.5°–14.5°E). Verify CRS selection.' });
  }

  return { v1: result.v1, v2: result.v2, wgsLat: wgs.lat, wgsLon: wgs.lon, pipeline, warnings };
}

// ═══════════════════════════════════════════════════════
//  PIPELINE BUILDER
// ═══════════════════════════════════════════════════════
function buildPipeline(src, tgt) {
  const steps   = [];
  const srcDef  = CRS_DEF[src];
  const tgtDef  = CRS_DEF[tgt];

  steps.push(srcDef.short);
  if (src !== 'wgs84') steps.push('→ WGS84 Geo');
  if (getEllipsoid(src) !== getEllipsoid(tgt)) {
    steps.push(getEllipsoid(src) === 'minna' ? '→ Datum Shift +WGS84' : '→ Datum Shift +Minna');
  }
  if (tgt !== 'wgs84') steps.push('→ ' + tgtDef.short);

  return steps;
}

// ═══════════════════════════════════════════════════════
//  UI STATE
// ═══════════════════════════════════════════════════════
let currentResult = null;
let batchResults  = [];
let mapMarker     = null;

// ═══════════════════════════════════════════════════════
//  INITIALISATION
// ═══════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  populateSelects();
  onCrsChange();
  buildCrsRef();

  // Initialise Leaflet map centred on Nigeria
  window.map = L.map('map').setView([9.082, 8.6753], 6);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(map);
});

// ═══════════════════════════════════════════════════════
//  POPULATE ALL SELECT DROPDOWNS
// ═══════════════════════════════════════════════════════
function populateSelects() {
  ['srcCrs', 'tgtCrs', 'batchSrc', 'batchTgt'].forEach(id => {
    const sel = document.getElementById(id);
    sel.innerHTML = '';
    Object.entries(CRS_DEF).forEach(([k, def]) => {
      const opt = document.createElement('option');
      opt.value       = k;
      opt.textContent = def.name;
      sel.appendChild(opt);
    });
  });
  // Sensible defaults
  document.getElementById('srcCrs').value  = 'mid';
  document.getElementById('tgtCrs').value  = 'wgs84';
  document.getElementById('batchSrc').value = 'mid';
  document.getElementById('batchTgt').value = 'wgs84';
}

// ═══════════════════════════════════════════════════════
//  TAB SWITCHING
// ═══════════════════════════════════════════════════════
function switchTab(name) {
  const names = ['single', 'batch', 'info'];
  document.querySelectorAll('.tab').forEach((t, i) => {
    t.classList.toggle('active', names[i] === name);
  });
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
}

// ═══════════════════════════════════════════════════════
//  CRS CHANGE HANDLER
// ═══════════════════════════════════════════════════════
function onCrsChange() {
  const srcKey = document.getElementById('srcCrs').value;
  const tgtKey = document.getElementById('tgtCrs').value;
  renderCrsInfo('srcCrsInfo', srcKey);
  renderCrsInfo('tgtCrsInfo', tgtKey);
  renderInputFields(srcKey);
  renderPipeline(srcKey, tgtKey);
}

function renderCrsInfo(containerId, crsKey) {
  const def = CRS_DEF[crsKey];
  document.getElementById(containerId).innerHTML = `
    <div class="crs-info-item">
      <div class="label">EPSG Code</div>
      <div class="value">${def.epsg}</div>
    </div>
    <div class="crs-info-item">
      <div class="label">Projection</div>
      <div class="value" style="font-size:0.78rem">${def.projection}</div>
    </div>
    <div class="crs-info-item">
      <div class="label">Datum</div>
      <div class="value" style="font-size:0.78rem">${def.datum}</div>
    </div>
    <div class="crs-info-item">
      <div class="label">Units</div>
      <div class="value">${def.units}</div>
    </div>`;
}

function renderInputFields(crsKey) {
  const def = CRS_DEF[crsKey];
  const c   = document.getElementById('inputFieldsContainer');

  if (def.coordType === 'geographic') {
    c.innerHTML = `
      <div class="coord-row">
        <div class="field-group">
          <label class="field-label" for="inLon">
            Longitude (°E)
            <span class="tooltip-icon" data-tip="Enter longitude in decimal degrees. Nigeria ranges from ~2.5° to 15°E.">?</span>
          </label>
          <input type="number" id="inLon" step="0.000001" placeholder="e.g. 7.495">
        </div>
        <div class="field-group">
          <label class="field-label" for="inLat">
            Latitude (°N)
            <span class="tooltip-icon" data-tip="Enter latitude in decimal degrees. Nigeria ranges from ~4° to 14.5°N.">?</span>
          </label>
          <input type="number" id="inLat" step="0.000001" placeholder="e.g. 9.058">
        </div>
      </div>`;
  } else {
    c.innerHTML = `
      <div class="coord-row">
        <div class="field-group">
          <label class="field-label" for="inE">
            Easting (m)
            <span class="tooltip-icon" data-tip="Easting coordinate in metres in the selected CRS.">?</span>
          </label>
          <input type="number" id="inE" step="0.001" placeholder="e.g. 560172">
        </div>
        <div class="field-group">
          <label class="field-label" for="inN">
            Northing (m)
            <span class="tooltip-icon" data-tip="Northing coordinate in metres in the selected CRS.">?</span>
          </label>
          <input type="number" id="inN" step="0.001" placeholder="e.g. 559137">
        </div>
      </div>`;
  }
}

function renderPipeline(srcKey, tgtKey) {
  const steps = buildPipeline(srcKey, tgtKey);
  document.getElementById('pipelineDisplay').innerHTML = steps.map((s, i) => `
    ${i > 0 ? '<span class="pipeline-arrow">→</span>' : ''}
    <span class="pipeline-step">${s}</span>
  `).join('');
}

// ═══════════════════════════════════════════════════════
//  INPUT VALIDATION
// ═══════════════════════════════════════════════════════
function validateInputs(srcKey) {
  const def  = CRS_DEF[srcKey];
  const errs = [];
  let v1, v2;

  if (def.coordType === 'geographic') {
    v1 = parseFloat(document.getElementById('inLon')?.value);
    v2 = parseFloat(document.getElementById('inLat')?.value);
    if (isNaN(v1) || isNaN(v2)) {
      errs.push('Both Longitude and Latitude are required.');
      return { errs, v1, v2 };
    }
    if (v1 < -180 || v1 > 180) errs.push('Longitude must be between -180° and 180°.');
    if (v2 < -90  || v2 > 90)  errs.push('Latitude must be between -90° and 90°.');
  } else {
    v1 = parseFloat(document.getElementById('inE')?.value);
    v2 = parseFloat(document.getElementById('inN')?.value);
    if (isNaN(v1) || isNaN(v2)) {
      errs.push('Both Easting and Northing are required.');
      return { errs, v1, v2 };
    }
    if (v1 < -10000000 || v1 > 10000000) errs.push('Easting value seems out of range. Check units (metres).');
    if (v2 < 0         || v2 > 10000000) errs.push('Northing value seems out of range. Check units (metres).');
  }
  return { errs, v1, v2 };
}

// ═══════════════════════════════════════════════════════
//  PERFORM TRANSFORM  (called by button)
// ═══════════════════════════════════════════════════════
function performTransform() {
  const srcKey = document.getElementById('srcCrs').value;
  const tgtKey = document.getElementById('tgtCrs').value;

  document.getElementById('validationAlerts').innerHTML = '';
  document.getElementById('resultCard').style.display  = 'none';

  const { errs, v1, v2 } = validateInputs(srcKey);
  if (errs.length > 0) {
    document.getElementById('validationAlerts').innerHTML = errs.map(e =>
      `<div class="alert alert-error visible"><span class="alert-icon">⚠</span><div>${e}</div></div>`
    ).join('');
    return;
  }

  let result;
  try {
    result = transform(v1, v2, srcKey, tgtKey);
  } catch (ex) {
    document.getElementById('validationAlerts').innerHTML =
      `<div class="alert alert-error visible"><span class="alert-icon">⚠</span><div>Transformation error: ${ex.message}. Check input values.</div></div>`;
    return;
  }

  currentResult = { srcKey, tgtKey, v1, v2, ...result, timestamp: new Date() };
  displayResult(currentResult);
  updateMap(result.wgsLat, result.wgsLon, srcKey, tgtKey, result);
}

// ═══════════════════════════════════════════════════════
//  DISPLAY RESULT PANEL
// ═══════════════════════════════════════════════════════
function displayResult(r) {
  const tgtDef = CRS_DEF[r.tgtKey];
  const srcDef = CRS_DEF[r.srcKey];

  // Coordinate output boxes
  let coords;
  if (tgtDef.coordType === 'geographic') {
    coords = `
      <div class="result-coord-box">
        <div class="coord-label">Longitude</div>
        <div class="coord-value">${r.v1.toFixed(8)}°</div>
      </div>
      <div class="result-coord-box">
        <div class="coord-label">Latitude</div>
        <div class="coord-value">${r.v2.toFixed(8)}°</div>
      </div>`;
  } else {
    coords = `
      <div class="result-coord-box">
        <div class="coord-label">Easting (m)</div>
        <div class="coord-value">${r.v1.toFixed(3)}</div>
      </div>
      <div class="result-coord-box">
        <div class="coord-label">Northing (m)</div>
        <div class="coord-value">${r.v2.toFixed(3)}</div>
      </div>`;
  }

  document.getElementById('resultCoords').innerHTML = coords;
  document.getElementById('wgs84Lat').textContent   = r.wgsLat.toFixed(8) + '°';
  document.getElementById('wgs84Lon').textContent   = r.wgsLon.toFixed(8) + '°';

  // Warning banners
  document.getElementById('resultAlerts').innerHTML = r.warnings.map(w => `
    <div class="alert alert-${w.type === 'info' ? 'info' : 'warning'} visible fade-in">
      <span class="alert-icon">${w.type === 'info' ? 'ℹ' : '⚠'}</span>
      <div>${w.msg}</div>
    </div>`).join('');

  document.getElementById('resultCard').style.display = 'block';

  // Summary panel (right side)
  const ts = r.timestamp.toLocaleTimeString();
  document.getElementById('outputSummary').innerHTML = `
    <div class="transform-result-card fade-in">
      <div class="card-head">
        <span>✓ Transformation Complete</span>
        <span style="font-size:11px; font-weight:400">${ts}</span>
      </div>
      <div class="card-body">
        <div class="result-field">
          <div class="lbl">Source CRS</div>
          <div class="val">${srcDef.name}</div>
        </div>
        <div class="result-field">
          <div class="lbl">Target CRS</div>
          <div class="val">${tgtDef.name}</div>
        </div>
        <div class="result-field">
          <div class="lbl">Source Coords</div>
          <div class="val">${srcDef.coordType === 'geographic'
            ? `Lon: ${r.v1}, Lat: ${r.v2}`
            : `E: ${r.v1.toFixed(2)}, N: ${r.v2.toFixed(2)}`}</div>
        </div>
        <div class="result-field">
          <div class="lbl">Result Coords</div>
          <div class="val big">${tgtDef.coordType === 'geographic'
            ? `Lon: ${r.v1.toFixed(6)}°, Lat: ${r.v2.toFixed(6)}°`
            : `E: ${r.v1.toFixed(3)}m, N: ${r.v2.toFixed(3)}m`}</div>
        </div>
        <div class="result-field">
          <div class="lbl">Datum Used</div>
          <div class="val">${srcDef.datum} → ${tgtDef.datum}</div>
        </div>
        <div class="result-field">
          <div class="lbl">WGS84 Position</div>
          <div class="val">${r.wgsLat.toFixed(6)}°N, ${r.wgsLon.toFixed(6)}°E</div>
        </div>
      </div>
    </div>
    ${r.warnings.length
      ? `<div class="alert alert-warning visible"><span class="alert-icon">⚠</span><div>${r.warnings.length} warning(s) noted. See result panel.</div></div>`
      : ''}`;
}

// ═══════════════════════════════════════════════════════
//  MAP FUNCTIONS
// ═══════════════════════════════════════════════════════
function updateMap(lat, lon, srcKey, tgtKey, result) {
  if (mapMarker) map.removeLayer(mapMarker);

  const tgtDef = CRS_DEF[tgtKey];
  const srcDef = CRS_DEF[srcKey];

  const popupContent = `
    <div style="font-family:'IBM Plex Sans',sans-serif; padding:4px; min-width:240px;">
      <div style="font-family:'Playfair Display',serif; font-size:1rem; color:#0a2e1a; margin-bottom:8px; font-weight:700;">📍 Survey Point</div>
      <table style="width:100%; font-size:13px; border-collapse:collapse;">
        <tr>
          <td style="color:#6b9a78; padding:3px 0; font-size:11px; text-transform:uppercase; font-weight:600; letter-spacing:0.08em;">Source CRS</td>
          <td style="font-weight:600">${srcDef.short}</td>
        </tr>
        <tr>
          <td style="color:#6b9a78; padding:3px 0; font-size:11px; text-transform:uppercase; font-weight:600; letter-spacing:0.08em;">Target CRS</td>
          <td style="font-weight:600">${tgtDef.short}</td>
        </tr>
        <tr>
          <td style="color:#6b9a78; padding:3px 0; font-size:11px; text-transform:uppercase; font-weight:600; letter-spacing:0.08em;">Latitude</td>
          <td style="font-family:'IBM Plex Mono',monospace; font-weight:600;">${lat.toFixed(8)}°N</td>
        </tr>
        <tr>
          <td style="color:#6b9a78; padding:3px 0; font-size:11px; text-transform:uppercase; font-weight:600; letter-spacing:0.08em;">Longitude</td>
          <td style="font-family:'IBM Plex Mono',monospace; font-weight:600;">${lon.toFixed(8)}°E</td>
        </tr>
        <tr>
          <td colspan="2" style="border-top:1px solid #e0dbd2; padding-top:6px; margin-top:6px;"></td>
        </tr>
        <tr>
          <td style="color:#6b9a78; padding:3px 0; font-size:11px; text-transform:uppercase; font-weight:600; letter-spacing:0.08em;">Timestamp</td>
          <td style="font-size:12px;">${new Date().toLocaleString()}</td>
        </tr>
      </table>
    </div>`;

  const icon = L.divIcon({
    className: '',
    html: `<div style="width:16px;height:16px;background:#c8922a;border:3px solid #0a2e1a;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.4);"></div>`,
    iconSize:   [16, 16],
    iconAnchor: [8, 8]
  });

  mapMarker = L.marker([lat, lon], { icon }).addTo(map);
  mapMarker.bindPopup(popupContent, { maxWidth: 280 }).openPopup();
  map.setView([lat, lon], 12, { animate: true, duration: 1 });
}

function clearMarker() {
  if (mapMarker) { map.removeLayer(mapMarker); mapMarker = null; }
}

// ═══════════════════════════════════════════════════════
//  EXPORT SINGLE RESULT TO CSV
// ═══════════════════════════════════════════════════════
function exportSingle() {
  if (!currentResult) return;
  const r      = currentResult;
  const tgtDef = CRS_DEF[r.tgtKey];
  const srcDef = CRS_DEF[r.srcKey];
  let header, row;

  if (tgtDef.coordType === 'geographic') {
    header = 'Source_CRS,Target_CRS,Input_V1,Input_V2,Result_Longitude,Result_Latitude,WGS84_Lat,WGS84_Lon,Warnings,Timestamp';
    row    = `${srcDef.name},${tgtDef.name},${r.v1},${r.v2},${r.v1.toFixed(8)},${r.v2.toFixed(8)},${r.wgsLat.toFixed(8)},${r.wgsLon.toFixed(8)},"${r.warnings.map(w=>w.msg).join('; ')}",${r.timestamp.toISOString()}`;
  } else {
    header = 'Source_CRS,Target_CRS,Input_V1,Input_V2,Result_Easting,Result_Northing,WGS84_Lat,WGS84_Lon,Warnings,Timestamp';
    row    = `${srcDef.name},${tgtDef.name},${r.v1},${r.v2},${r.v1.toFixed(3)},${r.v2.toFixed(3)},${r.wgsLat.toFixed(8)},${r.wgsLon.toFixed(8)},"${r.warnings.map(w=>w.msg).join('; ')}",${r.timestamp.toISOString()}`;
  }
  downloadCSV(header + '\n' + row, 'nigeriageo_result.csv');
}

// ═══════════════════════════════════════════════════════
//  BATCH CSV — DRAG & DROP HANDLERS
// ═══════════════════════════════════════════════════════
function dragOver(e) {
  e.preventDefault();
  document.getElementById('fileDrop').classList.add('drag-over');
}

function dragLeave(e) {
  document.getElementById('fileDrop').classList.remove('drag-over');
}

function dropFile(e) {
  e.preventDefault();
  document.getElementById('fileDrop').classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file) processCSV(file);
}

function loadCSV(input) {
  const file = input.files[0];
  if (file) processCSV(file);
}

// ═══════════════════════════════════════════════════════
//  BATCH CSV — PROCESS FILE
// ═══════════════════════════════════════════════════════
function processCSV(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const text  = e.target.result;
    const lines = text.trim().split('\n').filter(l => l.trim());
    if (lines.length < 2) {
      alert('CSV must have a header row and at least one data row.');
      return;
    }

    const srcKey = document.getElementById('batchSrc').value;
    const tgtKey = document.getElementById('batchTgt').value;
    const tgtDef = CRS_DEF[tgtKey];

    const progress = document.getElementById('batchProgress');
    const bar      = document.getElementById('batchBar');
    progress.style.display = 'block';

    batchResults = [];
    const dataRows = lines.slice(1);
    let processed  = 0;

    function processNext() {
      if (processed >= dataRows.length) {
        progress.style.display = 'none';
        renderBatchTable(srcKey, tgtKey);
        return;
      }

      const raw   = dataRows[processed].trim();
      if (!raw) { processed++; processNext(); return; }

      const parts = raw.split(',');
      const id    = parts[0]?.trim() || String(processed + 1);
      const v1    = parseFloat(parts[1]);
      const v2    = parseFloat(parts[2]);

      const row = {
        id,
        v1_in: parts[1]?.trim(),
        v2_in: parts[2]?.trim(),
        status: 'OK',
        error: '',
        v1_out: '', v2_out: '',
        wgsLat: '', wgsLon: '',
        warnings: ''
      };

      if (isNaN(v1) || isNaN(v2)) {
        row.status = 'ERROR';
        row.error  = 'Invalid coordinates';
      } else {
        try {
          const r    = transform(v1, v2, srcKey, tgtKey);
          row.v1_out = tgtDef.coordType === 'geographic' ? r.v1.toFixed(8) : r.v1.toFixed(3);
          row.v2_out = tgtDef.coordType === 'geographic' ? r.v2.toFixed(8) : r.v2.toFixed(3);
          row.wgsLat = r.wgsLat.toFixed(8);
          row.wgsLon = r.wgsLon.toFixed(8);
          row.warnings = r.warnings.map(w => w.msg).join('; ');
        } catch (ex) {
          row.status = 'ERROR';
          row.error  = ex.message;
        }
      }

      batchResults.push(row);
      processed++;
      bar.style.width = (processed / dataRows.length * 100) + '%';
      setTimeout(processNext, 0);
    }

    processNext();
  };
  reader.readAsText(file);
}

// ═══════════════════════════════════════════════════════
//  BATCH CSV — RENDER RESULTS TABLE
// ═══════════════════════════════════════════════════════
function renderBatchTable(srcKey, tgtKey) {
  const tgtDef = CRS_DEF[tgtKey];
  const ok     = batchResults.filter(r => r.status === 'OK').length;
  const err    = batchResults.filter(r => r.status === 'ERROR').length;

  document.getElementById('batchSummary').textContent =
    `${batchResults.length} records: ${ok} OK, ${err} error(s)`;

  const label1 = tgtDef.coordType === 'geographic' ? 'Longitude' : 'Easting (m)';
  const label2 = tgtDef.coordType === 'geographic' ? 'Latitude'  : 'Northing (m)';

  document.getElementById('batchHead').innerHTML = `
    <th>ID</th><th>Input X/Lon</th><th>Input Y/Lat</th>
    <th>${label1}</th><th>${label2}</th>
    <th>WGS84 Lat</th><th>WGS84 Lon</th>
    <th>Status</th><th>Warnings / Errors</th>`;

  document.getElementById('batchBody').innerHTML = batchResults.map(r => `
    <tr>
      <td>${r.id}</td>
      <td>${r.v1_in}</td>
      <td>${r.v2_in}</td>
      <td>${r.v1_out}</td>
      <td>${r.v2_out}</td>
      <td>${r.wgsLat}</td>
      <td>${r.wgsLon}</td>
      <td class="${r.status === 'OK' ? 'status-ok' : 'status-err'}">${r.status}</td>
      <td style="font-size:11px; max-width:200px;">${r.error || r.warnings || '—'}</td>
    </tr>`).join('');

  document.getElementById('batchResultWrap').style.display = 'block';
}

// ═══════════════════════════════════════════════════════
//  BATCH CSV — EXPORT RESULTS
// ═══════════════════════════════════════════════════════
function exportBatch() {
  if (!batchResults.length) return;
  const tgtDef = CRS_DEF[document.getElementById('batchTgt').value];
  const l1     = tgtDef.coordType === 'geographic' ? 'Longitude' : 'Easting_m';
  const l2     = tgtDef.coordType === 'geographic' ? 'Latitude'  : 'Northing_m';
  const header = `ID,Input_X,Input_Y,${l1},${l2},WGS84_Lat,WGS84_Lon,Status,Notes`;
  const rows   = batchResults.map(r =>
    `${r.id},${r.v1_in},${r.v2_in},${r.v1_out},${r.v2_out},${r.wgsLat},${r.wgsLon},${r.status},"${r.error || r.warnings}"`
  );
  downloadCSV(header + '\n' + rows.join('\n'), 'batch_transform_results.csv');
}

function downloadTemplate() {
  const text = [
    'ID,X_or_Easting,Y_or_Northing',
    'Abuja_FCT,560171.842,559137.484',
    'Kano_State,681114.917,885033.287',
    'Lagos_West,109078.821,271390.344'
  ].join('\n');
  downloadCSV(text, 'batch_template.csv');
}

function downloadCSV(content, filename) {
  const a   = document.createElement('a');
  a.href    = 'data:text/csv;charset=utf-8,' + encodeURIComponent(content);
  a.download = filename;
  a.click();
}

// ═══════════════════════════════════════════════════════
//  CRS REFERENCE PANEL (tab 3)
// ═══════════════════════════════════════════════════════
function buildCrsRef() {
  const panel = document.getElementById('crsRefPanel');
  panel.innerHTML = `
    <div class="form-card">
      <div class="form-card-header">Nigerian CRS Reference Guide</div>
      <div class="form-card-body">
        ${Object.entries(CRS_DEF).map(([k, def]) => `
          <div style="border-left:4px solid ${def.color}; padding:12px 14px; background:#f9f6f1; border-radius:0 8px 8px 0; margin-bottom:10px;">
            <div style="font-weight:700; font-size:1rem; color:#0a2e1a; margin-bottom:6px;">${def.name}</div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; font-size:13px;">
              <div>
                <span style="color:#6b9a78; font-size:11px; text-transform:uppercase; font-weight:600; letter-spacing:0.08em;">EPSG</span><br>
                <code style="font-family:'IBM Plex Mono',monospace;">${def.epsg}</code>
              </div>
              <div>
                <span style="color:#6b9a78; font-size:11px; text-transform:uppercase; font-weight:600; letter-spacing:0.08em;">Type</span><br>
                ${def.type}
              </div>
              <div>
                <span style="color:#6b9a78; font-size:11px; text-transform:uppercase; font-weight:600; letter-spacing:0.08em;">Datum</span><br>
                ${def.datum}
              </div>
              <div>
                <span style="color:#6b9a78; font-size:11px; text-transform:uppercase; font-weight:600; letter-spacing:0.08em;">Units</span><br>
                ${def.units}
              </div>
              <div style="grid-column:1/-1;">
                <span style="color:#6b9a78; font-size:11px; text-transform:uppercase; font-weight:600; letter-spacing:0.08em;">Area of Use</span><br>
                ${def.areaOfUse}
              </div>
            </div>
          </div>`).join('')}
      </div>
    </div>`;
}
