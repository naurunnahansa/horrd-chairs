// Compose a self-contained static GLB from one of the measured chairs in manifest.json.
// Geometry and textures are shared across seats. Only transform nodes are copied.
import { harbourTangents } from './harbour.mjs'
import { layout } from './layout.mjs'

function check(ok, message = 'Unexpected model format. Use the GLB from Horrd Chairs 1.0.0.') {
  if (!ok) throw Error(message)
}
async function hash(bytes) {
  const digest = new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', bytes))
  return Array.from(digest, b => b.toString(16).padStart(2, '0')).join('')
}

async function reviewedBytes(input, model) {
  check(input instanceof Uint8Array && input.length === model.bytes, 'The GLB size does not match this chair.')
  const bytes = new Uint8Array(input)
  const digest = await hash(bytes)
  if (digest === model.sha256) return bytes
  check(digest === model.originalSha256 && model.slug === 'harbour', 'The model has changed. Use Horrd Chairs 1.0.0.')
  const view = new DataView(bytes.buffer)
  for (const [index, replacement] of harbourTangents) {
    check(view.getFloat32(index, true) === 0)
    view.setUint32(index, replacement, true)
  }
  check(await hash(bytes) === model.sha256)
  return bytes
}

function unpack(bytes) {
  const view = new DataView(bytes.buffer)
  const u32 = i => view.getUint32(i, true)
  check(u32(0) === 0x46546c67 && u32(4) === 2 && u32(8) === bytes.length && u32(16) === 0x4e4f534a)
  const offset = 20 + u32(12)
  check(u32(offset + 4) === 0x004e4942 && offset + 8 + u32(offset) === bytes.length)
  const doc = JSON.parse(new TextDecoder().decode(bytes.subarray(20, offset)))
  check(doc.buffers.length === 1 && !doc.buffers[0].uri && !doc.images.some(i => i.uri))
  check(!doc.skins && !doc.animations && doc.scenes.length === 1 && doc.scene === 0)
  check(doc.nodes.every(node => !node.children && Number.isInteger(node.mesh)))
  check(doc.scenes[0].nodes.length === doc.nodes.length && doc.scenes[0].nodes.every((id, i) => id === i))
  return { doc, bin: bytes.subarray(offset + 8) }
}

// One unit cube with distinct face normals, scaled into a top and four legs.
function cube() {
  const pos = [], normals = []
  for (let axis = 0; axis < 3; axis++) for (const sign of [-1, 1]) {
    const n = [0, 0, 0]
    n[axis] = sign
    for (const [a, b] of [[-1,-1], [1,-1], [1,1], [-1,-1], [1,1], [-1,1]]) {
      const xyz = [...n]
      xyz[(axis + 1) % 3] = a * sign
      xyz[(axis + 2) % 3] = b
      pos.push(...xyz.map(v => v * 0.5))
      normals.push(...n)
    }
  }
  const bytes = new Uint8Array((pos.length + normals.length) * 4)
  const view = new DataView(bytes.buffer)
  ;[...pos, ...normals].forEach((v, i) => view.setFloat32(i * 4, v, true))
  return bytes
}

function tableMesh(doc, start) {
  function attr(offset, bounds = {}) {
    const bufferView = doc.bufferViews.push({ buffer: 0, byteOffset: start + offset, byteLength: 432, target: 34962 }) - 1
    return doc.accessors.push({ bufferView, componentType: 5126, count: 36, type: 'VEC3', ...bounds }) - 1
  }
  const material = doc.materials.push({
    name: 'Pale maple', pbrMetallicRoughness: { baseColorFactor: [0.70, 0.48, 0.27, 1], metallicFactor: 0, roughnessFactor: 0.64 }
  }) - 1
  const attributes = {
    POSITION: attr(0, { min: [-0.5, -0.5, -0.5], max: [0.5, 0.5, 0.5] }),
    NORMAL: attr(432)
  }
  return doc.meshes.push({ name: 'Table block', primitives: [{ attributes, material }] }) - 1
}

function pack(doc, bin, table) {
  doc.buffers[0].byteLength = bin.length + table.length
  const encoded = new TextEncoder().encode(JSON.stringify(doc))
  const size = (encoded.length + 3) & ~3
  const bytes = new Uint8Array(28 + size + bin.length + table.length)
  const view = new DataView(bytes.buffer)
  const word = (p, n) => view.setUint32(p, n, true)
  word(0, 0x46546c67)
  word(4, 2)
  word(8, bytes.length)
  word(12, size)
  word(16, 0x4e4f534a)
  bytes.fill(32, 20, 20 + size)
  bytes.set(encoded, 20)
  word(20 + size, bin.length + table.length)
  word(24 + size, 0x004e4942)
  bytes.set(bin, 28 + size)
  bytes.set(table, 28 + size + bin.length)
  return bytes
}

export async function scene(input, model, settings) {
  const plan = layout(model, settings)
  check(plan.seats.length, 'No chairs fit. Increase a table dimension or choose another chair.')
  const { doc, bin } = unpack(await reviewedBytes(input, model))
  const mesh = tableMesh(doc, bin.length)
  const parts = doc.nodes
  doc.nodes = []
  const node = value => doc.nodes.push(value) - 1
  const { length, depth } = plan.settings
  const l = length / 1000, d = depth / 1000
  const pieces = [node({ name: 'Top', mesh, scale: [l, 0.04, d], translation: [0, 0.73, 0] })]
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    pieces.push(node({ name: 'Leg ' + pieces.length, mesh, scale: [0.055, 0.71, 0.055],
      translation: [sx * (l / 2 - 0.085), 0.355, sz * (d / 2 - 0.085)] }))
  }
  const roots = [node({ name: 'Table', children: pieces })]
  const [cx, cy, cz] = model.anchorMm
  plan.seats.forEach(({ x, y, yaw }, i) => {
    const pivot = node({ name: 'Footprint centre ' + (i + 1), children: parts.map(node),
      translation: [-cx / 1000, -cz / 1000, cy / 1000] })
    const half = yaw * Math.PI / 360
    roots.push(node({
      name: model.name + ' ' + (i + 1), children: [pivot],
      translation: [x / 1000, 0, -y / 1000],
      rotation: [0, Math.sin(half), 0, Math.cos(half)]
    }))
  })
  doc.asset.generator = 'Horrd Chairs 1.0.0'
  doc.asset.copyright = 'CC0 1.0 Universal'
  doc.scenes = [{ name: 'Table and ' + plan.seats.length + ' chairs', nodes: roots,
    extras: { source: model.source, license: 'CC0-1.0', tableMm: plan.settings } }]
  return pack(doc, bin, cube())
}
