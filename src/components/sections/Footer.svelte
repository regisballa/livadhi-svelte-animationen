<script>
  import { fly, fade, scale } from 'svelte/transition';
  import { backOut } from 'svelte/easing';
  import { shop, openProduct } from '../../lib/shop.svelte.js';
  import { reveal, magnetic } from '../../lib/scroll.js';
  import { maskUp } from '../../lib/transitions.js';

  const LETTERS = [...'Livadhi'];
  let impressum = $state(false);

  /**
   * Zum Bereich scrollen
   * @param {string} id
   */
  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  /**
   * Shop-Filter setzen und zum Shop scrollen
   * @param {string} category
   */
  function filter(category) {
    shop.category = category;
    shop.query = '';
    go('kraeuter');
  }

  /** Erst zur Karte scrollen, dann öffnen: So fliegt das Bild sichtbar aus der Karte */
  function openBergtee() {
    shop.category = 'Alle';
    shop.query = '';
    go('kraeuter');
    setTimeout(() => openProduct('bergtee', 'card'), 900);
  }

  // Jeder Link hat eine echte Aktion
  const COLUMNS = [
    {
      title: 'Shop',
      links: [
        { label: 'Bergtee', run: openBergtee },
        { label: 'Gewürze', run: () => filter('Gewürz') },
        { label: 'Öle', run: () => filter('Öl') },
        { label: 'Merkliste', run: () => filter('Merkliste') },
        { label: 'Teemischung', run: () => go('mischung') }
      ]
    },
    {
      title: 'Livadhi',
      links: [
        { label: 'Herkunft', run: () => go('herkunft') },
        { label: 'Karte', run: () => go('karte') },
        { label: 'Sammlerinnen', run: () => (shop.article = 'j2') },
        { label: 'Erntekalender', run: () => go('ernte') },
        { label: 'Journal', run: () => go('journal') }
      ]
    },
    {
      title: 'Hilfe',
      links: [
        { label: 'Tee-Quiz', run: () => go('quiz') },
        { label: 'Häufige Fragen', run: () => go('faq') },
        { label: 'Warenkorb', run: () => (shop.cartOpen = true) },
        { label: 'Newsletter', run: () => go('newsletter') },
        { label: 'Impressum', run: () => (impressum = true) }
      ]
    }
  ];
</script>

<footer class="relative overflow-hidden bg-ink text-cream">
  <div class="mx-auto max-w-[1400px] px-5 pt-24 md:px-10">
    <div class="grid gap-14 md:grid-cols-[1.2fr_2fr]">
      <div>
        <p class="display max-w-[360px] text-[36px] leading-[1.1]">Bergkräuter aus Albanien, <span class="text-clay-light italic">langsam</span> gemacht.</p>
        <button class="mt-8 inline-flex items-center gap-3 rounded-full border border-cream/30 px-6 py-3.5 text-[15px] font-semibold transition-colors hover:bg-cream hover:text-ink" onclick={() => scrollTo({ top: 0, behavior: 'smooth' })} {@attach magnetic(0.3)}>
          Nach oben
          <svg viewBox="0 0 16 16" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 13 V3 M4 7 L8 3 L12 7" /></svg>
        </button>
      </div>
      <div class="grid grid-cols-2 gap-10 sm:grid-cols-3">
        {#each COLUMNS as column, c (column.title)}
          <div>
            <p class="eyebrow mb-5 text-cream/50">{column.title}</p>
            <ul class="grid gap-3">
              {#each column.links as link, i (link.label)}
                <li {@attach reveal(fly, { y: 16, delay: c * 80 + i * 50, duration: 700 })}>
                  <button class="group relative cursor-pointer text-left text-[16px] text-cream/85 transition-colors hover:text-clay-light" onclick={link.run}>
                    {link.label}
                    <span class="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-clay-light transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100"></span>
                  </button>
                </li>
              {/each}
            </ul>
          </div>
        {/each}
      </div>
    </div>

    <!-- Riesiger Schriftzug: Buchstaben steigen aus einer Maske -->
    <p class="display mt-24 flex justify-between text-[clamp(90px,21vw,340px)] leading-[0.8]" aria-hidden="true">
      {#each LETTERS as letter, i (i)}
        <span class={['inline-block overflow-hidden pb-[0.06em]', i === 3 && 'pr-[0.08em]']}>
          <span class={['inline-block', i === 3 && 'text-clay-light italic']} {@attach reveal(maskUp, { delay: i * 70, duration: 1400 }, { margin: '0px' })}>{letter}</span>
        </span>
      {/each}
    </p>

    <div class="flex flex-wrap justify-between gap-4 border-t border-cream/15 py-6 text-[13px] text-cream/60">
      <span>© 2026 Livadhi. Fiktive Marke, Schulprojekt zum Thema „Svelte-Animationen“.</span>
      <span>Gebaut mit Svelte {__SVELTE_VERSION__}, ohne Animations-Bibliothek</span>
    </div>
  </div>
</footer>

<!-- Impressum: kleines Fenster -->
{#if impressum}
  <div class="fixed inset-0 z-[85] grid place-items-center p-5" role="dialog" aria-modal="true" aria-label="Impressum">
    <button class="absolute inset-0 bg-ink/50 backdrop-blur-sm" aria-label="Schließen" onclick={() => (impressum = false)} transition:fade={{ duration: 300 }}></button>
    <div class="relative w-full max-w-[460px] rounded-[28px] bg-cream p-8 text-ink shadow-[0_40px_80px_-30px_rgba(42,38,32,0.6)]" in:scale={{ start: 0.92, duration: 500, easing: backOut }} out:scale={{ start: 0.96, duration: 180 }}>
      <p class="eyebrow mb-2 text-olive">Impressum</p>
      <h2 class="display text-[40px]">Ein Schulprojekt</h2>
      <p class="mt-4 text-[16px] leading-relaxed text-ink-soft">
        Livadhi ist eine erfundene Marke. Diese Website ist ein Schulprojekt zum Thema „Svelte-Animationen“ an der HTL Shkodër. Es gibt keinen echten Shop, es wird nichts verkauft und keine Daten werden gesendet.
      </p>
      <p class="mt-4 text-[14px] text-ink-soft">Fotos: Unsplash und Pexels. Karte von Albanien: simplemaps.com. Zeichnungen: im Code berechnet.</p>
      <button class="btn-primary mt-8" onclick={() => (impressum = false)}>Schließen</button>
    </div>
  </div>
{/if}

<svelte:window onkeydown={(e) => e.key === 'Escape' && (impressum = false)} />
