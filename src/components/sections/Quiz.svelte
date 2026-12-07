<script>
  import { fly, fade } from 'svelte/transition';
  import { quintOut } from 'svelte/easing';
  import { Tween } from 'svelte/motion';
  import Sprig from '../ui/Sprig.svelte';
  import { QUIZ, QUIZ_TEXT, euro } from '../../lib/data.js';
  import { shop, product, openProduct } from '../../lib/shop.svelte.js';
  import { sendProduct, receiveProduct } from '../../lib/crossfades.js';
  import { maskUp } from '../../lib/transitions.js';
  import { reveal } from '../../lib/scroll.js';

  /**
   * Quiz: Welcher Tee passt zu dir?
   * fly:       Fragen kommen von rechts und gehen nach links (zurück: umgekehrt).
   * Tween:     Der Fortschrittsbalken gleitet.
   * crossfade: Das Ergebnis-Bild fliegt ins Produkt-Fenster (gleiches Paar wie bei den Karten).
   */

  let step = $state(0);
  let dir = $state(1);
  /** @type {number[]} gewählte Antwort pro Frage */
  let picks = $state([]);

  const done = $derived(step >= QUIZ.length);

  const result = $derived.by(() => {
    if (!done) return null;
    /** @type {Record<string, number>} */
    const score = {};
    picks.forEach((answer, q) => {
      for (const [id, points] of Object.entries(QUIZ[q].answers[answer].points)) score[id] = (score[id] ?? 0) + points;
    });
    const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0][0];
    return product(best);
  });

  const progress = new Tween(0, { duration: 700, easing: quintOut });
  $effect(() => {
    progress.target = Math.min(step, QUIZ.length) / QUIZ.length;
  });

  /** @param {number} answer */
  function choose(answer) {
    dir = 1;
    picks = [...picks.slice(0, step), answer];
    step += 1;
  }

  function back() {
    dir = -1;
    step = Math.max(0, step - 1);
  }

  function restart() {
    dir = -1;
    picks = [];
    step = 0;
  }

  // Das Ergebnis gibt sein Bild nur ab, wenn das Fenster von hier geöffnet wurde
  const openHere = $derived(result !== null && shop.selected === result.id && shop.from === 'quiz');
  const results = $derived(result ? [result] : []);
</script>

<section id="quiz" class="bg-olive-deep text-cream">
  <div class="mx-auto grid max-w-[1400px] gap-12 px-5 py-[14vh] md:px-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
    <div>
      <p class="eyebrow mb-5 text-clay-light" {@attach reveal(fly, { y: 20, duration: 800 })}>Kleines Quiz</p>
      <h2 class="display text-[clamp(44px,6vw,96px)]">
        <span class="inline-block overflow-hidden pr-[0.2em] pb-[0.06em] align-bottom"><span class="inline-block" {@attach reveal(maskUp)}>Welcher</span></span>
        <span class="inline-block overflow-hidden pr-[0.2em] pb-[0.06em] align-bottom"><span class="inline-block" {@attach reveal(maskUp, { delay: 90 })}>Tee</span></span>
        <span class="inline-block overflow-hidden pr-[0.2em] pb-[0.06em] align-bottom"><span class="inline-block text-clay-light italic" {@attach reveal(maskUp, { delay: 180 })}>passt</span></span>
        <span class="inline-block overflow-hidden pb-[0.06em] align-bottom"><span class="inline-block" {@attach reveal(maskUp, { delay: 270 })}>zu dir?</span></span>
      </h2>
      <p class="mt-6 max-w-[400px] text-[17px] leading-relaxed text-cream/80">Vier kurze Fragen. Am Ende wartet dein Kraut aus den Bergen.</p>

      <!-- Fortschritt (Tween) -->
      <div class="mt-10 max-w-[400px]">
        <div class="mb-2 flex justify-between text-[13px] font-semibold text-cream/70">
          <span>{done ? 'Fertig' : `Frage ${step + 1} von ${QUIZ.length}`}</span>
          <span class="tabular-nums">{Math.round(progress.current * 100)} %</span>
        </div>
        <div class="h-1 overflow-hidden rounded-full bg-cream/15">
          <div class="h-full origin-left rounded-full bg-clay-light" style="transform: scaleX({progress.current})"></div>
        </div>
      </div>
    </div>

    <!-- Frage oder Ergebnis -->
    <div class="relative min-h-[600px] overflow-hidden sm:min-h-[470px]">
      {#if !done}
        {#key step}
          <div class="absolute inset-0" in:fly={{ x: 80 * dir, duration: 700, delay: 150, easing: quintOut }} out:fly={{ x: -80 * dir, duration: 400, easing: quintOut }}>
            <p class="display text-[clamp(30px,3.2vw,44px)] leading-[1.1]">{QUIZ[step].q}</p>
            <div class="mt-8 grid gap-3">
              {#each QUIZ[step].answers as answer, i (answer.label)}
                <button
                  class={['flex items-center justify-between rounded-full border px-6 py-4 text-left text-[17px] font-semibold transition-colors duration-300', picks[step] === i ? 'border-cream bg-cream text-ink' : 'border-cream/30 hover:border-cream hover:bg-cream/10']}
                  onclick={() => choose(i)}
                  in:fly|global={{ y: 20, duration: 600, delay: 250 + i * 70, easing: quintOut }}
                >
                  {answer.label}
                  <span aria-hidden="true">→</span>
                </button>
              {/each}
            </div>
            {#if step > 0}
              <button class="mt-6 text-[15px] font-semibold text-cream/80 underline-offset-4 hover:underline" onclick={back}>← Zurück</button>
            {/if}
          </div>
        {/key}
      {:else}
        {#each results as r (r.id)}
          <div class="absolute inset-0 grid gap-8 sm:grid-cols-[200px_1fr] sm:items-center" in:fly={{ x: 80, duration: 700, delay: 150, easing: quintOut }} out:fade={{ duration: 200 }}>
            <div class="relative aspect-[4/5] w-[150px] sm:w-[200px]">
              {#if !openHere}
                <div class="arch absolute inset-0 overflow-hidden" style="background:{r.tint}" in:receiveProduct={{ key: `tile-${r.id}` }} out:sendProduct={{ key: `tile-${r.id}` }}>
                  <Sprig kind={r.kind} seed={r.id} animate delay={300} class="absolute inset-[8%] h-[84%] w-[84%]" />
                </div>
              {/if}
            </div>
            <div>
              <p class="eyebrow text-clay-light">Dein Tee</p>
              {#if !openHere}
                <p class="display mt-2 inline-block origin-left text-[64px] leading-none" in:receiveProduct={{ key: `name-${r.id}` }} out:sendProduct={{ key: `name-${r.id}` }}>{r.name}</p>
              {:else}
                <p class="display mt-2 text-[64px] leading-none opacity-0">{r.name}</p>
              {/if}
              <p class="mt-4 max-w-[360px] text-[17px] leading-relaxed text-cream/85">{QUIZ_TEXT[r.id]}</p>
              <div class="mt-7 flex flex-wrap gap-3">
                <button class="inline-flex items-center gap-3 rounded-full bg-cream px-6 py-3.5 text-[15px] font-bold text-ink transition-colors hover:bg-clay-light" onclick={() => openProduct(r.id, 'quiz')}>
                  Ansehen <span class="font-normal">{euro(r.price)}</span>
                </button>
                <button class="rounded-full border border-cream/30 px-6 py-3.5 text-[15px] font-bold hover:border-cream" onclick={restart}>Nochmal</button>
              </div>
            </div>
          </div>
        {/each}
      {/if}
    </div>
  </div>
</section>
