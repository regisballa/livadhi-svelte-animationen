<script>
  import { tick } from 'svelte';
  import { fade, fly } from 'svelte/transition';
  import { quintOut } from 'svelte/easing';
  import StoryCover from './StoryCover.svelte';
  import Sprig from '../ui/Sprig.svelte';
  import { JOURNAL } from '../../lib/data.js';
  import { shop } from '../../lib/shop.svelte.js';
  import { sendStory, receiveStory } from '../../lib/crossfades.js';
  import { reveal, magnetic } from '../../lib/scroll.js';
  import { blurUp, unveil } from '../../lib/transitions.js';
  import { photos } from '../../lib/photos.js';

  /**
   * Lese-Ansicht für einen Journal-Artikel.
   * Titelbild und Titel fliegen per crossfade aus der Karte.
   * Weil sie in einem inneren Block liegen, brauchen sie |global.
   */
  const current = $derived(JOURNAL.filter((post) => post.id === shop.article));

  /** @type {HTMLElement | undefined} */
  let scroller = $state();
  let progress = $state(0);

  function onScroll() {
    if (!scroller) return;
    const max = scroller.scrollHeight - scroller.clientHeight;
    progress = max > 0 ? scroller.scrollTop / max : 0;
  }

  // Seite dahinter sperren, solange der Artikel offen ist
  $effect(() => {
    document.documentElement.style.overflow = shop.article ? 'hidden' : '';
  });

  /** @param {string} id */
  async function openNext(id) {
    shop.article = id;
    await tick();
    scroller?.scrollTo({ top: 0, behavior: 'instant' });
    progress = 0;
  }

  /** @param {KeyboardEvent} event */
  function onKey(event) {
    if (event.key === 'Escape') shop.article = null;
  }
</script>

<svelte:window onkeydown={onKey} />

{#if shop.article}
  <div bind:this={scroller} onscroll={onScroll} class="fixed inset-0 z-[60] overflow-y-auto bg-cream" role="dialog" aria-modal="true" aria-label="Journal-Artikel" transition:fade={{ duration: 450 }}>
    <!-- Lesefortschritt -->
    <div class="sticky top-0 z-20 h-[3px] origin-left bg-olive" style="transform: scaleX({progress})"></div>

    <button class="fixed top-24 right-5 z-30 grid h-12 w-12 place-items-center rounded-full bg-ink text-cream md:right-10" onclick={() => (shop.article = null)} aria-label="Artikel schließen">
      <svg viewBox="0 0 16 16" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 3 L13 13 M13 3 L3 13" /></svg>
    </button>

    <!-- Alle Artikel liegen im selben Grid-Feld: Beim Wechsel überlappen sie, statt zu springen -->
    <div class="grid">
      {#each current as post (post.id)}
        {@const index = JOURNAL.findIndex((p) => p.id === post.id)}
        {@const next = JOURNAL[(index + 1) % JOURNAL.length]}
        {@const inline = photos(post.folder)[1]}
        <article class="[grid-area:1/1] min-w-0 bg-cream" out:fade|global={{ duration: 250 }}>
          <header class="mx-auto grid max-w-[1300px] items-end gap-10 px-5 pt-32 pb-16 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:px-10">
            <div>
              <p class="eyebrow mb-6 flex flex-wrap gap-x-6 gap-y-1 text-olive" in:fly|global={{ y: 16, delay: 350, duration: 700, easing: quintOut }}><span>{post.tag}</span><span>{post.date}</span><span>{post.read} Lesezeit</span></p>
              <h1 class="display origin-left text-[clamp(48px,6.5vw,104px)]" in:receiveStory|global={{ key: `title-${post.id}` }} out:sendStory|global={{ key: `title-${post.id}` }}>{post.title}</h1>
              <p class="mt-8 max-w-[560px] text-[20px] leading-relaxed text-ink-soft" in:blurUp|global={{ delay: 500, duration: 900 }}>{post.lead}</p>
            </div>
            <!-- Gleiches Seitenverhältnis wie die Karte (4:5), damit crossfade nichts verzerrt -->
            <div class="relative mx-auto aspect-[4/5] w-full max-w-[460px]">
              <div class="absolute inset-0 overflow-hidden rounded-[28px_120px_28px_28px]" in:receiveStory|global={{ key: `cover-${post.id}` }} out:sendStory|global={{ key: `cover-${post.id}` }}>
                <StoryCover {post} animate />
              </div>
            </div>
          </header>

          <div class="mx-auto max-w-[720px] px-5 pb-24 md:px-10">
            {#each post.body as paragraph, i (i)}
              {#if paragraph.startsWith('> ')}
                <blockquote class="display my-14 border-l-2 border-clay pl-8 text-[clamp(32px,3.6vw,48px)] leading-[1.1] text-terra italic" {@attach reveal(blurUp, { y: 30 })}>
                  {paragraph.slice(2)}
                </blockquote>
              {:else}
                <p class={['mb-7 text-[18px] leading-[1.75]', i === 0 && 'first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-[76px] first-letter:leading-[0.8] first-letter:text-olive']} {@attach reveal(blurUp, { y: 18, duration: 800 })}>
                  {paragraph}
                </p>
              {/if}

              {#if i === post.imageAfter}
                <figure class="my-14 -mx-5 md:-mx-24">
                  <div class="relative aspect-[16/9] overflow-hidden rounded-[28px_28px_120px_28px]" style="background:{post.tint}" {@attach reveal(unveil)}>
                    {#if inline}
                      <img src={inline} alt={post.imageCaption} class="h-full w-full object-cover" loading="lazy" decoding="async" />
                    {:else}
                      <div class="absolute inset-0 grid place-items-center">
                        <Sprig kind="tiny" seed={post.id} class="h-[80%] w-[40%] opacity-50" />
                        <span class="absolute bottom-6 rounded-full border border-ink/20 bg-cream/70 px-4 py-1.5 text-[13px] font-semibold">Foto folgt</span>
                      </div>
                    {/if}
                  </div>
                  <figcaption class="mt-3 px-5 text-[14px] text-ink-soft md:px-24">{post.imageCaption}</figcaption>
                </figure>
              {/if}
            {/each}

            <p class="mt-10 border-t border-ink/15 pt-6 text-[14px] text-ink-soft">Geschrieben vom Team Livadhi. Fiktiver Artikel für ein Schulprojekt.</p>
          </div>

          <!-- Nächster Artikel -->
          <div class="bg-ink px-5 py-20 text-cream md:px-10">
            <div class="mx-auto flex max-w-[1300px] flex-wrap items-end justify-between gap-8">
              <div>
                <p class="eyebrow mb-4 text-cream/60">Nächster Artikel</p>
                <p class="display max-w-[700px] text-[clamp(36px,4.5vw,64px)] leading-[1.05]">{next.title}</p>
              </div>
              <button class="inline-flex items-center gap-3 rounded-full bg-cream px-6 py-3.5 text-[15px] font-semibold text-ink transition-colors hover:bg-clay" onclick={() => openNext(next.id)} {@attach magnetic(0.3)}>
                Weiterlesen
                <svg viewBox="0 0 16 16" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 8 H13 M9 4 L13 8 L9 12" /></svg>
              </button>
            </div>
          </div>
        </article>
      {/each}
    </div>
  </div>
{/if}
