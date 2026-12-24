import { mkdir, writeFile } from 'node:fs/promises'
import { PublicTask } from '../../../shared/phase2/contracts'
import { models } from '../../../shared/models'
import { sceneAdapter } from '../../../server/phase3/access/rules'
import { readProblem, planLesson, projectVisibleStep } from '../../../server/phase3/planner'

const material =
  '从高 12.8 m 的平台以 6 m/s 的速度水平抛出石子，忽略空气阻力，取 g=10 m/s²。求落地时间和水平距离。'
const ctx = {
  questionId: 'demo',
  questionVersion: 1,
  partId: 'demo-1-0',
  subject: '物理',
  material,
  prompt: material,
}
const read = readProblem(ctx)
const match = sceneAdapter(readProblem, models)(ctx)
if (!read || !('problem' in read) || !match || !('plan' in match) || !match.plan || !('kind' in match.plan))
  throw Error('未能核实题目')
const task = PublicTask.parse({
  ...match.plan,
  questionId: ctx.questionId,
  questionVersion: 1,
  partId: ctx.partId,
  taskId: 'sample',
  attemptId: 'practice',
  templateVersion: 1,
})
const plan = await planLesson({
  ctx,
  task,
  models,
  planId: 'demoplan',
  signal: new AbortController().signal,
  ...read,
  lesson: match.rule.explain(task, ctx),
})
async function save(name: string, value: unknown) {
  await writeFile(new URL('./' + name + '.json', import.meta.url), JSON.stringify(value, null, 2) + '\n')
}
await mkdir(new URL('./server-only/', import.meta.url), { recursive: true })
await save('input', ctx)
await save('facts', read.facts)
await save('server-only/private-plan.fixture', plan)
for (const [i, level] of (['predict', 'observe', 'explain'] as const).entries()) {
  await save(level, projectVisibleStep(plan, { level, version: i + 1 }))
}
