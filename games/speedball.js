import { ask, h, load, save, shuffle, topBar } from '../ui.js';
import { POWERUPS, newGame, takeTurn, undoTurn } from './pot.js';

const KEY = 'speedball';
const byId = Object.fromEntries(POWERUPS.map((p) => [p.id, p]));

/**
 * The artwork on a ball. Nintendo item art, used with permission; see README.
 * If a file ever fails to load the emoji takes its place, so the game still reads.
 */
function pip(p) {
  const img = h('img', { class: 'pip', src: `images/powerups/${p.img}`, alt: '', loading: 'lazy', decoding: 'async' });
  img.addEventListener('error', () => img.replaceWith(document.createTextNode(p.icon)), { once: true });
  return img;
}

let audio;
/** The tock of a ping pong ball landing. */
function tock(delay) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    const at = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.setValueAtTime(1500, at);
    osc.frequency.exponentialRampToValueAtTime(700, at + 0.05);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.5, at + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.08);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + 0.1);
  } catch { /* No sound available. */ }
}

function open(root, goHome) {
  let state = { ...newGame(shuffle), ...load(KEY, {}) };
  let locked = false;

  function play(dropping = false) {
    const left = state.pot.balls.length;
    const table = h('section', { class: `table drew-${state.drawn.length} ${dropping ? 'dropping' : ''}`, 'aria-live': 'polite' },
      state.drawn.length
        ? state.drawn.map((id, i) => h('div', { class: 'half' },
            h('div', { class: 'ball', style: `--i:${i}`, 'aria-hidden': 'true' }, pip(byId[id])),
            h('div', { class: 'ball-text' },
              h('h2', {}, byId[id].name),
              h('p', {}, byId[id].rule))))
        : h('p', { class: 'table-empty' }, 'Draw from the pot to get your power-ups.'));

    root.replaceChildren(
      topBar('Super Speedball Charged', goHome, { label: 'Rules', run: rules }),
      table,
      h('footer', { class: 'controls' },
        state.refilled && h('p', { class: 'refilled' }, 'Pot refilled, Stars included'),
        h('div', { class: 'tools' },
          h('button', { class: 'tool', disabled: state.past.length === 0, onclick: undo }, 'Undo draw'),
          h('p', { class: 'pot-count' }, `${left} left in pot`),
          h('button', { class: 'tool end', onclick: confirmNew }, 'New game')),
        h('div', { class: 'draw-row' },
          h('button', { class: 'big', onclick: () => pull(1) }, 'Draw 1 ball'),
          h('button', { class: 'big', onclick: () => pull(2) }, 'Draw 2 balls'))));
  }

  function pull(count) {
    if (locked) return; // Stops a double tap from burning extra balls.
    locked = true;
    setTimeout(() => { locked = false; }, 700);
    state = takeTurn(state, count, shuffle);
    save(KEY, state);
    play(true);
    for (let i = 0; i < count; i++) tock(0.22 + i * 0.15);
  }

  function undo() {
    state = undoTurn(state);
    save(KEY, state);
    play();
  }

  function confirmNew() {
    ask(root, 'Start a new game?', 'The pot goes back to the first 22 balls, with no Stars until it refills.',
      [{ label: 'New game', run: () => { state = newGame(shuffle); save(KEY, state); play(); } }], 'Keep playing');
  }

  function rules() {
    root.replaceChildren(
      topBar('Rules', () => play()),
      h('div', { class: 'scroll' },
        h('ol', { class: 'steps' },
          h('li', {}, 'Two teams stand at opposite ends of the table with their cans.'),
          h('li', {}, 'Draw your power-ups, then throw the ball at the other team’s cans.'),
          h('li', {}, 'On a hit, your teammate drinks until the other team gets the ball back to the table.'),
          h('li', {}, 'The first team to finish their beers wins.')),
        h('p', {}, 'The first pot holds 22 balls, two of each power-up except the Star. When it runs out, all 24 go back in and the Stars join.'),
        h('ul', { class: 'power-list' }, POWERUPS.map((p) => h('li', {},
          h('span', { class: 'ball small', 'aria-hidden': 'true' }, pip(p)),
          h('div', {}, h('h2', {}, p.name), h('p', {}, p.rule))))),
        h('p', { class: 'credit' }, 'Power-up artwork © Nintendo, used with permission. Nintendo does not sponsor or endorse this game.')));
  }

  play();
}

export default {
  id: 'speedball', name: 'Super Speedball Charged', icon: '🏓',
  blurb: 'Draw power-ups, hit cans, drink fast', open,
};
