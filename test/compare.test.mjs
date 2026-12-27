import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compare } from '../compare.mjs'

test('drop-leaf example matches the two published six-seat plans', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8')
  const plans = compare(2400, 2000, 500000).filter(p => p.seats === 6)
  assert.deepEqual(plans.map(p => [p.chair, p.triangles, ...p.footprint]), [
    ['cove-walnut', 228768, 2350.76, 1921.76],
    ['windsor', 450240, 2317.26, 1888.26]
  ])
  for (const p of plans) assert.ok(readme.includes(p.planner))
})

test('rotation, alternate tables and exact budget limits', () => {
  const [best] = compare(1922, 2351, 228768)
  assert.equal(best.rotate, true)
  assert.deepEqual(best.footprint, [1921.76, 2350.76])
  assert.equal(compare(1922, 2351, 228767)[0].seats, 4)
  assert.equal(compare(1922, 2350, 228768)[0].seats, 4)
  assert.deepEqual(compare(100, 100, 500000), [])
  assert.throws(() => compare(-1, 2000, 500000))
  assert.throws(() => compare(2400, 2000, 500000, 599, 900))
  const cafe = compare(1600, 2100, 341208, 1600, 850).find(p => p.chair === 'folding-cafe')
  assert.equal(cafe.seats, 6)
  assert.match(cafe.planner, /length=1600&depth=850.*ends=false/)
})
