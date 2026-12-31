// Super Speedball Charged rules, with no screen code so they can be tested.

export const POWERUPS = [
  { id: 'green', icon: '🟢', img: 'green.png', name: 'Green Shell', rule: 'Normal throw. Nothing special.' },
  { id: 'red', icon: '🔴', img: 'red.png', name: 'Red Shell', rule: 'You get two tries.' },
  { id: 'blue', icon: '🔵', img: 'blue.png', name: 'Blue Shell', rule: 'The person you hit cannot move.' },
  { id: 'spiked', icon: '🦔', img: 'spiked.png', name: 'Spiked Shell', rule: 'The other team loses their first throw.' },
  { id: 'banana', icon: '🍌', img: 'banana.png', name: 'Banana Peel', rule: 'The other team must touch their butts to the floor before getting the ball.' },
  { id: 'bobomb', icon: '💣', img: 'bobomb.png', name: 'Bob-omb', rule: 'Remove one opponent before the throw.' },
  { id: 'chomp', icon: '🐶', img: 'chomp.png', name: 'Chain Chomp', rule: 'You can protect the ball while the other team tries to get it.' },
  { id: 'mushroom', icon: '🍄', img: 'mushroom.png', name: 'Mushroom', rule: 'If you hit the can, you and your teammate both drink.' },
  { id: 'star', icon: '⭐', img: 'star.png', name: 'Star', rule: 'If you hit a player’s can, they have to get a new one.' },
  { id: 'lightning', icon: '⚡', img: 'lightning.png', name: 'Lightning Bolt', rule: 'The other team must get the ball on their knees.' },
  { id: 'blooper', icon: '🦑', img: 'blooper.png', name: 'Blooper', rule: 'The other team keeps their eyes closed until the ball hits the can.' },
  { id: 'bullet', icon: '🚀', img: 'bullet.png', name: 'Bullet Bill', rule: 'Hit the table and go between the two cans. That counts as a hit.' },
];

const PER_TYPE = 2;
const allBalls = () => POWERUPS.flatMap((p) => Array(PER_TYPE).fill(p.id));

/** The first pot: 22 balls. Both Stars wait in the discard pile. */
export function newPot(shuffle) {
  return { balls: shuffle(allBalls().filter((id) => id !== 'star')), starsIn: false };
}

/**
 * Draw balls. An empty pot refills with all 24, Stars included. If that happens
 * halfway through a draw, the ball already in hand stays out of the refill.
 */
export function draw(pot, count, shuffle) {
  const balls = [...pot.balls];
  const drawn = [];
  let refilled = false;
  while (drawn.length < count) {
    if (balls.length === 0) {
      const refill = allBalls();
      for (const id of drawn) refill.splice(refill.indexOf(id), 1);
      balls.push(...shuffle(refill));
      refilled = true;
    }
    drawn.push(balls.pop());
  }
  return { drawn, refilled, pot: { balls, starsIn: pot.starsIn || refilled } };
}

const MAX_UNDO = 20;

/** Everything Speedball saves: the pot, the balls on screen, and past draws for undo. */
export const newGame = (shuffle) => ({ pot: newPot(shuffle), drawn: [], refilled: false, past: [], undone: false });

export function takeTurn(state, count, shuffle) {
  const { pot, drawn, refilled, past } = state;
  const next = draw(pot, count, shuffle);
  // After an undo you get the same first ball back, so undo is not a free reroll.
  // The rest gets mixed again, because everyone saw what was coming next.
  if (state.undone) next.pot.balls = shuffle(next.pot.balls);
  return { ...next, past: [...past, { pot, drawn, refilled }].slice(-MAX_UNDO), undone: false };
}

export function undoTurn(state) {
  if (state.past.length === 0) return state;
  return { ...state.past.at(-1), past: state.past.slice(0, -1), undone: true };
}
