import { h } from './ui.js';
import speedball from './games/speedball.js';
import imposter from './games/imposter.js';

// To add a game: export { id, name, blurb, icon, open(root, goHome) } and list it here.
const GAMES = [speedball, imposter];

const root = document.getElementById('app');

function goHome() {
  root.className = 'home';
  root.replaceChildren(
    h('h1', { class: 'home-title' }, 'Party Games'),
    h('nav', { class: 'shelf' }, GAMES.map((game) =>
      h('button', { class: `tile ${game.id}`, onclick: () => openGame(game) },
        h('span', { class: 'tile-icon', 'aria-hidden': 'true' }, game.icon),
        h('span', { class: 'tile-name' }, game.name),
        h('span', { class: 'tile-blurb' }, game.blurb)))));
}

function openGame(game) {
  root.className = `game ${game.id}`;
  game.open(root, goHome);
  scrollTo(0, 0);
}

goHome();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
