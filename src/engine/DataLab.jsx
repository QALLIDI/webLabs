import { useState } from 'react';

// Labo : pour chaque défi, l'élève choisit le bon code et voit ce qu'il produit.
// practice : { prompt, input?: { label, values: [] }, challenges: [{ goal, options: [{ code, output }], correct }] }
function Values({ values, accent }) {
  return (
    <div className="chips">
      {values.map((v, i) => (
        <span key={i} className={`chip mono ${accent ? 'chip-accent' : ''}`}>{typeof v === 'string' ? v : JSON.stringify(v)}</span>
      ))}
    </div>
  );
}

export default function DataLab({ practice, onPass }) {
  const [picked, setPicked] = useState(() => practice.challenges.map(() => null));

  const choose = (ci, oi) => {
    const next = picked.map((p, i) => (i === ci ? oi : p));
    setPicked(next);
    if (next.every((p, i) => p === practice.challenges[i].correct)) onPass?.();
  };

  return (
    <div className="practice">
      <p className="practice-prompt">{practice.prompt}</p>
      {practice.input && (
        <div className="card lab-input">
          <p className="small strong muted">{practice.input.label}</p>
          <Values values={practice.input.values} />
        </div>
      )}
      {practice.challenges.map((c, ci) => {
        const p = picked[ci];
        const chosen = p === null ? null : c.options[p];
        const ok = p === c.correct;
        return (
          <div key={ci} className="card lab-challenge">
            <p className="strong">{ci + 1}. {c.goal}</p>
            <div className="lab-options">
              {c.options.map((o, oi) => (
                <button
                  key={oi}
                  type="button"
                  className={`option mono ${p === oi ? (ok ? 'option-ok' : 'option-ko') : ''}`}
                  onClick={() => choose(ci, oi)}
                  aria-pressed={p === oi}
                >
                  {o.code}
                </button>
              ))}
            </div>
            {chosen && (
              <div className="lab-output">
                {chosen.output !== undefined && (
                  <>
                    <span className="small muted">Résultat :</span>
                    <Values values={Array.isArray(chosen.output) ? chosen.output : [chosen.output]} accent />
                  </>
                )}
                <p className={ok ? 'success' : 'error'}>{ok ? 'Exact !' : 'Ce n’est pas ce qui est demandé. Essaie une autre option.'}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
