import { layout, defaults, ranges } from './layout.mjs'
import { scene } from './scene.mjs'
import { models } from './models.mjs'

const el = id => document.getElementById(id)
const form = el('controls'), picker = el('model'), build = el('build')
const svg = el('drawing'), number = n => new Intl.NumberFormat('en-US', {maximumFractionDigits: 1}).format(n)
const mb = n => (n / 1e6).toFixed(1) + ' MB'
const say = message => el('message').textContent = message
const cached = new Map()
let generation = 0, active, busy = false

function node(tag, attrs, text) {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [key, value] of Object.entries(attrs)) n.setAttribute(key, value)
  if (text) n.textContent = text
  svg.append(n)
  return n
}
function draw(model, plan) {
  const { length: l, depth: d } = plan.settings
  const [w, h] = plan.size
  const pad = Math.max(w, h) * .065
  svg.replaceChildren()
  svg.setAttribute('viewBox', [-w / 2 - pad, -h / 2 - pad, w + 2 * pad, h + 2 * pad].join(' '))
  svg.setAttribute('aria-label', plan.seats.length + ' chairs around a ' + l + ' by ' + d + ' mm table')
  node('rect', { x: -l/2, y: -d/2, width: l, height: d, rx: 14, fill: '#e2c098', stroke: '#ae8058', 'stroke-width': 6 })
  const style = { 'text-anchor': 'middle', fill: '#4a3422', 'font-weight': 600 }
  const size = Math.min(105, l / 8.1, d / 3)
  node('text', {...style, 'font-size': size, y: size * .15 }, l + ' × ' + d)
  node('text', {...style, 'font-size': size * .55, y: size * .96 }, 'mm')
  const side = model.planSideMm
  for (const seat of plan.seats) {
    node('image', { href: './plans/' + model.slug + '.webp', width: side, height: side, x: -side / 2, y: -side / 2,
      transform: 'translate(' + seat.x + ' ' + -seat.y + ') rotate(' + -seat.yaw + ')' })
  }
}
function clearLink(link) {
  if (link.protocol === 'blob:') URL.revokeObjectURL(link.href)
  link.removeAttribute('href')
}
function saveLink(link, bytes, type, filename) {
  clearLink(link)
  link.href = URL.createObjectURL(new Blob([bytes], { type }))
  link.download = filename
}
function settings() {
  return { ...Object.fromEntries(Object.keys(ranges).map(k => [k, el(k).valueAsNumber])), ends: el('ends').checked }
}
function update() {
  generation++
  active = undefined
  say('')
  const model = models.find(m => m.slug === picker.value)
  const [width, depth, height] = model.dimensionsMm
  el('chair-size').textContent = [width, depth, height].map(number).join(' × ') + ' mm'
  el('detail').href = model.source
  clearLink(el('save'))
  clearLink(el('json'))
  el('json').setAttribute('aria-disabled','true')
  el('save').hidden = true
  el('share').disabled = true
  build.hidden = false
  build.disabled = true
  build.textContent = busy ? 'Building…' : 'Build GLB · ' + mb(model.bytes)
  let plan
  try {
    plan = layout(model, settings())
  } catch (error) {
    svg.replaceChildren()
    svg.setAttribute('aria-label', 'Enter valid table measurements to see the plan.')
    for (const id of ['total','span','sides']) el(id).textContent = '—'
    el('notice').textContent = error.message
    return
  }
  draw(model, plan)
  el('total').textContent = plan.seats.length
  el('sides').textContent = plan.perRow
  el('span').textContent = plan.size.map(number).join(' × ')
  const tips = []
  if (plan.perRow) tips.push('Each row uses ' + number(plan.used) + ' mm with ' + number(plan.margin) + ' mm left at either end.')
  else tips.push('This chair is wider than the table length. Try a longer table or a narrower chair.')
  if (plan.settings.ends && !plan.hasEnds) tips.push('End chairs need a table depth of at least ' + Math.ceil(width) + ' mm.')
  el('notice').textContent = tips.join(' ')
  active = { model, plan }
  el('share').disabled = false
  build.disabled = busy || plan.seats.length === 0
  if (plan.seats.length) {
    saveLink(el('json'), JSON.stringify(plan, null, 2) + '\n', 'application/json', model.slug + '-layout.json')
    el('json').removeAttribute('aria-disabled')
  }
  el('hint').textContent = cached.has(model.slug)
    ? 'This model is loaded. Rebuilding uses the same file while it remains in memory.'
    : 'The preview is free. Building loads one chair from your daily allowance, regardless of the seat count.'
}
function restore() {
  const params = new URLSearchParams(location.hash.slice(1))
  picker.value = models.some(m => m.slug === params.get('chair')) ? params.get('chair') : 'folding-cafe'
  for (const [key,[min,max]] of Object.entries(ranges)) {
    const v = params.has(key) ? Number(params.get(key)) : NaN
    el(key).value = Number.isInteger(v) && v >= min && v <= max ? v : defaults[key]
  }
  el('ends').checked = params.get('ends') === 'true'
  update()
}
async function share() {
  if (!active) return
  const url = new URL(location.href)
  url.search = ''
  url.hash = new URLSearchParams({ chair: active.model.slug, ...active.plan.settings }).toString()
  history.replaceState(null, '', url.href)
  try {
    await navigator.clipboard.writeText(url.href)
    say('Layout link copied.')
  } catch {
    say('The layout is in the address bar. Copy the address to share it.')
  }
}
async function loadChair(model) {
  if (cached.has(model.slug)) return cached.get(model.slug)
  const quota = await fetch('/v1/quota', { cache: 'no-store' })
  if (!quota.ok) throw Error('The download allowance is unavailable. Please try again later.')
  const { remaining } = await quota.json()
  if (!Number.isInteger(remaining)) throw Error('The download allowance is unavailable. Please try again later.')
  if (remaining < 1) throw Error('Today’s download allowance is used up. It resets at 00:00 UTC. The offline example still works.')
  const response = await fetch(model.url, { cache: 'no-store' })
  if (response.status === 429) throw Error('Download limit reached. Try the offline example or wait until 00:00 UTC.')
  if (!response.ok) throw Error('Could not load the model. Try its individual page or the offline example.')
  return new Uint8Array(await response.arrayBuffer())
}
async function generate() {
  if (busy || !active || !active.plan.seats.length) return
  const { model, plan } = active
  const version = generation
  busy = true
  build.disabled = true
  build.textContent = 'Building…'
  say('Preparing ' + model.name + '…')
  try {
    const bytes = await loadChair(model)
    const result = await scene(bytes, model, plan.settings)
    if (cached.size >= 3 && !cached.has(model.slug)) cached.delete(cached.keys().next().value)
    cached.set(model.slug, bytes)
    if (version !== generation) return
    saveLink(el('save'), result, 'model/gltf-binary', 'horrd-' + model.slug + '-' + plan.seats.length + '.glb')
    el('save').textContent = 'Save GLB · ' + mb(result.length)
    build.hidden = true
    el('save').hidden = false
    el('save').focus({preventScroll:true})
    say('Ready to save. The GLB includes the table and all ' + plan.seats.length + ' chairs.')
    el('hint').textContent = 'You can change the table size or gaps and rebuild with the same model in memory.'
  } catch (error) {
    say(error instanceof TypeError ? 'Could not reach the download service. Check the connection or use the offline example.' : error.message)
    build.textContent = 'Build GLB · ' + mb(model.bytes)
  } finally {
    busy = false
    if (version !== generation) update()
    else build.disabled = false
  }
}
for (const category of new Set(models.map(m => m.category))) {
  const group = document.createElement('optgroup')
  group.label = category
  for (const m of models.filter(row => row.category === category)) {
    group.append(new Option(m.name, m.slug, m.slug === 'folding-cafe'))
  }
  picker.append(group)
}
form.addEventListener('submit', event => event.preventDefault())
form.addEventListener('input', () => {
  if (location.hash) history.replaceState(null, '', location.pathname + location.search)
  update()
})
form.addEventListener('reset', event => {
  event.preventDefault()
  history.replaceState(null, '', location.pathname + location.search)
  restore()
})
el('share').addEventListener('click', share)
build.addEventListener('click', generate)
window.addEventListener('hashchange', restore)
restore()
el('tool').hidden = false
el('load').hidden = true
