// Compare the six dining models without downloading any geometry.
import { pathToFileURL } from 'node:url'
import { models } from './src/models.mjs'
import { layout } from './src/layout.mjs'

export function compare(width, depth, budget, length = 1249, tableDepth = 820) {
  if (![width, depth, budget].every(n => Number.isSafeInteger(n) && n > 0)) {
    throw RangeError('Use positive whole millimetres and a positive chair triangle budget.')
  }
  const options = []
  for (const chair of models.filter(m => m.category === 'Dining')) {
    for (const ends of [false, true]) {
      const plan = layout(chair, { length, depth: tableDepth, gap: 80, offset: 50, ends })
      const [x, y] = plan.size
      const seats = plan.seats.length
      const triangles = seats * chair.triangles
      if (!seats || triangles > budget || ends !== plan.hasEnds) continue
      const rotate = x > width || y > depth
      if (rotate && (y > width || x > depth)) continue
      const params = new URLSearchParams({ chair: chair.slug, ...plan.settings })
      options.push({
        chair: chair.slug, seats, triangles, rotate,
        footprint: rotate ? [y, x] : [x, y],
        planner: 'https://horrd.com/packs/cc0-chairs/planner/#' + params
      })
    }
  }
  return options.sort((a, b) => b.seats - a.seats || a.triangles - b.triangles)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const args = process.argv.slice(2).map(Number)
    if (![3, 5].includes(args.length)) {
      throw Error('Run node compare.mjs WIDTH DEPTH CHAIR_TRIANGLES [TABLE_LENGTH TABLE_DEPTH]')
    }
    console.log(JSON.stringify(compare(...args), null, 2))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
