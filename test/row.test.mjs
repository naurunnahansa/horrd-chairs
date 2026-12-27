import test from 'node:test'
import assert from 'node:assert/strict'
import { rows } from '../benchmark/row.mjs'

test('each trio is unique, centred and separated by the requested gap', () => {
  const all = rows(4000, 80, 20)
  assert.equal(all.length, 1140)
  const keys = new Set()
  for (const { chairs, endSpaceMm } of all) {
    const sources = chairs.map(c => c.source)
    assert.equal(new Set(sources).size, 3)
    keys.add(sources.sort().join(','))
    let edge = -2000 + endSpaceMm
    for (const c of chairs) {
      assert(Math.abs(c.centerMm - c.widthMm / 2 - edge) < 1e-8)
      edge = c.centerMm + c.widthMm / 2 + 80
    }
    assert(Math.abs(edge - 80 - (2000 - endSpaceMm)) < 1e-8)
  }
  assert.equal(keys.size, all.length)
})

test('published example, inclusive end allowances and exact minimum', () => {
  assert.deepEqual(rows().map(r => r.endSpaceMm), [23.3, 19.1, 6.4])
  assert.equal(rows(1600, 80, 20).length, 1)
  assert.equal(rows(1600, 80, 23.3).length, 1)
  assert.equal(rows(1600, 80, 23.31).length, 0)
  assert.equal(rows(1553.4).length, 1)
  assert.equal(rows(1553.39).length, 0)
  assert.equal(rows(1393.4, 0).length, 1)
  for (const args of [[0], [NaN], [Infinity], [1600, -1], [1600, 80, 0.001]])
    assert.throws(() => rows(...args), RangeError)
})
