
/**
 * Ziehzeit-Timer für Tee. Er ist global, damit er weiterläuft,
 * wenn man das Produkt-Fenster schließt. Dann zeigt ein kleiner Chip unten links den Stand.
 * Am Ende erscheint eine Meldung.
 */
export const timer = $state({
  /** @type {string | null} */
  id: null,
  name: '',
  total: 0,
  remaining: 0,
  running: false,
  done: false
});

/** @type {ReturnType<typeof setInterval> | undefined} */
let interval;
let endsAt = 0;

/** @type {(text: string) => void} */
let announce = () => {};

/** @param {(text: string) => void} fn */
export function onTimerDone(fn) {
  announce = fn;
}

function loop() {
  clearInterval(interval);
  interval = setInterval(() => {
    timer.remaining = Math.max(0, (endsAt - Date.now()) / 1000);
    if (timer.remaining <= 0) {
      clearInterval(interval);
      timer.running = false;
      timer.done = true;
      announce(`Dein ${timer.name} ist fertig. Guten Genuss!`);
    }
  }, 200);
}

/**
 * @param {string} id
 * @param {string} name
 * @param {number} minutes
 */
export function startTimer(id, name, minutes) {
  if (timer.id !== id || timer.done || timer.remaining <= 0) {
    timer.id = id;
    timer.name = name;
    timer.total = minutes * 60;
    timer.remaining = minutes * 60;
  }
  timer.done = false;
  timer.running = true;
  endsAt = Date.now() + timer.remaining * 1000;
  loop();
}

export function pauseTimer() {
  clearInterval(interval);
  timer.running = false;
}

export function resetTimer() {
  clearInterval(interval);
  timer.id = null;
  timer.running = false;
  timer.done = false;
  timer.remaining = 0;
}

/** @param {number} seconds */
export const clock = (seconds) => {
  const s = Math.ceil(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
