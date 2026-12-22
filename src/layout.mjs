// Dimensions and coordinates in millimetres. Positive X goes right, positive Y goes up on the plan.
export const ranges = { length: [600, 4200], depth: [400, 1800], gap: [0, 500], offset: [0, 600] }
export const defaults = { length: 1600, depth: 850, gap: 80, offset: 50, ends: false }

export function layout(model, settings = {}) {
  const spec = { ...defaults, ...settings }
  if (Object.keys(spec).some(key => !Object.hasOwn(defaults, key))) throw Error('Unknown table setting')
  for (const [field, [min, max]] of Object.entries(ranges)) {
    if (!Number.isInteger(spec[field]) || spec[field] < min || spec[field] > max) {
      throw RangeError('Enter a whole number between ' + min + ' and ' + max + ' mm for ' + field + '.')
    }
  }
  if (typeof spec.ends !== 'boolean') throw TypeError('Select end seats on or off.')
  const { length, depth, gap, offset, ends } = spec
  const [w, d] = model.dimensionsMm
  if (![w, d].every(v => Number.isFinite(v) && v > 100 && v < 3000)) throw Error('Invalid chair bounds')
  const round = x => Math.round(x * 10000) / 10000
  const perRow = Math.floor((length + gap + 1e-7) / (w + gap))
  const used = perRow ? round(perRow * w + (perRow - 1) * gap) : 0
  const hasEnds = ends && w <= depth
  const seats = []
  const add = (x, y, yaw) => seats.push({ x: round(x), y: round(y), yaw })
  for (const sign of [1, -1]) {
    for (let i = 0; i < perRow; i++) {
      add((i - (perRow - 1) / 2) * (w + gap), sign * ((depth + d) / 2 + offset), sign > 0 ? 0 : 180)
    }
  }
  if (hasEnds) {
    add(-(length + d) / 2 - offset, 0, 90)
    add((length + d) / 2 + offset, 0, -90)
  }
  return {
    version: 1, chair: model.slug, settings: spec,
    perRow, used, margin: round((length - used) / 2), hasEnds,
    size: [round(length + (hasEnds ? 2 * (d + offset) : 0)), round(depth + (perRow ? 2 * (d + offset) : 0))],
    coordinates: 'Millimetres, table centred at (0,0), +X right, +Y up. Yaw in degrees counterclockwise from facing down.',
    seats
  }
}
