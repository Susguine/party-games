// Imposter rules, with no screen code so they can be tested.

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;

/** Imposters always stay outnumbered. */
export const maxImposters = (players) => Math.max(1, Math.floor((players - 1) / 2));

/** Pick a word that has not come up lately, the imposters, and who starts. */
export function deal({ players, imposters, words, used }, shuffle) {
  let fresh = words.filter((w) => !used.includes(w.word));
  let nextUsed = used;
  if (fresh.length === 0) {
    const pool = words.map((w) => w.word);
    nextUsed = used.filter((w) => !pool.includes(w));
    fresh = words;
  }
  const { word, hint } = shuffle(fresh)[0];
  const count = Math.min(imposters, maxImposters(players.length));
  return {
    round: {
      players, word, hint,
      imposters: shuffle(players.map((_, i) => i)).slice(0, count),
      first: shuffle(players.map((_, i) => i))[0],
      turn: 0,
    },
    used: [...nextUsed, word],
  };
}
