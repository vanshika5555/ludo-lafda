import {
  CELL_TYPE, COLORS, COLOR_HEX, BASE_ORIGIN, STAR_INDEXES, baseSlot, tokenCell,
} from '../game/board.js';

const Star = () => (
  <svg viewBox="0 0 24 24" className="star" aria-hidden="true">
    <path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" />
  </svg>
);

const Arrow = ({ color }) => {
  const rot = { red: 0, green: 90, yellow: 180, blue: 270 }[color];
  return (
    <svg viewBox="0 0 24 24" className="arrow" style={{ transform: `rotate(${rot}deg)` }} aria-hidden="true">
      <path d="M4 12h13M12 6l6 6-6 6" />
    </svg>
  );
};

// Static board: yards, track, home columns and the centre. Drawn once.
function Grid({ activeColors }) {
  const cells = Object.entries(CELL_TYPE).map(([key, info]) => {
    const [r, c] = key.split(',').map(Number);
    const style = { gridRow: r + 1, gridColumn: c + 1 };
    let cls = 'cell';
    let inner = null;
    if (info.kind === 'column' || info.kind === 'start') {
      style.background = COLOR_HEX[info.color];
      cls += ' tinted';
      if (info.kind === 'start') inner = <Arrow color={info.color} />;
    } else if (STAR_INDEXES.has(info.index)) {
      inner = <Star />;
    }
    return <div key={key} className={cls} style={style}>{inner}</div>;
  });

  return (
    <>
      {COLORS.map(color => {
        const [r, c] = BASE_ORIGIN[color];
        const on = activeColors.includes(color);
        return (
          <div
            key={color}
            className={'yard' + (on ? '' : ' off')}
            style={{ gridRow: `${r + 1} / span 6`, gridColumn: `${c + 1} / span 6`, background: COLOR_HEX[color] }}
          >
            <div className="yard-inner" />
          </div>
        );
      })}
      {cells}
      <div className="centre" style={{ gridRow: '7 / span 3', gridColumn: '7 / span 3' }} />
      {/* Yard slots, placed with the same maths as the tokens so they line up exactly */}
      {COLORS.flatMap(color =>
        [0, 1, 2, 3].map(i => {
          const [r, c] = baseSlot(color, i);
          return (
            <span
              key={color + i}
              className="slot"
              style={{ left: `${((c + 0.5) / 15) * 100}%`, top: `${((r + 0.5) / 15) * 100}%`, borderColor: COLOR_HEX[color] }}
            />
          );
        })
      )}
    </>
  );
}

export default function Board({ players, turn, movable, canPick, onPick, anim, lastMove }) {
  // Where every token should be drawn (anim overrides one token mid-move).
  const tokens = [];
  players.forEach((p, pi) => {
    p.tokens.forEach((progress, ti) => {
      const prog = anim && anim.color === p.color && anim.token === ti ? anim.progress : progress;
      const [r, c] = tokenCell(p.color, prog, ti);
      tokens.push({ color: p.color, pi, ti, r, c, prog });
    });
  });

  // Tokens sharing a cell get shrunk and fanned out so all stay visible.
  const groups = {};
  tokens.forEach(t => {
    const k = `${t.r},${t.c}`;
    (groups[k] ||= []).push(t);
  });
  const OFF = [[-0.18, -0.18], [0.18, 0.18], [-0.18, 0.18], [0.18, -0.18]];

  return (
    <div className="board" role="img" aria-label="Ludo board">
      <Grid activeColors={players.length ? players.map(p => p.color) : COLORS} />
      {tokens.map(t => {
        const group = groups[`${t.r},${t.c}`];
        const n = group.length;
        const k = group.indexOf(t);
        const [dr, dc] = n > 1 ? OFF[k % 4] : [0, 0];
        const scale = n > 1 ? 0.62 : 1;
        const isMine = t.pi === turn;
        const pickable = canPick && isMine && movable.includes(t.ti);
        const moved = lastMove && lastMove.color === t.color && lastMove.token === t.ti;
        return (
          <button
            key={`${t.color}${t.ti}`}
            className={'token' + (pickable ? ' pick' : '') + (moved ? ' moved' : '')}
            style={{
              left: `${((t.c + 0.5 + dc) / 15) * 100}%`,
              top: `${((t.r + 0.5 + dr) / 15) * 100}%`,
              '--tc': COLOR_HEX[t.color],
              '--s': scale,
              zIndex: pickable ? 5 : 2 + k,
            }}
            disabled={!pickable}
            onClick={() => onPick(t.ti)}
            aria-label={`${t.color} token ${t.ti + 1}${pickable ? ', can move' : ''}`}
          />
        );
      })}
    </div>
  );
}
