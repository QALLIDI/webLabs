import { useState } from 'react';

// « Remets les étapes dans l'ordre ». practice : { prompt, items: [dans le bon ordre] }
function shuffled(items) {
  // Mélange déterministe (toujours le même désordre) qui ne laisse jamais la bonne réponse.
  const idx = items.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = (i * 7 + 3) % (i + 1);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  if (idx.every((v, i) => v === i) && idx.length > 1) idx.reverse();
  return idx;
}

export default function OrderPuzzle({ practice, onPass }) {
  const [order, setOrder] = useState(() => shuffled(practice.items));
  const [result, setResult] = useState(null);

  const move = (pos, delta) => {
    const to = pos + delta;
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    [next[pos], next[to]] = [next[to], next[pos]];
    setOrder(next);
    setResult(null);
  };

  const check = () => {
    const ok = order.every((v, i) => v === i);
    setResult(ok ? 'ok' : 'ko');
    if (ok) onPass?.();
  };

  return (
    <div className="practice">
      <p className="practice-prompt">{practice.prompt}</p>
      <ol className="order-list">
        {order.map((itemIndex, pos) => (
          <li key={itemIndex} className={result === 'ok' ? 'is-ok' : result === 'ko' && itemIndex !== pos ? 'is-wrong' : ''}>
            <span className="order-num mono">{pos + 1}</span>
            <span className="grow">{practice.items[itemIndex]}</span>
            <button type="button" className="icon-btn" onClick={() => move(pos, -1)} disabled={pos === 0} aria-label="Monter">↑</button>
            <button type="button" className="icon-btn" onClick={() => move(pos, 1)} disabled={pos === order.length - 1} aria-label="Descendre">↓</button>
          </li>
        ))}
      </ol>
      <div className="row">
        <button type="button" className="btn btn-primary" onClick={check}>Vérifier l'ordre</button>
      </div>
      {result === 'ko' && <p className="error" role="status">Pas encore : les étapes en rouge ne sont pas à leur place.</p>}
    </div>
  );
}
