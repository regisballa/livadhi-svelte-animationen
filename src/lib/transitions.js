import { cubicOut, quintOut, quartInOut } from 'svelte/easing';

/**
 * Eigene Transitions für Livadhi.
 * Alle geben nur `css` zurück. Svelte rechnet daraus Keyframes und
 * spielt sie mit der Web Animations API ab. Es werden nur transform,
 * opacity, clip-path und filter animiert, kein Layout.
 */

/**
 * Wort schiebt sich von unten in eine Maske (Eltern-Element braucht overflow: hidden).
 * @param {Element} node
 * @param {{ delay?: number, duration?: number, easing?: (t: number) => number }} [params]
 * @returns {import('svelte/transition').TransitionConfig}
 */
export function maskUp(node, { delay = 0, duration = 1000, easing = quintOut } = {}) {
  return {
    delay,
    duration,
    easing,
    css: (t, u) => `transform: translate3d(0, ${(u * 110).toFixed(2)}%, 0) rotate(${(u * 4).toFixed(2)}deg);`
  };
}

/**
 * Vorhang: Das Element wird von unten nach oben weggeschnitten (clip-path).
 * Als out: genutzt, wischt es nach oben weg.
 * @param {Element} node
 * @param {{ delay?: number, duration?: number, easing?: (t: number) => number }} [params]
 * @returns {import('svelte/transition').TransitionConfig}
 */
export function curtain(node, { delay = 0, duration = 1100, easing = quartInOut } = {}) {
  return {
    delay,
    duration,
    easing,
    css: (t, u) => `clip-path: inset(0 0 ${(u * 100).toFixed(2)}% 0);`
  };
}

/**
 * Weich aus der Unschärfe nach oben einblenden.
 * @param {Element} node
 * @param {{ delay?: number, duration?: number, easing?: (t: number) => number, y?: number, amount?: number }} [params]
 * @returns {import('svelte/transition').TransitionConfig}
 */
export function blurUp(node, { delay = 0, duration = 900, easing = cubicOut, y = 24, amount = 10 } = {}) {
  return {
    delay,
    duration,
    easing,
    css: (t, u) =>
      `opacity: ${t}; filter: blur(${(u * amount).toFixed(2)}px); transform: translate3d(0, ${(u * y).toFixed(2)}px, 0);`
  };
}

/**
 * Bild wird mit einer Maske von der Mitte aus aufgedeckt und dabei leicht verkleinert.
 * @param {Element} node
 * @param {{ delay?: number, duration?: number, easing?: (t: number) => number }} [params]
 * @returns {import('svelte/transition').TransitionConfig}
 */
export function unveil(node, { delay = 0, duration = 1300, easing = quintOut } = {}) {
  return {
    delay,
    duration,
    easing,
    css: (t, u) =>
      `clip-path: inset(${(u * 18).toFixed(2)}% ${(u * 12).toFixed(2)}% ${(u * 18).toFixed(2)}% ${(u * 12).toFixed(2)}% round ${(u * 40).toFixed(1)}px); transform: scale(${(1 + u * 0.12).toFixed(4)});`
  };
}

/**
 * Slider: Das neue Bild wird von der Seite her aufgedeckt (clip-path)
 * und zoomt dabei leicht zurück. z-index im Keyframe legt es über das alte Bild.
 * @param {Element} node
 * @param {{ dir?: number, duration?: number, easing?: (t: number) => number }} [params]
 * @returns {import('svelte/transition').TransitionConfig}
 */
export function slideIn(node, { dir = 1, duration = 950, easing = quartInOut } = {}) {
  return {
    duration,
    easing,
    css: (t, u) => {
      const hidden = (u * 100).toFixed(2);
      const inset = dir > 0 ? `0 0 0 ${hidden}%` : `0 ${hidden}% 0 0`;
      return `z-index: 2; clip-path: inset(${inset}); transform: scale(${(1 + u * 0.08).toFixed(4)});`;
    }
  };
}

/**
 * Slider: Das alte Bild gleitet langsamer zur Seite und wird dunkler (Parallax).
 * @param {Element} node
 * @param {{ dir?: number, duration?: number, easing?: (t: number) => number }} [params]
 * @returns {import('svelte/transition').TransitionConfig}
 */
export function slideOut(node, { dir = 1, duration = 950, easing = quartInOut } = {}) {
  return {
    duration,
    easing,
    css: (t, u) => `z-index: 1; transform: translate3d(${(-dir * u * 28).toFixed(2)}%, 0, 0); filter: brightness(${(1 - u * 0.3).toFixed(3)});`
  };
}
