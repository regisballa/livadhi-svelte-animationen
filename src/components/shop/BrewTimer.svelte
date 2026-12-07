<script>
  import { fly, scale } from 'svelte/transition';
  import { quintOut, backOut } from 'svelte/easing';
  import { timer, startTimer, pauseTimer, resetTimer, clock } from '../../lib/timer.svelte.js';

  /**
   * Ziehzeit-Timer im Produkt-Fenster (nur für Tee).
   * Läuft global weiter, auch wenn das Fenster zu ist.
   * @type {{ product: import('../../lib/data.js').Product }}
   */
  let { product } = $props();

  const minutes = $derived(product.steep ?? 5);
  const mine = $derived(timer.id === product.id);
  const remaining = $derived(mine ? timer.remaining : minutes * 60);
  const progress = $derived(mine && timer.total ? 1 - timer.remaining / timer.total : 0);
  const state = $derived(!mine ? 'idle' : timer.done ? 'done' : timer.running ? 'running' : 'paused');

  const R = 26;
  const C = 2 * Math.PI * R;

  function start() {
    startTimer(product.id, product.name, minutes);
  }
  function pause() {
    pauseTimer();
  }
  function reset() {
    resetTimer();
  }
</script>

<div class="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-[24px] bg-cream-2/80 p-4 pr-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),inset_0_0_0_1px_rgba(42,38,32,0.06)]">
  <div class="relative h-16 w-16 shrink-0">
    <svg viewBox="0 0 64 64" class="h-full w-full -rotate-90" aria-hidden="true">
      <circle cx="32" cy="32" r={R} fill="none" stroke="var(--color-ink)" stroke-opacity="0.1" stroke-width="4" />
      <circle cx="32" cy="32" r={R} fill="none" stroke="var(--color-olive)" stroke-width="4" stroke-linecap="round" stroke-dasharray={C} stroke-dashoffset={C * (1 - progress)} class="transition-[stroke-dashoffset] duration-200 ease-linear" />
    </svg>
    {#if state === 'done'}
      <span class="absolute inset-0 grid place-items-center text-olive" in:scale={{ start: 0.3, duration: 600, easing: backOut }}>
        <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 13 H20 C20 17.4 16.4 20 12 20 C7.6 20 4 17.4 4 13Z" /><path d="M9 9 C8 7.5 10 6.5 9 5 M13 9 C12 7.5 14 6.5 13 5" /></svg>
      </span>
      <span class="absolute inset-0 animate-ping rounded-full border-2 border-olive/40"></span>
    {/if}
  </div>

  <div class="min-w-[92px] flex-1">
    <p class="text-[12px] font-semibold tracking-[0.12em] text-ink-soft uppercase">Ziehzeit</p>
    <p class="relative h-8 overflow-hidden text-[26px] leading-8 font-semibold tabular-nums">
      {#key state === 'done'}
        <span class="absolute inset-0" in:fly={{ y: 24, duration: 500, easing: quintOut }} out:fly={{ y: -24, duration: 300 }}>{state === 'done' ? 'Fertig!' : clock(remaining)}</span>
      {/key}
    </p>
  </div>

  <div class="flex gap-2">
    {#if state === 'running'}
      <button class="grid h-11 w-11 place-items-center rounded-full bg-ink text-cream" onclick={pause} aria-label="Timer pausieren" in:scale={{ start: 0.6, duration: 300 }}>
        <svg viewBox="0 0 16 16" class="h-3.5 w-3.5" fill="currentColor"><rect x="3.5" y="3" width="3" height="10" rx="1" /><rect x="9.5" y="3" width="3" height="10" rx="1" /></svg>
      </button>
    {:else}
      <button class="flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-semibold text-cream transition-colors hover:bg-olive" onclick={start} in:scale={{ start: 0.8, duration: 300 }}>
        <svg viewBox="0 0 16 16" class="h-3.5 w-3.5" fill="currentColor"><path d="M4.5 3 L12.5 8 L4.5 13Z" /></svg>
        {state === 'paused' ? 'Weiter' : state === 'done' ? 'Noch einmal' : 'Timer starten'}
      </button>
    {/if}
    {#if state !== 'idle'}
      <button class="grid h-11 w-11 place-items-center rounded-full border border-ink/25 hover:border-ink" onclick={reset} aria-label="Timer zurücksetzen" in:scale={{ start: 0.6, duration: 300 }}>
        <svg viewBox="0 0 16 16" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 8 A5 5 0 1 0 5 4" /><path d="M2.5 2.5 V5.5 H5.5" /></svg>
      </button>
    {/if}
  </div>
</div>
