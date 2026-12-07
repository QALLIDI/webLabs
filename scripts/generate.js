// Génère des brouillons de leçons avec l'API Claude, à partir de content/syllabus.json.
// À lancer en local, jamais en production :
//   ANTHROPIC_API_KEY=... npm run generate -- 2-3-asynchrone 2-4-fetch-json
// Sans argument, génère toutes les leçons du programme qui n'ont pas encore de fichier.
// Chaque brouillon est vérifié avec le schéma, puis À RELIRE avant de faire une pull request.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LessonSchema } from '../content/schema.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lessonsDir = path.join(root, 'content/lessons');
const API_KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';

if (!API_KEY) {
  console.error('Définis ANTHROPIC_API_KEY (dans ton terminal, jamais dans le code).');
  process.exit(1);
}

const syllabus = JSON.parse(fs.readFileSync(path.join(root, 'content/syllabus.json'), 'utf8'));
const schemaSource = fs.readFileSync(path.join(root, 'content/schema.js'), 'utf8');
const example = fs.readFileSync(path.join(lessonsDir, '1-1-cycle-requete.json'), 'utf8');
const exampleReact = fs.readFileSync(path.join(lessonsDir, '3-3-usestate.json'), 'utf8');

const all = syllabus.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleOrder: m.order, moduleTitle: m.title })));
const wanted = process.argv.slice(2);
const targets = all.filter((l) => (wanted.length ? wanted.includes(l.id) : !fs.existsSync(path.join(lessonsDir, `${l.id}.json`))));

if (targets.length === 0) {
  console.log('Rien à générer : toutes les leçons demandées existent déjà.');
  process.exit(0);
}

function prompt(lesson) {
  return `Tu écris une leçon pour Web Lab, un site qui apprend le développement web et React à des élèves qui connaissent déjà HTML et CSS.

Leçon à écrire :
- id : ${lesson.id}
- numéro : ${lesson.number}
- module ${lesson.moduleOrder} : ${lesson.moduleTitle}
- titre : ${lesson.title}
- objectif : ${lesson.summary}
- durée : ${lesson.minutes} min

Règles :
- Tout le texte est en français, clair, phrases courtes, tutoiement.
- "diagram" : 3 à 6 nœuds placés sur une grille (col 0-5, row 0-3), des liens entre nœuds, et 5 à 8 étapes.
  Chaque étape active les nœuds et liens concernés ; "direction": "back" quand l'information revient.
  "ms" seulement si des durées ont du sens (réseau), sinon 0. "code" montre le vrai code ou la vraie requête.
  Les labels des nœuds font 22 caractères maximum, les "sub" 32 maximum.
- "practice" : un exercice parmi OrderPuzzle, DataLab, LiveEditor, ReactSandbox (voir le schéma).
  Pour LiveEditor/ReactSandbox, les tests cliquent sur des éléments par id et vérifient le texte affiché.
  Dans ReactSandbox, le composant s'appelle App et useState, useEffect, useRef, useMemo sont déjà disponibles.
- "check" : 3 questions à choix multiple avec une explication courte.
- Le code et les exemples doivent être exacts : un professeur relira, mais ne laisse pas d'erreur.

Schéma Zod à respecter :
${schemaSource}

Exemple de leçon (réseau) :
${example}

Exemple de leçon (React) :
${exampleReact}

Réponds UNIQUEMENT avec le JSON de la leçon, sans texte autour ni bloc de code.`;
}

async function generate(lesson) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({ model: MODEL, max_tokens: 8000, messages: [{ role: 'user', content: prompt(lesson) }] })
  });
  if (!res.ok) throw new Error(`API ${res.status} : ${await res.text()}`);
  const data = await res.json();
  const text = data.content.filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
  const json = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ''));
  return LessonSchema.parse(json);
}

for (const lesson of targets) {
  process.stdout.write(`→ ${lesson.id} … `);
  try {
    const result = await generate(lesson);
    fs.writeFileSync(path.join(lessonsDir, `${lesson.id}.json`), `${JSON.stringify(result, null, 2)}\n`);
    console.log('ok (brouillon à relire)');
  } catch (e) {
    console.log('échec');
    console.error(`   ${e.message}`);
  }
}
