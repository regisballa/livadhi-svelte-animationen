<script>
  import { fly } from 'svelte/transition';
  import StoryCover from '../journal/StoryCover.svelte';
  import { JOURNAL } from '../../lib/data.js';
  import { shop } from '../../lib/shop.svelte.js';
  import { sendStory, receiveStory } from '../../lib/crossfades.js';
  import { reveal } from '../../lib/scroll.js';
  import { maskUp, unveil, blurUp } from '../../lib/transitions.js';
</script>

<section id="journal" class="mx-auto max-w-[1400px] px-5 py-[14vh] md:px-10">
  <div class="mb-14 flex flex-wrap items-end justify-between gap-6">
    <h2 class="display text-[clamp(44px,6vw,96px)]">
      <span class="inline-block overflow-hidden pb-[0.06em] align-bottom"><span class="inline-block" {@attach reveal(maskUp)}>Aus dem</span></span>
      <span class="inline-block overflow-hidden pb-[0.06em] align-bottom"><span class="inline-block text-terra italic" {@attach reveal(maskUp, { delay: 100 })}>Journal</span></span>
    </h2>
    <p class="max-w-[340px] text-[17px] text-ink-soft" {@attach reveal(fly, { y: 20, delay: 200 })}>Geschichten vom Berg, aus der Scheune und aus der Küche.</p>
  </div>

  <div class="grid gap-10 md:grid-cols-3">
    {#each JOURNAL as post, i (post.id)}
      {@const open = shop.article === post.id}
      <!-- self-start: Ein Button zentriert seinen Inhalt sonst senkrecht, kurze Titel rutschen nach unten -->
      <button class="group block self-start text-left" onclick={() => (shop.article = post.id)} aria-label="Artikel lesen: {post.title}">
        <div class="relative aspect-[4/5]" {@attach reveal(unveil, { delay: i * 150 })}>
          <!-- Titelbild: per crossfade mit der Lese-Ansicht verbunden -->
          {#if !open}
            <div class="absolute inset-0 overflow-hidden rounded-[28px_120px_28px_28px]" in:receiveStory={{ key: `cover-${post.id}` }} out:sendStory={{ key: `cover-${post.id}` }}>
              <div class="absolute inset-0 transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-110">
                <StoryCover {post} />
              </div>
              <span class="absolute top-4 left-4 rounded-full bg-cream/75 px-3 py-1 text-[12px] font-semibold backdrop-blur-sm">{post.tag}</span>
            </div>
          {/if}
        </div>
        <div {@attach reveal(blurUp, { delay: 200 + i * 150 })}>
          <p class="mt-5 flex gap-4 text-[13px] text-ink-soft"><span>{post.date}</span><span>{post.read} Lesezeit</span></p>
          {#if !open}
            <h3 class="display mt-2 origin-left text-[30px] leading-[1.08]" in:receiveStory={{ key: `title-${post.id}` }} out:sendStory={{ key: `title-${post.id}` }}>
              <span class="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-700 group-hover:bg-[length:100%_1px]">{post.title}</span>
            </h3>
          {:else}
            <h3 class="display mt-2 text-[30px] leading-[1.08] opacity-0">{post.title}</h3>
          {/if}
        </div>
      </button>
    {/each}
  </div>
</section>
