import test from 'node:test';
import assert from 'node:assert/strict';
import { identicon } from '../.test-build/identicon.js';

test('always 25 cells', () => {
  assert.equal(identicon('Сапар Нурасыл').cells.length, 25);
});

test('same name gives the same picture', () => {
  assert.deepEqual(identicon('Сапар'), identicon('Сапар'));
});

test('case and spaces do not matter', () => {
  assert.deepEqual(identicon('  Nur Asyl '), identicon('nur asyl'));
});

test('different names give different pictures', () => {
  const a = identicon('Нурасыл');
  const b = identicon('Айдана');
  assert.notDeepEqual(a.cells, b.cells);
});

test('each row is mirrored down the middle', () => {
  const { cells } = identicon('whoever');
  for (let row = 0; row < 5; row++) {
    assert.equal(cells[row * 5 + 0], cells[row * 5 + 4], `row ${row} col 0/4`);
    assert.equal(cells[row * 5 + 1], cells[row * 5 + 3], `row ${row} col 1/3`);
  }
});

test('an empty name still draws something', () => {
  const { cells, colour } = identicon('   ');
  assert.ok(cells.some(Boolean));
  assert.match(colour, /^#[0-9a-f]{6}$/);
});
