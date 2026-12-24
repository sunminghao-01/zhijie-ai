import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ScenePage } from '../../../shared/phase3/contracts'
import { compileCues, evaluateFrame } from '../../../src/phase3/timeline'
import { motionAt } from '../../../shared/models'
const load = (name: string) =>
  ScenePage.parse(JSON.parse(readFileSync(new URL('./' + name + '.json', import.meta.url), 'utf8')))
test('新题从预测停点到局部观察，再到落地并倒回', () => {
  const first = compileCues(load('predict'))
  assert.ok(evaluateFrame(first, 99999).checkpointId)
  assert.equal(evaluateFrame(first, 99999).simulationT, 0)
  const part = compileCues(load('observe'))
  const t = evaluateFrame(part, 99999, 1.6).simulationT
  assert.equal(t, 0.5)
  const given = (id: string) => Number(part.page.facts.find((f) => f.id === id)?.value)
  const mid = motionAt({ h: given('h'), v: given('v'), g: given('g') }, t)
  assert.equal(mid.x, 3)
  assert.equal(mid.s, 1.25)
  const full = compileCues(load('explain'))
  assert.equal(evaluateFrame(full, 99999).simulationT, 1.6)
  const later = evaluateFrame(full, 99999, t)
  assert.equal(later.simulationT, 0.5)
  assert.ok(Math.abs(Number(full.page.facts.find((f) => f.id === 'range')?.value) - 9.6) < 1e-8)
})
