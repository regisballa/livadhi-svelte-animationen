<script>
  import { fly } from 'svelte/transition';
  import { backOut } from 'svelte/easing';
  import { timer, clock, resetTimer } from '../../lib/timer.svelte.js';
  import { shop, openProduct } from '../../lib/shop.svelte.js';

  // Nur zeigen, wenn ein Timer läuft und sein Produkt-Fenster gerade nicht offen ist
  const show = $derived(timer.id !== null && (timer.running || timer.done) && shop.selected !== timer.id);
  const progress = $derived(timer.total ? 1 - timer.remaining / timer.total : 0);
  const R = 15;
  const C = 2 * Math.PI * R;
</script>

{#if show}
  <div class="fixed bottom-6 left-5 z-[78] flex items-center gap-1 rounded-full bg-cream py-1.5 pr-1.5 pl-1.5 shadow-[0_20px_40px_-20px_rgba(42,38,32,0.55),inset_0_0_0_1px_rgba(42,38,32,0.1)] md:left-8" in:fly={{ y: 40, duration: 700, easing: backOut }} out:fly={{ y: 40, duration: 300 }}>
    <button class="flex items-center gap-3 rounded-full py-1 pr-3 pl-1 text-left" onclick={() => timer.id && openProduct(timer.id)} aria-label="Tee-Timer öffnen">
      <svg viewBox="0 0 36 36" class={['h-9 w-9 -rotate-90', timer.done && 'animate-pulse']} aria-hidden="true">
        <circle cx="18" cy="18" r={R} fill="none" stroke="var(--color-ink)" stroke-opacity="0.12" stroke-width="3" />
        <circle cx="18" cy="18" r={R} fill="none" stroke="var(--color-olive)" stroke-width="3" stroke-linecap="round" stroke-dasharray={C} stroke-dashoffset={C * (1 - progress)} />
      </svg>
      <span>
        <span class="block text-[12px] text-ink-soft">{timer.done ? 'Fertig' : 'Ziehzeit'} {timer.name}</span>
        <span class="block text-[16px] font-semibold tabular-nums">{timer.done ? 'Genießen' : clock(timer.remaining)}</span>
      </span>
    </button>
    <button class="grid h-9 w-9 place-items-center rounded-full text-ink-soft hover:bg-ink/5 hover:text-ink" onclick={resetTimer} aria-label="Timer beenden">
      <svg viewBox="0 0 16 16" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3 L13 13 M13 3 L3 13" /></svg>
    </button>
  </div>
{/if}
