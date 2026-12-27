import { test } from 'node:test'
import assert from 'node:assert/strict'
import { patio } from '../benchmark/patio.mjs'

test('four seats under 30 MB and 450k triangles', () => {
  const rows = patio()
  assert.equal(rows.length, 6)
  assert.deepEqual(rows.filter(r => r.fits), [
    { chair: 'folding-cafe', bytes: 15240628, triangles: 446008, fits: true }
  ])
  const cove = rows.find(r => r.chair === 'cove-walnut')
  assert.deepEqual(cove, { chair: 'cove-walnut', bytes: 32870504, triangles: 371048, fits: false })
  const two = patio(2, 33, 300000).find(r => r.chair === cove.chair)
  assert.equal(two.bytes, cove.bytes)
  assert.equal(cove.triangles - two.triangles, 76256)
  assert.equal(two.fits, true)
})

test('limits are inclusive, use exact bytes and reject invalid input', () => {
  const fits = (mb, triangles) => patio(4, mb, triangles).some(r => r.fits)
  assert(fits(15.240628, 446008))
  assert(!fits(15.240627, 446008))
  assert(!fits(15.240628, 446007))
  for (const args of [[0], [2.5], [4, NaN], [4, 30, -1]]) assert.throws(() => patio(...args), RangeError)
})
