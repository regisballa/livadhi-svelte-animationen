<script>
  import { fly, fade, scale } from 'svelte/transition';
  import { backOut } from 'svelte/easing';
  import { shop, closeToast } from '../../lib/shop.svelte.js';
</script>

<div class="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center px-4" aria-live="polite">
  {#if shop.toast}
    {#key shop.toast.id}
      <div
        class="pointer-events-auto relative flex items-center gap-3 overflow-hidden rounded-full bg-ink py-2.5 pr-2.5 pl-2.5 text-[14px] font-medium text-cream shadow-[0_24px_48px_-24px_rgba(42,38,32,0.7),inset_0_1px_0_rgba(255,255,255,0.12)]"
        in:fly={{ y: 40, duration: 650, easing: backOut }}
        out:fade={{ duration: 200 }}
      >
        <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-clay text-ink" in:scale={{ start: 0.3, duration: 500, delay: 150, easing: backOut }}>
          <svg viewBox="0 0 16 16" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 8.5 L6.5 12 L13 4.5" /></svg>
        </span>
        <span class={shop.toast.action ? 'pr-1' : 'pr-3'}>{shop.toast.text}</span>
        {#if shop.toast.action}
          {@const action = shop.toast.action}
          <button class="rounded-full bg-cream px-4 py-1.5 text-[13px] font-semibold text-ink transition-colors hover:bg-clay" onclick={action.run}>{action.label}</button>
          <button class="grid h-8 w-8 place-items-center rounded-full text-cream/70 hover:text-cream" onclick={closeToast} aria-label="Meldung schließen">
            <svg viewBox="0 0 16 16" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3 L13 13 M13 3 L3 13" /></svg>
          </button>
          <!-- Ablaufbalken: zeigt, wie lange man noch rückgängig machen kann -->
          <span class="absolute inset-x-0 bottom-0 h-[2px] origin-left animate-[shrink_5s_linear_forwards] bg-clay/70"></span>
        {/if}
      </div>
    {/key}
  {/if}
</div>

<style>
  @keyframes -global-shrink {
    from { transform: scaleX(1); }
    to { transform: scaleX(0); }
  }
</style>
