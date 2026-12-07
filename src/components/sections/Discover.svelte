<script>
  import { scale, fly } from 'svelte/transition';
  import { quintOut, backOut } from 'svelte/easing';
  import { Spring } from 'svelte/motion';
  import { PRODUCTS } from '../../lib/data.js';
  import { shop, notify, openProduct, toggleFavorite } from '../../lib/shop.svelte.js';
  import { photos } from '../../lib/photos.js';
  import { maskUp, blurUp } from '../../lib/transitions.js';
  import { reveal } from '../../lib/scroll.js';

  /**
   * Kräuter-Stapel zum Wischen.
   * Spring: Die oberste Karte hängt an einer Feder. Beim Ziehen folgt sie der Maus sofort,
   * beim Loslassen federt sie zurück oder fliegt aus dem Bild.
   * Rechts = merken, links = weiter.
   */
  const order = PRODUCTS.toSorted((a, b) => a.rank - b.rank).map((p) => p.id);
  /** @param {string} id */
  const byId = (id) => /** @type {import('../../lib/data.js').Product} */ (PRODUCTS.find((p) => p.id === id));

  // Wie viele Karten sind schon weg? Nach allen neun ist der Stapel fertig.
  let done = $state(0);
  /** @type {string[]} in dieser Runde gemerkt */
  let liked = $state([]);
  const visible = $derived(order.slice(done, done + 3).map(byId));
  const finished = $derived(done >= order.length);

  const card = new Spring({ x: 0, y: 0, r: 0 }, { stiffness: 0.08, damping: 0.55 });
  const THRESHOLD = 110;

  let dragging = $state(false);
  let leaving = false;
  let startX = 0;
  let startY = 0;

  /** @param {PointerEvent} event */
  function down(event) {
    if (leaving) return;
    dragging = true;
    startX = event.clientX;
    startY = event.clientY;
    /** @type {HTMLElement} */ (event.currentTarget).setPointerCapture(event.pointerId);
  }

  /** @param {PointerEvent} event */
  function move(event) {
    if (!dragging) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    // Beim Ziehen ohne Feder: Die Karte klebt am Finger
    card.set({ x: dx, y: dy * 0.25, r: dx * 0.06 }, { instant: true });
  }

  function up() {
    if (!dragging) return;
    dragging = false;
    if (card.current.x > THRESHOLD) swipe(1);
    else if (card.current.x < -THRESHOLD) swipe(-1);
    else card.target = { x: 0, y: 0, r: 0 }; // zurückfedern
  }

  /** @param {1 | -1} dir */
  function swipe(dir) {
    if (leaving) return;
    leaving = true;
    const top = order[done];
    if (dir === 1) {
      if (!shop.favorites.includes(top)) toggleFavorite(top);
      liked = [...liked, top];
      notify(`${visible[0].name} ist auf deiner Merkliste`);
    }
    card.target = { x: dir * 900, y: 60, r: dir * 28 };
    setTimeout(() => {
      done += 1;
      card.set({ x: 0, y: 0, r: 0 }, { instant: true });
      leaving = false;
    }, 420);
  }

  function restart() {
    liked = [];
    done = 0;
  }

  function showFavorites() {
    shop.category = 'Merkliste';
    shop.query = '';
    document.getElementById('kraeuter')?.scrollIntoView({ behavior: 'smooth' });
  }

  /** @param {KeyboardEvent} event */
  function onKey(event) {
    if (finished) return;
    if (event.key === 'ArrowRight') swipe(1);
    if (event.key === 'ArrowLeft') swipe(-1);
  }

  // Wie stark zeigt die Karte "Merken" oder "Weiter"? (0 bis 1)
  const like = $derived(Math.min(1, Math.max(0, card.current.x / THRESHOLD)));
  const nope = $derived(Math.min(1, Math.max(0, -card.current.x / THRESHOLD)));
</script>

<section id="entdecken" class="overflow-x-clip bg-cream-2">
  <div class="mx-auto grid max-w-[1400px] items-center gap-14 px-5 py-[14vh] md:px-10 lg:grid-cols-2">
    <div>
      <p class="eyebrow mb-5 text-olive" {@attach reveal(fly, { y: 20, duration: 800 })}>Entdecken</p>
      <h2 class="display text-[clamp(44px,6vw,96px)]">
        <span class="inline-block overflow-hidden pr-[0.2em] pb-[0.06em] align-bottom"><span class="inline-block" {@attach reveal(maskUp)}>Wisch</span></span>
        <span class="inline-block overflow-hidden pr-[0.2em] pb-[0.06em] align-bottom"><span class="inline-block" {@attach reveal(maskUp, { delay: 90 })}>dich</span></span>
        <span class="inline-block overflow-hidden pb-[0.06em] align-bottom"><span class="inline-block text-terra italic" {@attach reveal(maskUp, { delay: 180 })}>durch.</span></span>
      </h2>
      <p class="mt-6 max-w-[420px] text-[17px] leading-relaxed text-ink-soft" {@attach reveal(blurUp, { delay: 200 })}>
        Zieh die Karte nach rechts, um sie zu merken. Nach links geht es zum nächsten Kraut. Nach allen neun Karten siehst du deine Auswahl.
      </p>
    </div>

    <div class="flex flex-col items-center">
      {#if !finished}
        <div class="flex w-full flex-col items-center" in:fly={{ y: 30, duration: 600, easing: quintOut }}>
      <!-- Stapel -->
      <div class="relative aspect-[4/5] w-full max-w-[340px]">
        {#each visible as p, i (p.id)}
          {@const top = i === 0}
          <div
            class="absolute inset-0 transition-[scale,translate,opacity] duration-500 ease-[var(--ease-out-expo)]"
            style="z-index:{3 - i}; scale:{1 - i * 0.06}; translate: 0 {i * 22}px; opacity:{i === 2 ? 0.7 : 1}"
            in:scale={{ start: 0.8, duration: 500, easing: backOut }}
          >
            <div
              class={['arch absolute inset-0 overflow-hidden shadow-[0_30px_60px_-30px_rgba(42,38,32,0.55)] select-none', top && 'cursor-grab touch-pan-y active:cursor-grabbing']}
              style="background:{p.tint}; {top ? `transform: translate(${card.current.x}px, ${card.current.y}px) rotate(${card.current.r}deg)` : ''}"
              onpointerdown={top ? down : undefined}
              onpointermove={top ? move : undefined}
              onpointerup={top ? up : undefined}
              onpointercancel={top ? up : undefined}
              role={top ? 'group' : undefined}
              aria-label={top ? `${p.name}, zum Wischen ziehen` : undefined}
            >
              {#if photos(p.id)[0]}
                <img src={photos(p.id)[0]} alt="" class="pointer-events-none h-full w-full object-cover" draggable="false" loading="lazy" />
              {/if}
              <div class="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(28,26,22,0.75))]"></div>
              <div class="pointer-events-none absolute inset-x-0 bottom-0 p-6 text-[#F5F0E1]">
                <p class="text-[12px] font-bold tracking-[0.16em] uppercase opacity-85">{p.category}, {p.altitude.toLocaleString('de-AT')} m</p>
                <p class="display mt-1 text-[44px] leading-none">{p.name}</p>
                <p class="mt-1 text-[15px] opacity-85">{p.taste}</p>
              </div>
              {#if top}
                <span class="pointer-events-none absolute top-8 left-6 -rotate-12 rounded-xl border-[3px] border-[#5A6A2E] bg-[#F5F0E1]/85 px-3 py-1 text-[20px] font-extrabold tracking-wide text-[#3F4A22] uppercase" style="opacity:{like}">Merken</span>
                <span class="pointer-events-none absolute top-8 right-6 rotate-12 rounded-xl border-[3px] border-[#9A3412] bg-[#F5F0E1]/85 px-3 py-1 text-[20px] font-extrabold tracking-wide text-[#7C2D12] uppercase" style="opacity:{nope}">Weiter</span>
              {/if}
            </div>
          </div>
        {/each}
      </div>

      <!-- Knöpfe (auch ohne Wischen bedienbar) -->
      <div class="mt-14 flex items-center gap-4" role="group" aria-label="Stapel bedienen" tabindex="-1" onkeydown={onKey}>
        <button class="grid h-14 w-14 place-items-center rounded-full border border-ink/25 transition-colors hover:border-ink hover:bg-ink hover:text-cream" onclick={() => swipe(-1)} aria-label="Weiter zum nächsten Kraut">
          <svg viewBox="0 0 16 16" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3 L13 13 M13 3 L3 13" /></svg>
        </button>
        <button class="rounded-full px-5 py-3 text-[15px] font-semibold underline-offset-4 hover:underline" onclick={() => openProduct(order[done])}>Ansehen</button>
        <button class="grid h-14 w-14 place-items-center rounded-full bg-terra text-cream transition-colors hover:bg-terra-deep" onclick={() => swipe(1)} aria-label="Merken">
          <svg viewBox="0 0 24 24" class="h-5 w-5" fill="currentColor"><path d="M12 20.5 C12 20.5 3.5 15.2 3.5 9.2 C3.5 6.4 5.6 4.5 8 4.5 C9.7 4.5 11.2 5.5 12 6.9 C12.8 5.5 14.3 4.5 16 4.5 C18.4 4.5 20.5 6.4 20.5 9.2 C20.5 15.2 12 20.5 12 20.5Z" /></svg>
        </button>
      </div>
          <p class="mt-4 text-[13px] text-ink-soft tabular-nums">Karte {done + 1} von {order.length}</p>
        </div>
      {:else}
        <!-- Fertig: Die gemerkten Kräuter springen nacheinander herein -->
        <div class="w-full max-w-[460px] rounded-[28px] border border-ink/15 bg-cream p-7 sm:p-9" in:fly={{ y: 40, duration: 800, easing: quintOut }}>
          <p class="eyebrow text-olive">Fertig</p>
          <p class="display mt-2 text-[40px] leading-[1.05]">
            {liked.length === 0 ? 'Nichts gemerkt.' : liked.length === 1 ? 'Ein Kraut gemerkt.' : `${liked.length} Kräuter gemerkt.`}
          </p>
          {#if liked.length}
            <ul class="mt-7 grid grid-cols-3 gap-x-4 gap-y-5">
              {#each liked as id, i (id)}
                {@const p = byId(id)}
                <li in:scale={{ start: 0.6, duration: 600, delay: 300 + i * 90, easing: backOut }}>
                  <button class="group w-full text-left" onclick={() => openProduct(id)} aria-label="{p.name} ansehen">
                    <span class="arch relative block aspect-[4/5] overflow-hidden" style="background:{p.tint}">
                      {#if photos(id)[0]}<img src={photos(id)[0]} alt="" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />{/if}
                    </span>
                    <span class="mt-2 block text-[14px] font-semibold">{p.name}</span>
                  </button>
                </li>
              {/each}
            </ul>
          {:else}
            <p class="mt-4 text-[16px] text-ink-soft">Kein Kraut war dabei? Probier es noch einmal oder schau dir das Quiz an.</p>
          {/if}
          <div class="mt-8 flex flex-wrap gap-3">
            {#if liked.length}
              <button class="btn-primary" onclick={showFavorites}>Merkliste im Shop</button>
            {/if}
            <button class="btn-ghost" onclick={restart}>Nochmal von vorne</button>
          </div>
        </div>
      {/if}
    </div>
  </div>
</section>
