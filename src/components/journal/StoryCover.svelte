<script>
  import Icon from '../ui/Icon.svelte';
  import Mountains from '../ui/Mountains.svelte';
  import { photos } from '../../lib/photos.js';

  /**
   * Titelbild eines Artikels: erstes Foto aus src/assets/photos/<folder>/,
   * sonst eine gezeichnete Illustration.
   * @type {{ post: (typeof import('../../lib/data.js').JOURNAL)[number], animate?: boolean }}
   */
  let { post, animate = false } = $props();

  const cover = $derived(photos(post.folder)[0]);
</script>

<div class="absolute inset-0" style="background:{post.tint}">
  {#if cover}
    <img src={cover} alt={post.title} class="h-full w-full object-cover" draggable="false" loading="lazy" decoding="async" />
  {:else if post.art === 'peaks'}
    <Mountains seed={5} height={320} base={0.62} steps={5} fill="#C9BC97" class="absolute inset-x-0 bottom-0 h-[62%] w-full" />
    <Mountains seed={9} height={200} base={0.7} steps={6} fill="#5A6A2E" class="absolute inset-x-0 bottom-0 h-[38%] w-full" />
    <div class="absolute top-[18%] left-[58%] h-[14%] w-[18%] rounded-full bg-honey"></div>
  {:else}
    <Icon name={post.art} {animate} class="absolute inset-[22%] h-[56%] w-[56%] text-ink" />
  {/if}
</div>
