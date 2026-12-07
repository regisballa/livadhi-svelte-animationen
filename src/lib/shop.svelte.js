import { tick } from 'svelte';
import { PRODUCTS } from './data.js';
import { load, save } from './storage.js';
import { onTimerDone } from './timer.svelte.js';

/**
 * Globaler Shop-Zustand (Svelte 5 Runes in einer .svelte.js-Datei).
 * Das Objekt wird exportiert und nur verändert, nie neu zugewiesen.
 */
export const shop = $state({
  /** @type {{ id: string, qty: number }[]} */
  items: [],
  cartOpen: false,
  /** @type {string | null} geöffnetes Produkt im Detail-Fenster */
  selected: null,
  /** @type {string | null} geöffneter Journal-Artikel */
  article: null,
  /** Kreis, der in den Warenkorb fliegt */
  /** @type {{ id: string, n: number, source: 'card' | 'modal', phase: 'from' | 'to' } | null} */
  token: null,
  /** Navigation kurz festhalten, damit das Ziel sichtbar ist */
  pinNav: false,
  /** @type {{ id: number, text: string, action?: { label: string, run: () => void } } | null} */
  toast: null,
  /** Merkliste (bleibt im Browser gespeichert) */
  /** @type {string[]} */
  favorites: load('favorites', []),
  /** Suchtext im Shop */
  query: '',
  /** Aktiver Filter im Shop (auch vom Footer aus setzbar) */
  category: 'Alle',
  /**
   * Von wo wurde das Produkt-Fenster geöffnet? Nur dieser Ort gibt sein Bild
   * per crossfade ab. So fliegt das Bild nie von einer Karte, die man gar nicht sieht.
   * @type {'card' | 'quiz' | 'other'}
   */
  from: 'other',
  /** Bis zu drei Kräuter zum Vergleichen */
  /** @type {string[]} */
  compare: [],
  compareOpen: false,
  /** Eigene Sterne-Bewertungen (bleiben im Browser gespeichert) */
  /** @type {Record<string, number>} */
  ratings: load('ratings', {})
});

const byId = new Map(PRODUCTS.map((p) => [p.id, p]));

/** @param {string} id */
export const product = (id) => /** @type {import('./data.js').Product} */ (byId.get(id));

let tokenCount = 0;
let toastCount = 0;
/** @type {ReturnType<typeof setTimeout> | undefined} */
let toastTimer;

/**
 * Zeigt eine kurze Meldung unten auf der Seite.
 * Mit action gibt es einen Knopf in der Meldung (z. B. "Rückgängig").
 * @param {string} text
 * @param {{ label: string, run: () => void }} [action]
 */
export function notify(text, action) {
  clearTimeout(toastTimer);
  shop.toast = { id: ++toastCount, text, action };
  toastTimer = setTimeout(() => (shop.toast = null), action ? 5000 : 2600);
}

export function closeToast() {
  clearTimeout(toastTimer);
  shop.toast = null;
}

onTimerDone((text) => notify(text));

/**
 * Öffnet das Produkt-Fenster.
 * @param {string} id
 * @param {'card' | 'quiz' | 'other'} [from]
 */
export function openProduct(id, from = 'other') {
  shop.from = from;
  shop.selected = id;
}

/**
 * Nimmt ein Kraut in den Vergleich auf oder wieder heraus (höchstens drei).
 * @param {string} id
 */
export function toggleCompare(id) {
  if (shop.compare.includes(id)) {
    shop.compare = shop.compare.filter((c) => c !== id);
    if (shop.compare.length === 0) shop.compareOpen = false;
    return;
  }
  if (shop.compare.length >= 3) {
    notify('Du kannst höchstens drei Kräuter vergleichen');
    return;
  }
  shop.compare = [...shop.compare, id];
}

/**
 * Speichert die eigene Bewertung (1 bis 5 Sterne).
 * @param {string} id
 * @param {number} stars
 */
export function rate(id, stars) {
  shop.ratings = { ...shop.ratings, [id]: stars };
  save('ratings', shop.ratings);
}

/** @param {string} id */
export function toggleFavorite(id) {
  const on = !shop.favorites.includes(id);
  shop.favorites = on ? [...shop.favorites, id] : shop.favorites.filter((f) => f !== id);
  save('favorites', shop.favorites);
  return on;
}

/**
 * Legt ein Produkt in den Warenkorb.
 * Ablauf der Flug-Animation (crossfade):
 * 1. Ein Kreis erscheint beim Produkt (phase 'from').
 * 2. Einen Tick später wechselt er zu 'to': Das Element beim Produkt geht (send),
 *    ein neues Element im Warenkorb-Button kommt (receive). crossfade lässt es fliegen.
 * 3. Danach wird der Kreis entfernt. Ohne Partner läuft die fallback-Animation.
 *
 * @param {string} id
 * @param {number} [qty]
 * @param {'card' | 'modal'} [source]
 */
export async function addToCart(id, qty = 1, source = 'card') {
  shop.pinNav = true;
  shop.token = { id, n: ++tokenCount, source, phase: 'from' };
  await tick();
  if (shop.token) shop.token = { ...shop.token, phase: 'to' };

  setTimeout(() => {
    const existing = shop.items.find((item) => item.id === id);
    if (existing) existing.qty += qty;
    else shop.items.push({ id, qty });
    notify(`${product(id).name} liegt im Warenkorb`);
  }, 650);

  setTimeout(() => {
    shop.token = null;
    shop.pinNav = false;
  }, 1000);
}

/**
 * Entfernt einen Artikel und bietet "Rückgängig" an.
 * @param {string} id
 */
export function removeItem(id) {
  const index = shop.items.findIndex((i) => i.id === id);
  if (index < 0) return;
  const removed = { ...shop.items[index] };
  shop.items = shop.items.filter((i) => i.id !== id);
  notify(`${product(id).name} entfernt`, {
    label: 'Rückgängig',
    run: () => {
      if (shop.items.some((i) => i.id === id)) return;
      const next = [...shop.items];
      next.splice(Math.min(index, next.length), 0, removed);
      shop.items = next;
      closeToast();
    }
  });
}

/**
 * @param {string} id
 * @param {number} delta
 */
export function changeQty(id, delta) {
  const item = shop.items.find((i) => i.id === id);
  if (!item) return;
  if (item.qty + delta <= 0) return removeItem(id);
  item.qty += delta;
}
