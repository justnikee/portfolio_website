# About objects

Open `portfolio_props.py` in Blender’s Scripting workspace and click Run Script. Each run adds four independent scenes and keeps your current work. The scene selector at the top right switches between Studio • drive, cup, key and battery. The standalone files in the download each create one scene. Run either the combined file or the individual scripts you want.

Press Space in the timeline to play. Use camera view and rendered shading for the lighting and materials. Each loop lasts 2.5 seconds. The cup uses frames 1–120 at 48 fps. The other three objects use frames 1–60 at 24 fps. The next frame returns to the first pose. The code uses Blender’s built-in font and procedural geometry.

## Coffee spill

In the cup scene, scrub frames 25–80 to see the liquid reach the rim, pour and separate into drops. The liquid uses a simplified physics model baked into the Coffee surface and Gravity spill shape keys. No external cache or add-on is needed. The script uses NumPy bundled with Blender.

The model uses 35 mm per scene unit and gravity of 9.81 m/s² at 40% playback speed. It calculates slosh in a tapered cup, estimates discharge across the low rim, and carries the release velocity into each falling parcel. Surface tension and breakup are approximations. The liquid level returns gradually during recovery to make the hover loop seamless.

To change the fill, edit `initial_level` in `coffee()`. To change the motion, edit `tilt(t)` or `yaw(t)`. Run the script again to generate a new scene with recalculated liquid motion. Changing only the cup rotation in the Dope Sheet will leave the baked liquid on its previous trajectory.

Tested in Blender 5.3.1. The website loads a transparent still first and starts React Three Fiber as the objects approach the viewport. Reduced motion keeps the still. The animated WebPs provide a fallback if WebGL or a model fails to load.

## Exporting the interactive models

Put `pendrive.blend`, `key.blend`, `battery.blend` and `coffie.blend` together. Save each with its corresponding Studio scene active. Run the command below from the project root, changing the source folder as needed.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec -t 3 --python-exit-code 1 --python scripts/blender/export_web.py -- "$HOME/Downloads"
```

This replaces the four GLBs and `liquid.bin.gz` under `public/props`. The exporter converts lettering, reduces bevel detail and samples the evaluated liquid in memory. It never saves changes to the source files.

The coffee cache encodes 120 frames of world-space positions as little-endian signed 16-bit coordinates at 4096 units per Blender unit. Each frame has a 12 × 32 surface and a 226 × 8 stream. Keep the grid dimensions, capture rate and 480 Hz emission rate consistent with `app/components/coffee-motion.ts` when editing the bake. Re-export all cup assets together to preserve timing.

## Rendering stills and fallback animations

Run the following from the project root after installing project dependencies. Choose an empty output directory for the PNG sequences. The packer writes the web files to `public/props`.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 --python scripts/blender/portfolio_props.py -- /private/tmp/portfolio-frames
node scripts/blender/pack.mjs /private/tmp/portfolio-frames
```

Append a name such as `cup` to both commands to rebuild one model. To use manual edits from a .blend file, render the active scene as transparent RGBA PNGs into the corresponding folder, e.g. `/private/tmp/portfolio-frames/cup/0001.png` to `0120.png`. Run the packing command with that name. The packer checks the frame edges and duration. Keep the frame counts above or adjust both the packer and StoryProp timing.
