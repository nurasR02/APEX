/**
 * GitHub-style identicon: a 5x5 block of squares, mirrored down the middle,
 * drawn from the name. Same name always gives the same picture.
 */

/** FNV-1a, 32-bit. Not for security — only to spread names evenly over patterns. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** The sunset ramp from the brandbook: the identicon stays inside the palette. */
const INK = ['#e9c9be', '#e6aea0', '#e49382', '#e17864', '#dd5947', '#d6372a', '#cc160e'];

export type Identicon = { cells: boolean[]; colour: string };

/** 25 cells, row-major, left half mirrored onto the right. */
export function identicon(name: string): Identicon {
  const h = hash(name.trim().toLowerCase() || 'apex');
  const cells = new Array<boolean>(25).fill(false);

  // 15 bits decide the left three columns; columns 3 and 4 mirror 1 and 0.
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 3; col++) {
      const on = ((h >>> (row * 3 + col)) & 1) === 1;
      cells[row * 5 + col] = on;
      cells[row * 5 + (4 - col)] = on;
    }
  }

  return { cells, colour: INK[h % INK.length] };
}
