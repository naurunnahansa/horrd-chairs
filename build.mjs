// Run with Node.js 22 or newer. Only local files are read and no output is overwritten.
import { readFileSync, writeFileSync, statSync } from 'node:fs'
import { extname } from 'node:path'
import { models } from './src/models.mjs'
import { scene } from './src/scene.mjs'

try {
  const [planPath, modelPath, out] = process.argv.slice(2)
  if (process.argv.length !== 5 || extname(out).toLowerCase() !== '.glb') {
    throw Error('Run node build.mjs LAYOUT.json MODEL.glb OUTPUT.glb')
  }
  if (!statSync(planPath).isFile() || statSync(planPath).size > 32768) throw Error('Use a saved layout JSON file.')
  const plan = JSON.parse(readFileSync(planPath, 'utf8'))
  const model = models.find(m => m.slug === plan.chair)
  if (plan.version !== 1 || !model || !plan.settings || typeof plan.settings !== 'object' || Array.isArray(plan.settings)) {
    throw Error('Use version 1 with a known chair slug and a settings object.')
  }
  const src = statSync(modelPath)
  if (!src.isFile() || src.size !== model.bytes) throw Error('Expected ' + model.file + ' from the chair pack.')
  const bytes = await scene(readFileSync(modelPath), model, plan.settings)
  writeFileSync(out, bytes, { flag: 'wx' })
  console.log('Saved ' + out + ' (' + bytes.length + ' bytes)')
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
