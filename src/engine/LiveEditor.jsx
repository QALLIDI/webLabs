import { useMemo, useRef, useState } from 'react';
import { reporterScript, useDebounced, useSandboxChecks } from './sandbox.js';
import Results from './Results.jsx';

// Exercice HTML / CSS / JavaScript : éditeur à gauche, aperçu isolé à droite.
// practice : { prompt, starter, tests: [{ label, expect?, expectNot?, actions? }] }
export default function LiveEditor({ practice, onPass }) {
  const [code, setCode] = useState(practice.starter);
  const live = useDebounced(code, 500);
  const { frameRef, token, runtimeError, setRuntimeError, results, checking, runChecks } = useSandboxChecks(practice.tests, onPass);
  const n = useRef(0);

  const doc = useMemo(
    () => `<!doctype html><html><head><meta charset="utf-8">${reporterScript(token)}<style>body{font-family:system-ui,sans-serif;margin:16px;color:#1d1a16}</style></head><body>${live}</body></html>`,
    [live, token]
  );

  const reload = () => {
    setRuntimeError('');
    n.current += 1;
    if (frameRef.current) frameRef.current.srcdoc = `${doc}<!--${n.current}-->`;
  };

  return (
    <div className="practice">
      <p className="practice-prompt">{practice.prompt}</p>
      <div className="editor-grid">
        <div className="editor">
          <div className="editor-bar mono">index.html</div>
          <textarea
            value={code}
            onChange={(e) => { setCode(e.target.value); setRuntimeError(''); }}
            spellCheck="false"
            aria-label="Code HTML, CSS et JavaScript"
          />
        </div>
        <div className="preview">
          <div className="preview-bar small strong">Aperçu</div>
          <iframe ref={frameRef} title="Aperçu de ton code" sandbox="allow-scripts" srcDoc={doc} />
        </div>
      </div>
      <div className="row">
        <button type="button" className="btn btn-primary" onClick={() => runChecks(reload)} disabled={checking}>
          {checking ? 'Vérification…' : 'Vérifier mon code'}
        </button>
        <button type="button" className="btn" onClick={() => { setCode(practice.starter); setRuntimeError(''); }}>Recommencer</button>
      </div>
      <Results results={results} runtimeError={runtimeError} />
    </div>
  );
}
