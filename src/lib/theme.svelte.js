import { Tween } from 'svelte/motion';
import { cubicInOut } from 'svelte/easing';
import { interpolatePalette } from './color.js';
import { load, save } from './storage.js';

/**
 * Tag und Nacht.
 * Alle Farben der Seite sind CSS-Variablen (Tailwind v4: --color-cream, --color-ink ...).
 * Ein Tween mischt die ganze Palette von Tag zu Nacht. Bei jedem Frame schreiben
 * wir die gemischten Farben auf <html>. So wechselt jede Fläche weich, ohne dass
 * eine Komponente etwas davon wissen muss.
 */

/** Tag: die normalen Farben aus app.css */
const DAY = {
  cream: '#F5F0E1',
  'cream-2': '#ECE3D0',
  ink: '#2A2620',
  'ink-soft': '#5E574B',
  terra: '#9A3412',
  'terra-deep': '#7C2D12',
  olive: '#5A6A2E',
  'olive-deep': '#3F4A22',
  sage: '#A3AD85',
  'clay-light': '#E8B89C',
  mist: '#DCDDC6',
  'hill-far': '#E6DCC4',
  'hill-mid': '#C9BC97',
  'hill-near': '#5A6A2E'
};

/**
 * Nacht: Hell und Dunkel tauschen die Rollen.
 * Text hat auch hier mindestens 4,5 : 1 Kontrast:
 * ink auf cream 14,1 : 1, ink-soft 8,2 : 1, terra 8,1 : 1, olive 9,5 : 1.
 */
const NIGHT = {
  cream: '#1C1A16',
  'cream-2': '#26231E',
  ink: '#EFE7D6',
  'ink-soft': '#BBB19E',
  terra: '#E8A07B',
  'terra-deep': '#F1B898',
  olive: '#B9C67F',
  'olive-deep': '#CBD4A1',
  sage: '#59604A',
  'clay-light': '#7E2F12',
  mist: '#34352B',
  'hill-far': '#2B2822',
  'hill-mid': '#38332A',
  'hill-near': '#2E3820'
};

const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const theme = $state({ night: /** @type {boolean} */ (load('night', false)) });

/** Die Palette selbst ist der Tween. interpolate mischt jede Farbe einzeln. */
export const palette = new Tween(theme.night ? NIGHT : DAY, {
  duration: reduced ? 0 : 1400,
  easing: cubicInOut,
  interpolate: interpolatePalette
});

export function toggleNight() {
  theme.night = !theme.night;
  save('night', theme.night);
  palette.target = theme.night ? NIGHT : DAY;
}

/**
 * Schreibt die aktuellen Farben als CSS-Variablen auf <html>.
 * @param {Record<string, string>} colors
 */
export function applyPalette(colors) {
  const style = document.documentElement.style;
  for (const [name, value] of Object.entries(colors)) style.setProperty(`--color-${name}`, value);
  style.colorScheme = theme.night ? 'dark' : 'light';
}
