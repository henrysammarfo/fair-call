// Shared by server and client. An avatar value is 'p:<preset id>' (one of ours) or 'u:<https url>' (an uploaded or Google photo).
export const PRESETS = ['ref', 'bolt', 'oracle', 'lucky', 'smirk', 'nova', 'gum', 'shades', 'ghost', 'drip', 'sprout', 'cyclops', 'astro', 'kitty', 'moon', 'flame'] as const;
export type PresetId = (typeof PRESETS)[number];
export const isPreset = (x: string): x is PresetId => (PRESETS as readonly string[]).includes(x);

/** What to show for a user: their choice, else their sign-in photo, else a preset picked from their id. */
export function resolveAvatar(avatar: string | null | undefined, photo: string | null | undefined, seed: string): string {
  if (avatar && (avatar.startsWith('u:https://') || (avatar.startsWith('p:') && isPreset(avatar.slice(2))))) return avatar;
  if (photo && photo.startsWith('https://')) return 'u:' + photo;
  let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return 'p:' + PRESETS[h % PRESETS.length];
}
/** Public face of a market participant: avatar value plus a first initial, nothing else. */
export type Face = { a: string; n: string };
