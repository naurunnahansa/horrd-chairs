import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
const chairs = JSON.parse(read('manifest.json')).models
const section = read('README.md').split('## Which office chair')[1].split('\n## ')[0]

// Desk depth and triangle count from Horrd's desk setup manifest, revision fb12cf63.
const desks = [['539-collection17', 618, 49396], ['535-collection17', 736, 31868]]

test('office table reproduces all four pairs and links their sources', () => {
  const rows = section.split('\n').filter(line => /^\| (Campaign|Standing|\[Standing)/.test(line))
  assert.equal(rows.length, 4)
  let i = 0
  for (const [id, depth, triangles] of desks) {
    assert.ok(section.includes('https://horrd.com/asset/universal-home-' + id + '-cc0'))
    for (const slug of ['pivot', 'oak-kneeling']) {
      const chair = chairs.find(m => m.slug === slug)
      assert.ok(section.includes(chair.source))
      const total = depth + 50 + Math.round(chair.dimensionsMm[1])
      const values = rows[i++].split('|').slice(3, 6).map(cell =>
        Number(cell.replaceAll(',', '').replace('−', '-').replace('mm', '').trim()))
      assert.deepEqual(values, [total, 1360 - total, triangles + chair.triangles])
    }
  }
})
