/**
 * Kleine Farb-Helfer für Tween-Animationen.
 * Tween aus svelte/motion kann von sich aus nur Zahlen, Arrays und Objekte mit Zahlen
 * mischen. Für Farben wie "#9A3412" geben wir ihm mit der Option `interpolate`
 * eine eigene Funktion.
 */

/** @param {string} hex */
function toRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** @param {number[]} rgb */
function toHex(rgb) {
  return `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Mischt zwei Farben. t = 0 ergibt a, t = 1 ergibt b.
 * @param {string} a
 * @param {string} b
 * @param {number} t
 */
export function mixHex(a, b, t) {
  const x = toRgb(a);
  const y = toRgb(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
}

/**
 * Durchschnitt mehrerer Farben (für die Teemischung).
 * @param {string[]} colors
 */
export function averageHex(colors) {
  if (colors.length === 0) return '#E9DFC6';
  const sum = [0, 0, 0];
  for (const color of colors) toRgb(color).forEach((v, i) => (sum[i] += v));
  return toHex(sum.map((v) => v / colors.length));
}

/**
 * interpolate-Funktion für Tween: eine einzelne Farbe.
 * @param {string} a
 * @param {string} b
 */
export const interpolateHex = (a, b) => (/** @type {number} */ t) => mixHex(a, b, t);

/**
 * interpolate-Funktion für Tween: ein ganzes Objekt mit Farben (z. B. eine Farbpalette).
 * @param {Record<string, string>} a
 * @param {Record<string, string>} b
 */
export const interpolatePalette = (a, b) => (/** @type {number} */ t) =>
  Object.fromEntries(Object.keys(a).map((key) => [key, mixHex(a[key], b[key], t)]));
