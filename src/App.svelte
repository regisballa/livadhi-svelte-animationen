<script>
  import Loader from './components/sections/Loader.svelte';
  import Nav from './components/sections/Nav.svelte';
  import Hero from './components/sections/Hero.svelte';
  import Marquee from './components/sections/Marquee.svelte';
  import Manifest from './components/sections/Manifest.svelte';
  import Shop from './components/sections/Shop.svelte';
  import Process from './components/sections/Process.svelte';
  import Stats from './components/sections/Stats.svelte';
  import Seasons from './components/sections/Seasons.svelte';
  import Quote from './components/sections/Quote.svelte';
  import Journal from './components/sections/Journal.svelte';
  import Faq from './components/sections/Faq.svelte';
  import Newsletter from './components/sections/Newsletter.svelte';
  import Footer from './components/sections/Footer.svelte';
  import ProductModal from './components/shop/ProductModal.svelte';
  import Cart from './components/shop/Cart.svelte';
  import JournalReader from './components/journal/JournalReader.svelte';
  import ScrollBar from './components/ui/ScrollBar.svelte';
  import Toast from './components/ui/Toast.svelte';
  import TimerChip from './components/ui/TimerChip.svelte';
  import Mixer from './components/sections/Mixer.svelte';
  import OriginMap from './components/sections/OriginMap.svelte';
  import Quiz from './components/sections/Quiz.svelte';
  import Discover from './components/sections/Discover.svelte';
  import Compare from './components/shop/Compare.svelte';
  import { palette, applyPalette } from './lib/theme.svelte.js';

  // Solange der Ladebildschirm läuft, warten Hero und Logo
  let loading = $state(true);

  // Tag und Nacht: Bei jedem Frame des Tweens die Farben auf <html> schreiben
  $effect.pre(() => {
    applyPalette(palette.current);
  });

</script>

<ScrollBar />

{#if loading}
  <Loader ondone={() => (loading = false)} />
{/if}

<Nav ready={!loading} />

<main>
  <Hero ready={!loading} />
  <Marquee />
  <Manifest />
  <Shop />
  <Mixer />
  <Process />
  <OriginMap />
  <Stats />
  <Seasons />
  <Quiz />
  <Discover />
  <Quote />
  <Journal />
  <Faq />
  <Newsletter />
</main>

<Footer />

<ProductModal />
<JournalReader />
<Cart />
<Compare />
<TimerChip />
<Toast />
