# Which free CC0 chair models fit six seats at a 1.6 m table?

For a Blender or Three.js scene with three chairs along each long edge, choose the **folding café chair** or the **cane cantilever chair**. The café model leaves 60 mm at each end of the row, compared with 24 mm for the cane model. The cane chair is shallower, so the whole arrangement takes up 35.52 mm less depth.

These plans use a 1,600 × 850 mm table, an 80 mm gap between neighbouring chair bounds and a 50 mm offset from the table. Each chair name opens its six-seat layout in the browser. You can adjust the settings, save the plan as JSON or build a GLB. Previewing a plan uses no model downloads.

## Compare six layouts

| Open plan | Chair width (mm) | Seats per long side | End seats | Scene footprint (mm) | Chair triangles × 6 |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Folding café chair](https://horrd.com/packs/cc0-chairs/planner/#chair=folding-cafe&length=1600&depth=850&gap=80&offset=50&ends=false) | 440 | 3 | 0 | 1600 × 2007.28 | 341,208 |
| [Cane cantilever chair](https://horrd.com/packs/cc0-chairs/planner/#chair=cane&length=1600&depth=850&gap=80&offset=50&ends=false) | 464 | 3 | 0 | 1600 × 1971.76 | 669,216 |
| [Blue shell dining chair](https://horrd.com/packs/cc0-chairs/planner/#chair=blue-shell&length=1600&depth=850&gap=80&offset=50&ends=true) | 489.4 | 2 | 2 | 2719.9 × 1969.9 | 975,024 |
| [Walnut dining armchair](https://horrd.com/packs/cc0-chairs/planner/#chair=walnut-armchair&length=1600&depth=850&gap=80&offset=50&ends=true) | 573 | 2 | 2 | 2799.46 × 2049.46 | 480,600 |
| [Cove walnut dining chair](https://horrd.com/packs/cc0-chairs/planner/#chair=cove-walnut&length=1600&depth=850&gap=80&offset=50&ends=true) | 574.4 | 2 | 2 | 2701.76 × 1951.76 | 228,768 |
| [Windsor chair](https://horrd.com/packs/cc0-chairs/planner/#chair=windsor&length=1600&depth=850&gap=80&offset=50&ends=true) | 584 | 2 | 2 | 2668.26 × 1918.26 | 450,240 |

The footprint is the smallest rectangle around the table and all six static chairs. It excludes circulation space and chair movement. Use it for scene blocking. Check ergonomics and clearance separately. The last column counts six visible copies of the chair mesh, excluding the table. Reusing the mesh can reduce file size while keeping that triangle count.

## Try a 29 mm change

The blue shell chair is 489.4 mm wide. Three copies plus two gaps need 3 × 489.4 + 2 × 80 = **1,628.2 mm** of table edge. The planner accepts whole millimetres, so the first length that fits is 1,629 mm.

[Open the longer table without end seats](https://horrd.com/packs/cc0-chairs/planner/#chair=blue-shell&length=1629&depth=850&gap=80&offset=50&ends=false). The model bounds leave only 0.4 mm at either end of each row. For a little more visual space, try 1,750 mm. That leaves 60.9 mm at each end.

With the longer table and no end seats, the scene is 1,629 mm long instead of 2,719.9 mm. That saves over a metre of space in a narrow scene while keeping all six chairs.

## Can six chairs stay under 250,000 triangles?

At a 1,500 × 850 mm table, the answer depends on how much space you have at the ends. These counts cover the visible chairs only. Reserve a separate budget for the table and other props.

- [Six folding café chairs](https://horrd.com/packs/cc0-chairs/planner/#chair=folding-cafe&length=1500&depth=850&gap=80&offset=50&ends=false) fit in a 1,500 × 2,007.28 mm footprint. They use **341,208 triangles**. Increase the gap from 80 to 100 mm and three chairs need 1,520 mm per row. The planner drops to four seats and 227,472 triangles.
- [Six Cove walnut chairs](https://horrd.com/packs/cc0-chairs/planner/#chair=cove-walnut&length=1500&depth=850&gap=80&offset=50&ends=true) use **228,768 triangles**. Put two along each side and one at each end. The footprint grows to 2,601.76 mm along the table, so check the room length before choosing this layout.

If your scene allows 2.7 m along the table, the Cove layout fits with 98.24 mm to spare in total. This is a mesh clearance check for a static scene. You still need space for characters and chair movement.

In the [game asset budget calculator](https://horrd.com/guides/game-asset-budget/), compare the download size as well. The Cove chair uses fewer triangles per copy but its GLB is 20.86 MB, compared with 3.23 MB for the folding chair. Reusing one file across six instances keeps the file cost down.

## Use the models

The [chair collection](https://horrd.com/packs/cc0-chairs/) has individual GLBs and editable Blender sources. The chair models and generated layouts are CC0. To reproduce the calculation locally, run `node --test test/six-chairs.test.mjs` from the [repository root](../README.md). The test uses the same layout code as the planner and reads no model files.
