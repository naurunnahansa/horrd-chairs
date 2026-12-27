# Horrd Chairs

Arrange 20 CC0 chair designs around a table and export a self-contained glTF 2.0 scene. The layout engine and GLB writer run in a browser or in Node.js, with no package dependencies.

[Try the layout planner](https://horrd.com/packs/cc0-chairs/planner/) · [Download all 20 chairs](https://github.com/naurunnahansa/horrd-chairs/releases/tag/v1.0.0) · [Individual Blender sources](https://horrd.com/packs/cc0-chairs/)

![Blender render of six red folding café chairs and the example table](docs/cafe.jpg)

## Start with the example

Import [sample/cafe.glb](sample/cafe.glb) into Blender using File → Import → glTF 2.0. Leave scale at 1. You can also load it directly with Three.js GLTFLoader. The scene uses metres, a 750 mm table height and shared chair meshes and textures.

The [example plan](sample/cafe.json) places three folding chairs on each long side. Each chair is 440 mm wide. With two 80 mm gaps, one row uses 1,480 mm of a 1,600 mm edge, leaving 60 mm at either end. Each chair stays 50 mm outside the tabletop footprint.

[Compare all six dining chair designs at the same table](docs/six-chairs.md). See which fit three per side, how much room end seats add and how many triangles each layout uses.

## Can three different chairs fit along a 1.6 m table?

With 80 mm between chairs and at least 20 mm left at each end, **one combination** of the 20 designs fits. For a centred row in Blender or Three.js, take the middle of the table edge as X = 0 and place the centres of the chair footprints at these positions.

| Chair | Width (mm) | Centre X (mm) |
| --- | ---: | ---: |
| [Cane cantilever](https://horrd.com/asset/universal-s08-cane-cc0) | 464 | −544.7 |
| [Blue shell dining](https://horrd.com/asset/universal-home-516-collection16-cc0) | 489.4 | 12 |
| [Folding café](https://horrd.com/asset/universal-home-502-collection16-cc0) | 440 | 556.7 |

The chairs and gaps span 1,553.4 mm, leaving 23.3 mm per end. With no minimum end space, two more combinations fit. Both use the [canvas director’s chair](https://horrd.com/asset/universal-home-503-collection16-cc0).

Run the [row calculator](benchmark/row.mjs) with Node.js 22 or newer. Arguments are edge length, gap between neighbours and minimum space at each end, all in millimetres.

```sh
node benchmark/row.mjs 1600 80 20
node benchmark/row.mjs 1600 80 0
```

The script checks each of 1,140 distinct trios once using the [pack measurements](https://horrd.com/packs/cc0-chairs/chairs.json). It returns positions and model links without downloading geometry. Divide the positions by 1,000 for a scene in metres. This checks static width only. Check table legs, seat heights and space to move separately.

## Which dining chairs fit a drop-leaf table?

Use the [CC0 drop-leaf table](https://horrd.com/asset/universal-home-521-collection17-cc0) as a footprint reference. Its model measures 1,249 × 820 × 740 mm. For a 2,400 × 2,000 mm patch of floor and a budget of 500,000 placed chair triangles, two of the six dining designs fit six seats.

| Open the plan | Footprint in mm | Chair triangles |
| --- | ---: | ---: |
| [Cove walnut](https://horrd.com/packs/cc0-chairs/planner/#chair=cove-walnut&length=1249&depth=820&gap=80&offset=50&ends=true) | 2,350.76 × 1,921.76 | 228,768 |
| [Windsor](https://horrd.com/packs/cc0-chairs/planner/#chair=windsor&length=1249&depth=820&gap=80&offset=50&ends=true) | 2,317.26 × 1,888.26 | 450,240 |

Cove saves 221,472 triangles. Windsor saves 33.5 mm in both directions. The folding café layout misses the long edge by just 6.28 mm with end chairs. Remove the two end chairs to keep four seats.

Run the [offline comparison](compare.mjs) with Node.js 22 or newer. Pass floor width, floor depth and the chair triangle budget. Append the table length and depth to try another table. All distances are in millimetres.

```sh
node compare.mjs 2400 2000 500000
node compare.mjs 2400 2000 500000 1600 850
```

The calculator fills both long sides with an 80 mm gap and a 50 mm offset, then checks each layout with and without end chairs. Results prioritize seat count, then fewer triangles. If `rotate` is true, turn the whole plan 90° in your scene. An empty array means none of those full-row layouts fit.

The planner exports its own rectangular table. For the drop-leaf design, replace that placeholder in your editor and check the legs and leaf supports. The bounds describe a static scene with no allowance for pulling out chairs or walking past. Budget separately for the table mesh.

## Build offline

Use Node.js 22 or newer. Download the [GLB bundle](https://github.com/naurunnahansa/horrd-chairs/releases/download/v1.0.0/horrd-chairs.zip) and extract it into a folder named `pack`. You can also use just the [folding café model](https://horrd.com/asset/universal-home-502-collection16-cc0) in place of the file below.

```sh
node build.mjs sample/cafe.json pack/models/folding-cafe.glb my-table.glb
node --test test/layout.test.mjs
```

Save JSON from the planner or make a small input file of your own. Choose a slug and matching file from [manifest.json](manifest.json).

```json
{
  "version": 1,
  "chair": "cove-walnut",
  "settings": {
    "length": 1800,
    "depth": 900,
    "gap": 80,
    "offset": 50,
    "ends": true
  }
}
```

Save this as `cove.json`, then run `node build.mjs cove.json pack/models/cove-walnut.glb cove.glb`. The result has two chairs in each row and one at each end.

The command recalculates seat positions from the settings, checks the source file digest and writes a new GLB. It reads only local files and refuses to overwrite an existing output. The hosted interface uses Horrd's quota and model routes for browser exports. If you serve `src/` locally, previews and JSON exports work offline. Use the command above to export GLBs locally.

## Layout rules

| Setting | Range | Meaning |
| --- | --- | --- |
| length | 600–4,200 mm | Table edge along the two rows |
| depth | 400–1,800 mm | Width available for an end chair |
| gap | 0–500 mm | Space between neighbouring chair bounds |
| offset | 0–600 mm | Space from tabletop edge to nearest chair bound |
| ends | true or false | Add one chair at each end when its width fits |

Rows are centred. Positions use the midpoint of each chair's measured footprint. In the plan, +X points right and +Y points up. A chair at yaw zero faces down. GLB output is Y-up. Model dimensions describe a static pose. Check moving parts, people and circulation separately.

## The collection

![Twenty chairs from the pack, arranged in the order used in the manifest](docs/chairs.jpg)

The ZIP includes individual GLBs, perspective previews, transparent plan views, measurements, per-model notices and a comparison sheet. Each chair fills its own cell in the sheet. Use the measurements to compare sizes.

The release GLBs and 20 generated layouts passed Khronos glTF Validator without errors or warnings. We checked all 148 seat positions in Blender 5.3.1. The Harbour copy has 43 corrected tangent vectors. Its geometry and size are unchanged.

To reproduce the sample picture with Blender installed, run the following from the project root.

```sh
blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python sample/render.py -- my-cafe.jpg
```

## Can four different CC0 chairs fit in 30 MB?

Suppose a web furniture picker loads one GLB from each category at startup. You have 30 MB for the four files and 250,000 triangles for one instance of each chair. Only one of the 432 combinations fits both limits.

| Individual model | GLB bytes | Triangles |
| --- | ---: | ---: |
| [Oak kneeling chair](https://horrd.com/asset/universal-home-510-collection16-cc0) | 11,731,728 | 53,480 |
| [Folding café chair](https://horrd.com/asset/universal-home-502-collection16-cc0) | 3,233,376 | 56,868 |
| [Petal velvet lounge chair](https://horrd.com/asset/universal-s10-petal-cc0) | 3,828,784 | 40,736 |
| [Larkspur rocking chair](https://horrd.com/asset/universal-s06-larkspur-cc0) | 9,738,360 | 74,238 |
| **Total** | **28,532,248** | **225,322** |

Choosing the smallest file in each category gives 24,227,560 bytes but 289,786 triangles. The difference comes down to the desk chair. Switching from the Pivot to the oak kneeling chair costs 4,304,688 extra bytes and saves 64,464 triangles.

Run `node benchmark/mixed.mjs 30 250000` from this repository to change the limits. The [comparison script](benchmark/mixed.mjs) reads the [pack manifest](manifest.json) offline and lists the matches in order of file size. It checks six dining chairs, three desk and studio chairs, eight lounge chairs and three rocking and deck chairs. MB means 1,000,000 bytes. These figures cover the GLB files alone. Measure GPU memory and frame time separately on your target device.

## Which office chair fits a 1.36 m deep desk area?

Only the [Campaign desk](https://horrd.com/asset/universal-home-539-collection17-cc0) with the [Pivot swivel chair](https://horrd.com/asset/universal-s07-pivot-cc0) fits this example. The pair leaves about 12 mm. Switching to the [oak kneeling chair](https://horrd.com/asset/universal-home-510-collection16-cc0) saves 125 mm of chair width but takes another 31 mm of depth.

For a static scene, centre the chair in front of the desk with 50 mm between their bounding boxes. The desk sits against the back wall. These totals use rounded catalogue dimensions. Allow extra room for a person, chair movement and a walkway.

| Desk | Office chair | Depth with gap | Space left in 1,360 mm | Triangles together |
| --- | --- | ---: | ---: | ---: |
| Campaign | Pivot | 1,348 mm | 12 mm | 167,340 |
| Campaign | Oak kneeling | 1,378 mm | −18 mm | 102,876 |
| [Standing](https://horrd.com/asset/universal-home-535-collection17-cc0) | Pivot | 1,466 mm | −106 mm | 149,812 |
| Standing | Oak kneeling | 1,496 mm | −136 mm | 85,348 |

The chair ZIP contains the seats. Download desks separately from [Horrd’s desk setup collection](https://horrd.com/models/desk-setup/). To compare another space, change `available` and `gap` below. Run with Node.js 22 or newer from the repository root. This reads the local chair manifest and fetches only the desk metadata.

```js
import { readFileSync } from 'node:fs'
const available = 1360, gap = 50
const chairs = JSON.parse(readFileSync('manifest.json', 'utf8')).models
const response = await fetch('https://horrd.com/models/desk-setup/models.json')
if (!response.ok) throw Error('Desk metadata HTTP ' + response.status)
const { models } = await response.json()
for (const name of ['Campaign desk', 'Standing desk']) {
  const desk = models.find(m => m.name === name)
  for (const slug of ['pivot', 'oak-kneeling']) {
    const chair = chairs.find(m => m.slug === slug)
    const depth = desk.measurementsMm.depth + gap + Math.round(chair.dimensionsMm[1])
    console.log(name, slug, depth, available - depth, desk.triangles + chair.triangles)
  }
}
```

## Will two chairs fit on a small balcony?

For a balcony scene, reserve a 1,500 × 1,000 mm rectangle for two identical chairs facing the same way. Leave 120 mm between their bounding boxes and allow 150,000 triangles for the pair. Four of the 20 designs fit those limits in their exported pose.

| Model | Width left across the row | Depth left | Triangles for two | One GLB (MB) |
| --- | ---: | ---: | ---: | ---: |
| Folding café chair | 500 mm | 471.36 mm | 113,736 | 3.23 |
| Oak kneeling chair | 276.38 mm | 289.80 mm | 106,960 | 11.73 |
| Harbour deck chair | 74 mm | 30.02 mm | 124,168 | 13.19 |
| Cove walnut dining chair | 231.20 mm | 499.12 mm | 76,256 | 20.86 |

The folding chair has the smallest download. The Cove pair uses the fewest triangles. For a reclined silhouette, the [striped canvas Harbour deck chair](https://horrd.com/asset/universal-s09-harbour-r2-cc0) just fits. Each chair is 653 mm wide, so the pair occupies 2 × 653 + 120 = 1,426 mm. Centre the row to leave 37 mm on each side. The remaining depth is only 30.02 mm. Allow separate space for people, doors and movement.

Run this from the repository root to try another footprint without downloading any models. The script reads dimensions in millimetres and counts one GLB transfer if you load the file once and reuse it. Both copies still contribute triangles to the scene.

```sh
node <<'JS'
const { models } = require('./manifest.json')
const width = 1500, depth = 1000, gap = 120, triangleLimit = 150000
const rows = []
for (const model of models) {
  const [w, d] = model.dimensionsMm
  const spareWidth = width - 2 * w - gap
  const spareDepth = depth - d
  const triangles = 2 * model.triangles
  if (spareWidth < 0 || spareDepth < 0 || triangles > triangleLimit) continue
  rows.push({
    chair: model.slug,
    widthLeftMm: spareWidth.toFixed(2),
    depthLeftMm: spareDepth.toFixed(2),
    triangles,
    glbMB: (model.bytes / 1e6).toFixed(2)
  })
}
console.table(rows.sort((a, b) => a.glbMB - b.glbMB))
JS
```

To add a side table or planter, check its dimensions in the [CC0 model directory](https://horrd.com/models/) and reserve its footprint before rerunning the calculation.

## Which patio chairs fit a 30 MB scene budget?

For four seats, two [agaves](https://horrd.com/asset/universal-home-955-collection38-cc0) and a [Dutch oven](https://horrd.com/asset/universal-home-361-collection9-cc0), the folding café chair is the only one of the six dining designs that fits within **30 MB and 450,000 triangles**. The Cove chair uses less geometry but takes more data to download.

| Four identical chairs plus three props | Unique GLB bytes | Placed triangles |
| --- | ---: | ---: |
| Folding café | 15,240,628 | 446,008 |
| Cove walnut | 32,870,504 | 371,048 |

Run the [offline comparison](benchmark/patio.mjs) from this checkout with Node.js 22 or newer. Change the seat count, decimal MB limit and triangle limit to compare all six designs.

```sh
node benchmark/patio.mjs 4 30 450000
node benchmark/patio.mjs 2 33 300000
```

Count each GLB once when you reuse its mesh. Count every placement when estimating geometry at full detail. Two fewer Cove chairs save 76,256 triangles and leave the download unchanged. Allow extra room for a table and surroundings. This calculation covers the props alone and does not estimate GPU memory.

The [catalog measurements](https://horrd.com/models/data/) use individual GLBs at revision `04e9f2b4`. If you use the compact [garden](https://horrd.com/models/garden/) or realtime [cookware](https://horrd.com/packs/cc0-cookware/) editions, use their own measurements instead.

## How much does repeating a chair cost?

We measured a separate Blender 5.3.1 export test with the folding café chair. These measurements describe Blender’s exporter. The planner uses its own GLB writer.

| Chairs | Linked mesh bytes | Independent mesh bytes | Total placed triangles |
| ---: | ---: | ---: | ---: |
| 1 | 2,479,152 | 2,479,152 | 56,868 |
| 6 | 2,572,512 | 10,382,992 | 341,208 |
| 30 | 3,023,864 | 48,346,784 | 1,706,040 |

Extract `models/folding-cafe.glb` from the [v1.0.0 release](https://github.com/naurunnahansa/horrd-chairs/releases/tag/v1.0.0) into the same relative path in this checkout. Run the [test script](benchmark/experiment.py) from the project root.

```sh
blender -b --factory-startup --disable-autoexec -t 4 --python-exit-code 1 -P benchmark/experiment.py -- models/folding-cafe.glb
```

Compare the lines starting with `RESULT` against [the CSV](benchmark/results.csv) or [explore the measurements](https://horrd.com/guides/blender-linked-duplicates/). The script checks the input digest and places the exports in a temporary directory. We used AI assistance for this test and write-up.

## Licensing

The chair models, example scene, plan data, generated layouts and renders are [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Credit is optional. The code uses the [MIT License](LICENSE). The models and this example were made with AI assistance. Blender and other external tools retain their own licenses.
