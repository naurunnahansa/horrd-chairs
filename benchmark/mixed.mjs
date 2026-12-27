// Compare the individual GLBs in the release manifest without downloading meshes.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const { models } = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url)))
const groups = [...new Set(models.map(m => m.category))].map(c => models.filter(m => m.category === c))

export function mixed(maxMB = 30, maxTriangles = 250000) {
  if (!Number.isFinite(maxMB) || maxMB <= 0 || !Number.isSafeInteger(maxTriangles) || maxTriangles <= 0)
    throw RangeError('Provide positive decimal MB and a positive whole triangle count.')
  const sets = groups.reduce((sets, group) => sets.flatMap(set => group.map(m => [...set, m])), [[]])
  return sets.map(set => ({
    chairs: set.map(m => m.slug),
    bytes: set.reduce((n, m) => n + m.bytes, 0),
    triangles: set.reduce((n, m) => n + m.triangles, 0)
  })).filter(s => s.bytes <= maxMB * 1e6 && s.triangles <= maxTriangles)
    .sort((a, b) => a.bytes - b.bytes || a.triangles - b.triangles)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(mixed(...process.argv.slice(2).map(Number)), null, 2))
