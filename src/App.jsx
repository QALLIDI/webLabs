import { Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home.jsx';
import LessonPage from './pages/LessonPage.jsx';
import NotFound from './pages/NotFound.jsx';
import { useProgress } from './state/progress.jsx';
import { allLessons } from './content.js';

export default function App() {
  const { done } = useProgress();
  const total = allLessons.filter((l) => l.available).length;
  return (
    <>
      <header className="topbar">
        <div className="wrap topbar-in">
          <Link to="/" className="brand" aria-label="Web Lab, accueil">
            <span className="brand-mark" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M8 7l-5 5 5 5" /><path d="M16 7l5 5-5 5" /></svg>
            </span>
            Web Lab
          </Link>
          <span className="muted small">{done.length} leçon{done.length > 1 ? 's' : ''} sur {total} terminée{done.length > 1 ? 's' : ''}</span>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/lecon/:id" element={<LessonPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <footer className="wrap footer muted small">Web Lab · progression gardée dans ce navigateur</footer>
    </>
  );
}
