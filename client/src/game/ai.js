// A simple computer player: scores every legal move and picks the best one.
import { FINISH, LAST_TRACK, SAFE_INDEXES, trackIndex } from './board.js';

// Is a track cell within reach (1–6 steps behind) of any opponent token?
function threatened(state, cell, myColor) {
  if (SAFE_INDEXES.has(cell)) return false;
  return state.players.some(p =>
    p.color !== myColor &&
    p.tokens.some(t => {
      if (t < 0 || t > LAST_TRACK) return false;
      const d = (cell - trackIndex(p.color, t) + 52) % 52;
      return d >= 1 && d <= 6;
    })
  );
}

function opponentAt(state, cell, myColor) {
  return state.players.some(p =>
    p.color !== myColor && p.tokens.some(t => t >= 0 && t <= LAST_TRACK && trackIndex(p.color, t) === cell)
  );
}

export function chooseMove(state) {
  const me = state.players[state.turn];
  let best = state.movable[0], bestScore = -Infinity;

  for (const i of state.movable) {
    const from = me.tokens[i];
    const to = from < 0 ? 0 : from + state.dice;
    let score = to * 0.1;

    if (to === FINISH) score += 80;
    if (from < 0) score += 60;
    if (from <= LAST_TRACK && to > LAST_TRACK) score += 40;          // safe in the home column

    if (to <= LAST_TRACK) {
      const cell = trackIndex(me.color, to);
      if (!SAFE_INDEXES.has(cell) && opponentAt(state, cell, me.color)) score += 100;
      if (SAFE_INDEXES.has(cell)) score += 20;
      if (threatened(state, cell, me.color)) score -= 30;
    }
    if (from >= 0 && from <= LAST_TRACK && threatened(state, trackIndex(me.color, from), me.color)) score += 15;

    score += Math.random() * 2; // a little personality
    if (score > bestScore) { bestScore = score; best = i; }
  }
  return best;
}
