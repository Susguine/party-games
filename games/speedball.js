import { h, load, save, shuffle, topBar } from '../ui.js';
import { POWERUPS, newPot, draw } from './pot.js';

const KEY = 'speedball';
const byId = Object.fromEntries(POWERUPS.map((p) => [p.id, p]));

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
  let state = load(KEY, null) ?? { pot: newPot(shuffle), drawn: [], refilled: false };
  let locked = false;

  function play() {
    const left = state.pot.balls.length;
    const table = h('section', { class: `table drew-${state.drawn.length}`, 'aria-live': 'polite' },
      state.drawn.length
        ? state.drawn.map((id, i) => h('div', { class: 'half' },
            h('div', { class: 'ball', style: `--i:${i}`, 'aria-hidden': 'true' }, byId[id].icon),
            h('div', { class: 'ball-text' },
              h('h2', {}, byId[id].name),
              h('p', {}, byId[id].rule))))
        : h('p', { class: 'table-empty' }, 'Draw from the pot to get your power-ups.'));

    root.replaceChildren(
      topBar('Super Speedball Charged', goHome, { label: 'Rules', run: rules }),
      table,
      h('footer', { class: 'controls' },
        h('p', { class: 'pot-count' },
          state.refilled ? 'Pot refilled, Stars included. ' : '',
          `${left} ${left === 1 ? 'ball' : 'balls'} left in the pot`),
        h('div', { class: 'draw-row' },
          h('button', { class: 'big', onclick: () => pull(1) }, 'Draw 1 ball'),
          h('button', { class: 'big', onclick: () => pull(2) }, 'Draw 2 balls'))));
  }

  function pull(count) {
    if (locked) return; // Stops a double tap from burning extra balls.
    locked = true;
    setTimeout(() => { locked = false; }, 700);
    state = draw(state.pot, count, shuffle);
    save(KEY, state);
    play();
    for (let i = 0; i < count; i++) tock(0.22 + i * 0.15);
  }

  function rules() {
    root.replaceChildren(
      topBar('Rules', play),
      h('div', { class: 'scroll' },
        h('ol', { class: 'steps' },
          h('li', {}, 'Two teams stand at opposite ends of the table with their cans.'),
          h('li', {}, 'Draw your power-ups, then throw the ball at the other team’s cans.'),
          h('li', {}, 'On a hit, your teammate drinks until the other team gets the ball back to the table.'),
          h('li', {}, 'The first team to finish their beers wins.')),
        h('p', {}, 'The first pot holds 22 balls, two of each power-up except the Star. When it runs out, all 24 go back in and the Stars join.'),
        h('ul', { class: 'power-list' }, POWERUPS.map((p) => h('li', {},
          h('span', { class: 'ball small', 'aria-hidden': 'true' }, p.icon),
          h('div', {}, h('h2', {}, p.name), h('p', {}, p.rule))))),
        h('button', { class: 'big', onclick: restart }, 'Start a new game'),
        h('p', { class: 'note' }, 'This resets the pot to the first 22 balls.')));
  }

  function restart() {
    state = { pot: newPot(shuffle), drawn: [], refilled: false };
    save(KEY, state);
    play();
  }

  play();
}

export default {
  id: 'speedball', name: 'Super Speedball Charged', icon: '🏓',
  blurb: 'Draw power-ups, hit cans, drink fast', open,
};
