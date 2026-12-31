import { ask, h, load, save, shuffle, topBar } from '../ui.js';
import { PACKS } from './words.js';
import { deal, maxImposters, MIN_PLAYERS, MAX_PLAYERS } from './deal.js';

const OWN = 'Your words';
const PLAYERS = 'players'; // Shared, so any future game can use the same list.

function open(root, goHome) {
  let players = load(PLAYERS, []);
  const settings = {
    packs: Object.keys(PACKS), imposters: 1, hints: false, own: [],
    ...load('imposter.settings', {}),
  };

  const saveSettings = () => save('imposter.settings', settings);

  function pool() {
    return settings.packs.flatMap((name) => name === OWN
      ? settings.own.map((word) => ({ word, hint: null }))
      : PACKS[name] ?? []);
  }

  /** A text box plus Add button. Refocuses so you can keep typing names. */
  function adder(id, placeholder, taken, onAdd) {
    const input = h('input', { id, placeholder, 'aria-label': placeholder, maxlength: 24, oninput: () => input.setCustomValidity(''), autocomplete: 'off', autocapitalize: 'words', enterkeyhint: 'done' });
    return h('form', { class: 'adder', onsubmit: (e) => {
      e.preventDefault();
      const value = input.value.trim();
      if (!value) return;
      if (taken.some((t) => t.toLowerCase() === value.toLowerCase())) {
        input.setCustomValidity(`${value} is already on the list`);
        input.reportValidity();
        return;
      }
      onAdd(value);
      setup();
      document.getElementById(id)?.focus({ preventScroll: true });
    } }, input, h('button', { class: 'plain' }, 'Add'));
  }

  const chips = (list, onRemove) => h('ul', { class: 'chips' }, list.map((name, i) =>
    h('li', {}, name, h('button', { 'aria-label': `Remove ${name}`, onclick: () => { onRemove(i); setup(); } }, '×'))));

  function setup() {
    const max = maxImposters(players.length);
    const imposters = Math.min(settings.imposters, max);
    const problem = players.length < MIN_PLAYERS ? `Add at least ${MIN_PLAYERS} players to start`
      : pool().length === 0 ? 'Pick a category that has words' : null;
    const scroll = root.querySelector('.scroll')?.scrollTop ?? 0;

    const step = (by) => () => { settings.imposters = imposters + by; saveSettings(); setup(); };
    const toggle = (name) => () => {
      settings.packs = settings.packs.includes(name)
        ? settings.packs.filter((p) => p !== name) : [...settings.packs, name];
      saveSettings(); setup();
    };

    root.replaceChildren(
      topBar('Imposter', goHome),
      h('div', { class: 'scroll' },
        h('section', {},
          h('h2', {}, 'Players'),
          chips(players, (i) => { players = players.filter((_, j) => j !== i); save(PLAYERS, players); }),
          players.length < MAX_PLAYERS
            ? adder('add-player', 'Player name', players, (name) => { players = [...players, name]; save(PLAYERS, players); })
            : h('p', { class: 'note' }, `That’s the limit of ${MAX_PLAYERS} players.`)),
        h('section', {},
          h('h2', {}, 'Categories'),
          h('div', { class: 'packs' }, [...Object.keys(PACKS), OWN].map((name) =>
            h('button', { class: 'pack', 'aria-pressed': String(settings.packs.includes(name)), onclick: toggle(name) }, name)))),
        settings.packs.includes(OWN) && h('section', {},
          h('h2', {}, OWN),
          chips(settings.own, (i) => { settings.own.splice(i, 1); saveSettings(); }),
          adder('add-word', 'Add a word', settings.own, (word) => {
            settings.own.push(word);
            saveSettings();
          })),
        h('section', { class: 'row' },
          h('h2', {}, 'Imposters'),
          h('div', { class: 'stepper' },
            h('button', { 'aria-label': 'Fewer imposters', disabled: imposters <= 1, onclick: step(-1) }, '−'),
            h('output', {}, String(imposters)),
            h('button', { 'aria-label': 'More imposters', disabled: imposters >= max, onclick: step(1) }, '+'))),
        h('section', { class: 'row' },
          h('div', {}, h('h2', {}, 'Imposter hint'), h('p', {}, 'Gives the imposter one vague clue')),
          h('button', { class: 'switch', role: 'switch', 'aria-label': 'Imposter hint', 'aria-checked': String(settings.hints), onclick: () => { settings.hints = !settings.hints; saveSettings(); setup(); } }))),
      h('footer', { class: 'controls' },
        h('button', { class: 'big', disabled: !!problem, onclick: start }, problem ?? 'Start round')));
    root.querySelector('.scroll').scrollTop = scroll;
  }

  function start() {
    const result = deal({
      players, imposters: settings.imposters, words: pool(), used: load('imposter.used', []),
    }, shuffle);
    save('imposter.used', result.used);
    show({ ...result.round, hints: settings.hints });
  }

  /** Every step of a round is saved, so iOS restarting the app loses nothing. */
  function show(round) {
    save('imposter.round', round);
    if (round.turn < round.players.length) pass(round);
    else if (!round.revealed) discuss(round);
    else reveal(round);
  }

  const changeSetup = () => { save('imposter.round', null); setup(); };
  const home = () => goHome(); // The round stays saved, so Back never loses a game.

  const newAction = (round) => ({ label: 'New game', run: () => ask(root, 'Start a new game?',
    round.revealed ? 'Same players, or change things up first.' : 'This round ends and nobody finds out the word.',
    [{ label: 'Deal a new word', run: start }, { label: 'Change players or categories', run: changeSetup }],
    round.revealed ? 'Close' : 'Keep playing') });

  function pass(round) {
    const { turn } = round;
    const isImposter = round.imposters.includes(turn);
    const next = round.players[turn + 1];
    const done = h('button', { class: 'big', disabled: true, onclick: () => show({ ...round, turn: turn + 1 }) },
      next ? `Hide and pass to ${next}` : 'Everyone has seen their word');
    const card = h('button', { class: 'secret' });

    // The word only exists on the page while a finger is down.
    const hide = () => { card.classList.remove('open'); card.replaceChildren(h('span', { class: 'secret-cover' }, 'Hold to see your word')); };
    const peek = () => {
      card.classList.add('open');
      card.replaceChildren(...(isImposter
        ? [h('strong', {}, 'You’re the imposter'), round.hints && h('span', {}, round.hint ? `Hint: ${round.hint}` : 'No hint for this word')].filter(Boolean)
        : [h('strong', {}, round.word)]));
      done.disabled = false;
    };
    card.addEventListener('pointerdown', (e) => { e.preventDefault(); card.setPointerCapture(e.pointerId); peek(); });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur', 'keyup']) card.addEventListener(type, hide);
    card.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); peek(); } });
    card.addEventListener('contextmenu', (e) => e.preventDefault());
    hide();

    root.replaceChildren(
      topBar(`Player ${turn + 1} of ${round.players.length}`, home, newAction(round)),
      h('section', { class: 'stage' }, h('h2', { class: 'who' }, round.players[turn]), card),
      h('footer', { class: 'controls' }, done));
  }

  function discuss(round) {
    const label = round.imposters.length > 1 ? 'Reveal the imposters' : 'Reveal the imposter';
    root.replaceChildren(
      topBar('Imposter', home, newAction(round)),
      h('section', { class: 'stage' },
        h('h2', { class: 'who' }, `${round.players[round.first]} goes first`),
        h('p', {}, 'Take turns saying one word about the secret word. Then talk it out and vote.')),
      h('footer', { class: 'controls' },
        h('button', { class: 'big', onclick: () => ask(root, `${label}?`, 'Make sure everyone has voted.',
          [{ label: 'Reveal', run: () => show({ ...round, revealed: true }) }], 'Not yet') }, label)));
  }

  function reveal(round) {
    const names = round.imposters.map((i) => round.players[i]);
    const wordLine = h('p', { class: 'word-line' }, 'If you caught them, they get one guess at the word.');
    const showWord = h('button', { class: 'plain', onclick: () => {
      wordLine.replaceChildren('The word was ', h('strong', {}, round.word));
      showWord.remove();
    } }, 'Show the word');
    root.replaceChildren(
      topBar('Imposter', home, newAction(round)),
      h('section', { class: 'stage' },
        h('h2', { class: 'who' }, names.length > 1 ? `The imposters were ${names.join(' and ')}` : `The imposter was ${names[0]}`),
        wordLine, showWord),
      h('footer', { class: 'controls' },
        h('button', { class: 'big', onclick: start }, 'Play another round')));
  }

  const saved = load('imposter.round', null);
  if (saved) show(saved); else setup();
}

export default {
  id: 'imposter', name: 'Imposter', icon: '🕵️',
  blurb: 'Someone here doesn’t know the word', open,
};
