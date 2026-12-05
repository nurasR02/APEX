/** Colour ramps from the brandbook. Steps, never gradients. */

export const SUNSET = ['#E9C9BE', '#E6AEA0', '#E49382', '#E17864', '#DD5947', '#D6372A', '#CC160E', '#7A0A06'];
export const NIGHT = ['#0B0A12', '#09080F', '#0E0913', '#120B18', '#1C0C1A', '#2B0D19', '#3D0D18', '#7A1016'];

function hexToRgb(h: string) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex([r, g, b]: number[]) {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}

/** Sample `count` discrete steps along a ramp (index 0 = first colour). */
export function steps(ramp: string[], count: number) {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : (i / (count - 1)) * (ramp.length - 1);
    const a = Math.floor(t);
    const b = Math.min(a + 1, ramp.length - 1);
    const f = t - a;
    const ca = hexToRgb(ramp[a]);
    const cb = hexToRgb(ramp[b]);
    out.push(rgbToHex(ca.map((v, k) => v + (cb[k] - v) * f)));
  }
  return out;
}
