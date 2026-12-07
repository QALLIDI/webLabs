// Schéma d'une leçon Web Lab. Utilisé par `npm run validate` et par le générateur.
import { z } from 'zod';

const Node = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(22),
  sub: z.string().max(32).optional(),
  icon: z.enum(['monitor', 'globe', 'split', 'server', 'database', 'code', 'react', 'box', 'cursor', 'clock', 'list', 'user', 'lock']).optional(),
  col: z.number().int().min(0).max(5),
  row: z.number().int().min(0).max(3)
});

const Edge = z.object({ id: z.string().min(1), from: z.string(), to: z.string() });

const Step = z.object({
  title: z.string().min(1),
  text: z.string().min(1),
  ms: z.number().min(0).default(0),
  active: z.array(z.string()),
  edges: z.array(z.string()),
  direction: z.enum(['forward', 'back']).default('forward'),
  code: z.string().optional()
});

const Test = z.object({
  label: z.string(),
  expect: z.string().optional(),
  expectNot: z.string().optional(),
  actions: z.array(z.object({ click: z.string(), times: z.number().int().min(1).max(20).optional() })).optional()
});

const Practice = z.discriminatedUnion('type', [
  z.object({ type: z.literal('OrderPuzzle'), prompt: z.string(), items: z.array(z.string()).min(3).max(9) }),
  z.object({
    type: z.literal('DataLab'),
    prompt: z.string(),
    input: z.object({ label: z.string(), values: z.array(z.any()) }).optional(),
    challenges: z.array(z.object({
      goal: z.string(),
      options: z.array(z.object({ code: z.string(), output: z.any().optional() })).min(2).max(5),
      correct: z.number().int().min(0)
    })).min(1)
  }),
  z.object({ type: z.literal('LiveEditor'), prompt: z.string(), starter: z.string(), tests: z.array(Test).min(1) }),
  z.object({ type: z.literal('ReactSandbox'), prompt: z.string(), starter: z.string(), tests: z.array(Test).min(1) })
]);

const Question = z.object({
  prompt: z.string(),
  options: z.array(z.string()).min(2).max(5),
  correctIndex: z.number().int().min(0),
  explanation: z.string()
});

export const LessonSchema = z
  .object({
    id: z.string().regex(/^[0-9]-[0-9]-[a-z0-9-]+$/),
    module: z.number().int().min(1),
    number: z.string(),
    title: z.string(),
    durationMin: z.number().int().min(1),
    intro: z.string(),
    diagram: z.object({ nodes: z.array(Node).min(2).max(8), edges: z.array(Edge), steps: z.array(Step).min(3).max(10) }),
    practice: Practice,
    check: z.array(Question).min(2).max(4)
  })
  .superRefine((l, ctx) => {
    const nodeIds = new Set(l.diagram.nodes.map((n) => n.id));
    const edgeIds = new Set(l.diagram.edges.map((e) => e.id));
    l.diagram.edges.forEach((e) => {
      if (!nodeIds.has(e.from) || !nodeIds.has(e.to)) ctx.addIssue({ code: 'custom', message: `Lien ${e.id} : nœud inconnu` });
    });
    l.diagram.steps.forEach((s, i) => {
      s.active.forEach((id) => { if (!nodeIds.has(id)) ctx.addIssue({ code: 'custom', message: `Étape ${i + 1} : nœud inconnu ${id}` }); });
      s.edges.forEach((id) => { if (!edgeIds.has(id)) ctx.addIssue({ code: 'custom', message: `Étape ${i + 1} : lien inconnu ${id}` }); });
    });
    l.check.forEach((q, i) => {
      if (q.correctIndex >= q.options.length) ctx.addIssue({ code: 'custom', message: `Question ${i + 1} : correctIndex hors limites` });
    });
    if (l.practice.type === 'DataLab') {
      l.practice.challenges.forEach((c, i) => {
        if (c.correct >= c.options.length) ctx.addIssue({ code: 'custom', message: `Défi ${i + 1} : correct hors limites` });
      });
    }
  });
