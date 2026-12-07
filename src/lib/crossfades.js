import { crossfade } from 'svelte/transition';
import { quintOut, cubicInOut, quartInOut } from 'svelte/easing';

/**
 * Gemeinsame crossfade-Paare. Sie müssen in einer eigenen Datei liegen,
 * damit verschiedene Komponenten dasselbe Paar benutzen. Nur dann findet
 * receive() das passende send()-Element aus einer anderen Komponente.
 */

/** Logo: vom Ladebildschirm in die Navigation */
export const [sendLogo, receiveLogo] = crossfade({ duration: 1100, easing: quartInOut });

/** Produktbild und Name: von der Karte ins Detail-Fenster und zurück */
export const [sendProduct, receiveProduct] = crossfade({
  duration: (d) => Math.min(900, Math.sqrt(d * 900)),
  easing: quintOut,
  fallback: () => ({ duration: 300, css: (t) => `opacity: ${t}` })
});

/** Kleiner Kreis, der vom Produkt in den Warenkorb fliegt */
export const [sendToken, receiveToken] = crossfade({
  duration: 800,
  easing: cubicInOut,
  fallback: () => ({ duration: 350, easing: quintOut, css: (t) => `opacity: ${t}; transform: scale(${t});` })
});

/** Titelbild und Titel: von der Journal-Karte in die Lese-Ansicht */
export const [sendStory, receiveStory] = crossfade({
  duration: (d) => Math.min(1000, Math.sqrt(d * 1000)),
  easing: quintOut,
  fallback: () => ({ duration: 300, css: (t) => `opacity: ${t}` })
});
