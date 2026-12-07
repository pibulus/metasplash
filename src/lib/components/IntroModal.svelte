<script>
  // metasplash intro — first-visit welcome + reopenable via footer.
  // Shares the Soft Neo Toybrut Modal shell (twin-aligned with metaflush).
  import Modal from "./Modal.svelte";
  import ThemeMascot from "./ThemeMascot.svelte";
  import { theme } from "$lib";

  export let open = false;

  let modal;
</script>

<Modal
  bind:this={modal}
  {open}
  centered
  ariaLabelledby="intro-title"
  closeLabel="Close intro"
  maxWidth="420px"
  on:close
>
  <div class="mascot-slot" aria-hidden="true">
    <ThemeMascot theme={$theme} size="84px" />
  </div>

  <h2 id="intro-title" class="title">Tag ya art.</h2>
  <p class="lede">
    Stamp <strong>name, copyright &amp; socials</strong> onto work before sharing
    — so every file carries who made it, wherever it lands.
  </p>

  <ul class="points">
    <li>
      <span class="b" aria-hidden="true">✦</span>
      <span class="pt-text">
        Photos get EXIF, audio gets ID3 — written <strong>losslessly</strong>.
        Pixels and samples stay untouched.
      </span>
    </li>
    <li>
      <span class="b" aria-hidden="true">✦</span>
      <span class="pt-text">
        All in the browser. Zero uploads, zero tracking.
      </span>
    </li>
    <li>
      <span class="b" aria-hidden="true">✦</span>
      <span class="pt-text">
        Save studio details as a preset once, stamp them onto everything after
        in one click.
      </span>
    </li>
  </ul>

  <button type="button" class="cta" on:click={() => modal?.requestClose()}>
    Let's sign it
  </button>
</Modal>

<style>
  .mascot-slot {
    display: flex;
    justify-content: center;
    margin-bottom: 0.55rem;
    filter: drop-shadow(0 5px 12px rgba(30, 23, 20, 0.16));
  }

  .title {
    margin: 0 0 0.45rem;
    font-size: 1.65rem;
    font-weight: 900;
    line-height: 1.15;
    letter-spacing: -0.02em;
    color: var(--ms-ink, #1e1714);
  }

  .lede {
    margin: 0 0 1rem;
    font-size: 0.9rem;
    line-height: 1.5;
    color: var(--ms-ink-soft, #4e443d);
  }
  .lede strong {
    color: var(--ms-ink, #1e1714);
    font-weight: 800;
  }

  .points {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    margin: 0 0 1.15rem;
    padding: 0;
    list-style: none;
    text-align: left;
  }
  .points li {
    display: flex;
    align-items: flex-start;
    gap: 0.55rem;
    padding: 0.65rem 0.78rem;
    border-radius: 14px;
    border: 2px solid var(--ms-border, #1e1714);
    background: var(--ms-cream, #fbf1e4);
    font-size: 0.84rem;
    line-height: 1.45;
    color: var(--ms-ink-soft, #4e443d);
  }
  .b {
    flex-shrink: 0;
    color: var(--ds-primary-color, #10b981);
    font-weight: 900;
    line-height: 1.45;
  }
  .pt-text {
    flex: 1;
    min-width: 0;
  }
  .pt-text strong {
    color: var(--ms-ink, #1e1714);
    font-weight: 800;
  }

  .cta {
    width: 100%;
    border: 3px solid var(--ms-border, #1e1714);
    border-radius: 14px;
    padding: 0.72rem 1.1rem;
    font-size: 1rem;
    font-weight: 900;
    color: var(--ms-ink, #1e1714);
    background: var(--ms-cta-bg, #6ee7b7);
    box-shadow: 3px 3px 0 0 var(--ms-border, #1e1714);
    cursor: pointer;
    transition:
      background 0.15s ease,
      transform 0.12s cubic-bezier(0.34, 1.56, 0.64, 1),
      box-shadow 0.12s ease;
  }
  .cta:hover {
    background: var(--ms-cta-hover, #34d399);
    transform: translate(-1px, -1px);
    box-shadow: 4px 4px 0 0 var(--ms-border, #1e1714);
  }
  .cta:active {
    transform: translate(2px, 2px);
    box-shadow: 1px 1px 0 0 var(--ms-border, #1e1714);
  }
  .cta:focus-visible {
    outline: 2.5px solid var(--ds-accent-color, #06b6d4);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    .cta {
      transition: none !important;
      transform: none !important;
    }
  }
</style>
