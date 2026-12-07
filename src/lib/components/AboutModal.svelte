<script>
  // metasplash about — compressed, chunky Soft Neo Toybrut card (twin-aligned
  // with metaflush) + direct cross-link to metaflush.app.
  import Modal from "./Modal.svelte";
  import ThemeMascot from "./ThemeMascot.svelte";
  import { theme } from "$lib";

  export let open = false;
</script>

<Modal
  {open}
  centered
  ariaLabelledby="about-title"
  closeLabel="Close about"
  maxWidth="420px"
  on:close
>
  <div class="mascot-slot" aria-hidden="true">
    <ThemeMascot theme={$theme} size="76px" />
  </div>

  <h2 id="about-title" class="title">About metasplash</h2>

  <div class="blurb">
    <p>
      <strong>Tag ya art.</strong> Stamp artist, copyright, and socials straight into
      photos (EXIF) and audio (ID3) — losslessly, right in the browser.
    </p>
  </div>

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
        Runs 100% locally. Files never leave the device; zero tracking.
      </span>
    </li>
    <li>
      <span class="b" aria-hidden="true">✦</span>
      <span class="pt-text">
        Save presets once in Options, stamp them onto work in one click.
      </span>
    </li>
  </ul>

  <a
    class="twin-link"
    href="https://metaflush.app"
    target="_blank"
    rel="noopener noreferrer"
  >
    <span class="twin-copy">Want to strip metadata instead?</span>
    <span class="twin-cta">MetaFlush →</span>
  </a>

  <nav class="links" aria-label="Links">
    <a
      class="link"
      href="https://github.com/pibulus"
      target="_blank"
      rel="noopener noreferrer"
    >
      GitHub
    </a>
    <a
      class="link"
      href="https://ko-fi.com/madebypablo"
      target="_blank"
      rel="noopener noreferrer"
    >
      ☕ Ko-fi
    </a>
  </nav>

  <p class="sig">
    100% local · Made with 🖊️ in Melbourne ·
    <a
      href="https://github.com/pibulus"
      target="_blank"
      rel="noopener noreferrer">Pablo / Pibulus</a
    >
  </p>
</Modal>

<style>
  .mascot-slot {
    display: flex;
    justify-content: center;
    margin-bottom: 0.45rem;
    filter: drop-shadow(0 5px 12px rgba(30, 23, 20, 0.16));
  }

  .title {
    margin: 0 0 0.7rem;
    font-size: 1.55rem;
    font-weight: 900;
    line-height: 1.15;
    letter-spacing: -0.02em;
    color: var(--ms-ink, #1e1714);
  }

  .blurb {
    margin-bottom: 0.8rem;
  }
  .blurb p {
    margin: 0;
    padding: 0.72rem 0.85rem;
    border-radius: 14px;
    border: 2px solid var(--ms-border, #1e1714);
    background: var(--ms-cream, #fbf1e4);
    font-size: 0.86rem;
    font-weight: 600;
    line-height: 1.5;
    color: var(--ms-ink-soft, #4e443d);
    text-align: left;
  }
  .blurb strong {
    color: var(--ms-ink, #1e1714);
    font-weight: 800;
  }

  .points {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    margin: 0 0 0.9rem;
    padding: 0 0.15rem;
    list-style: none;
    text-align: left;
  }
  .points li {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    font-size: 0.82rem;
    font-weight: 600;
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

  .twin-link {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem;
    margin-bottom: 0.9rem;
    padding: 0.65rem 0.85rem;
    border-radius: 14px;
    border: 2px solid var(--ms-border, #1e1714);
    background: var(--ms-pill-tint, #dcfce7);
    box-shadow: 2.5px 2.5px 0 0 var(--ms-border, #1e1714);
    text-decoration: none;
    text-align: left;
    transition:
      transform 0.14s cubic-bezier(0.34, 1.56, 0.64, 1),
      box-shadow 0.14s ease,
      background 0.15s ease;
  }
  .twin-link:hover {
    background: var(--ms-cta-bg, #6ee7b7);
    transform: translate(-1px, -1px);
    box-shadow: 3.5px 3.5px 0 0 var(--ms-border, #1e1714);
  }
  .twin-link:active {
    transform: translate(1px, 1px);
    box-shadow: 1px 1px 0 0 var(--ms-border, #1e1714);
  }
  .twin-link:focus-visible {
    outline: 2.5px solid var(--ds-primary-color, #10b981);
    outline-offset: 2px;
  }
  .twin-copy {
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--ms-ink-soft, #4e443d);
  }
  .twin-cta {
    flex-shrink: 0;
    font-size: 0.82rem;
    font-weight: 900;
    color: var(--ms-ink, #1e1714);
    white-space: nowrap;
  }

  .links {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.55rem;
    flex-wrap: wrap;
    margin-bottom: 0.7rem;
  }
  .link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    min-height: 40px;
    padding: 0 0.95rem;
    border: 2px solid var(--ms-border, #1e1714);
    border-radius: 999px;
    background: var(--ms-paper, #fffef7);
    box-shadow: 2px 2px 0 0 var(--ms-border, #1e1714);
    font-size: 0.82rem;
    font-weight: 800;
    color: var(--ms-ink, #1e1714);
    text-decoration: none;
    transition:
      transform 0.14s cubic-bezier(0.34, 1.56, 0.64, 1),
      background 0.15s ease,
      box-shadow 0.14s ease;
  }
  .link:hover {
    background: var(--ms-cream, #fbf1e4);
    transform: translate(-1px, -1px);
    box-shadow: 3px 3px 0 0 var(--ms-border, #1e1714);
  }
  .link:active {
    transform: translate(1px, 1px);
    box-shadow: 0 0 0 0 var(--ms-border, #1e1714);
  }
  .link:focus-visible {
    outline: 2.5px solid var(--ds-primary-color, #10b981);
    outline-offset: 2px;
  }

  .sig {
    margin: 0;
    font-size: 0.72rem;
    font-weight: 600;
    color: var(--ms-ink-muted, #70645c);
  }
  .sig a {
    color: var(--ms-ink-soft, #4e443d);
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .sig a:hover {
    color: var(--ms-ink, #1e1714);
  }

  @media (prefers-reduced-motion: reduce) {
    .twin-link,
    .link {
      transition: none !important;
      transform: none !important;
    }
  }
</style>
