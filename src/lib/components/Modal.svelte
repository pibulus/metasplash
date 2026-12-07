<script>
  // Shared Soft Neo Toybrut modal shell (twin-aligned with metaflush):
  // warm paper surface, chunky #1e1714 border + hard offset shadow,
  // squishy tucked ✕ button, Esc + backdrop close, spring-in / fade-out.
  import { createEventDispatcher, onDestroy } from "svelte";

  export let open = false;
  export let title = "";
  export let ariaLabel = "";
  export let ariaLabelledby = "";
  export let closeLabel = "Close";
  export let maxWidth = "420px";
  export let centered = false;

  const dispatch = createEventDispatcher();

  let closing = false;
  let closeTimer = null;

  $: if (!open && !closing) {
    clearTimeout(closeTimer);
    closeTimer = null;
  }

  onDestroy(() => {
    clearTimeout(closeTimer);
  });

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  export function requestClose() {
    if (closing || !open) return;
    if (prefersReducedMotion()) {
      dispatch("close");
      return;
    }
    closing = true;
    // Matches the 180ms close animation in this file's style block.
    closeTimer = setTimeout(() => {
      closeTimer = null;
      closing = false;
      dispatch("close");
    }, 180);
  }

  function onKeydown(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      requestClose();
    }
  }
</script>

<svelte:window on:keydown={open ? onKeydown : undefined} />

{#if open}
  <div
    class="overlay"
    class:closing
    role="presentation"
    on:click={requestClose}
  >
    <div
      class="box"
      class:closing
      class:centered
      style={`--modal-max-w: ${maxWidth};`}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabelledby ? undefined : ariaLabel || title || "Dialog"}
      aria-labelledby={ariaLabelledby || undefined}
      tabindex="-1"
      on:click|stopPropagation
      on:keydown|stopPropagation
    >
      <button
        type="button"
        class="x"
        on:click={requestClose}
        aria-label={closeLabel}
      >
        <span aria-hidden="true">✕</span>
      </button>

      {#if title}
        <header class="head">
          <h2>{title}</h2>
        </header>
      {/if}

      <div class="body"><slot /></div>
    </div>
  </div>
{/if}

<style>
  .overlay {
    position: fixed;
    inset: 0;
    z-index: 60;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: clamp(0.75rem, 2.5vw, 1.5rem);
    background: rgba(30, 23, 20, 0.46);
    backdrop-filter: blur(3px);
    -webkit-backdrop-filter: blur(3px);
    animation: fade 0.18s ease-out;
  }
  .overlay.closing {
    pointer-events: none;
    animation: fadeOut 0.18s ease-out forwards;
  }

  .box {
    position: relative;
    width: min(92vw, var(--modal-max-w, 420px));
    max-height: 86dvh;
    overflow-y: auto;
    overscroll-behavior: contain;
    border-radius: 24px;
    border: 3.5px solid var(--ms-border, #1e1714);
    background: var(--ms-paper, #fffef7);
    box-shadow: 6px 6px 0 0 var(--ms-border, #1e1714);
    padding: 1.55rem 1.45rem 1.4rem;
    color: var(--ms-ink, #1e1714);
    /* Rise with one small overshoot (the 1.06 ease) — family reference motion. */
    animation: pop 0.28s cubic-bezier(0.16, 0.84, 0.24, 1.06);
  }
  .box.centered {
    text-align: center;
  }
  .box.closing {
    animation: popOut 0.18s cubic-bezier(0.4, 0, 0.24, 1) forwards;
  }

  /* Squishy tucked ✕ close button */
  .x {
    position: absolute;
    top: 0.85rem;
    right: 0.85rem;
    z-index: 2;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 999px;
    border: 2.5px solid var(--ms-border, #1e1714);
    background: var(--ms-coral, #ff8e85);
    color: var(--ms-ink, #1e1714);
    font-size: 1.05rem;
    font-weight: 900;
    line-height: 1;
    cursor: pointer;
    box-shadow: 2px 2px 0 0 var(--ms-border, #1e1714);
    transition:
      background 0.15s ease,
      transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1),
      box-shadow 0.15s ease;
  }
  .x:hover {
    background: var(--ms-coral-hover, #ff7166);
    transform: translate(-1px, -1px) scale(1.06);
    box-shadow: 3px 3px 0 0 var(--ms-border, #1e1714);
  }
  .x:active {
    transform: translate(1px, 1px) scale(0.92);
    box-shadow: 0 0 0 0 var(--ms-border, #1e1714);
  }
  .x:focus-visible {
    outline: 2.5px solid var(--ds-primary-color, #10b981);
    outline-offset: 2px;
  }

  @media (pointer: coarse) {
    .x {
      width: 44px;
      height: 44px;
    }
  }

  .head {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    margin-bottom: 1rem;
    padding-right: 3rem;
  }
  .head h2 {
    margin: 0;
    font-size: 1.4rem;
    font-weight: 900;
    letter-spacing: -0.02em;
    color: var(--ms-ink, #1e1714);
  }
  .body {
    color: var(--ms-ink-soft, #4e443d);
    font-size: 0.92rem;
    line-height: 1.5;
  }

  @keyframes fade {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
  @keyframes fadeOut {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }
  @keyframes pop {
    from {
      opacity: 0;
      transform: translateY(12px) scale(0.96);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
  @keyframes popOut {
    from {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
    to {
      opacity: 0;
      transform: translateY(8px) scale(0.97);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .overlay,
    .overlay.closing,
    .box,
    .box.closing,
    .x {
      animation: none !important;
      transition: none !important;
    }
  }
</style>
