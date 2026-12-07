<script>
  import { onMount } from 'svelte';
  import { fade, fly } from 'svelte/transition';
  import { quintOut } from 'svelte/easing';
  import { Spring } from 'svelte/motion';
  import Sprig from '../ui/Sprig.svelte';
  import Mountains from '../ui/Mountains.svelte';
  import { maskUp, blurUp, unveil } from '../../lib/transitions.js';
  import { photos } from '../../lib/photos.js';
  import { parallax, magnetic } from '../../lib/scroll.js';

  /** @type {{ ready: boolean }} */
  let { ready } = $props();

  // Zeilen der Überschrift. em = kursiv gesetzt
  const LINES = [
    [{ w: 'Kräuter,' }],
    [{ w: 'gewachsen' }, { w: 'über', em: true }],
    [{ w: 'den' }, { w: 'Wolken.' }]
  ];

  // Schwebende Blätter reagieren mit einer Feder auf die Maus
  const mouse = new Spring({ x: 0, y: 0 }, { stiffness: 0.05, damping: 0.5 });

  // Echte Uhrzeit in Theth (Zeitzone Europe/Tirane), läuft live mit
  const formatTime = () => new Intl.DateTimeFormat('de-AT', { timeZone: 'Europe/Tirane', hour: '2-digit', minute: '2-digit' }).format(new Date());
  let thethTime = $state(formatTime());

  onMount(() => {
    /** @param {PointerEvent} e */
    const move = (e) => {
      mouse.target = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 };
    };
    addEventListener('pointermove', move);
    const clockTimer = setInterval(() => (thethTime = formatTime()), 10_000);
    return () => {
      removeEventListener('pointermove', move);
      clearInterval(clockTimer);
    };
  });

  // Hero-Foto: Bergtee-Kanne vor den Bergen (drittes Foto des Bergtees)
  const heroPhoto = photos('bergtee')[2];

  const LEAVES = [
    { x: 8, y: 22, s: 1, r: -30, depth: 40 },
    { x: 46, y: 12, s: 0.6, r: 20, depth: 70 },
    { x: 58, y: 70, s: 0.8, r: 60, depth: 30 },
    { x: 90, y: 18, s: 0.7, r: -60, depth: 90 },
    { x: 30, y: 82, s: 0.5, r: 10, depth: 55 }
  ];
</script>

<section id="top" class="relative flex min-h-[100svh] flex-col overflow-hidden pt-[110px]">
  <!-- Hintergrund: Sonne und drei Bergketten mit unterschiedlicher Parallax-Geschwindigkeit -->
  <div class="pointer-events-none absolute inset-0" aria-hidden="true">
    <!-- Warmes Licht hinter dem Bogenfoto -->
    <div class="absolute top-[8%] right-[-10%] h-[80vh] w-[70vw] rounded-full bg-[radial-gradient(closest-side,rgba(217,164,65,0.28),rgba(198,123,92,0.10)_55%,transparent_100%)]" {@attach parallax(0.2)}></div>
    <div class="absolute inset-x-0 bottom-0 h-[16%] md:h-[min(34%,26vw)]">
      <div class="absolute inset-0" {@attach parallax(0.28)}>
        <Mountains seed={3} height={300} base={0.5} steps={9} fill="var(--color-hill-far)" class="absolute bottom-0 h-full w-full" />
        <div class="absolute inset-x-0 top-[calc(100%-3px)] h-[80%]" style="background:var(--color-hill-far)"></div>
      </div>
    </div>
    <div class="absolute inset-x-0 bottom-0 h-[11%] md:h-[min(24%,18vw)]">
      <div class="absolute inset-0" {@attach parallax(0.16)}>
        <Mountains seed={7} height={230} base={0.58} steps={11} fill="var(--color-hill-mid)" class="absolute bottom-0 h-full w-full" />
        <div class="absolute inset-x-0 top-[calc(100%-3px)] h-[80%]" style="background:var(--color-hill-mid)"></div>
      </div>
    </div>
    <div class="absolute inset-x-0 -bottom-6 h-[8%] md:h-[min(14%,11vw)]">
      <div class="absolute inset-0" {@attach parallax(0.06)}>
        <Mountains seed={11} height={150} base={0.65} steps={14} fill="var(--color-hill-near)" class="absolute bottom-0 h-full w-full" />
        <div class="absolute inset-x-0 top-[calc(100%-3px)] h-[80%]" style="background:var(--color-hill-near)"></div>
      </div>
    </div>
  </div>

  <!-- Schwebende Blätter -->
  {#if ready}
    <div class="pointer-events-none absolute inset-0" aria-hidden="true" in:fade={{ duration: 1600, delay: 900 }}>
      {#each LEAVES as leaf, i (i)}
        <div class="absolute" style="left:{leaf.x}%; top:{leaf.y}%; transform: translate({mouse.current.x * leaf.depth}px, {mouse.current.y * leaf.depth}px);">
          <svg viewBox="0 0 40 20" class="drift w-12" style="--r:{leaf.r}deg; scale:{leaf.s}; animation: drift {6 + i}s ease-in-out {i * -1.3}s infinite;">
            <path d="M2 10 C10 1 30 1 38 10 C30 19 10 19 2 10Z" fill="#A3AD85" stroke="#2A2620" stroke-width="0.8" />
            <path d="M2 10 L34 10" stroke="#2A2620" stroke-width="0.5" opacity="0.6" />
          </svg>
        </div>
      {/each}
    </div>
  {/if}

  <div class="relative mx-auto grid w-full max-w-[1400px] flex-1 items-center gap-14 px-5 pb-[16vh] md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:gap-10 md:px-10 md:pb-[14vh]">
    <div>
      {#if ready}
        <p class="eyebrow mb-6 text-olive" in:fly={{ y: 16, duration: 900, delay: 300, easing: quintOut }}>Wild gesammelt auf 1.200 bis 1.800 m</p>
      {:else}
        <p class="eyebrow mb-6 opacity-0">.</p>
      {/if}

      <h1 class="display text-[clamp(44px,min(7vw,11vh),128px)]">
        {#each LINES as line, li (li)}
          <span class="block">
            {#each line as word, wi (wi)}
              {@const index = li * 2 + wi}
              <span class="inline-block overflow-hidden pr-[0.18em] pb-[0.08em] align-bottom">
                {#if ready}
                  <span class={['inline-block', word.em && 'text-terra italic']} in:maskUp|global={{ delay: 450 + index * 110, duration: 1300 }}>{word.w}</span>
                {:else}
                  <span class="invisible inline-block">{word.w}</span>
                {/if}
              </span>
            {/each}
          </span>
        {/each}
      </h1>

      <div class="mt-8 flex max-w-[560px] flex-col gap-8 md:mt-10">
        {#if ready}
          <p class="max-w-[560px] text-[17px] leading-relaxed text-ink-soft md:text-[19px]" in:blurUp={{ delay: 1150, duration: 1100 }}>
            Bergtee, Thymian und Salbei aus den Albanischen Alpen. Von Hand gesammelt, im Schatten getrocknet und ohne Plastik zu dir geschickt.
          </p>
          <div class="flex flex-wrap gap-3" in:fly={{ y: 24, delay: 1350, duration: 1000, easing: quintOut }}>
            <a href="#kraeuter" class="btn-primary" {@attach magnetic(0.3)}>
              Kräuter entdecken
              <svg viewBox="0 0 16 16" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 8 H13 M9 4 L13 8 L9 12" /></svg>
            </a>
            <a href="#herkunft" class="btn-ghost" {@attach magnetic(0.3)}>Unsere Herkunft</a>
          </div>
        {/if}
      </div>
    </div>

    <!-- Bogenfoto wie ein Bergtor: deckt sich auf, darüber zeichnet sich ein Zweig -->
    <div class="relative mx-auto w-full max-w-[320px] md:mr-0 md:max-w-[460px]">
      <div class="relative aspect-[4/5]">
        {#if ready}
          <div class="arch absolute inset-0 overflow-hidden bg-cream-2 shadow-[0_40px_80px_-40px_rgba(42,38,32,0.55),inset_0_0_0_1px_rgba(42,38,32,0.08)]" in:unveil={{ delay: 500, duration: 1600 }}>
            <div class="absolute inset-[-8%]" {@attach parallax(0.08)}>
              <img src={heroPhoto} alt="Kanne mit Bergtee vor den Albanischen Alpen" class="h-full w-full object-cover" fetchpriority="high" />
            </div>
            <div class="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(42,38,32,0.35))]"></div>
            <span class="absolute right-5 bottom-5 rounded-full bg-cream/85 px-3 py-1.5 text-[12px] font-bold backdrop-blur-sm">Bergtee aus Theth</span>
          </div>

          <!-- Drehendes Siegel -->
          <div class="absolute -top-4 -left-6 h-28 w-28 md:-left-12 md:h-36 md:w-36" in:blurUp={{ delay: 1500, duration: 900 }}>
            <svg viewBox="0 0 120 120" class="h-full w-full animate-[spin_26s_linear_infinite] drop-shadow-[0_12px_20px_rgba(42,38,32,0.18)]" aria-hidden="true">
              <circle cx="60" cy="60" r="58" fill="var(--color-cream)" />
              <defs><path id="seal" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" /></defs>
              <text class="fill-ink text-[10.5px] font-bold tracking-[0.3em] uppercase"><textPath href="#seal">Wild gesammelt in Albanien,</textPath></text>
            </svg>
            <span class="absolute inset-0 grid place-items-center text-terra">
              <svg viewBox="0 0 24 24" class="h-7 w-7" fill="currentColor" aria-hidden="true"><path d="M12 21 C12 14 13 8 19 3 C20 10 17 15 12 21Z M12 21 C11 16 8 12 4 11 C4 16 7 19 12 21Z" /></svg>
            </span>
          </div>

          <!-- Zweig ragt über den Bildrand -->
          <div class="pointer-events-none absolute -bottom-[8%] -left-[22%] h-[72%] w-[52%]" aria-hidden="true">
            <Sprig kind="spike" seed="hero" animate delay={1100} stroke="var(--color-ink)" class="h-full w-full" />
          </div>
        {/if}
      </div>
    </div>
  </div>

  {#if ready}
    <!-- Live-Uhrzeit vom Sammelort -->
    <div class="absolute bottom-7 left-10 hidden items-center gap-3 text-paper md:flex" in:fly={{ y: 12, delay: 2000, duration: 900, easing: quintOut }}>
      <span class="relative flex h-2 w-2">
        <span class="absolute inset-0 animate-ping rounded-full bg-clay opacity-70"></span>
        <span class="relative h-2 w-2 rounded-full bg-clay"></span>
      </span>
      <span class="text-[13px]">Jetzt in Theth <span class="ml-1 font-semibold tabular-nums">{thethTime}</span></span>
    </div>
    <a href="#versprechen" class="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 text-paper" in:fade={{ delay: 1800, duration: 800 }}>
      <span class="eyebrow text-[11px]">Scrollen</span>
      <span class="relative block h-12 w-px overflow-hidden bg-paper/30">
        <span class="absolute inset-x-0 top-0 h-1/2 animate-[scrollhint_1.8s_ease-in-out_infinite] bg-paper"></span>
      </span>
    </a>
  {/if}
</section>

<style>
  @keyframes -global-scrollhint {
    0% { transform: translateY(-100%); }
    100% { transform: translateY(200%); }
  }
</style>
