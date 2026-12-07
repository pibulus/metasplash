<script>
  import Modal from "./Modal.svelte";
  import ThemeMascot from "./ThemeMascot.svelte";
  import { theme, applyTheme } from "$lib";
  import { THEME_LIST } from "$lib/constants.js";
  import {
    presets,
    savePreset,
    deletePreset,
    presetPreview,
    presetSummary,
    PRESET_EDITOR_FIELDS,
  } from "$lib/services/presetsService.js";
  import { createEventDispatcher } from "svelte";

  export let open = false;
  // Fields currently in the tag form (when a file is open)
  export let currentFields = {};
  export let hasFile = false;
  export let armedPresetName = "";

  const dispatch = createEventDispatcher();

  let modal;
  let quickName = "";
  let feedback = "";
  let feedbackTimer = null;

  // Inline create / edit drawer state
  let editorOpen = false;
  let editingOriginalName = null;
  let draftName = "";
  let draftFields = {};

  $: hasCurrent = Object.values(currentFields || {}).some(
    (v) => v && String(v).trim(),
  );
  $: draftHasValues = Object.values(draftFields || {}).some(
    (v) => v && String(v).trim(),
  );
  $: currentSummary = presetSummary({ fields: currentFields });

  $: if (!open) {
    editorOpen = false;
    editingOriginalName = null;
  }

  function flash(msg) {
    feedback = msg;
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => {
      feedback = "";
    }, 1800);
  }

  function saveFromCurrent() {
    if (!hasCurrent) return;
    const label = quickName.trim() || "My studio";
    if (savePreset(label, currentFields)) {
      quickName = "";
      flash(`Saved "${label}"`);
    }
  }

  function openNewEditor() {
    editingOriginalName = null;
    draftName = "";
    draftFields = hasCurrent ? { ...currentFields } : {};
    editorOpen = true;
  }

  function openEditEditor(preset) {
    editingOriginalName = preset.name;
    draftName = preset.name;
    draftFields = { ...(preset.fields || {}) };
    editorOpen = true;
  }

  function cancelEditor() {
    editorOpen = false;
    editingOriginalName = null;
    draftName = "";
    draftFields = {};
  }

  function saveDraft() {
    if (!draftHasValues) return;
    const label = draftName.trim() || "My studio";
    if (savePreset(label, draftFields, editingOriginalName)) {
      if (editingOriginalName && armedPresetName === editingOriginalName) {
        dispatch("armPreset", { name: label, fields: { ...draftFields } });
      }
      flash(editingOriginalName ? `Updated "${label}"` : `Saved "${label}"`);
      cancelEditor();
    }
  }

  function pickPreset(preset) {
    if (hasFile) {
      dispatch("applyPreset", preset.fields);
      modal?.requestClose();
    } else if (armedPresetName === preset.name) {
      dispatch("armPreset", null);
      flash("Cleared auto-fill");
    } else {
      dispatch("armPreset", preset);
      flash(`Armed "${preset.name}" for next file`);
    }
  }

  function removePreset(preset) {
    deletePreset(preset.name);
    if (armedPresetName === preset.name) {
      dispatch("armPreset", null);
    }
    if (editingOriginalName === preset.name) {
      cancelEditor();
    }
    flash(`Removed "${preset.name}"`);
  }
</script>

<Modal
  bind:this={modal}
  {open}
  title="Options"
  closeLabel="Close options"
  maxWidth="440px"
  on:close
>
  <div class="rows">
    <!-- Saved presets -->
    <section class="block">
      <div class="block-head">
        <span class="label">Your presets</span>
        {#if !editorOpen}
          <button type="button" class="new-btn" on:click={openNewEditor}>
            + New preset
          </button>
        {/if}
      </div>

      {#if feedback}
        <p class="status" role="status" aria-live="polite">{feedback}</p>
      {/if}

      {#if hasCurrent && !editorOpen}
        <div class="capture-card">
          <p class="capture-hint">
            Active file tags ready ({currentSummary})
          </p>
          <div class="save-row">
            <input
              type="text"
              bind:value={quickName}
              placeholder="Name this preset…"
              aria-label="Preset name"
              on:keydown={(e) => e.key === "Enter" && saveFromCurrent()}
            />
            <button type="button" class="save-btn" on:click={saveFromCurrent}>
              Save form
            </button>
          </div>
        </div>
      {/if}

      {#if editorOpen}
        <div class="editor-card">
          <p class="editor-title">
            {editingOriginalName
              ? `Edit "${editingOriginalName}"`
              : "New stamp preset"}
          </p>
          <label class="e-field">
            <span>Preset name</span>
            <input
              type="text"
              bind:value={draftName}
              placeholder="e.g. My studio, Bandcamp release"
              autocomplete="off"
            />
          </label>
          <div class="e-grid">
            {#each PRESET_EDITOR_FIELDS as f}
              <label class="e-field">
                <span>{f.label}</span>
                <input
                  type="text"
                  bind:value={draftFields[f.key]}
                  placeholder={f.placeholder}
                  autocomplete="off"
                  spellcheck="false"
                />
              </label>
            {/each}
          </div>
          <div class="editor-actions">
            <button type="button" class="ghost-btn" on:click={cancelEditor}>
              Cancel
            </button>
            <button
              type="button"
              class="save-btn"
              disabled={!draftHasValues}
              on:click={saveDraft}
            >
              {editingOriginalName ? "Update preset" : "Save preset"}
            </button>
          </div>
        </div>
      {/if}

      {#if $presets.length}
        <p class="list-hint">
          {hasFile
            ? "Click a preset to stamp it into the open file."
            : "Click a preset to auto-fill the next file dropped."}
        </p>
        <ul class="presets">
          {#each $presets as p (p.name)}
            {@const isArmed = !hasFile && armedPresetName === p.name}
            <li class="preset-row" class:armed={isArmed}>
              <button
                type="button"
                class="apply"
                on:click={() => pickPreset(p)}
              >
                <span class="p-top">
                  <span class="p-name">{p.name}</span>
                  {#if isArmed}
                    <span class="p-badge">Armed</span>
                  {:else}
                    <span class="p-action">{hasFile ? "Apply" : "Use"}</span>
                  {/if}
                </span>
                <span class="p-sum">{presetPreview(p)}</span>
              </button>
              <button
                type="button"
                class="icon-btn edit"
                aria-label={`Edit ${p.name}`}
                title="Edit preset"
                on:click={() => openEditEditor(p)}
              >
                Edit
              </button>
              <button
                type="button"
                class="icon-btn del"
                aria-label={`Delete ${p.name}`}
                title="Delete preset"
                on:click={() => removePreset(p)}
              >
                ✕
              </button>
            </li>
          {/each}
        </ul>
      {:else if !editorOpen}
        <div class="empty-card">
          <p class="empty">
            Save name, copyright, and socials once — stamp them onto photos and
            tracks in a single click.
          </p>
        </div>
      {/if}
    </section>

    <!-- Vibe -->
    <section class="block">
      <span class="label">Vibe</span>
      <div class="vibes" role="group" aria-label="Theme">
        {#each THEME_LIST as t}
          <button
            type="button"
            class="vibe"
            class:on={$theme === t.id}
            title={t.label}
            aria-label="{t.label} vibe"
            aria-pressed={$theme === t.id}
            on:click={() => applyTheme(t.id)}
          >
            <span class="vibe-art"
              ><ThemeMascot theme={t.id} size="38px" /></span
            >
            <span class="vibe-name">{t.label}</span>
            {#if $theme === t.id}
              <span class="vibe-check" aria-hidden="true">✓</span>
            {/if}
          </button>
        {/each}
      </div>
    </section>
  </div>
</Modal>

<style>
  .rows {
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
  }
  .block {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }
  .block-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }
  .label {
    font-size: 0.92rem;
    font-weight: 900;
    letter-spacing: -0.01em;
    color: var(--ms-ink, #1e1714);
  }

  .new-btn {
    border: 2px solid var(--ms-border, #1e1714);
    border-radius: 999px;
    background: var(--ms-cta-bg, #6ee7b7);
    color: var(--ms-ink, #1e1714);
    padding: 0.28rem 0.72rem;
    font-size: 0.76rem;
    font-weight: 800;
    box-shadow: 2px 2px 0 0 var(--ms-border, #1e1714);
    cursor: pointer;
    transition:
      background 0.14s ease,
      transform 0.12s cubic-bezier(0.34, 1.56, 0.64, 1),
      box-shadow 0.12s ease;
  }
  .new-btn:hover {
    background: var(--ms-cta-hover, #34d399);
    transform: translate(-1px, -1px);
    box-shadow: 3px 3px 0 0 var(--ms-border, #1e1714);
  }
  .new-btn:active {
    transform: translate(1px, 1px);
    box-shadow: 0 0 0 0 var(--ms-border, #1e1714);
  }
  .new-btn:focus-visible {
    outline: 2px solid var(--ds-primary-color, #10b981);
    outline-offset: 2px;
  }

  .status {
    margin: 0;
    padding: 0.35rem 0.65rem;
    border-radius: 10px;
    border: 2px solid var(--ms-border, #1e1714);
    background: var(--ms-pill-tint, #dcfce7);
    font-size: 0.76rem;
    font-weight: 800;
    color: var(--ms-ink, #1e1714);
  }

  .capture-card,
  .editor-card,
  .empty-card {
    border-radius: 14px;
    border: 2px solid var(--ms-border, #1e1714);
    background: var(--ms-cream, #fbf1e4);
    padding: 0.7rem 0.75rem;
  }
  .capture-hint {
    margin: 0 0 0.45rem;
    font-size: 0.74rem;
    font-weight: 700;
    color: var(--ms-ink-soft, #4e443d);
  }

  .save-row {
    display: flex;
    gap: 0.45rem;
  }
  .save-row input,
  .e-field input {
    width: 100%;
    min-width: 0;
    border-radius: 10px;
    border: 2px solid rgba(30, 23, 20, 0.28);
    padding: 0.44rem 0.65rem;
    font-size: 0.85rem;
    color: var(--ms-ink, #1e1714);
    background: var(--ms-paper, #fffef7);
    transition: border-color 0.14s ease;
  }
  .save-row input {
    flex: 1;
  }
  .save-row input:focus,
  .e-field input:focus {
    outline: none;
    border-color: var(--ms-border, #1e1714);
  }

  .editor-card {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }
  .editor-title {
    margin: 0;
    font-size: 0.82rem;
    font-weight: 900;
    color: var(--ms-ink, #1e1714);
  }
  .e-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.45rem;
  }
  .e-field {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }
  .e-field span {
    font-size: 0.7rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    color: var(--ms-ink-soft, #4e443d);
  }
  .editor-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.45rem;
    margin-top: 0.15rem;
  }

  .save-btn {
    flex-shrink: 0;
    border: 2px solid var(--ms-border, #1e1714);
    border-radius: 10px;
    background: var(--ms-cta-bg, #6ee7b7);
    padding: 0.42rem 0.85rem;
    font-size: 0.8rem;
    font-weight: 800;
    color: var(--ms-ink, #1e1714);
    box-shadow: 2px 2px 0 0 var(--ms-border, #1e1714);
    cursor: pointer;
    transition:
      background 0.14s ease,
      transform 0.12s cubic-bezier(0.34, 1.56, 0.64, 1),
      box-shadow 0.12s ease;
  }
  .save-btn:hover:not(:disabled) {
    background: var(--ms-cta-hover, #34d399);
    transform: translate(-1px, -1px);
    box-shadow: 3px 3px 0 0 var(--ms-border, #1e1714);
  }
  .save-btn:active:not(:disabled) {
    transform: translate(1px, 1px);
    box-shadow: 0 0 0 0 var(--ms-border, #1e1714);
  }
  .save-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
    box-shadow: none;
  }

  .ghost-btn {
    border: 2px solid rgba(30, 23, 20, 0.28);
    border-radius: 10px;
    background: var(--ms-paper, #fffef7);
    padding: 0.42rem 0.78rem;
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--ms-ink-soft, #4e443d);
    cursor: pointer;
  }
  .ghost-btn:hover {
    border-color: var(--ms-border, #1e1714);
    color: var(--ms-ink, #1e1714);
  }

  .list-hint {
    margin: 0;
    font-size: 0.74rem;
    font-weight: 600;
    color: var(--ms-ink-muted, #70645c);
  }

  .presets {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .preset-row {
    display: flex;
    align-items: stretch;
    gap: 0.35rem;
  }
  .apply {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.15rem;
    border-radius: 12px;
    border: 2px solid var(--ms-border, #1e1714);
    background: var(--ms-cream, #fbf1e4);
    box-shadow: 2px 2px 0 0 var(--ms-border, #1e1714);
    padding: 0.5rem 0.7rem;
    text-align: left;
    cursor: pointer;
    transition:
      transform 0.12s ease,
      background 0.14s ease,
      box-shadow 0.12s ease;
  }
  .preset-row.armed .apply {
    background: var(--ms-pill-tint, #dcfce7);
  }
  .apply:hover {
    background: var(--ms-pill-tint, #dcfce7);
    transform: translate(-1px, -1px);
    box-shadow: 3px 3px 0 0 var(--ms-border, #1e1714);
  }
  .apply:active {
    transform: translate(1px, 1px);
    box-shadow: 0 0 0 0 var(--ms-border, #1e1714);
  }
  .p-top {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.4rem;
  }
  .p-name {
    font-weight: 900;
    font-size: 0.86rem;
    color: var(--ms-ink, #1e1714);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .p-action {
    flex-shrink: 0;
    font-size: 0.68rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    color: var(--ms-ink-soft, #4e443d);
  }
  .p-badge {
    flex-shrink: 0;
    padding: 0.08rem 0.42rem;
    border-radius: 999px;
    border: 1.5px solid var(--ms-border, #1e1714);
    background: var(--ms-cta-bg, #6ee7b7);
    font-size: 0.65rem;
    font-weight: 900;
    text-transform: uppercase;
    color: var(--ms-ink, #1e1714);
  }
  .p-sum {
    width: 100%;
    font-size: 0.73rem;
    font-weight: 600;
    color: var(--ms-ink-muted, #70645c);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .icon-btn {
    flex-shrink: 0;
    border-radius: 12px;
    border: 2px solid var(--ms-border, #1e1714);
    background: var(--ms-paper, #fffef7);
    box-shadow: 2px 2px 0 0 var(--ms-border, #1e1714);
    color: var(--ms-ink, #1e1714);
    font-weight: 800;
    cursor: pointer;
    transition:
      background 0.14s ease,
      transform 0.12s ease,
      box-shadow 0.12s ease;
  }
  .icon-btn:hover {
    transform: translate(-1px, -1px);
    box-shadow: 3px 3px 0 0 var(--ms-border, #1e1714);
  }
  .icon-btn:active {
    transform: translate(1px, 1px);
    box-shadow: 0 0 0 0 var(--ms-border, #1e1714);
  }
  .icon-btn.edit {
    padding: 0 0.55rem;
    font-size: 0.74rem;
  }
  .icon-btn.edit:hover {
    background: var(--ms-cream, #fbf1e4);
  }
  .icon-btn.del {
    width: 2.35rem;
    font-size: 0.9rem;
    background: var(--ms-rose-soft, #fff1ef);
  }
  .icon-btn.del:hover {
    background: var(--ms-coral, #ff8e85);
  }

  .empty {
    margin: 0;
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--ms-ink-soft, #4e443d);
    line-height: 1.5;
  }

  .vibes {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0.5rem;
  }
  .vibe {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.3rem;
    padding: 0.55rem 0.25rem 0.45rem;
    border-radius: 14px;
    border: 2px solid var(--ms-border, #1e1714);
    background: var(--ms-cream, #fbf1e4);
    box-shadow: 2px 2px 0 0 var(--ms-border, #1e1714);
    cursor: pointer;
    transition:
      transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1),
      background 0.15s ease,
      box-shadow 0.15s ease;
  }
  .vibe:hover {
    transform: translate(-1px, -2px);
    box-shadow: 3px 3px 0 0 var(--ms-border, #1e1714);
  }
  .vibe.on {
    background: var(--ms-pill-tint, #dcfce7);
    box-shadow: 3px 3px 0 0 var(--ms-border, #1e1714);
  }
  .vibe:focus-visible,
  .apply:focus-visible,
  .icon-btn:focus-visible,
  .save-btn:focus-visible,
  .ghost-btn:focus-visible {
    outline: 2.5px solid var(--ds-primary-color, #10b981);
    outline-offset: 2px;
  }
  .vibe-art {
    line-height: 0;
    transition: transform 0.2s ease;
  }
  .vibe:hover .vibe-art {
    transform: scale(1.08);
  }
  .vibe-name {
    font-size: 0.72rem;
    font-weight: 800;
    color: var(--ms-ink, #1e1714);
  }
  .vibe-check {
    position: absolute;
    top: -7px;
    right: -7px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 999px;
    border: 2px solid var(--ms-border, #1e1714);
    background: var(--ms-cta-bg, #6ee7b7);
    color: var(--ms-ink, #1e1714);
    font-size: 0.66rem;
    font-weight: 900;
  }

  @media (prefers-reduced-motion: reduce) {
    .new-btn,
    .save-btn,
    .vibe,
    .vibe-art,
    .apply,
    .icon-btn {
      transition: none !important;
      animation: none !important;
    }
    .new-btn:hover,
    .save-btn:hover,
    .vibe:hover,
    .vibe:hover .vibe-art,
    .apply:hover,
    .icon-btn:hover {
      transform: none !important;
    }
  }
</style>
