<script>
  import { fly, fade, crossfade } from 'svelte/transition';
  import { quintOut } from 'svelte/easing';
  import { receiveLogo, receiveToken, sendToken } from '../../lib/crossfades.js';
  import { maskUp, curtain } from '../../lib/transitions.js';
  import { shop } from '../../lib/shop.svelte.js';
  import { magnetic } from '../../lib/scroll.js';
  import { theme, toggleNight } from '../../lib/theme.svelte.js';

  // Punkt unter dem aktiven Bereich: wandert per crossfade von Link zu Link
  const [sendSpy, receiveSpy] = crossfade({ duration: 650, easing: quintOut });
  let active = $state('');

  /** Welcher Bereich liegt gerade in der Mitte des Bildschirms? */
  function spy() {
    const line = innerHeight * 0.4;
    let found = '';
    for (const link of LINKS) {
      const rect = document.querySelector(link.href)?.getBoundingClientRect();
      if (rect && rect.top <= line && rect.bottom > line) found = link.href;
    }
    active = found;
  }

  /** @type {{ ready: boolean }} */
  let { ready } = $props();

  const LINKS = [
    { href: '#kraeuter', label: 'Kräuter' },
    { href: '#mischung', label: 'Mischung' },
    { href: '#herkunft', label: 'Herkunft' },
    { href: '#ernte', label: 'Erntekalender' },
    { href: '#journal', label: 'Journal' }
  ];

  let y = $state(0);
  let lastY = 0;
  let hidden = $state(false);
  let menuOpen = $state(false);

  const count = $derived(shop.items.reduce((sum, item) => sum + item.qty, 0));

  // Beim Runterscrollen ausblenden, beim Hochscrollen zeigen
  function onScroll() {
    const now = window.scrollY;
    // Große Sprünge (z. B. beim Sperren der Seite für ein Fenster) ignorieren
    if (Math.abs(now - lastY) < 300) hidden = now > 160 && now > lastY;
    lastY = now;
    y = now;
    spy();
  }

  // Bei offenen Fenstern (Artikel, Produkt, Vergleich) bleibt die Navigation immer sichtbar
  const visible = $derived(!hidden || shop.pinNav || menuOpen || Boolean(shop.article || shop.selected || shop.compareOpen));

  // Nach dem Schließen eines Fensters die Navigation wieder zeigen
  $effect(() => {
    shop.selected;
    shop.article;
    shop.cartOpen;
    hidden = false;
  });

  /** @param {KeyboardEvent} event */
  function onKey(event) {
    if (event.key === 'Escape') menuOpen = false;
  }

  /**
   * Klick auf einen Link: Zuerst offene Fenster schließen (Artikel, Produkt, Vergleich, Korb).
   * Solange ein Fenster offen ist, ist die Seite dahinter gesperrt und kann nicht scrollen.
   * Wenn etwas offen war, warten wir kurz, bis es weg-animiert ist, dann scrollen wir.
   * @param {MouseEvent} event
   * @param {string} href
   */
  function go(event, href) {
    event.preventDefault();
    const wasOpen = Boolean(shop.article || shop.selected || shop.compareOpen || shop.cartOpen || menuOpen);
    shop.article = null;
    shop.selected = null;
    shop.compareOpen = false;
    shop.cartOpen = false;
    menuOpen = false;
    document.documentElement.style.overflow = '';
    setTimeout(() => {
      const target = document.querySelector(href);
      if (!target) return;
      target.scrollIntoView({ behavior: 'smooth' });
      history.replaceState(null, '', href);
      // Unterwegs können Bereiche ihre Höhe ändern (Bilder laden, Animationen starten).
      // Am Ende des Scrollens prüfen wir die Position und korrigieren sie, falls nötig.
      addEventListener('scrollend', () => {
        const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        if (Math.abs(target.getBoundingClientRect().top - padding) > 4) target.scrollIntoView({ behavior: 'smooth' });
      }, { once: true });
    }, wasOpen ? 450 : 0);
  }
</script>

<svelte:window onscroll={onScroll} onkeydown={onKey} />

<header
  class={[
    'fixed inset-x-0 top-0 z-[70] transition-[translate,transform,background-color,backdrop-filter] duration-700 ease-[var(--ease-out-expo)]',
    visible ? 'translate-y-0' : '-translate-y-full',
    (y > 40 || shop.selected || shop.article) && !menuOpen ? 'bg-cream/80 backdrop-blur-md' : 'bg-transparent'
  ]}
>
  <nav class="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between px-5 md:px-10" aria-label="Hauptnavigation">
    <a href="#top" class="relative flex h-10 min-w-[120px] items-center" aria-label="Livadhi Startseite" onclick={(event) => go(event, '#top')}>
      {#if ready}
        <span class={['display text-[34px]', menuOpen ? 'text-cream' : 'text-ink']} in:receiveLogo={{ key: 'logo' }}>Liv<span class="italic">a</span>dhi</span>
      {/if}
    </a>

    <ul class="hidden items-center gap-9 lg:flex">
      {#each LINKS as link (link.href)}
        <li>
          <a href={link.href} onclick={(event) => go(event, link.href)} class={['group relative text-[15px] font-medium transition-opacity duration-500', active && active !== link.href && 'opacity-60 hover:opacity-100']} aria-current={active === link.href ? 'location' : undefined}>
            {link.label}
            <span class="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-ink transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100"></span>
            {#if active === link.href}
              <span class="absolute -bottom-3 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-terra" in:receiveSpy={{ key: 'spy' }} out:sendSpy={{ key: 'spy' }}></span>
            {/if}
          </a>
        </li>
      {/each}
    </ul>

    <div class="flex items-center gap-2">
      <!-- Tag und Nacht: Sonne und Mond tauschen mit fly, die Farben wechseln per Tween -->
      <button
        class={['relative grid h-11 w-11 place-items-center overflow-hidden rounded-full border transition-colors', menuOpen ? 'border-cream/40 text-cream' : 'border-ink/25 hover:border-ink']}
        onclick={toggleNight}
        aria-label={theme.night ? 'Tag-Modus einschalten' : 'Nacht-Modus einschalten'}
        aria-pressed={theme.night}
      >
        {#key theme.night}
          <span class="absolute inset-0 grid place-items-center" in:fly={{ y: theme.night ? 24 : -24, duration: 600, easing: quintOut }} out:fly={{ y: theme.night ? -24 : 24, duration: 400, easing: quintOut }}>
            {#if theme.night}
              <svg viewBox="0 0 24 24" class="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true"><path d="M20 14.5 A8 8 0 1 1 9.5 4 A6.5 6.5 0 0 0 20 14.5 Z" /></svg>
            {:else}
              <svg viewBox="0 0 24 24" class="h-[18px] w-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2.5 V4.5 M12 19.5 V21.5 M2.5 12 H4.5 M19.5 12 H21.5 M5.3 5.3 L6.7 6.7 M17.3 17.3 L18.7 18.7 M5.3 18.7 L6.7 17.3 M17.3 6.7 L18.7 5.3" /></svg>
            {/if}
          </span>
        {/key}
      </button>

      <button
        class={['relative flex h-11 items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition-colors', menuOpen ? 'text-cream' : 'bg-ink text-cream hover:bg-olive']}
        onclick={() => (shop.cartOpen = true)}
        {@attach magnetic(0.25)}
        aria-label="Warenkorb öffnen, {count} Artikel"
      >
        <span>Korb</span>
        <span class="relative grid h-6 min-w-6 place-items-center overflow-hidden rounded-full bg-cream px-1.5 text-[12px] text-ink">
          {#key count}
            <span class="block" in:fly={{ y: 14, duration: 500, easing: quintOut }}>{count}</span>
          {/key}
        </span>
        <!-- Ziel des fliegenden Kreises (crossfade) -->
        <!-- keyed each statt if: Beim Ausblenden ist shop.token schon null, t behält aber seinen Wert -->
        {#each shop.token?.phase === 'to' ? [shop.token] : [] as t (t.n)}
          <span class="absolute top-1/2 right-2 h-6 w-6 -translate-y-1/2 rounded-full bg-clay" in:receiveToken={{ key: `token-${t.n}` }} out:sendToken={{ key: `token-done-${t.n}` }}></span>
        {/each}
      </button>

      <button
        class={['grid h-11 w-11 place-items-center rounded-full border transition-colors lg:hidden', menuOpen ? 'border-cream/40 text-cream' : 'border-ink/25']}
        onclick={() => (menuOpen = !menuOpen)}
        aria-expanded={menuOpen}
        aria-label={menuOpen ? 'Menü schließen' : 'Menü öffnen'}
      >
        <span class="relative block h-3 w-5">
          <span class={['absolute left-0 h-px w-5 bg-current transition-transform duration-500', menuOpen ? 'top-1.5 rotate-45' : 'top-0']}></span>
          <span class={['absolute left-0 h-px w-5 bg-current transition-transform duration-500', menuOpen ? 'top-1.5 -rotate-45' : 'top-3']}></span>
        </span>
      </button>
    </div>
  </nav>
</header>

<!-- Mobiles Menü: Vorhang + gestaffelte Links -->
{#if menuOpen}
  <div class="fixed inset-0 z-[65] flex flex-col justify-end bg-ink px-6 pt-28 pb-10 text-cream" transition:curtain={{ duration: 800 }}>
    <ul class="grid gap-1">
      {#each LINKS as link, i (link.href)}
        <li class="overflow-hidden">
          <a href={link.href} class="display block text-[56px]" onclick={(event) => go(event, link.href)} in:maskUp|global={{ delay: 250 + i * 80 }}>{link.label}</a>
        </li>
      {/each}
    </ul>
    <p class="mt-10 text-[14px] text-cream/60" in:fade|global={{ delay: 700 }}>Wild gesammelt in den Albanischen Alpen.</p>
  </div>
{/if}

