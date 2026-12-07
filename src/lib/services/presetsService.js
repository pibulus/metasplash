// ===================================================================
// PRESETS — saved tag sets ("My studio" → Artist + © + socials), persisted.
// ===================================================================
// Tag fields are tiny text, so localStorage is the perfect home: your presets
// survive across visits forever. (The tagged *files* don't live here — those
// are session-only, held in memory; see the page's session history.)

import { writable } from "svelte/store";
import { browser } from "$app/environment";

const KEY = "metasplash-presets";
const MAX = 12;

export const PRESET_EDITOR_FIELDS = [
  { key: "artist", label: "Artist / Author", placeholder: "Name or band" },
  { key: "copyright", label: "Copyright", placeholder: "© 2026 Name" },
  { key: "url", label: "Socials / URL", placeholder: "https://site.example" },
  {
    key: "caption",
    label: "Default note / caption",
    placeholder: "Short credit or handle",
  },
];

function load() {
  if (!browser) return [];
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export const presets = writable(load());

function persist(list) {
  presets.set(list);
  if (browser) {
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
    } catch {
      /* quota / private mode — keep the in-memory copy */
    }
  }
}

/** Save fields as a named preset (dedupes by name, optionally replaces an edited name). */
export function savePreset(name, fields, replaceName = null) {
  const clean = (name || "").trim() || "Untitled";
  // only keep non-empty fields
  const kept = Object.fromEntries(
    Object.entries(fields || {})
      .map(([k, v]) => [k, v == null ? "" : String(v).trim()])
      .filter(([, v]) => Boolean(v)),
  );
  if (!Object.keys(kept).length) return false;
  let list = load().filter(
    (p) => p.name !== clean && (!replaceName || p.name !== replaceName),
  );
  list.unshift({ name: clean, fields: kept });
  if (list.length > MAX) list = list.slice(0, MAX);
  persist(list);
  return true;
}

export function deletePreset(name) {
  persist(load().filter((p) => p.name !== name));
}

/** A short human summary of which fields a preset carries. */
export function presetSummary(preset) {
  const labels = {
    artist: "Artist",
    copyright: "©",
    caption: "Caption",
    date: "Date",
    title: "Title",
    album: "Album",
    year: "Year",
    url: "URL",
    comment: "Comment",
  };
  return Object.keys(preset.fields || {})
    .map((k) => labels[k] || k)
    .join(" · ");
}

/** Readable preview of the actual values a preset will stamp. */
export function presetPreview(preset) {
  const order = [
    "artist",
    "copyright",
    "url",
    "caption",
    "comment",
    "album",
    "title",
    "year",
    "date",
  ];
  const fields = preset?.fields || {};
  const orderedKeys = [
    ...order.filter((k) => fields[k]),
    ...Object.keys(fields).filter((k) => !order.includes(k) && fields[k]),
  ];
  const vals = orderedKeys.map((k) => String(fields[k]).trim()).filter(Boolean);
  if (!vals.length) return presetSummary(preset);
  return vals.slice(0, 3).join(" · ");
}
