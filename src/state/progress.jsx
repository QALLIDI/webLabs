import { createContext, useCallback, useContext, useEffect, useState } from 'react';

// v1.0 : la progression est gardée dans le navigateur (localStorage).
// v1.1 : elle sera aussi envoyée à /api/progress après connexion.
const KEY = 'weblab:v1';
const ProgressContext = createContext(null);

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    const data = raw ? JSON.parse(raw) : null;
    if (data && data.version === 1 && Array.isArray(data.done)) return data;
  } catch {
    /* localStorage bloqué ou contenu invalide : on repart de zéro */
  }
  return { version: 1, done: [], lastLesson: null };
}

export function ProgressProvider({ children }) {
  const [state, setState] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* stockage indisponible : la progression n'est simplement pas gardée */
    }
  }, [state]);

  const markDone = useCallback((id) => {
    setState((s) => (s.done.includes(id) ? s : { ...s, done: [...s.done, id] }));
  }, []);

  const setLastLesson = useCallback((id) => {
    setState((s) => (s.lastLesson === id ? s : { ...s, lastLesson: id }));
  }, []);

  return (
    <ProgressContext.Provider value={{ ...state, markDone, setLastLesson }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress doit être utilisé dans <ProgressProvider>');
  return ctx;
}
