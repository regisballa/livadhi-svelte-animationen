<script>
  import { shop } from '../../lib/shop.svelte.js';

  /** Dünner Fortschrittsbalken oben. scaleX statt width: läuft auf dem Compositor. Im Journal hat der Artikel seinen eigenen Balken. */
  let progress = $state(0);

  function update() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress = max > 0 ? scrollY / max : 0;
  }
</script>

<svelte:window onscroll={update} onresize={update} />

<div class="fixed inset-x-0 top-0 z-[80] h-[2px] origin-left bg-terra" style="transform: scaleX({progress}); opacity: {shop.article ? 0 : 1}" aria-hidden="true"></div>
