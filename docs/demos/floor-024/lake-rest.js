// Which pictures the graphics card may let go of: those of the town and the lake while the hero is well inside the guardian's chamber, where
// the camera sees 160 m and the town is three kilometres off; those of the townspeople as soon as they are too small to be drawn. When and
// how is docs/shared/texture-rest, and whatever is drawn all the same is put back by Three.js itself. No Three.js import here.
import { createPlaceRest } from '../../shared/texture-rest/texture-rest.js';

const folkWithin = 1200; // metres from the gate: they live within 450 of it, and 1.8 m fill three pixels of a laptop at 730 (far-view.js)
const any = (o, test) => { let found = false; o.traverse(q => { found ||= test(q); }); return found; };
const folk = o => any(o,q => [q.material].flat().some(m => /^(crowd$|Folk )/.test(m?.map?.name ?? ''))); // crowd_*.glb and folk_*.glb, which come one by one as the hero nears them

/** To be made before the first monster comes: everything in the scene by then, but for what is in `keep`, belongs to the lake, and who has bones
    to its people. `chamber.within(player)`: metres he stands behind its arch. `trip()`: null, or the trip he is on, {at:[x, y] in map metres, dark}: all he
    will see there is put back ahead of it, and once the screen is black the townspeople go if he leaves them behind, before the pictures of the other end come. */
export function createLakeRest({scene, renderer, chamber, player, keep, trip}) {
  const all = scene.children.filter(o => !keep.includes(o)), first = all.filter(o => any(o,q => q.isSkinnedMesh) || folk(o)), rest = all.filter(o => !first.includes(o));
  const town = (x, y, more) => Math.hypot(x,y) < folkWithin+more, here = more => town(player.x,player.z,more);
  const places = createPlaceRest({scene,up:t => renderer.initTexture(t),places:[
    {list:() => rest,near:more => Boolean(trip()) || chamber.within(player) <= more},
    {list:() => [...new Set([...first,...scene.children.filter(o => !keep.includes(o) && folk(o))])],near(more) { const to = trip(); return !to ? here(more) : !to.at || town(...to.at,more) || !to.dark && here(more); }}
  ]});
  let black = false;
  return {
    /** After he was put somewhere else without a trip. */
    settle:places.settle,
    /** After these were drawn once to build their shaders, wherever they stand. */
    came:places.came,
    /** Once a picture. */
    update(dt) {
      const dark = Boolean(trip()?.dark);
      if (dark && !black) places.settle();
      black = dark;
      places.update(dt);
    }
  };
}
