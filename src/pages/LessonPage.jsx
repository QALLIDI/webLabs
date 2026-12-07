import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getLesson, nextLessonAfter, modules } from '../content.js';
import { useProgress } from '../state/progress.jsx';
import StepDiagram from '../engine/StepDiagram.jsx';
import OrderPuzzle from '../engine/OrderPuzzle.jsx';
import DataLab from '../engine/DataLab.jsx';
import LiveEditor from '../engine/LiveEditor.jsx';
import ReactSandbox from '../engine/ReactSandbox.jsx';
import CheckQuestions from '../engine/CheckQuestions.jsx';
import NotFound from './NotFound.jsx';

const PRACTICE = { OrderPuzzle, DataLab, LiveEditor, ReactSandbox };

export default function LessonPage() {
  const { id } = useParams();
  const lesson = getLesson(id);
  const { done, markDone, setLastLesson } = useProgress();
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    setPassed(false);
    if (lesson) {
      setLastLesson(lesson.id);
      window.scrollTo(0, 0);
    }
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!lesson) return <NotFound />;

  const mod = modules.find((m) => m.order === lesson.module);
  const next = nextLessonAfter(lesson.id);
  const Practice = PRACTICE[lesson.practice.type];
  const isDone = done.includes(lesson.id) || passed;

  const onPass = () => {
    setPassed(true);
    markDone(lesson.id);
  };

  return (
    <main className="wrap page">
      <Link to="/" className="back">← Module {lesson.module}{mod ? ` · ${mod.title}` : ''}</Link>
      <p className="eyebrow">Leçon {lesson.number} · {lesson.durationMin} min</p>
      <h1>{lesson.title}</h1>
      <p className="lead">{lesson.intro}</p>

      <section aria-labelledby="part-1" className="part">
        <h2 id="part-1" className="part-title"><span className="part-num">1</span> Comprendre</h2>
        <StepDiagram key={lesson.id} diagram={lesson.diagram} />
      </section>

      <section aria-labelledby="part-2" className="part">
        <h2 id="part-2" className="part-title"><span className="part-num">2</span> Pratiquer</h2>
        {Practice ? (
          <Practice key={lesson.id} practice={lesson.practice} onPass={onPass} />
        ) : (
          <p className="card">Type d'exercice inconnu : {lesson.practice.type}</p>
        )}
        {isDone && <p className="success" role="status">Leçon terminée. Bravo !</p>}
      </section>

      <section aria-labelledby="part-3" className="part">
        <h2 id="part-3" className="part-title"><span className="part-num">3</span> Vérifier</h2>
        <CheckQuestions key={lesson.id} questions={lesson.check} />
      </section>

      <nav className="lesson-nav" aria-label="Navigation entre leçons">
        <Link className="btn" to="/">Retour au programme</Link>
        {next && <Link className="btn btn-dark" to={`/lecon/${next.id}`}>Leçon suivante : {next.title} →</Link>}
      </nav>
    </main>
  );
}
