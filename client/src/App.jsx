import { useEffect, useRef, useState } from 'react';
import Board from './components/Board.jsx';
import Dice from './components/Dice.jsx';
import Setup from './components/Setup.jsx';
import { createGame, roll, move, pass } from './game/rules.js';
import { chooseMove } from './game/ai.js';
import { COLOR_HEX, FINISH } from './game/board.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const STEP_MS = 140;

// API base: VITE_API_URL in production, the Vite proxy in dev, nothing otherwise.
const API = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? '' : null);

function saveResult(game) {
  if (API === null) return;
  fetch(`${API}/api/games`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      players: game.players.map(({ color, name, isBot }) => ({ color, name, isBot })),
      ranking: game.ranking,
    }),
  }).catch(() => {}); // the game works fine without the server
}

export default function App() {
  const [game, setGame] = useState(null);
  const [anim, setAnim] = useState(null);       // token currently walking
  const [busy, setBusy] = useState(false);      // true while a move animates
  const [rollSignal, setRollSignal] = useState(0);
  const gameRef = useRef(game);
  gameRef.current = game;

  const current = game?.players[game.turn];
  const humanTurn = game && !game.over && !current.isBot;

  // Walk the token one square at a time, then apply the real move.
  async function playMove(tokenIndex) {
    const g = gameRef.current;
    if (busy || !g.movable.includes(tokenIndex)) return;
    setBusy(true);
    const me = g.players[g.turn];
    const from = me.tokens[tokenIndex];
    const to = from < 0 ? 0 : from + g.dice;
    for (let p = from < 0 ? 0 : from + 1; p <= to; p++) {
      setAnim({ color: me.color, token: tokenIndex, progress: p });
      await sleep(STEP_MS);
    }
    setGame(prev => move(prev, tokenIndex));
    setAnim(null);
    setBusy(false);
  }

  const onRoll = v => setGame(prev => roll(prev, v));

  // Drives computer players and skips turns with no legal move.
  useEffect(() => {
    if (!game || game.over || busy) return;
    let t;
    if (game.rolled && game.movable.length === 0) {
      t = setTimeout(() => setGame(prev => pass(prev)), 1100);
    } else if (current.isBot && !game.rolled) {
      t = setTimeout(() => setRollSignal(s => s + 1), 650);
    } else if (current.isBot && game.rolled) {
      t = setTimeout(() => playMove(chooseMove(game)), 450);
    } else if (!current.isBot && game.rolled && game.movable.length === 1) {
      // Only one possible move: make it for the player.
      t = setTimeout(() => playMove(game.movable[0]), 550);
    }
    return () => clearTimeout(t);
  }, [game, busy]); // eslint-disable-line

  // Save each finished game to MongoDB (if the API is reachable).
  useEffect(() => { if (game?.over) saveResult(game); }, [game?.over]); // eslint-disable-line

  // Space / Enter rolls on a human turn.
  useEffect(() => {
    const onKey = e => {
      if ((e.key === ' ' || e.key === 'Enter') && humanTurn && !game.rolled && !busy && e.target.tagName !== 'INPUT') {
        e.preventDefault();
        setRollSignal(s => s + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [humanTurn, game, busy]);

  return (
    <div className="app">
      <header className="top">
        <h1>Ludo <span>Lafda</span></h1>
        {game && (
          <div className="top-actions">
            <button className="ghost" onClick={() => setGame(createGame(game.players.map(({ tokens, ...s }) => s)))}>Restart</button>
            <button className="ghost" onClick={() => setGame(null)}>Menu</button>
          </div>
        )}
      </header>

      {!game ? (
        <main className="intro">
          <div className="intro-board">
            <Board players={[]} turn={0} movable={[]} canPick={false} onPick={() => {}} />
          </div>
          <Setup onStart={seats => setGame(createGame(seats))} />
        </main>
      ) : (
        <main className="table">
          <div className="turn" style={{ '--tc': COLOR_HEX[current.color] }}>
            <Dice
              value={game.dice}
              color={COLOR_HEX[current.color]}
              disabled={!humanTurn || game.rolled || busy}
              onRoll={onRoll}
              rollSignal={rollSignal}
            />
            <div>
              <p className="turn-name">{current.name}</p>
              <p className="msg" aria-live="polite">{game.message}</p>
            </div>
          </div>

          <div className="board-wrap">
            <Board
              players={game.players}
              turn={game.turn}
              movable={game.rolled ? game.movable : []}
              canPick={humanTurn && game.rolled && !busy}
              onPick={playMove}
              anim={anim}
              lastMove={game.lastMove}
            />
            {game.over && <Results game={game} onAgain={() => setGame(createGame(game.players.map(({ tokens, ...s }) => s)))} />}
          </div>

          <aside className="panel">
            <ul className="players">
              {game.players.map((p, i) => {
                const home = p.tokens.filter(t => t === FINISH).length;
                const rank = game.ranking.indexOf(p.color);
                return (
                  <li key={p.color} className={i === game.turn && !game.over ? 'now' : ''} style={{ '--tc': COLOR_HEX[p.color] }}>
                    <span className="dot" aria-hidden="true" />
                    <span className="pname">{p.name}{p.isBot && <em> · bot</em>}</span>
                    <span className="home" aria-label={`${home} of 4 home`}>
                      {[0, 1, 2, 3].map(k => <i key={k} className={k < home ? 'in' : ''} />)}
                    </span>
                    {rank >= 0 && <b className="rank">#{rank + 1}</b>}
                  </li>
                );
              })}
            </ul>

            <details className="rules">
              <summary>Rules</summary>
              <ul>
                <li>Roll a 6 to bring a token out of your yard.</li>
                <li>A 6, a capture or reaching home gives you another roll. Three 6s in a row loses the turn.</li>
                <li>Land on an opponent to send them back to their yard — except on stars and start squares, which are safe.</li>
                <li>You need the exact number to reach home in the centre.</li>
              </ul>
            </details>
          </aside>
        </main>
      )}

      <footer className="foot">Developed by <a href="https://github.com/vanshika5555" target="_blank" rel="noopener">Vanshika Malik</a></footer>
    </div>
  );
}

function Results({ game, onAgain }) {
  return (
    <div className="results">
      <h2>{game.players.find(p => p.color === game.ranking[0]).name} wins!</h2>
      <ol>
        {game.ranking.map(c => {
          const p = game.players.find(x => x.color === c);
          return <li key={c} style={{ '--tc': COLOR_HEX[c] }}><span className="dot" />{p.name}</li>;
        })}
      </ol>
      <button className="cta" onClick={onAgain}>Play again</button>
    </div>
  );
}
