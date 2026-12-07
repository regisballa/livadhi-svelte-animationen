/**
 * Kleiner, sicherer Zugriff auf localStorage.
 * In manchen Umgebungen (privater Modus, eingebettete Seiten) ist der
 * Speicher gesperrt und wirft Fehler. Dann arbeiten wir einfach ohne.
 */

/**
 * @template T
 * @param {string} key
 * @param {T} fallback
 * @returns {T}
 */
export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(`livadhi:${key}`);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * @param {string} key
 * @param {unknown} value
 */
export function save(key, value) {
  try {
    localStorage.setItem(`livadhi:${key}`, JSON.stringify(value));
  } catch {
    // Speicher nicht verfügbar: nichts tun
  }
}
