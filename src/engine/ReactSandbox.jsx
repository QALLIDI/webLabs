import { useMemo, useRef, useState } from 'react';
import { transform } from 'sucrase';
import { reporterScript, useDebounced, useSandboxChecks } from './sandbox.js';
import Results from './Results.jsx';

// Exercice React : l'élève modifie un composant App. Le JSX est compilé dans le navigateur
// avec Sucrase, puis exécuté dans l'iframe isolée, où React est chargé depuis unpkg.
// practice : { prompt, starter, tests }
const REACT_URL = 'https://unpkg.com/react@18.3.1/umd/react.production.min.js';
const REACT_DOM_URL = 'https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js';

function compile(source) {
  try {
    const { code } = transform(source, { transforms: ['jsx'], production: true });
    return { code, error: '' };
  } catch (e) {
    return { code: '', error: e.message.split('\n')[0] };
  }
}

export default function ReactSandbox({ practice, onPass }) {
  const [code, setCode] = useState(practice.starter);
  const live = useDebounced(code, 500);
  const { frameRef, token, runtimeError, setRuntimeError, results, checking, runChecks } = useSandboxChecks(practice.tests, onPass);
  const n = useRef(0);
  const compiled = useMemo(() => compile(live), [live]);

  const doc = useMemo(() => {
    const program = `const { useState, useEffect, useRef, useMemo } = React;\n${compiled.code}\nReactDOM.createRoot(document.getElementById('root')).render(React.createElement(App));`;
    return `<!doctype html><html><head><meta charset="utf-8">${reporterScript(token)}
<style>body{font-family:system-ui,sans-serif;margin:16px;color:#1d1a16}button{font:inherit;padding:8px 14px;margin:4px;border-radius:8px;border:1px solid #ccc;background:#fff;cursor:pointer}</style>
<script src="${REACT_URL}"><\/script><script src="${REACT_DOM_URL}"><\/script></head>
<body><div id="root"></div><script>${program.replace(/<\/script/gi, '<\\/script')}<\/script></body></html>`;
  }, [compiled.code, token]);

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
          <div className="editor-bar mono">App.jsx</div>
          <textarea
            value={code}
            onChange={(e) => { setCode(e.target.value); setRuntimeError(''); }}
            spellCheck="false"
            aria-label="Code du composant React"
          />
        </div>
        <div className="preview">
          <div className="preview-bar small strong">Résultat</div>
          <iframe ref={frameRef} title="Résultat de ton composant" sandbox="allow-scripts" srcDoc={doc} />
        </div>
      </div>
      {compiled.error && <p className="error" role="alert">Erreur de syntaxe : {compiled.error}</p>}
      <div className="row">
        <button type="button" className="btn btn-primary" onClick={() => runChecks(reload)} disabled={checking || Boolean(compiled.error)}>
          {checking ? 'Vérification…' : 'Vérifier mon composant'}
        </button>
        <button type="button" className="btn" onClick={() => { setCode(practice.starter); setRuntimeError(''); }}>Recommencer</button>
      </div>
      <Results results={results} runtimeError={runtimeError} />
    </div>
  );
}
