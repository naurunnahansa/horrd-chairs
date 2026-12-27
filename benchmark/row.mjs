// One centred row, three different designs, no rotations or end seats.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const { models } = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url)))
// Use hundredths of a millimetre so exact fits survive addition and comparison.
function units(mm) {
  const ticks = Math.round(mm * 100)
  if (!Number.isFinite(mm) || mm < 0 || mm > 1e6 || ticks / 100 !== mm)
    throw RangeError('Use 0 to 1,000,000 mm with at most two decimal places.')
  return ticks
}

export function rows(edgeMm = 1600, gapMm = 80, marginMm = 0) {
  const length = units(edgeMm), gap = units(gapMm), margin = units(marginMm)
  if (!length) throw RangeError('Provide a positive edge length.')
  const results = []
  for (const [i, first] of models.entries()) {
    for (let j = i + 1; j < models.length; j++) {
      for (let k = j + 1; k < models.length; k++) {
        const group = [first, models[j], models[k]]
        const widths = group.map(m => units(m.dimensionsMm[0]))
        const span = widths.reduce((a, b) => a + b, 2 * gap)
        if (span + 2 * margin > length) continue
        let left = -span / 2
        const chairs = group.map((model, index) => {
          const width = widths[index]
          const centerMm = (left + width / 2) / 100
          left += width + gap
          return { name: model.name, centerMm, widthMm: width / 100, source: model.source }
        })
        results.push({ spanMm: span / 100, endSpaceMm: (length - span) / 200, chairs })
      }
    }
  }
  return results.sort((a, b) => a.spanMm - b.spanMm)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(rows(...process.argv.slice(2).map(Number)), null, 2))
