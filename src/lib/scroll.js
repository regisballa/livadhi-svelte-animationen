/**
 * Scroll-Werkzeuge als Svelte-5-Attachments ({@attach ...}).
 *
 * Svelte-Transitions laufen nur, wenn ein Element in den DOM kommt.
 * Für Scroll-Reveals wollen wir aber keinen Layout-Sprung. Darum ruft
 * reveal() dieselben Transition-Funktionen (fly, blur, maskUp ...) selbst
 * auf, sobald das Element sichtbar wird, und spielt ihr css() genau so ab,
 * wie Svelte es intern tut: Frames vorab berechnen, dann element.animate().
 */

const reduced = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Wandelt einen CSS-String wie "opacity: 0.5; transform: ..." in ein Keyframe-Objekt um.
 * @param {string} css
 * @returns {Record<string, string>}
 */
function toKeyframe(css) {
  /** @type {Record<string, string>} */
  const frame = {};
  for (const part of css.split(';')) {
    const index = part.indexOf(':');
    if (index < 0) continue;
    const key = part.slice(0, index).trim();
    if (!key) continue;
    const camel = key.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    frame[camel === 'float' ? 'cssFloat' : camel] = part.slice(index + 1).trim();
  }
  return frame;
}

/**
 * Spielt eine Svelte-Transition als Intro ab, ohne {#if}.
 * @param {HTMLElement | SVGElement} node
 * @param {(node: any, params: any) => import('svelte/transition').TransitionConfig} transition z. B. fly aus svelte/transition
 * @param {Record<string, unknown>} params
 */
export function playIntro(node, transition, params) {
  const { delay = 0, duration = 400, easing = (/** @type {number} */ t) => t, css, tick } = transition(node, params);
  if (!css) {
    tick?.(1, 0);
    return;
  }
  const n = Math.max(1, Math.ceil(duration / (1000 / 60)));
  const keyframes = [];
  for (let i = 0; i <= n; i += 1) {
    const t = easing(i / n);
    keyframes.push(toKeyframe(css(t, 1 - t)));
  }
  // fill: 'backwards' zeigt den ersten Frame schon während des Delays
  node.animate(keyframes, { duration, delay, fill: 'backwards' });
}

/**
 * Attachment: Element erscheint mit einer Svelte-Transition, sobald es in den Viewport scrollt.
 * Benutzung: <h2 {@attach reveal(fly, { y: 40, delay: 100 })}>
 *
 * @param {(node: any, params: any) => import('svelte/transition').TransitionConfig} transition
 * @param {Record<string, unknown>} [params]
 * @param {{ margin?: string }} [options]
 * @returns {import('svelte/attachments').Attachment<HTMLElement | SVGElement>}
 */
export function reveal(transition, params = {}, { margin = '0px 0px -12% 0px' } = {}) {
  return (node) => {
    if (reduced()) return;
    // Bis zum Sichtbarwerden ausblenden, damit nichts kurz aufblitzt
    node.style.opacity = '0';
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        observer.disconnect();
        node.style.opacity = '';
        playIntro(node, transition, params);
      },
      { rootMargin: margin }
    );
    observer.observe(node);
    return () => observer.disconnect();
  };
}

/**
 * Attachment: ruft eine Funktion einmal auf, wenn das Element sichtbar wird.
 * @param {() => void} callback
 * @param {number} [threshold]
 * @returns {import('svelte/attachments').Attachment<HTMLElement>}
 */
export function inview(callback, threshold = 0.35) {
  return (node) => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        observer.disconnect();
        callback();
      },
      { threshold }
    );
    observer.observe(node);
    return () => observer.disconnect();
  };
}

/**
 * Attachment: meldet den Scroll-Fortschritt eines Elements (0 bis 1).
 * mode 'through': 0 = Oberkante erreicht den unteren Rand, 1 = Unterkante verlässt den oberen Rand.
 * mode 'sticky':  0 = Oberkante oben, 1 = Unterkante unten (für Sektionen mit position: sticky innen).
 *
 * @param {(progress: number) => void} callback
 * @param {'through' | 'sticky'} [mode]
 * @returns {import('svelte/attachments').Attachment<HTMLElement>}
 */
export function scrollProgress(callback, mode = 'through') {
  return (node) => {
    let frame = 0;
    const update = () => {
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight;
      const raw = mode === 'sticky' ? -rect.top / Math.max(1, rect.height - vh) : (vh - rect.top) / (vh + rect.height);
      callback(Math.min(1, Math.max(0, raw)));
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    update();
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
    };
  };
}

/**
 * Attachment: Parallax. Das Element bewegt sich langsamer oder schneller als die Seite.
 * Gemessen wird am Eltern-Element, weil das eigene transform die Messung verfälschen würde.
 * @param {number} speed z. B. 0.2 = bewegt sich mit 20 % Gegenbewegung
 * @returns {import('svelte/attachments').Attachment<HTMLElement | SVGElement>}
 */
export function parallax(speed = 0.15) {
  return (node) => {
    if (reduced()) return;
    let frame = 0;
    const reference = node.parentElement ?? node;
    const update = () => {
      const rect = reference.getBoundingClientRect();
      const offset = rect.top + rect.height / 2 - window.innerHeight / 2;
      node.style.transform = `translate3d(0, ${(-offset * speed).toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', onScroll);
    };
  };
}

/**
 * Attachment: "magnetischer" Button. Er folgt dem Mauszeiger ein kleines Stück.
 * @param {number} [strength]
 * @returns {import('svelte/attachments').Attachment<HTMLElement>}
 */
export function magnetic(strength = 0.3) {
  return (node) => {
    if (reduced() || !matchMedia('(pointer: fine)').matches) return;
    /** @param {PointerEvent} event */
    const move = (event) => {
      const rect = node.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * strength;
      const y = (event.clientY - rect.top - rect.height / 2) * strength;
      node.animate({ transform: `translate(${x}px, ${y}px)` }, { duration: 400, fill: 'forwards', easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    };
    const leave = () => {
      node.animate({ transform: 'translate(0, 0)' }, { duration: 700, fill: 'forwards', easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    };
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerleave', leave);
    return () => {
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerleave', leave);
    };
  };
}
