// Individual catalog GLBs, revision 04e9f2b4. The table and background are excluded.
import { pathToFileURL } from 'node:url'
import { models } from '../src/models.mjs'

const props = [
  { id: 'universal-home-361-collection9-cc0', count: 1, bytes: 5174188, triangles: 51304 },
  { id: 'universal-home-955-collection38-cc0', count: 2, bytes: 6833064, triangles: 83616 }
]

export function patio(seats = 4, maxMB = 30, maxTriangles = 450000) {
  if (!Number.isSafeInteger(seats) || seats < 1 || seats > 10000 ||
      !Number.isFinite(maxMB) || maxMB <= 0 || !Number.isSafeInteger(maxTriangles) || maxTriangles <= 0) {
    throw RangeError('Use 1–10000 whole seats, positive decimal MB and a positive whole triangle limit.')
  }
  const fixedBytes = props.reduce((n, p) => n + p.bytes, 0)
  const fixedTriangles = props.reduce((n, p) => n + p.count * p.triangles, 0)
  return models.filter(m => m.category === 'Dining').map(m => {
    const bytes = fixedBytes + m.bytes
    const triangles = fixedTriangles + seats * m.triangles
    return { chair: m.slug, bytes, triangles, fits: bytes <= maxMB * 1e6 && triangles <= maxTriangles }
  }).sort((a, b) => a.bytes - b.bytes)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2)
  if (args.length > 3) throw Error('Usage: node benchmark/patio.mjs [seats] [MB] [triangles]')
  console.table(patio(...args.map(Number)))
}
