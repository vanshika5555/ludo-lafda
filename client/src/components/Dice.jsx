import { useEffect, useRef, useState } from 'react';

// Pip positions on a 3 x 3 grid (cells 1–9, reading left to right).
const PIPS = { 1: [5], 2: [3, 7], 3: [3, 5, 7], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };

export function Face({ value, color }) {
  return (
    <div className="face" style={{ '--dc': color }}>
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={PIPS[value]?.includes(i + 1) ? 'pip' : ''} />
      ))}
    </div>
  );
}

// A die that tumbles for ~0.6s, then reports a fair random value.
export default function Dice({ value, color, disabled, onRoll, rollSignal }) {
  const [shown, setShown] = useState(value || 6);
  const [rolling, setRolling] = useState(false);
  const timer = useRef();

  useEffect(() => { if (value && !rolling) setShown(value); }, [value]); // eslint-disable-line

  const roll = (force = false) => {
    if ((disabled && !force) || rolling) return;
    setRolling(true);
    let ticks = 0;
    timer.current = setInterval(() => {
      setShown(1 + Math.floor(Math.random() * 6));
      if (++ticks >= 8) {
        clearInterval(timer.current);
        const v = 1 + Math.floor(Math.random() * 6);
        setShown(v);
        setRolling(false);
        onRoll(v);
      }
    }, 70);
  };

  // Lets the parent trigger a roll (computer players, keyboard).
  useEffect(() => { if (rollSignal) roll(true); }, [rollSignal]); // eslint-disable-line
  useEffect(() => () => clearInterval(timer.current), []);

  return (
    <button
      className={'dice' + (rolling ? ' rolling' : '') + (!disabled ? ' ready' : '')}
      onClick={() => roll()}
      disabled={disabled || rolling}
      aria-label={disabled ? `Die shows ${shown}` : 'Roll the die'}
    >
      <Face value={shown} color={color} />
    </button>
  );
}
