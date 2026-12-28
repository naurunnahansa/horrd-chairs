import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { models } from '../src/models.mjs'
import { layout } from '../src/layout.mjs'

const text = readFileSync(new URL('../docs/six-chairs.md', import.meta.url), 'utf8')
const dining = models.filter(m => m.category === 'Dining')

function readPlan(href) {
  const url = new URL(href)
  assert.equal(url.origin + url.pathname, 'https://horrd.com/packs/cc0-chairs/planner/')
  const { chair, length, depth, gap, offset, ends } = Object.fromEntries(new URLSearchParams(url.hash.slice(1)))
  const model = dining.find(m => m.slug === chair)
  assert.ok(model)
  assert.match(ends, /^(true|false)$/)
  const plan = layout(model, { length: +length, depth: +depth, gap: +gap, offset: +offset, ends: ends === 'true' })
  assert.equal(plan.seats.length, 6)
  return { model, plan }
}

test('the six linked layouts reproduce the comparison table', () => {
  const seen = new Set()
  for (const line of text.split('\n').filter(line => line.startsWith('| ['))) {
    const [, name, href] = line.match(/\[([^\]]+)\]\(([^)]+)\)/)
    const { model, plan } = readPlan(href)
    assert.equal(name, model.name)
    assert.equal(plan.settings.length, 1600)
    assert.deepEqual(line.split('|').slice(2, -1).map(s => s.trim()), [
      String(model.dimensionsMm[0]), String(plan.perRow), plan.hasEnds ? '2' : '0',
      plan.size.join(' × '), (6 * model.triangles).toLocaleString('en-US')
    ])
    seen.add(model.slug)
  }
  assert.deepEqual(seen, new Set(dining.map(m => m.slug)))
})

test('the longer blue shell layout is the first whole millimetre that fits', () => {
  const { model, plan } = readPlan(text.match(/\[Open the longer table[^\]]*\]\(([^)]+)\)/)[1])
  assert.equal(model.slug, 'blue-shell')
  assert.equal(plan.hasEnds, false)
  assert.equal(plan.margin, 0.4)
  assert.equal(layout(model, { ...plan.settings, length: plan.settings.length - 1 }).perRow, 2)
})

test('six-seat triangle budget and the four-seat alternative match both planner links', () => {
  const section = text.split('## Can six chairs stay under')[1].split('## Use the models')[0]
  const plans = Array.from(section.matchAll(/\[Six [^\]]+\]\(([^)]+)\)/g), m => readPlan(m[1]))
  const [cafe, cove] = plans
  assert.deepEqual(plans.map(x => x.model.slug), ['folding-cafe', 'cove-walnut'])
  assert.deepEqual(cafe.plan.size, [1500, 2007.28])
  assert.deepEqual(cove.plan.size, [2601.76, 1951.76])
  assert.equal(cove.plan.hasEnds, true)
  const wider = layout(cafe.model, { ...cafe.plan.settings, gap: 100 })
  assert.equal(wider.seats.length, 4)
  assert.equal(3 * cafe.model.dimensionsMm[0] + 200, 1520)
  const counts = [...plans, { model: cafe.model, plan: wider }].map(x => x.model.triangles * x.plan.seats.length)
  assert.deepEqual(counts, [341208, 228768, 227472])
  for (const n of [...counts, 2700 - cove.plan.size[0]]) assert.ok(section.includes(n.toLocaleString('en-US')))
})
