<script>
  import { crossfade, fade, fly } from 'svelte/transition';
  import { quintOut } from 'svelte/easing';
  import Sprig from '../ui/Sprig.svelte';
  import { sendProduct, receiveProduct } from '../../lib/crossfades.js';
  import { slideIn, slideOut, blurUp } from '../../lib/transitions.js';
  import { photos } from '../../lib/photos.js';
  import { captionsFor } from '../../lib/data.js';

  /**
   * Bild-Slider im Detail-Fenster.
   * Folie 1 ist die gezeichnete Pflanze (sie fliegt per crossfade aus der Karte heraus).
   * Danach kommen die Fotos aus src/assets/photos/<produkt-id>/.
   * Ohne Fotos zeigt der Slider Platzhalter.
   * @type {{ product: import('../../lib/data.js').Product }}
   */
  let { product } = $props();

  /** @type {{ kind: 'art' | 'photo' | 'placeholder', caption: string, src?: string }[]} */
  const slides = $derived.by(() => {
    const captions = captionsFor(product);
    const files = photos(product.id);
    return [
      { kind: /** @type {const} */ ('art'), caption: 'Gezeichnet' },
      ...(files.length
        ? files.map((src, i) => ({ kind: /** @type {const} */ ('photo'), src, caption: captions[i] ?? product.name }))
        : captions.map((caption) => ({ kind: /** @type {const} */ ('placeholder'), caption })))
    ];
  });

  // Fotos schon beim Öffnen laden, damit beim Wechseln nichts leer aufblitzt
  $effect(() => {
    for (const item of slides) {
      if (item.src) new Image().src = item.src;
    }
  });

  let index = $state(0);
  let dir = $state(1);
  const slide = $derived(slides[index]);

  // Kleiner Rahmen um das aktive Vorschaubild: wandert per crossfade
  const [sendRing, receiveRing] = crossfade({ duration: 500, easing: quintOut });

  /** @param {number} target */
  function go(target) {
    const next = (target + slides.length) % slides.length;
    if (next === index) return;
    // Richtung zuerst setzen: Die Transitions lesen dir beim Start
    dir = target > index ? 1 : -1;
    index = next;
  }

  /** @param {KeyboardEvent} event */
  function onKey(event) {
    if (event.key === 'ArrowRight') go(index + 1);
    if (event.key === 'ArrowLeft') go(index - 1);
  }

  // Wischen auf dem Handy
  let startX = 0;
  /** @param {PointerEvent} event */
  const down = (event) => (startX = event.clientX);
  /** @param {PointerEvent} event */
  function up(event) {
    const dx = event.clientX - startX;
    if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
  }
</script>

<svelte:window onkeydown={onKey} />

<div class="w-full max-w-[520px] justify-self-center">
  <div class="relative aspect-[4/5] w-full">
    <!-- Die Kachel selbst ist mit der Produktkarte per crossfade verbunden -->
    <div
      class="arch absolute inset-0 touch-pan-y overflow-hidden [clip-path:inset(0_round_50%_50%_28px_28px_/_40%_40%_28px_28px)]"
      style="background:{product.tint}"
      in:receiveProduct={{ key: `tile-${product.id}` }}
      out:sendProduct={{ key: `tile-${product.id}` }}
      onpointerdown={down}
      onpointerup={up}
      role="region"
      aria-roledescription="Bild-Slider"
      aria-label="Bilder von {product.name}"
    >
      {#key index}
        <div class="absolute inset-0" style="background:{product.tint}" in:slideIn={{ dir }} out:slideOut={{ dir }}>
          {#if slide.kind === 'art'}
            <Sprig kind={product.kind} seed={product.id} animate delay={index === 0 ? 350 : 0} class="absolute inset-[8%] h-[84%] w-[84%]" />
          {:else if slide.kind === 'photo'}
            <img src={slide.src} alt="{product.name}: {slide.caption}" class="kenburns h-full w-full object-cover" draggable="false" />
          {:else}
            <!-- Platzhalter, bis echte Fotos im Ordner liegen -->
            <div class="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.45),transparent_70%)]">
              <Sprig kind={product.kind} seed="{product.id}-{index}" class="h-[62%] w-[62%] opacity-40" />
              <span class="absolute bottom-[18%] rounded-full border border-ink/20 bg-cream/70 px-4 py-1.5 text-[13px] font-semibold backdrop-blur-sm">Foto folgt</span>
            </div>
          {/if}
        </div>
      {/key}

      <span class="absolute top-7 left-1/2 z-10 -translate-x-1/2 rounded-full bg-cream/80 px-3 py-1.5 text-[13px] font-bold backdrop-blur-sm">{product.altitude.toLocaleString('de-AT')} m</span>

      <!-- Steuerung erscheint erst, wenn die Kachel gelandet ist -->
      <div class="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 bg-gradient-to-t from-ink/45 to-transparent p-5 pt-16 text-cream" in:fade|global={{ delay: 700, duration: 500 }}>
        <div class="min-w-0">
          <span class="relative block h-5 overflow-hidden text-[13px] font-semibold tabular-nums">
            {#key index}
              <span class="absolute inset-0" in:fly={{ y: 20, duration: 600, easing: quintOut }} out:fly={{ y: -20, duration: 600, easing: quintOut }}>0{index + 1} / 0{slides.length}</span>
            {/key}
          </span>
          <span class="relative mt-1 block h-8 overflow-hidden">
            {#key index}
              <span class="display absolute inset-0 text-[26px] leading-none whitespace-nowrap" in:blurUp={{ y: 16, duration: 700, delay: 200 }} out:fade={{ duration: 200 }}>{slide.caption}</span>
            {/key}
          </span>
        </div>
        <div class="flex gap-2">
          <button class="grid h-11 w-11 place-items-center rounded-full border border-cream/50 backdrop-blur-sm transition-colors hover:bg-cream hover:text-ink" onclick={() => go(index - 1)} aria-label="Vorheriges Bild">
            <svg viewBox="0 0 16 16" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M13 8 H3 M7 4 L3 8 L7 12" /></svg>
          </button>
          <button class="grid h-11 w-11 place-items-center rounded-full bg-cream text-ink transition-colors hover:bg-clay" onclick={() => go(index + 1)} aria-label="Nächstes Bild">
            <svg viewBox="0 0 16 16" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 8 H13 M9 4 L13 8 L9 12" /></svg>
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Vorschaubilder -->
  <div class="mt-4 flex gap-3" in:fly|global={{ y: 16, delay: 800, duration: 600, easing: quintOut }} out:fade|global={{ duration: 150 }}>
    {#each slides as item, i (i)}
      <button class="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl" style="background:{product.tint}" onclick={() => go(i)} aria-label="Bild {i + 1}: {item.caption}" aria-current={i === index}>
        {#if item.kind === 'photo'}
          <img src={item.src} alt="" class="h-full w-full object-cover" />
        {:else}
          <Sprig kind={product.kind} seed={item.kind === 'art' ? product.id : `${product.id}-${i}`} class={['h-full w-full p-1', item.kind === 'placeholder' && 'opacity-40']} />
        {/if}
        {#if i === index}
          <span class="absolute inset-0 rounded-xl border-2 border-ink" in:receiveRing={{ key: 'ring' }} out:sendRing={{ key: 'ring' }}></span>
        {/if}
      </button>
    {/each}
  </div>
</div>

<style>
  /* Langsames Zurückzoomen der Fotos (Ken-Burns-Effekt) */
  .kenburns {
    animation: kenburns 9s cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  @keyframes kenburns {
    from { transform: scale(1.12); }
    to { transform: scale(1); }
  }
</style>
