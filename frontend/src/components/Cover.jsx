// spotify.db has no images, so covers and avatars are drawn from the item's id:
// the same id always gives the same picture.

export function hash(text) {
  let h = 2166136261;
  for (const ch of String(text)) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return h >>> 0;
}

const PALETTES = [
  ['#D2452A', '#8A2B14', '#E07A5F', '#F2A27E'], // pop-film
  ['#E9A23B', '#3F8A6E', '#F0C27B', '#9B6A2C'], // k-pop
  ['#5B8DEF', '#3E64A8', '#7A1FE0', '#A9C6F7'], // chill
  ['#9C2A7A', '#6A1B57', '#D23D8F', '#E58AC5'], // unholy
  ['#4E7B93', '#9FB7C4', '#3A5566', '#A8329A'],
  ['#3B8E2B', '#1E4D14', '#76B657', '#A7D48F'],
  ['#8C6BB1', '#3E8E2E', '#C9B3DD', '#4A3566'],
  ['#E0446A', '#3E8E6E', '#F07FA0', '#B02A4A'],
  ['#25305E', '#141B3A', '#8E64B8', '#5D6E9A'],
  ['#7A1FE0', '#4B12A0', '#B37BF5', '#E05BB5'],
];

export const coverColor = (seed) => PALETTES[hash(seed) % PALETTES.length][0];

function Pattern({ kind, p }) {
  if (kind === 0) // quarter-circle arcs
    return (
      <>
        <rect width="100" height="100" fill={p[0]} />
        <circle cx="0" cy="100" r="100" fill={p[1]} />
        <circle cx="0" cy="100" r="78" fill={p[0]} />
        <circle cx="0" cy="100" r="46" fill={p[3]} />
      </>
    );
  if (kind === 1) // diagonal stripes
    return (
      <>
        <rect width="100" height="100" fill={p[0]} />
        <g transform="rotate(-25 50 50)">
          <rect x="-60" y="12" width="220" height="20" fill={p[1]} />
          <rect x="-60" y="44" width="220" height="14" fill={p[3]} />
          <rect x="-60" y="70" width="220" height="40" fill={p[2]} opacity="0.85" />
        </g>
      </>
    );
  return ( // circles
    <>
      <rect width="100" height="100" fill={p[0]} />
      <circle cx="12" cy="10" r="42" fill={p[3]} opacity="0.9" />
      <circle cx="76" cy="26" r="21" fill={p[1]} />
      <circle cx="26" cy="76" r="11" fill={p[1]} />
      <circle cx="102" cy="104" r="46" fill={p[2]} />
    </>
  );
}

export function Cover({ seed, size = 48, radius = 'var(--r-cover)', fluid = false, label }) {
  const h = hash(seed);
  const p = PALETTES[h % PALETTES.length];
  const kind = (h >> 8) % 3;
  const style = fluid
    ? { width: '100%', aspectRatio: '1 / 1', borderRadius: radius, display: 'block', flex: 'none' }
    : { width: size, height: size, borderRadius: radius, display: 'block', flex: 'none' };
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" style={{ ...style, boxShadow: '0 8px 24px rgba(0,0,0,.35)' }}
      role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <Pattern kind={kind} p={p} />
    </svg>
  );
}

const PEOPLE = [
  ['#33527F', '#8DB4F0', '#5B8DEF'],
  ['#6E1A4A', '#D96BB0', '#C93690'],
  ['#1F4D12', '#6FAE5A', '#3E8E2E'],
  ['#244D40', '#77AA95', '#3F8370'],
  ['#3B1A6B', '#9E6BE0', '#7A3FD0'],
  ['#6E2412', '#E0805F', '#C4462A'],
  ['#6B4A12', '#F0B04A', '#D08A2A'],
];

export const avatarColor = (seed) => PEOPLE[hash(seed) % PEOPLE.length][0];

export function Avatar({ seed, size = 48, fluid = false, label }) {
  const [bg, head, body] = PEOPLE[hash(seed) % PEOPLE.length];
  const clip = `av-${hash(seed)}`;
  const style = fluid ? { width: '100%', aspectRatio: '1 / 1', display: 'block' } : { width: size, height: size, display: 'block', flex: 'none' };
  return (
    <svg viewBox="0 0 100 100" style={{ ...style, boxShadow: '0 8px 24px rgba(0,0,0,.35)', borderRadius: '50%' }}
      role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <defs><clipPath id={clip}><circle cx="50" cy="50" r="50" /></clipPath></defs>
      <g clipPath={`url(#${clip})`}>
        <rect width="100" height="100" fill={bg} />
        <circle cx="50" cy="38" r="17" fill={head} />
        <ellipse cx="50" cy="96" rx="34" ry="36" fill={body} />
      </g>
    </svg>
  );
}
