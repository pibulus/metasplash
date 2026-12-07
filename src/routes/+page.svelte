<script>
  import { notePwaMoment } from "$lib/components/PwaInstallCard.svelte";
  import { onMount } from "svelte";
  import { Mascot } from "$lib/components/mascot";
  import PageLayout from "$lib/components/layout/PageLayout.svelte";
  import AnimatedTitle from "$lib/components/AnimatedTitle.svelte";
  import FooterComponent from "$lib/components/FooterComponent.svelte";
  import OptionsModal from "$lib/components/OptionsModal.svelte";
  import AboutModal from "$lib/components/AboutModal.svelte";
  import IntroModal from "$lib/components/IntroModal.svelte";
  import {
    splashFileMetadata,
    readExistingTags,
    kindOf,
    IMAGE_FIELDS,
    AUDIO_FIELDS,
    formatBytes,
    downloadBlob,
  } from "$lib/services/metasplashService.js";
  import { presets } from "$lib/services/presetsService.js";
  import { theme, applyTheme } from "$lib";
  import { THEME_LIST } from "$lib/constants.js";

  let mascot;
  let dragOver = false;
  let busy = false;
  let error = "";
  let showOptions = false;
  let showAbout = false;
  let showIntro = false;

  // Optional preset armed from Options while idle — auto-fills blank fields on next file
  /** @type {{name: string, fields: Record<string, string>}|null} */
  let armedPreset = null;

  // Body scroll-lock while any modal is open — one owner (the page holds the
  // flags), so per-modal instances can't fight over the class. CSS rule:
  // body.modal-open { overflow: hidden; } in app.css.
  $: if (typeof document !== "undefined") {
    document.body.classList.toggle(
      "modal-open",
      showOptions || showAbout || showIntro,
    );
  }

  const INTRO_SEEN_KEY = "metasplash:seen_intro";

  onMount(() => {
    if (!localStorage.getItem(INTRO_SEEN_KEY)) showIntro = true;
  });

  function closeIntro() {
    showIntro = false;
    localStorage.setItem(INTRO_SEEN_KEY, "true");
  }

  // flow: idle → form (file picked, editing tags) → done (tagged, downloadable)
  let phase = "idle";
  /** @type {File|null} */
  let file = null;

  // On ~800px desktop viewports the tall hero pushes the done card (and its
  // Download button) below the fold with no cue. Reveal it with a minimal
  // scroll (family pattern from talktype's waveform fix).
  let doneCardEl;
  let doneRevealTimer = null;
  $: if (phase === "done" && doneCardEl) scheduleDoneReveal();

  function scheduleDoneReveal() {
    if (doneRevealTimer) return;
    doneRevealTimer = setTimeout(() => {
      doneRevealTimer = null;
      try {
        const reduceMotion = window.matchMedia?.(
          "(prefers-reduced-motion: reduce)",
        )?.matches;
        doneCardEl?.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "nearest",
        });
      } catch {
        // Scrolling is a nicety — never let it break the tagging flow.
      }
    }, 250);
  }
  let kind = "unknown";
  let fields = {};
  /** @type {{name,blob,type,inputSize,outputSize,note}|null} */
  let tagged = null;

  // Session history — tagged files stay re-downloadable until reload (the blobs
  // live in memory; localStorage can't hold MB-sized files, so this is honest).
  /** @type {Array<{name,blob,type,outputSize}>} */
  let session = [];

  $: fieldDefs = kind === "audio-id3" ? AUDIO_FIELDS : IMAGE_FIELDS;

  async function handleFile(f) {
    error = "";
    tagged = null;
    file = f;
    kind = kindOf(f);

    if (kind === "image-png" || kind === "image-webp") {
      error =
        "PNG/WebP tagging is coming soon — convert to JPEG to tag it today.";
      phase = "idle";
      return;
    }
    if (kind === "audio-flac") {
      error = "FLAC tagging is coming soon — MP3 works today.";
      phase = "idle";
      return;
    }
    if (kind === "unknown") {
      error = "metasplash tags photos (JPEG) and audio (MP3) for now.";
      phase = "idle";
      return;
    }

    busy = true;
    mascot?.startThinking();
    const existing = await readExistingTags(f);
    // Merge armed preset under any non-empty tags already present on the file
    const nonEmptyExisting = Object.fromEntries(
      Object.entries(existing || {}).filter(([, v]) => v && String(v).trim()),
    );
    fields = armedPreset
      ? { ...armedPreset.fields, ...nonEmptyExisting }
      : existing;
    busy = false;
    mascot?.stopThinking();
    phase = "form";
  }

  async function applyTags() {
    if (!file) return;
    error = "";
    busy = true;
    mascot?.startThinking();
    try {
      tagged = await splashFileMetadata(file, fields);
      session = [
        {
          name: tagged.name,
          blob: tagged.blob,
          type: tagged.type,
          outputSize: tagged.outputSize,
        },
        ...session,
      ];
      mascot?.react(12);
      phase = "done";
      notePwaMoment(); // a finished stamp earns the install suggestion
    } catch (e) {
      error = e.message;
    }
    busy = false;
    mascot?.stopThinking();
  }

  function applyPreset(newFields) {
    fields = { ...fields, ...newFields };
  }

  function reset() {
    phase = "idle";
    file = null;
    tagged = null;
    fields = {};
    error = "";
  }

  function onDrop(e) {
    e.preventDefault();
    dragOver = false;
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  }
  function onPick(e) {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
    e.target.value = "";
  }

  const jsonLdScript =
    '<script type="application/ld+json">' +
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "metasplash",
      url: "https://metasplash.app/",
      description:
        "Tag ya art. Stamp your name, copyright, socials, and credits onto your photos and audio before you share them — losslessly, 100% in your browser.",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      creator: {
        "@type": "Person",
        name: "Pablo Alvarado",
        url: "https://pibul.us",
      },
    }).replace(/</g, "\\u003c") +
    "</scr" +
    "ipt>";
</script>

<svelte:head>
  <link rel="canonical" href="https://metasplash.app/" />
  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
  {@html jsonLdScript}
</svelte:head>

<PageLayout appName="metasplash">
  <div class="flex w-full flex-col items-center gap-5">
    <div class="flex w-full flex-col items-center gap-5 md:gap-6">
      <div
        class="mascot-slot mb-4 h-44 w-44 sm:h-48 sm:w-48 md:mb-0 md:h-56 md:w-56 lg:h-64 lg:w-64"
      >
        <Mascot
          bind:this={mascot}
          character="documentghost"
          eyes="steady"
          accessory="none"
          theme={$theme}
          {busy}
          ariaLabel="metasplash — choose a file"
          on:activate={() => document.getElementById("file-input")?.click()}
        />
      </div>

      <AnimatedTitle
        title="metasplash"
        subtitle="Tag ya art. Stamp your name, copyright & socials onto your work before you ship it — photos and audio, 100% in your browser."
      />
    </div>

    {#if phase === "idle"}
      <!-- Drop zone -->
      <div
        class="cta-section w-full max-w-xl pb-2 pt-2 md:max-w-2xl lg:max-w-3xl"
      >
        <label
          for="file-input"
          class="drop"
          class:drop-over={dragOver}
          class:drop-busy={busy}
          on:dragover|preventDefault={() => (dragOver = true)}
          on:dragleave={() => (dragOver = false)}
          on:drop={onDrop}
        >
          <input
            id="file-input"
            type="file"
            accept="image/jpeg,audio/mpeg,.jpg,.jpeg,.mp3"
            class="sr-only"
            aria-label="Choose a file to tag"
            on:change={onPick}
          />
          {#if busy}
            <span class="drop-text">Reading…</span>
          {:else}
            <span class="drop-text">Drop your work here</span>
            <span class="drop-sub"
              >a photo (JPEG) or a track (MP3) · nothing leaves your device</span
            >
          {/if}
        </label>

        {#if armedPreset}
          <div class="armed-bar">
            <span class="armed-copy">
              Preset armed: <strong>{armedPreset.name}</strong>
            </span>
            <button
              type="button"
              class="armed-clear"
              aria-label="Clear armed preset"
              on:click={() => (armedPreset = null)}
            >
              ✕
            </button>
          </div>
        {/if}
      </div>
    {/if}

    {#if error}
      <p class="error">{error}</p>
    {/if}

    {#if phase === "form" && file}
      <!-- Tag form — prefilled from existing tags, fields adapt to file type -->
      <div class="card">
        <p class="card-head">
          Tagging <strong>{file.name}</strong>
          <span class="kind"
            >{kind === "audio-id3" ? "audio · ID3" : "photo · EXIF"}</span
          >
        </p>

        {#if $presets.length}
          <div class="preset-strip" aria-label="Apply a saved preset">
            <span class="preset-strip-label">Stamp preset:</span>
            {#each $presets as p (p.name)}
              <button
                type="button"
                class="preset-chip"
                on:click={() => applyPreset(p.fields)}
              >
                {p.name}
              </button>
            {/each}
          </div>
        {/if}

        <div class="fields">
          {#each fieldDefs as f}
            <label class="field">
              <span class="field-label">{f.label}</span>
              <input
                type="text"
                bind:value={fields[f.key]}
                placeholder={f.placeholder}
                autocomplete="off"
                spellcheck="false"
              />
            </label>
          {/each}
        </div>
        <div class="actions">
          <button
            type="button"
            class="ghost save-preset-link"
            on:click={() => (showOptions = true)}
          >
            Save as preset
          </button>
          <div class="actions-right">
            <button type="button" class="ghost" on:click={reset}>Cancel</button>
            <button
              type="button"
              class="primary"
              on:click={applyTags}
              disabled={busy}
            >
              {busy ? "Stamping…" : "Tag it"}
            </button>
          </div>
        </div>
      </div>
    {/if}

    {#if phase === "done" && tagged}
      <div class="card done" bind:this={doneCardEl}>
        <p class="card-head">Tagged and ready</p>
        <p class="done-meta">
          {tagged.name}
          <span class="muted"
            >· {formatBytes(tagged.inputSize)} → {formatBytes(
              tagged.outputSize,
            )} · {tagged.note}</span
          >
        </p>
        <div class="actions actions-end">
          <button type="button" class="ghost" on:click={reset}
            >Tag another</button
          >
          <button
            type="button"
            class="primary"
            on:click={() => downloadBlob(tagged.blob, tagged.name)}
          >
            Download
          </button>
        </div>
      </div>
    {/if}

    <!-- Session history — re-download anything tagged this visit -->
    {#if session.length}
      <details class="history" open>
        <summary>Tagged this session ({session.length})</summary>
        <ul>
          {#each session as h, i (h.name + i)}
            <li>
              <span class="h-name" title={h.name}>{h.name}</span>
              <span class="h-size">{formatBytes(h.outputSize)}</span>
              <button
                type="button"
                class="h-dl"
                aria-label={`Download ${h.name}`}
                on:click={() => downloadBlob(h.blob, h.name)}
              >
                ↓
              </button>
            </li>
          {/each}
        </ul>
        <p class="history-note">
          stays here until reload — files live in memory, never uploaded
        </p>
      </details>
    {/if}

    <!-- Theme switcher -->
    <div class="themes" role="group" aria-label="Theme">
      {#each THEME_LIST as t}
        <button
          type="button"
          class="theme-dot theme-{t.id}"
          class:on={$theme === t.id}
          title={t.label}
          aria-label={t.label}
          aria-pressed={$theme === t.id}
          on:click={() => applyTheme(t.id)}
        ></button>
      {/each}
    </div>

    <!-- Twin app cross-link -->
    <a
      class="twin-pill"
      href="https://metaflush.app"
      target="_blank"
      rel="noopener noreferrer"
    >
      <span>Want to strip metadata instead?</span>
      <strong>MetaFlush →</strong>
    </a>
  </div>

  <svelte:fragment slot="footer-buttons">
    <FooterComponent
      on:showIntro={() => (showIntro = true)}
      on:showAbout={() => (showAbout = true)}
      on:showOptions={() => (showOptions = true)}
    />
  </svelte:fragment>
</PageLayout>

<IntroModal open={showIntro} on:close={closeIntro} />
<AboutModal open={showAbout} on:close={() => (showAbout = false)} />
<OptionsModal
  open={showOptions}
  currentFields={fields}
  hasFile={phase === "form"}
  armedPresetName={armedPreset?.name || ""}
  on:applyPreset={(e) => applyPreset(e.detail)}
  on:armPreset={(e) => (armedPreset = e.detail)}
  on:close={() => (showOptions = false)}
/>

<style>
  /* HERO-SPEC.md ink-parity: engine art runs ~86% full-bleed vs the ghost's
     ~68%; ~12%-of-slot padding inside the fixed family slot makes ink read
     ghost-sized (~168px @lg vs ghost 174, measured live 2026-07-21). Fixed px
     because %-padding resolves against the PARENT column width, not the slot. */
  .mascot-slot {
    padding: 21px;
    box-sizing: border-box;
    flex-shrink: 0;
  }
  @media (min-width: 640px) {
    .mascot-slot {
      padding: 23px;
    }
  }
  @media (min-width: 768px) {
    .mascot-slot {
      padding: 27px;
    }
  }
  @media (min-width: 1024px) {
    .mascot-slot {
      padding: 31px;
    }
  }
  .card.done {
    /* scrollIntoView respects this (unlike margin) — clears the fixed footer */
    scroll-margin-bottom: 7rem;
  }

  /* Short desktop viewports: compress the hero ramp further. */
  @media (min-width: 768px) and (max-height: 820px) {
    .mascot-slot {
      height: 11rem !important;
      width: 11rem !important;
    }
    .drop {
      min-height: 130px;
    }
  }

  /* Squat laptops (≤740px tall): deepest squeeze. */
  @media (min-width: 768px) and (max-height: 740px) {
    .mascot-slot {
      height: 8.5rem !important;
      width: 8.5rem !important;
    }
    .drop {
      min-height: 120px;
    }
  }

  .drop {
    position: relative;
    width: 100%;
    min-height: 150px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    cursor: pointer;
    border-radius: 24px;
    border: 3.5px dashed rgba(var(--ds-primary-color-rgb, 16, 185, 129), 0.55);
    background: rgba(255, 254, 247, 0.72);
    transition:
      border-color 0.2s ease,
      background 0.2s ease,
      transform 0.15s ease;
  }
  .drop:hover {
    border-color: var(--ms-border, #1e1714);
    background: rgba(255, 254, 247, 0.92);
  }
  .drop:active {
    transform: scale(0.985);
  }
  .drop-over {
    border-color: var(--ms-border, #1e1714);
    background: var(--ms-pill-tint, #dcfce7);
    transform: scale(1.01);
  }
  .drop-busy {
    border-style: solid;
  }
  .drop-text {
    font-size: 1.2rem;
    font-weight: 900;
    color: var(--ms-ink, #1e1714);
  }
  .drop-sub {
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--ms-ink-soft, #4e443d);
    text-align: center;
  }

  .armed-bar {
    margin: 0.65rem auto 0;
    width: fit-content;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.3rem 0.45rem 0.3rem 0.75rem;
    border-radius: 999px;
    border: 2px solid var(--ms-border, #1e1714);
    background: var(--ms-pill-tint, #dcfce7);
    box-shadow: 2px 2px 0 0 var(--ms-border, #1e1714);
    font-size: 0.78rem;
    color: var(--ms-ink, #1e1714);
  }
  .armed-clear {
    width: 22px;
    height: 22px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 999px;
    border: 1.5px solid var(--ms-border, #1e1714);
    background: var(--ms-paper, #fffef7);
    font-size: 0.7rem;
    font-weight: 900;
    color: var(--ms-ink, #1e1714);
    cursor: pointer;
  }
  .armed-clear:hover {
    background: var(--ms-coral, #ff8e85);
  }

  .error {
    border-radius: 14px;
    border: 2px solid var(--ms-rose-border, #e57373);
    background: var(--ms-rose-soft, #fff1ef);
    box-shadow: 2px 2px 0 0 var(--ms-border, #1e1714);
    padding: 0.55rem 1rem;
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--ms-ink, #1e1714);
    text-align: center;
  }

  .card {
    width: 100%;
    border-radius: 22px;
    border: 3px solid var(--ms-border, #1e1714);
    background: var(--ms-paper, #fffef7);
    box-shadow: 5px 5px 0 0 var(--ms-border, #1e1714);
    padding: 1.2rem 1.25rem;
  }
  .card-head {
    font-weight: 900;
    color: var(--ms-ink, #1e1714);
    margin-bottom: 0.85rem;
  }
  .card-head .kind {
    display: inline-block;
    margin-left: 0.5rem;
    padding: 0.1rem 0.48rem;
    border-radius: 999px;
    border: 1.5px solid var(--ms-border, #1e1714);
    background: var(--ms-cream, #fbf1e4);
    font-size: 0.68rem;
    font-weight: 800;
    color: var(--ms-ink-soft, #4e443d);
  }

  .preset-strip {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
    margin-bottom: 0.9rem;
    padding: 0.55rem 0.65rem;
    border-radius: 14px;
    border: 2px solid var(--ms-border, #1e1714);
    background: var(--ms-cream, #fbf1e4);
  }
  .preset-strip-label {
    font-size: 0.72rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    color: var(--ms-ink-soft, #4e443d);
    margin-right: 0.15rem;
  }
  .preset-chip {
    border: 2px solid var(--ms-border, #1e1714);
    border-radius: 999px;
    background: var(--ms-paper, #fffef7);
    box-shadow: 1.5px 1.5px 0 0 var(--ms-border, #1e1714);
    padding: 0.2rem 0.65rem;
    font-size: 0.76rem;
    font-weight: 800;
    color: var(--ms-ink, #1e1714);
    cursor: pointer;
    transition:
      background 0.12s ease,
      transform 0.12s ease;
  }
  .preset-chip:hover {
    background: var(--ms-cta-bg, #6ee7b7);
    transform: translate(-1px, -1px);
  }

  .fields {
    display: flex;
    flex-direction: column;
    gap: 0.7rem;
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
  .field-label {
    font-size: 0.72rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    color: var(--ms-ink-soft, #4e443d);
  }
  .field input {
    width: 100%;
    border-radius: 12px;
    border: 2px solid rgba(30, 23, 20, 0.28);
    padding: 0.55rem 0.72rem;
    font-size: 0.94rem;
    color: var(--ms-ink, #1e1714);
    background: var(--ms-cream, #fbf1e4);
    transition:
      border-color 0.14s ease,
      background 0.14s ease;
  }
  .field input:focus {
    outline: none;
    border-color: var(--ms-border, #1e1714);
    background: var(--ms-paper, #fffef7);
  }

  .actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.6rem;
    margin-top: 1.05rem;
  }
  .actions-end {
    justify-content: flex-end;
  }
  .actions-right {
    display: flex;
    align-items: center;
    gap: 0.55rem;
  }
  .primary,
  .ghost {
    border-radius: 12px;
    padding: 0.52rem 1.05rem;
    font-size: 0.88rem;
    font-weight: 900;
    cursor: pointer;
    transition:
      background 0.14s ease,
      transform 0.12s cubic-bezier(0.34, 1.56, 0.64, 1),
      box-shadow 0.12s ease;
  }
  .primary {
    border: 2.5px solid var(--ms-border, #1e1714);
    background: var(--ms-cta-bg, #6ee7b7);
    color: var(--ms-ink, #1e1714);
    box-shadow: 3px 3px 0 0 var(--ms-border, #1e1714);
  }
  .primary:hover:not(:disabled) {
    background: var(--ms-cta-hover, #34d399);
    transform: translate(-1px, -1px);
    box-shadow: 4px 4px 0 0 var(--ms-border, #1e1714);
  }
  .primary:active:not(:disabled) {
    transform: translate(1px, 1px);
    box-shadow: 1px 1px 0 0 var(--ms-border, #1e1714);
  }
  .primary:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
  .ghost {
    border: 2px solid rgba(30, 23, 20, 0.24);
    background: var(--ms-cream, #fbf1e4);
    color: var(--ms-ink-soft, #4e443d);
  }
  .ghost:hover {
    border-color: var(--ms-border, #1e1714);
    color: var(--ms-ink, #1e1714);
  }
  .save-preset-link {
    font-size: 0.78rem;
    padding: 0.42rem 0.75rem;
  }

  .done .card-head {
    color: var(--ms-ink, #1e1714);
  }
  .done-meta {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--ms-ink, #1e1714);
  }
  .done-meta .muted {
    font-weight: 600;
    color: var(--ms-ink-muted, #70645c);
  }

  /* Session history — re-download list */
  .history {
    width: 100%;
    font-size: 0.85rem;
  }
  .history summary {
    cursor: pointer;
    font-weight: 800;
    color: var(--ms-ink, #1e1714);
    padding: 0.3rem 0.25rem;
    user-select: none;
  }
  .history ul {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    padding: 0.4rem 0 0.2rem;
  }
  .history li {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    border-radius: 12px;
    border: 2px solid var(--ms-border, #1e1714);
    background: var(--ms-paper, #fffef7);
    box-shadow: 2px 2px 0 0 var(--ms-border, #1e1714);
    padding: 0.45rem 0.65rem;
  }
  .h-name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 800;
    color: var(--ms-ink, #1e1714);
  }
  .h-size {
    flex-shrink: 0;
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--ms-ink-muted, #70645c);
  }
  .h-dl {
    flex-shrink: 0;
    width: 2rem;
    height: 2rem;
    border-radius: 999px;
    border: 2px solid var(--ms-border, #1e1714);
    background: var(--ms-cta-bg, #6ee7b7);
    color: var(--ms-ink, #1e1714);
    font-weight: 900;
    cursor: pointer;
    transition: transform 0.12s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .h-dl:active {
    transform: scale(0.9);
  }
  .history-note {
    margin-top: 0.4rem;
    font-size: 0.72rem;
    font-weight: 600;
    color: var(--ms-ink-muted, #70645c);
    text-align: center;
  }

  .themes {
    display: flex;
    gap: 0.6rem;
    margin-top: 0.35rem;
  }
  .theme-dot {
    width: 26px;
    height: 26px;
    border-radius: 999px;
    border: 2.5px solid rgba(30, 23, 20, 0.35);
    cursor: pointer;
    transition:
      transform 0.12s ease,
      border-color 0.12s ease,
      box-shadow 0.12s ease;
  }
  .theme-dot:hover {
    transform: scale(1.12);
    border-color: var(--ms-border, #1e1714);
  }
  .theme-dot.on {
    border-color: var(--ms-border, #1e1714);
    box-shadow: 2px 2px 0 0 var(--ms-border, #1e1714);
    transform: scale(1.12);
  }
  .theme-clean {
    background: linear-gradient(135deg, #5fc99a, #06b6d4);
  }
  .theme-porcelain {
    background: linear-gradient(135deg, #38bdf8, #3b82f6);
  }
  .theme-kraft {
    background: linear-gradient(135deg, #bef264, #22c55e);
  }
  .theme-lavender {
    background: linear-gradient(135deg, #c084fc, #f472b6);
  }

  .twin-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.42rem 0.9rem;
    border-radius: 999px;
    border: 2px solid var(--ms-border, #1e1714);
    background: var(--ms-paper, #fffef7);
    box-shadow: 2.5px 2.5px 0 0 var(--ms-border, #1e1714);
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--ms-ink-soft, #4e443d);
    text-decoration: none;
    transition:
      transform 0.14s cubic-bezier(0.34, 1.56, 0.64, 1),
      background 0.14s ease,
      box-shadow 0.14s ease;
  }
  .twin-pill strong {
    font-weight: 900;
    color: var(--ms-ink, #1e1714);
  }
  .twin-pill:hover {
    background: var(--ms-pill-tint, #dcfce7);
    transform: translate(-1px, -1px);
    box-shadow: 3.5px 3.5px 0 0 var(--ms-border, #1e1714);
  }
  .twin-pill:active {
    transform: translate(1px, 1px);
    box-shadow: 0 0 0 0 var(--ms-border, #1e1714);
  }
  .twin-pill:focus-visible {
    outline: 2.5px solid var(--ds-primary-color, #10b981);
    outline-offset: 2px;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    .drop,
    .drop:active,
    .drop-over,
    .primary,
    .theme-dot,
    .theme-dot:hover,
    .twin-pill,
    .preset-chip {
      transition: none !important;
      transform: none !important;
    }
  }
</style>
