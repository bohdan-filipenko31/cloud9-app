# What the mascot wears

The 24 hats, things for the paw and decorations of the mascot editor, in the style "fairy-tale luxury": gold,
jewels, velvet, pearls. Every thing has colours of its own.

They are described as formulas here and baked into small files that the app reads. Nothing has to be installed.

| File | What it is |
| --- | --- |
| `solids.js` | the building blocks: balls, rings, cords, stars, folds |
| `models.js` | the 24 things: their parts, materials and colours |
| `bake.mjs` | makes `app/wear/<group>-<number>.bin` |
| `pictures.mjs`, `pictures.html` | draw the pictures: buttons, and the flat mascot of phones without WebGL 2 |

`group` is `hat`, `item` or `extra`; the numbers follow the choices of the editor (`obHats`, `obItems` and
`obExtras` in `app/lang.js`).

## Changing a thing

1. Edit it in `models.js`, or its place on the body in `FITS` of `app/orbit-wear.js`.
2. `node scripts/mascot-wear/bake.mjs hat-3` (without a name: all of them, about 7 seconds). The script stops if the
   packed file does not unpack to the same mesh. It also says when a mesh has a hole: give that part a finer grid.
3. `node scripts/mascot-wear/pictures.mjs`, then open http://localhost:5174/ in Chrome and wait until the title says
   "done". This writes the `.webp` files and `pictures.json`.
   At http://localhost:5174/?look, `look([{hat:3,item:1,extra:5,shape:0,color:2}])` in the console shows a look.
   Look at all 12 shapes: that is where things go wrong.
4. Before a release, bump `WARDROBE` in `app/sw.js` (phones keep the old files otherwise) and `ART` in
   `app/studio.js` (saved portraits are drawn anew then).

## How the app shows them

- `app/orbit-wear.js` unpacks a file, bends the thing to one of the 12 bodies, grows its fluff and finds where it
  presses on the fur. It runs in the worker of `app/orbit-shapes.js`.
- `app/orbit-view.js` draws everything with soft shadows. The small living mascot is drawn with fewer samples.
- If a file can't be read, the mascot goes without the thing until the next time.
