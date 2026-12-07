<script>
  import { fade, scale, fly } from 'svelte/transition';
  import { backOut, quintOut } from 'svelte/easing';
  import Sprig from '../ui/Sprig.svelte';
  import { reveal, magnetic } from '../../lib/scroll.js';
  import { blurUp, unveil } from '../../lib/transitions.js';

  let email = $state('');
  let done = $state(false);
  let error = $state('');
  let tries = $state(0);
  /** @type {HTMLElement | undefined} */
  let field = $state();

  const valid = $derived(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()));

  /** @param {SubmitEvent} event */
  function submit(event) {
    event.preventDefault();
    if (!valid) {
      error = email.trim() ? 'Diese E-Mail sieht nicht ganz richtig aus.' : 'Bitte gib deine E-Mail ein.';
      tries += 1;
      // Kurzes Kopfschütteln des Feldes
      field?.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-10px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(2px)' }, { transform: 'translateX(0)' }],
        { duration: 450, easing: 'cubic-bezier(0.36, 0.07, 0.19, 0.97)' }
      );
      return;
    }
    error = '';
    done = true;
  }
</script>

<section id="newsletter" class="mx-auto max-w-[1400px] px-5 pb-[12vh] md:px-10">
  <div class="relative overflow-hidden rounded-[40px] bg-cream-2 px-6 py-16 md:px-16 md:py-24" {@attach reveal(unveil)}>
    <div class="pointer-events-none absolute -right-8 -bottom-10 h-[110%] w-[38%] opacity-80">
      <Sprig kind="lavender" seed="news" stroke="var(--color-ink)" class="h-full w-full" />
    </div>

    <div class="relative max-w-[640px]">
      <p class="eyebrow mb-5 text-olive">Post vom Berg</p>
      <h2 class="display text-[clamp(44px,5.5vw,84px)]">Einmal im Monat. <span class="text-terra italic">Ohne</span> Eile.</h2>
      <p class="mt-5 max-w-[460px] text-[17px] text-ink-soft" {@attach reveal(blurUp, { delay: 200 })}>Erntenotizen, Rezepte und die Namen der Familien, die für uns sammeln.</p>

      <div class="relative mt-10 min-h-[64px]">
        {#if !done}
          <form class="max-w-[520px]" onsubmit={submit} novalidate out:fade={{ duration: 250 }}>
            <div class="flex flex-col gap-3 sm:flex-row">
              <label class="relative flex-1" bind:this={field}>
                <span class="sr-only">E-Mail</span>
                <input
                  type="email"
                  bind:value={email}
                  oninput={() => (error = '')}
                  placeholder="deine@email.at"
                  aria-invalid={Boolean(error)}
                  aria-describedby="news-hint"
                  class={['h-14 w-full rounded-full border bg-cream pr-12 pl-6 text-[16px] transition-[border-color,box-shadow] duration-300 outline-none placeholder:text-ink-soft/60 focus:shadow-[0_0_0_4px_rgba(90,106,46,0.12)]', error ? 'border-[#B5543C]' : 'border-ink/25 focus:border-ink']}
                />
                <!-- Häkchen erscheint, sobald die Adresse gültig aussieht -->
                {#if valid}
                  <span class="absolute top-1/2 right-4 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-olive text-cream" transition:scale={{ start: 0.3, duration: 400, easing: backOut }}>
                    <svg viewBox="0 0 16 16" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 8.5 L6.5 12 L13 4.5" /></svg>
                  </span>
                {/if}
              </label>
              <button class="btn-primary h-14 justify-center" {@attach magnetic(0.2)}>Eintragen</button>
            </div>
            <div id="news-hint" class="relative mt-3 h-5 overflow-hidden text-[14px]" aria-live="polite">
              {#key tries}
                {#if error}
                  <p class="absolute inset-0 text-[#B5543C]" in:fly={{ y: 14, duration: 400, easing: quintOut }} out:fade={{ duration: 120 }}>{error}</p>
                {/if}
              {/key}
            </div>
          </form>
        {:else}
          <div class="flex items-center gap-4" in:scale={{ start: 0.7, duration: 700, delay: 250, easing: backOut }}>
            <span class="grid h-14 w-14 place-items-center rounded-full bg-ink text-cream">
              <svg viewBox="0 0 16 16" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 8.5 L6.5 12 L13 4.5" /></svg>
            </span>
            <div>
              <p class="display text-[30px] leading-none">Danke!</p>
              <p class="mt-1 text-[14px] text-ink-soft">Demo: Es wurde nichts gesendet.</p>
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>
</section>
