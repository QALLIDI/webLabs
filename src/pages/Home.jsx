import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { modules, allLessons } from '../content.js';
import { useProgress } from '../state/progress.jsx';

export default function Home() {
  const { done, lastLesson } = useProgress();
  const [query, setQuery] = useState('');

  const available = allLessons.filter((l) => l.available);
  const next =
    available.find((l) => l.id === lastLesson && !done.includes(l.id)) ||
    available.find((l) => !done.includes(l.id)) ||
    available[0];

  const q = query.trim().toLowerCase();
  const shown = useMemo(
    () =>
      modules
        .map((m) => ({
          ...m,
          lessons: m.lessons.filter((l) => !q || `${l.title} ${l.summary || ''} ${m.title}`.toLowerCase().includes(q))
        }))
        .filter((m) => m.lessons.length > 0),
    [q]
  );

  return (
    <main>
      <section className="wrap hero">
        <div className="hero-text">
          <p className="eyebrow">{allLessons.length} leçons · {modules.length} modules</p>
          <h1 className="hero-title">Comprendre le web en le regardant fonctionner.</h1>
          <p className="lead">
            Chaque leçon est un schéma qui s'anime étape par étape. Tu suis la requête, le code et les données à ton rythme,
            puis tu pratiques directement dans le navigateur.
          </p>
          {next && (
            <div className="row">
              <Link className="btn btn-primary btn-lg" to={`/lecon/${next.id}`}>
                {done.length === 0 ? 'Commencer' : 'Continuer'} : {next.title}
              </Link>
              <a className="btn btn-lg" href="#programme">Voir le programme</a>
            </div>
          )}
        </div>
      </section>

      <section id="programme" className="wrap programme">
        <div className="programme-head">
          <h2>Le programme</h2>
          <label className="search">
            <span className="sr-only">Rechercher une leçon</span>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="DNS, useState, tableaux…" />
          </label>
        </div>

        {shown.length === 0 && <p className="muted">Aucune leçon ne correspond à « {query} ».</p>}

        {shown.map((m) => {
          const doneCount = m.lessons.filter((l) => done.includes(l.id)).length;
          return (
            <section key={m.id} className="card module">
              <div className="module-head">
                <h3><span className="accent">Module {m.order}</span> · {m.title}</h3>
                <span className="muted small">{doneCount} / {m.lessons.length} terminées</span>
              </div>
              <div className="lesson-grid">
                {m.lessons.map((l) => {
                  const isDone = done.includes(l.id);
                  const isNext = next && next.id === l.id;
                  const badge = isDone ? '✓' : l.number;
                  const inner = (
                    <>
                      <span className={`badge ${isDone ? 'badge-done' : isNext ? 'badge-now' : ''}`}>{badge}</span>
                      <span className="lesson-text">
                        <span className="lesson-title">{l.title}</span>
                        <span className="muted small">
                          {l.available ? `${l.minutes} min${isNext && !isDone ? ' · à faire maintenant' : ''}` : 'Bientôt disponible'}
                        </span>
                      </span>
                    </>
                  );
                  return l.available ? (
                    <Link key={l.id} to={`/lecon/${l.id}`} className={`lesson-tile ${isNext ? 'is-next' : ''}`}>{inner}</Link>
                  ) : (
                    <div key={l.id} className="lesson-tile is-soon" aria-disabled="true">{inner}</div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </section>
    </main>
  );
}
