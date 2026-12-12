// Pure Ludo rules. No React in here, so the same file can run on the server later
// (for online rooms, the server will own the game state and validate every move).
import { FINISH, LAST_TRACK, SAFE_INDEXES, trackIndex } from './board.js';

export function createGame(seats) {
  return {
    players: seats.map(s => ({ ...s, tokens: [-1, -1, -1, -1] })),
    turn: 0,
    dice: null,       // last value rolled
    rolled: false,    // has the current player rolled and not yet moved?
    movable: [],      // token indexes the current player may move
    sixes: 0,         // sixes rolled in a row this turn
    ranking: [],      // colours in the order they finished
    over: false,
    message: `${seats[0].name} to roll`,
    lastMove: null,   // { color, token, from, to, captured }
  };
}

export const canMove = (progress, roll) =>
  progress < 0 ? roll === 6 : progress + roll <= FINISH;

export const legalMoves = (player, roll) =>
  player.tokens.map((p, i) => (canMove(p, roll) ? i : -1)).filter(i => i >= 0);

const isDone = p => p.tokens.every(t => t === FINISH);

function nextTurn(state) {
  const n = state.players.length;
  let t = state.turn;
  for (let k = 0; k < n; k++) {
    t = (t + 1) % n;
    if (!state.ranking.includes(state.players[t].color)) break;
  }
  return {
    ...state,
    turn: t,
    rolled: false,
    movable: [],
    sixes: 0,
    message: `${state.players[t].name} to roll`,
  };
}

// Roll the die (value is passed in so it can come from the UI, a test, or the server).
export function roll(state, value) {
  if (state.over || state.rolled) return state;
  const player = state.players[state.turn];
  const sixes = value === 6 ? state.sixes + 1 : 0;

  if (sixes === 3) {
    return { ...nextTurn(state), dice: value, message: `Three 6s in a row — ${player.name} loses the turn` };
  }

  const movable = legalMoves(player, value);
  return {
    ...state,
    dice: value,
    rolled: true,
    sixes,
    movable,
    message: movable.length ? `${player.name} rolled ${value} — pick a token` : `${player.name} rolled ${value} — no moves`,
  };
}

// Call when the current player has no legal move after rolling.
export function pass(state) {
  return state.rolled && state.movable.length === 0 ? nextTurn(state) : state;
}

export function move(state, tokenIndex) {
  if (!state.rolled || !state.movable.includes(tokenIndex)) return state;

  const players = state.players.map(p => ({ ...p, tokens: [...p.tokens] }));
  const me = players[state.turn];
  const from = me.tokens[tokenIndex];
  const to = from < 0 ? 0 : from + state.dice;
  me.tokens[tokenIndex] = to;

  // Capture: land on an opponent outside a safe square and send them home.
  let captured = 0;
  if (to <= LAST_TRACK) {
    const cell = trackIndex(me.color, to);
    if (!SAFE_INDEXES.has(cell)) {
      for (const p of players) {
        if (p === me) continue;
        p.tokens = p.tokens.map(t => {
          if (t >= 0 && t <= LAST_TRACK && trackIndex(p.color, t) === cell) {
            captured++;
            return -1;
          }
          return t;
        });
      }
    }
  }

  const reachedHome = to === FINISH;
  let ranking = state.ranking;
  if (isDone(me) && !ranking.includes(me.color)) ranking = [...ranking, me.color];

  // Game ends when only one player is left on the board.
  const left = players.filter(p => !ranking.includes(p.color));
  const over = left.length <= 1;
  if (over && left.length === 1) ranking = [...ranking, left[0].color];

  let next = {
    ...state,
    players,
    ranking,
    over,
    lastMove: { color: me.color, token: tokenIndex, from, to, captured },
  };

  if (over) {
    const winner = players.find(p => p.color === ranking[0]);
    return { ...next, rolled: false, movable: [], message: `${winner.name} wins!` };
  }

  const finishedNow = ranking.includes(me.color);
  const bonus = !finishedNow && (state.dice === 6 || captured > 0 || reachedHome);
  if (bonus) {
    const why = captured ? 'captured' : reachedHome ? 'reached home' : 'rolled a 6';
    return { ...next, rolled: false, movable: [], message: `${me.name} ${why} — roll again` };
  }
  next = nextTurn(next);
  if (finishedNow) next.message = `${me.name} finished #${ranking.length}! ${next.message}`;
  return next;
}
