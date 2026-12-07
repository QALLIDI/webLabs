import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './icons.jsx';

// Schéma animé pas à pas, entièrement décrit par le JSON de la leçon :
// nodes (col/row), edges (from/to) et steps (nœuds et liens actifs, sens, durée, code).
const CELL_W = 210;
const CELL_H = 150;
const NODE_W = 164;
const NODE_H = 98;
const NARROW = 640;

const C = {
  ink: '#1d1a16',
  muted: '#6b6258',
  line: '#e4dccf',
  paper: '#fffdf9',
  accent: '#1240e0',
  accentSoft: '#e8edff'
};

function useWidth(ref) {
  const [w, setW] = useState(1000);
  useEffect(() => {
    if (!ref.current) return undefined;
    const ro = new ResizeObserver(([entry]) => setW(entry.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduce(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return reduce;
}

// Point où le segment centre → centre sort du rectangle du nœud.
function edgePoint(cx, cy, dx, dy) {
  const len = Math.hypot(dx, dy) || 1;
  const t = Math.min((NODE_W / 2 + 6) / Math.abs(dx || 1e-9), (NODE_H / 2 + 6) / Math.abs(dy || 1e-9));
  const k = Math.min(t, 1);
  return [cx + dx * k, cy + dy * k, len];
}

export default function StepDiagram({ diagram }) {
  const { nodes, edges, steps } = diagram;
  const boxRef = useRef(null);
  const width = useWidth(boxRef);
  const reduce = usePrefersReducedMotion();
  const [i, setI] = useState(0);
  const [replay, setReplay] = useState(0);
  const narrow = width < NARROW;

  const step = steps[i];
  const last = i === steps.length - 1;
  const elapsed = steps.slice(0, i + 1).reduce((sum, s) => sum + (s.ms || 0), 0);
  const showsTiming = steps.some((s) => s.ms);

  // Sur téléphone, le schéma passe à la verticale : on échange colonnes et lignes.
  const layout = useMemo(() => {
    const pos = {};
    let cols = 1;
    let rows = 1;
    for (const n of nodes) {
      const col = narrow ? n.row : n.col;
      const row = narrow ? n.col : n.row;
      pos[n.id] = { x: col * CELL_W + CELL_W / 2, y: row * CELL_H + CELL_H / 2 };
      cols = Math.max(cols, col + 1);
      rows = Math.max(rows, row + 1);
    }
    return { pos, w: cols * CELL_W, h: rows * CELL_H };
  }, [nodes, narrow]);

  const segments = useMemo(
    () =>
      edges.map((e) => {
        const a = layout.pos[e.from];
        const b = layout.pos[e.to];
        const [x1, y1] = edgePoint(a.x, a.y, b.x - a.x, b.y - a.y);
        const [x2, y2] = edgePoint(b.x, b.y, a.x - b.x, a.y - b.y);
        return { ...e, x1, y1, x2, y2 };
      }),
    [edges, layout]
  );

  const go = (n) => {
    setI(Math.max(0, Math.min(steps.length - 1, n)));
    setReplay((r) => r + 1);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
  };

  const activeNodes = new Set(step.active || []);
  const activeEdges = new Set(step.edges || []);
  const back = step.direction === 'back';

  return (
    <div className="diagram">
      <div className="card diagram-stage" tabIndex={0} onKeyDown={onKeyDown} aria-label="Schéma animé. Flèches gauche et droite pour changer d'étape.">
        <div className="diagram-top">
          <span className="muted small strong">Étape {i + 1} sur {steps.length}</span>
          {showsTiming && <span className="pill mono">Temps écoulé : {elapsed} ms</span>}
        </div>

        <div ref={boxRef} className="diagram-svg-box">
          <svg viewBox={`0 0 ${layout.w} ${layout.h}`} width="100%" role="img" aria-label={`Schéma : ${nodes.map((n) => n.label).join(', ')}`}>
            <defs>
              <marker id="wl-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M0 0L10 5L0 10z" fill={C.accent} />
              </marker>
            </defs>

            {segments.map((s) => {
              const on = activeEdges.has(s.id);
              return (
                <line
                  key={s.id}
                  x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2}
                  stroke={on ? C.accent : C.line}
                  strokeWidth={on ? 4 : 3}
                  strokeLinecap="round"
                  markerEnd={on && !back ? 'url(#wl-arrow)' : undefined}
                  markerStart={on && back ? 'url(#wl-arrow)' : undefined}
                />
              );
            })}

            {!reduce &&
              segments
                .filter((s) => activeEdges.has(s.id))
                .map((s) => {
                  const path = back ? `M${s.x2} ${s.y2} L${s.x1} ${s.y1}` : `M${s.x1} ${s.y1} L${s.x2} ${s.y2}`;
                  return (
                    <circle key={`${s.id}-${i}-${replay}`} r="8" fill={C.accent}>
                      <animateMotion
                        ref={(el) => el && typeof el.beginElement === 'function' && el.beginElement()}
                        begin="indefinite"
                        dur="1.3s"
                        repeatCount="indefinite"
                        path={path}
                      />
                    </circle>
                  );
                })}

            {nodes.map((n) => {
              const p = layout.pos[n.id];
              const on = activeNodes.has(n.id);
              return (
                <g key={n.id}>
                  {on && <rect x={p.x - NODE_W / 2 - 6} y={p.y - NODE_H / 2 - 6} width={NODE_W + 12} height={NODE_H + 12} rx="20" fill={C.accent} opacity="0.1" />}
                  <rect
                    x={p.x - NODE_W / 2} y={p.y - NODE_H / 2} width={NODE_W} height={NODE_H} rx="16"
                    fill={on ? C.accentSoft : C.paper}
                    stroke={on ? C.accent : C.line}
                    strokeWidth={on ? 2.5 : 2}
                  />
                  {n.icon && <Icon name={n.icon} x={p.x} y={p.y - 22} size={24} color={on ? C.accent : C.ink} />}
                  <text x={p.x} y={p.y + (n.icon ? 12 : 4)} textAnchor="middle" fontSize="15" fontWeight="700" fill={on ? C.accent : C.ink} fontFamily="Inter, sans-serif">{n.label}</text>
                  {n.sub && <text x={p.x} y={p.y + (n.icon ? 30 : 22)} textAnchor="middle" fontSize="12" fill={C.muted} fontFamily="Inter, sans-serif">{n.sub}</text>}
                </g>
              );
            })}
          </svg>
        </div>

        <div className="step-dots" aria-hidden="true">
          {steps.map((s, j) => (
            <button key={j} type="button" tabIndex={-1} className={`dot ${j < i ? 'dot-past' : j === i ? 'dot-now' : ''}`} onClick={() => go(j)} title={s.title} />
          ))}
        </div>
      </div>

      <div className="diagram-bottom">
        <div className="card explain" aria-live="polite">
          <div className="explain-head">
            <h3>{step.title}</h3>
            {showsTiming && <span className="pill pill-accent mono">+{step.ms || 0} ms</span>}
          </div>
          <p>{step.text}</p>
          {step.code && <pre className="code">{step.code}</pre>}
        </div>

        <div className="card controls">
          <button type="button" className="btn btn-primary btn-lg" onClick={() => (last ? go(0) : go(i + 1))}>
            {last ? 'Recommencer depuis le début' : 'Étape suivante'}
          </button>
          <div className="row">
            <button type="button" className="btn grow" onClick={() => go(i - 1)} disabled={i === 0}>Précédent</button>
            <button type="button" className="btn grow" onClick={() => setReplay((r) => r + 1)}>Rejouer l'étape</button>
          </div>
          {showsTiming && <p className="muted small">Les durées sont des ordres de grandeur pour apprendre, pas des mesures réelles.</p>}
        </div>
      </div>
    </div>
  );
}
