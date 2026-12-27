import test from 'node:test'
import assert from 'node:assert/strict'
import { mixed } from '../benchmark/mixed.mjs'

test('one model from each of four groups gives 432 distinct choices', () => {
  const all = mixed(100, 1000000)
  assert.equal(new Set(all.map(s => s.chairs.join(','))).size, 432)
  assert.equal(all.length, 432)
  assert.equal(all[0].bytes, 24227560)
  assert.equal(all[0].triangles, 289786)
  assert.equal(Math.min(...all.map(s => s.triangles)), 194428)
})
test('four-chair example and inclusive boundaries', () => {
  const example = [{ chairs: ['folding-cafe','oak-kneeling','petal','larkspur'], bytes: 28532248, triangles: 225322 }]
  assert.deepEqual(mixed(), example)
  assert.deepEqual(mixed(28.532248, 225322), example)
  assert.deepEqual(mixed(28.532247, 225322), [])
  assert.deepEqual(mixed(30, 225321), [])
  for (const args of [[0,1],[NaN,1],[30,-1],[30,0.1]]) assert.throws(() => mixed(...args), RangeError)
})
