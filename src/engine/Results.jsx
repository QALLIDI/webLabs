export default function Results({ results, runtimeError }) {
  return (
    <>
      {runtimeError && <p className="error" role="alert">Erreur dans ton code : {runtimeError}</p>}
      {results && (
        <ul className="results">
          {results.map((r, i) => (
            <li key={i} className={r.ok ? 'ok' : 'ko'}>
              <span aria-hidden="true">{r.ok ? '✓' : '✗'}</span> {r.label}
              {r.note && <span className="muted small"> — {r.note}</span>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
