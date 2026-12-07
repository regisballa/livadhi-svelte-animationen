/**
 * Fotos aus src/assets/photos/<ordner>/ einsammeln.
 * import.meta.glob findet zur Build-Zeit alle Dateien. Vite optimiert sie
 * und gibt uns die fertigen URLs. Fehlt ein Ordner, kommt eine leere Liste
 * zurück und die Seite zeigt Platzhalter.
 */
const files = /** @type {Record<string, string>} */ (
  import.meta.glob('../assets/photos/*/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' })
);

/**
 * @param {string} folder z. B. 'bergtee' oder 'journal-1'
 * @returns {string[]} URLs, sortiert nach Dateiname (1, 2, 3 ...)
 */
export function photos(folder) {
  return Object.entries(files)
    .filter(([path]) => path.includes(`/photos/${folder}/`))
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([, url]) => url);
}
