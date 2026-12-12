import { useState } from 'react';
import { COLOR_HEX } from '../game/board.js';

// Which colours sit at the table for each player count (2 players face each other).
export const SEATS_FOR = { 2: ['red', 'yellow'], 3: ['red', 'green', 'yellow'], 4: ['red', 'green', 'yellow', 'blue'] };
const NICK = { red: 'Laal', green: 'Hara', yellow: 'Peela', blue: 'Neela' };

function loadSaved() {
  try { return JSON.parse(localStorage.getItem('ludoSetup')) || null; } catch { return null; }
}

export default function Setup({ onStart }) {
  const saved = loadSaved();
  const [count, setCount] = useState(saved?.count || 4);
  const [seats, setSeats] = useState(
    saved?.seats || {
      red: { name: 'You', isBot: false },
      green: { name: 'Hara Bot', isBot: true },
      yellow: { name: 'Peela Bot', isBot: true },
      blue: { name: 'Neela Bot', isBot: true },
    }
  );

  const update = (color, patch) => setSeats(s => ({ ...s, [color]: { ...s[color], ...patch } }));

  const start = e => {
    e.preventDefault();
    const list = SEATS_FOR[count].map(color => ({
      color,
      name: seats[color].name.trim() || NICK[color],
      isBot: seats[color].isBot,
    }));
    try { localStorage.setItem('ludoSetup', JSON.stringify({ count, seats })); } catch {}
    onStart(list);
  };

  return (
    <form className="setup" onSubmit={start}>
      <h2>Who's playing?</h2>

      <div className="seg" role="radiogroup" aria-label="Number of players">
        {[2, 3, 4].map(n => (
          <button type="button" key={n} role="radio" aria-checked={count === n} onClick={() => setCount(n)}>
            {n} players
          </button>
        ))}
      </div>

      <div className="seats">
        {SEATS_FOR[count].map(color => (
          <div className="seat" key={color} style={{ '--tc': COLOR_HEX[color] }}>
            <span className="dot" aria-hidden="true" />
            <input
              value={seats[color].name}
              maxLength={14}
              onChange={e => update(color, { name: e.target.value })}
              aria-label={`${color} player name`}
            />
            <div className="who" role="radiogroup" aria-label={`${color} player type`}>
              <button type="button" role="radio" aria-checked={!seats[color].isBot} onClick={() => update(color, { isBot: false })}>
                Human
              </button>
              <button type="button" role="radio" aria-checked={seats[color].isBot} onClick={() => update(color, { isBot: true })}>
                Computer
              </button>
            </div>
          </div>
        ))}
      </div>

      <button className="cta" type="submit">Start the lafda</button>
      <p className="small">Humans share this device and take turns. Online rooms are coming next.</p>
    </form>
  );
}
