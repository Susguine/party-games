// Small helpers shared by every game.

/** Build a DOM node. Text children are always escaped. */
export function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === false || value == null) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.flat().filter((c) => c != null && c !== false));
  return node;
}

/** Fair random integer from 0 to max - 1. */
export function randomInt(max) {
  const limit = Math.floor(2 ** 32 / max) * max;
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer); while (buffer[0] >= limit);
  return buffer[0] % max;
}

export function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

export function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { /* Storage is full or blocked. The game still plays. */ }
}

export function topBar(title, onBack, action) {
  return h('header', { class: 'bar' },
    h('button', { class: 'bar-btn', onclick: onBack }, 'Back'),
    h('h1', {}, title),
    action ? h('button', { class: 'bar-btn end', onclick: action.run }, action.label) : h('span'));
}

/**
 * Ask before doing something that cannot be undone.
 * choices: [{ label, run }]. The last button always closes with no change.
 */
export function ask(root, title, text, choices, cancel) {
  const close = () => { dialog.close(); dialog.remove(); };
  const dialog = h('dialog', { class: 'ask', 'aria-label': title, oncancel: (e) => { e.preventDefault(); close(); } },
    h('h2', {}, title),
    h('p', {}, text),
    choices.map(({ label, run }) => h('button', { class: 'big', onclick: () => { close(); run(); } }, label)),
    h('button', { class: 'plain', onclick: close }, cancel));
  root.append(dialog);
  dialog.showModal();
}
