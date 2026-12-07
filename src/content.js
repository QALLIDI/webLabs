// Charge le programme et toutes les leçons JSON au moment du build (aucun appel réseau).
import syllabus from '../content/syllabus.json';

const files = import.meta.glob('../content/lessons/*.json', { eager: true, import: 'default' });
const lessonsById = {};
for (const lesson of Object.values(files)) lessonsById[lesson.id] = lesson;

export const modules = syllabus.modules.map((m) => ({
  ...m,
  lessons: m.lessons.map((l) => ({ ...l, available: Boolean(lessonsById[l.id]) }))
}));

export const allLessons = modules.flatMap((m) => m.lessons.map((l) => ({ ...l, module: m })));

export function getLesson(id) {
  return lessonsById[id] || null;
}

export function nextLessonAfter(id) {
  const list = allLessons.filter((l) => l.available);
  const i = list.findIndex((l) => l.id === id);
  return i >= 0 && i < list.length - 1 ? list[i + 1] : null;
}
