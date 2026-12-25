// ---- Guestbook Service ----
// Data layer for the Guestbook: a small Cloudflare service of our own (postcards.muhraufan.com),
// with the cards in a D1 database. Its code is in ~/postcards-api. The Kaleidoskop 2026 film imports
// this file too, so keep its address and what it exports.
//
//   A card as the service gives it:
//   ┌──────────────────┬──────────────────────────────────────────────┐
//   │ id               │ number                                       │
//   │ name             │ text                                         │
//   │ message          │ text or null                                 │
//   │ signature_data   │ PNG data URL or null                         │
//   │ card_color       │ hex string, e.g. '#E8541A', or null          │
//   │ pattern          │ pattern key or null                          │
//   │ stickers         │ list or null: stuck on at apps.muhraufan.com │
//   │ created_at       │ ISO time, set by the service                 │
//   └──────────────────┴──────────────────────────────────────────────┘

const API = 'https://postcards.muhraufan.com';

// Default card color for entries missing a stored color.
export const DEFAULT_CARD_COLOR = '#E8541A'; // guestbook orange

/**
 * Fetch all guestbook entries, newest first.
 * @returns {Promise<Array<Entry>>}
 */
export async function getEntries() {
  const res = await fetch(API + '/cards');
  if (!res.ok) throw new Error('postcards ' + res.status);
  return (await res.json()).map(rowToEntry);
}

/**
 * Add a new guestbook entry.
 * @param {{ name?: string, message?: string, drawData?: string|null, cardColor?: string, pattern?: string, stickers?: Array<object> }} entry
 * @returns {Promise<Entry|null>} the persisted entry, or null on failure
 */
export async function addEntry(entry) {
  try {
    const row = {
      name: (entry.name || '').trim(),
      message: (entry.message || '').trim() || null,
      signature_data: entry.drawData ?? null,
      card_color: entry.cardColor ?? DEFAULT_CARD_COLOR,
      pattern: entry.pattern ?? null,
    };
    if (entry.stickers?.length) row.stickers = entry.stickers;

    const res = await fetch(API + '/cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(row),
    });
    if (!res.ok) throw new Error('postcards ' + res.status);
    return rowToEntry(await res.json());
  } catch (err) {
    console.error('[Guestbook] addEntry failed:', err);
    return null;
  }
}

// ---- Translation helpers ----

/**
 * Convert a row from the service (snake_case) into our internal Entry shape.
 * @param {object} row
 * @returns {Entry}
 */
export function rowToEntry(row) {
  return {
    id: row.id,
    name: row.name,
    message: row.message ?? null,
    stamp: null,
    drawData: row.signature_data ?? null,
    cardColor: row.card_color ?? DEFAULT_CARD_COLOR,
    pattern: row.pattern ?? null,
    stickers: row.stickers ?? null,
    createdAt: row.created_at,
  };
}

/**
 * @typedef {Object} Entry
 * @property {string} id
 * @property {string} name
 * @property {string|null} message
 * @property {string|null} stamp       always null (legacy, kept for compat)
 * @property {string|null} drawData    base64 data URL, or null
 * @property {string} [cardColor]      hex color (e.g. '#E8541A')
 * @property {string|null} [pattern]   pattern key (e.g. 'dash-scatter')
 * @property {string} createdAt        ISO timestamp
 */
