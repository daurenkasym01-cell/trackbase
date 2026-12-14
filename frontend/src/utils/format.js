// Turning raw columns from spotify.db into text for the UI.
export const DASH = '—';

// duration_ms → "2:37"
export function duration(ms) {
  if (ms == null) return DASH;
  const total = Math.round(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

// album length → "1 hr 16 min" / "42 min"
export function longDuration(ms) {
  if (ms == null) return null;
  const min = Math.round(ms / 60000);
  const h = Math.floor(min / 60);
  return h ? `${h} hr ${min % 60} min` : `${min} min`;
}

// musical_key 0–11 + mode 0/1 → "D major"
const KEYS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
export function keyName(key, mode) {
  if (key == null || key < 0 || key > 11) return DASH;
  return `${KEYS[key]} ${mode === 1 ? 'major' : 'minor'}`;
}

export const timeSignature = (n) => (n == null ? DASH : `${n}/4`);
export const fixed = (v, digits = 1) => (v == null ? DASH : Number(v).toFixed(digits));
export const int = (v) => (v == null ? DASH : Number(v).toLocaleString('en-US'));
export const plural = (n, word) => (n == null ? '' : `${int(n)} ${word}${n === 1 ? '' : 's'}`);
