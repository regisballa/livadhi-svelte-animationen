<script>
  import { onMount } from 'svelte';
  import { Tween } from 'svelte/motion';
  import { cubicInOut } from 'svelte/easing';
  import { fade } from 'svelte/transition';
  import { maskUp, curtain } from '../../lib/transitions.js';
  import { sendLogo } from '../../lib/crossfades.js';

  /**
   * Ladebildschirm.
   * - Buchstaben gleiten mit maskUp hoch.
   * - Ein Tween zählt von 0 bis 100.
   * - Danach: Der Hintergrund wischt mit curtain nach oben weg und das Logo
   *   fliegt mit crossfade (sendLogo) an seinen Platz in der Navigation.
   * @type {{ ondone: () => void }}
   */
  let { ondone } = $props();

  const LETTERS = [...'Livadhi'];
  let show = $state(false);

  // Beim zweiten Besuch (gleiche Sitzung) ist der Ladebildschirm kürzer
  let repeat = false;
  // Wer weniger Bewegung möchte, bekommt den kurzen Ladebildschirm
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  try {
    repeat = reduced || sessionStorage.getItem('livadhi:seen') === '1';
    sessionStorage.setItem('livadhi:seen', '1');
  } catch {
    repeat = false;
  }

  const progress = new Tween(0, { duration: repeat ? 800 : 1900, easing: cubicInOut });
  let finished = false;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;

  /** Beenden, auch vorzeitig per Klick oder Taste */
  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    progress.set(100, { duration: 250 }).then(() => ondone());
  }

  onMount(() => {
    // Während des Ladens nicht scrollen
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    scrollTo(0, 0);

    // Intros laufen nicht beim allerersten Mount, darum erst jetzt anzeigen
    show = true;
    progress.target = 100;
    timer = setTimeout(() => {
      finished = true;
      ondone();
    }, repeat ? 1250 : 2400);

    return () => {
      clearTimeout(timer);
      root.style.overflow = '';
    };
  });
</script>

<!-- Hintergrund: eigenes Element, damit der Vorhang das fliegende Logo nicht abschneidet -->
<svelte:window onkeydown={finish} />

<!-- Klick irgendwo überspringt den Ladebildschirm -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="fixed inset-0 z-[90] cursor-pointer bg-ink text-cream" onclick={finish} out:curtain={{ duration: 1100 }}>
  <!-- Weiches Licht von oben -->
  <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,rgba(198,123,92,0.22),transparent_60%)]"></div>
  {#if show}
    <div class="absolute bottom-8 left-6 md:left-10" transition:fade={{ duration: 400 }}>
      <p class="eyebrow text-cream/60">Bergkräuter aus Albanien</p>
    </div>
    <div class="absolute bottom-8 left-1/2 hidden -translate-x-1/2 md:block" transition:fade={{ duration: 400 }}>
      <p class="text-[12px] text-cream/40">Klicken oder Taste drücken zum Überspringen</p>
    </div>
    <div class="absolute right-6 bottom-6 md:right-10" transition:fade={{ duration: 400 }}>
      <span class="display text-[clamp(64px,12vw,160px)] text-cream/90 tabular-nums">{Math.round(progress.current)}</span>
    </div>
  {/if}
</div>

<!-- Logo: fliegt per crossfade in die Navigation -->
<div class="pointer-events-none fixed inset-0 z-[91] flex items-center justify-center">
  <span class="display flex text-[clamp(64px,14vw,200px)] text-cream" out:sendLogo={{ key: 'logo' }}>
    {#if show}
      {#each LETTERS as letter, i (i)}
        <span class="inline-block overflow-hidden pb-[0.1em]">
          <span class={['inline-block', i === 3 && 'italic']} in:maskUp|global={{ delay: 150 + i * 80, duration: 1100 }}>{letter}</span>
        </span>
      {/each}
    {/if}
  </span>
</div>
