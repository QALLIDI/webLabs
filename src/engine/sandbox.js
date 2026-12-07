// Outils partagés par LiveEditor et ReactSandbox.
// Le code de l'élève tourne dans une iframe sandbox="allow-scripts" (sans allow-same-origin) :
// il ne peut lire ni le stockage, ni les cookies, ni la page de Web Lab.
// On lui parle uniquement par postMessage, avec un jeton propre à chaque iframe.
import { useCallback, useEffect, useRef, useState } from 'react';

export const CHECK_TIMEOUT_MS = 3000;

// Script injecté dans l'iframe : remonte les erreurs, exécute les actions du test, renvoie le texte affiché.
export function reporterScript(token) {
  return `<script>
(function () {
  var TOKEN = ${JSON.stringify(token)};
  function send(msg) { msg.token = TOKEN; parent.postMessage(msg, '*'); }
  window.addEventListener('error', function (e) { send({ type: 'weblab-error', message: String(e.message || e) }); });
  window.addEventListener('message', function (e) {
    var d = e.data || {};
    if (d.type !== 'weblab-check' || d.token !== TOKEN) return;
    try {
      (d.actions || []).forEach(function (a) {
        var el = document.querySelector(a.click);
        for (var i = 0; i < (a.times || 1); i++) { if (el) el.click(); }
      });
    } catch (err) { send({ type: 'weblab-error', message: String(err) }); }
    setTimeout(function () { send({ type: 'weblab-report', text: document.body ? document.body.innerText : '' }); }, 150);
  });
})();
<\/script>`;
}

function normalize(s) {
  return String(s).replace(/\s+/g, ' ').trim().toLowerCase();
}

// tests : [{ label, expect: "texte attendu" | expectNot: "texte interdit", actions?: [{ click: "#plus", times: 3 }] }]
export function useSandboxChecks(tests, onPass) {
  const frameRef = useRef(null);
  const tokenRef = useRef(Math.random().toString(36).slice(2));
  const [runtimeError, setRuntimeError] = useState('');
  const [results, setResults] = useState(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const onMessage = (e) => {
      const d = e.data || {};
      if (d.token !== tokenRef.current || e.source !== frameRef.current?.contentWindow) return;
      if (d.type === 'weblab-error') setRuntimeError(d.message);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // Demande à l'iframe d'exécuter les actions d'un test puis de renvoyer son texte.
  const ask = useCallback((actions, reload) => new Promise((resolve) => {
    const frame = frameRef.current;
    if (!frame) return resolve({ timeout: true });
    let finished = false;
    const timer = setTimeout(() => { finished = true; window.removeEventListener('message', onMsg); resolve({ timeout: true }); }, CHECK_TIMEOUT_MS);
    function onMsg(e) {
      const d = e.data || {};
      if (finished || d.token !== tokenRef.current || d.type !== 'weblab-report' || e.source !== frameRef.current?.contentWindow) return;
      finished = true;
      clearTimeout(timer);
      window.removeEventListener('message', onMsg);
      resolve({ text: d.text });
    }
    window.addEventListener('message', onMsg);
    const post = () => frameRef.current?.contentWindow?.postMessage({ type: 'weblab-check', token: tokenRef.current, actions }, '*');
    if (reload) {
      // Chaque test repart d'un aperçu neuf, pour que les clics d'un test ne faussent pas le suivant.
      frame.addEventListener('load', () => setTimeout(post, 50), { once: true });
      reload();
    } else {
      post();
    }
  }), []);

  const runChecks = useCallback(async (reload) => {
    setChecking(true);
    const out = [];
    for (const t of tests) {
      const r = await ask(t.actions || [], reload);
      let ok = false;
      let note = '';
      if (r.timeout) note = "L'aperçu ne répond pas (boucle infinie ou erreur ?). Corrige le code et réessaie.";
      else {
        const text = normalize(r.text);
        ok = true;
        if (t.expect && !text.includes(normalize(t.expect))) ok = false;
        if (t.expectNot && text.includes(normalize(t.expectNot))) ok = false;
      }
      out.push({ label: t.label, ok, note });
    }
    setResults(out);
    setChecking(false);
    if (out.length > 0 && out.every((x) => x.ok)) onPass?.();
  }, [tests, ask, onPass]);

  return { frameRef, token: tokenRef.current, runtimeError, setRuntimeError, results, checking, runChecks };
}

export function useDebounced(value, ms) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}
