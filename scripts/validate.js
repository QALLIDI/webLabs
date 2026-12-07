// Vérifie toutes les leçons : format, cohérence avec le programme. Utilisé en CI.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LessonSchema } from '../content/schema.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const syllabus = JSON.parse(fs.readFileSync(path.join(root, 'content/syllabus.json'), 'utf8'));
const known = new Set(syllabus.modules.flatMap((m) => m.lessons.map((l) => l.id)));
const dir = path.join(root, 'content/lessons');
let errors = 0;

for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  const result = LessonSchema.safeParse(data);
  if (!result.success) {
    errors++;
    console.error(`✗ ${file}`);
    for (const issue of result.error.issues) console.error(`   ${issue.path.join('.')} : ${issue.message}`);
    continue;
  }
  if (`${data.id}.json` !== file) { errors++; console.error(`✗ ${file} : le nom du fichier doit être ${data.id}.json`); continue; }
  if (!known.has(data.id)) { errors++; console.error(`✗ ${file} : id absent de content/syllabus.json`); continue; }
  console.log(`✓ ${file}`);
}

if (errors) {
  console.error(`\n${errors} leçon(s) invalide(s).`);
  process.exit(1);
}
console.log('\nToutes les leçons sont valides.');
