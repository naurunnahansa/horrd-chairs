import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { layout } from '../src/layout.mjs'
import { models } from '../src/models.mjs'
import { scene } from '../src/scene.mjs'

const row = slug => models.find(m => m.slug === slug)
const cafe = row('folding-cafe')
test('the default plan matches the included six-chair scene', () => {
  const plan = layout(cafe)
  assert.deepEqual(plan, JSON.parse(readFileSync(new URL('../sample/cafe.json', import.meta.url))))
  assert.equal(plan.seats.length, 6)
  assert.equal(plan.margin, 60)
  assert.equal(layout(row('cove-walnut')).seats.length, 4)
  assert.equal(layout(cafe, { length: 1479 }).perRow, 2)
  assert.equal(layout(cafe, { length: 1480 }).perRow, 3)
  assert.equal(layout(cafe, { length: 1480, gap: 81 }).perRow, 2)
})
test('the optional ends must fit the table depth', () => {
  assert.equal(layout(cafe, { depth: 440, ends: true }).seats.length, 8)
  assert.equal(layout(cafe, { depth: 439, ends: true }).seats.length, 6)
  assert.equal(layout(row('dune'), { length: 600, depth: 400 }).seats.length, 0)
})
test('malformed settings and mismatched files stop the export', async () => {
  for (const invalid of [{length:599},{gap:1.1},{gap:-1},{offset:NaN},{ends:'yes'},{x:0},{depth:1801}]) {
    assert.throws(() => layout(cafe, invalid))
  }
  await assert.rejects(scene(new Uint8Array(1), cafe, {}), /size/)
  await assert.rejects(scene(new Uint8Array(cafe.bytes), cafe, {}), /changed/)
})
test('twenty models give centred rows, correct yaw and non-overlapping footprints', () => {
  assert.equal(models.length, 20)
  assert.equal(new Set(models.map(m => m.slug)).size, 20)
  const epsilon = 0.0001
  for (const model of models) {
    const [w, d] = model.dimensionsMm
    for (const length of [600,1600,2400,4200]) for (const depth of [400,850,1800])
    for (const gap of [0,80,500]) for (const offset of [0,50,600]) for (const ends of [true,false]) {
      const p = layout(model, { length, depth, gap, offset, ends })
      assert(p.used <= length + epsilon)
      assert((p.perRow + 1) * w + p.perRow * gap > length - epsilon)
      assert.equal(p.seats.length, 2 * p.perRow + (ends && w <= depth ? 2 : 0))
      const rects = [[0, 0, length, depth]]
      for (const {x,y,yaw} of p.seats) {
        const side = Math.abs(yaw) === 90
        const dx = side ? d : w, dy = side ? w : d
        assert(Math.abs(x) + dx / 2 <= p.size[0] / 2 + epsilon)
        assert(Math.abs(y) + dy / 2 <= p.size[1] / 2 + epsilon)
        if (side) {
          assert.equal(yaw, x < 0 ? 90 : -90)
          assert(Math.abs(Math.abs(x) - (length + d) / 2 - offset) < epsilon)
        } else {
          assert.equal(yaw, y > 0 ? 0 : 180)
          assert(Math.abs(Math.abs(y) - (depth + d) / 2 - offset) < epsilon)
        }
        for (const [a,b,u,v] of rects) {
          assert(Math.abs(x-a) >= (dx+u) / 2 - epsilon || Math.abs(y-b) >= (dy+v) / 2 - epsilon)
        }
        rects.push([x,y,dx,dy])
      }
    }
  }
})
