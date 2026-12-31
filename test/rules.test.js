import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { shuffle } from '../ui.js';
import { newPot, draw, newGame, takeTurn, undoTurn } from '../games/pot.js';
import { deal, maxImposters } from '../games/deal.js';
import { PACKS } from '../games/words.js';

const count = (list, id) => list.filter((x) => x === id).length;

test('first 22 balls hold no Stars, next 24 hold two of everything', () => {
  for (let n = 0; n < 200; n++) {
    let pot = newPot(shuffle);
    const seen = [];
    for (let i = 0; i < 23; i++) { const r = draw(pot, 2, shuffle); pot = r.pot; seen.push(...r.drawn); assert.equal(r.refilled, i === 11); }
    assert.equal(count(seen.slice(0, 22), 'star'), 0);
    const second = seen.slice(22);
    assert.equal(second.length, 24);
    for (const id of new Set(second)) assert.equal(count(second, id), 2);
    assert.equal(count(second, 'star'), 2);
  }
});

test('a draw that empties the pot halfway still gives two balls', () => {
  let { pot } = draw(newPot(shuffle), 1, shuffle);
  for (let i = 0; i < 10; i++) pot = draw(pot, 2, shuffle).pot;
  assert.equal(pot.balls.length, 1);
  const r = draw(pot, 2, shuffle);
  assert.equal(r.drawn.length, 2);
  assert.equal(r.refilled, true);
  assert.equal(r.pot.balls.length, 22);
});

test('imposters are unique and outnumbered, and words do not repeat', () => {
  assert.deepEqual([3, 4, 5, 7, 12].map(maxImposters), [1, 1, 2, 3, 5]);
  const players = ['A', 'B', 'C', 'D', 'E'];
  let used = [];
  for (let i = 0; i < 25; i++) {
    const r = deal({ players, imposters: 9, words: PACKS.Food, used }, shuffle);
    assert.equal(new Set(r.round.imposters).size, 2);
    assert.ok(!used.includes(r.round.word));
    used = r.used;
  }
  assert.equal(deal({ players, imposters: 1, words: PACKS.Food, used }, shuffle).used.length, 1);
});

test('every word has a hint and no pack repeats a word', () => {
  for (const [name, words] of Object.entries(PACKS)) {
    assert.equal(new Set(words.map((w) => w.word)).size, words.length, name);
    for (const w of words) assert.ok(w.word && w.hint, `${name}: ${w.word}`);
  }
});

test('every file saved for offline use exists', () => {
  const list = readFileSync('sw.js', 'utf8').match(/FILES = \[([^\]]+)\]/)[1].match(/'[^']+'/g);
  for (const f of list) assert.ok(existsSync(f.slice(1, -1)), f);
});

test('undo puts balls back, even across a refill, and is not a reroll', () => {
  for (let n = 0; n < 200; n++) {
    let s = newGame(shuffle);
    const before = s.pot.balls;
    const two = takeTurn(s, 2, shuffle);
    s = undoTurn(two);
    assert.deepEqual(s.pot.balls, before);
    assert.deepEqual(s.drawn, []);
    const one = takeTurn(s, 1, shuffle);
    assert.equal(one.drawn[0], two.drawn[0]);
    assert.deepEqual([...one.pot.balls, ...one.drawn].sort(), [...before].sort());

    for (let i = 0; i < 10; i++) s = takeTurn(s, 2, shuffle);
    s = takeTurn(s, 1, shuffle);
    const last = s.pot;
    s = takeTurn(s, 2, shuffle);
    assert.ok(s.refilled && s.pot.starsIn);
    s = undoTurn(s);
    assert.deepEqual(s.pot, last);
    assert.equal(s.pot.starsIn, false);
  }
  const fresh = newGame(shuffle);
  assert.equal(undoTurn(fresh), fresh);
});
