// The pictures of the town and the lake leave the graphics card while the hero is well inside the guardian's chamber, those of the townspeople
// once they are too far off to be drawn.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createLakeRest } from '../docs/demos/floor-024/lake-rest.js';

const picture = name => ({name,isTexture:true,image:{width:512,height:512},let:0,dispose() { this.let++; }}), mesh = (...maps) => ({material:maps.map(map => ({map})),children:[],traverse(run) { run(this); }});

function floor() {
  const [town,both,hero,chief,guard] = ['town','both','hero','chief','guard'].map(picture), player = mesh(hero), man = Object.assign(mesh(guard,both),{isSkinnedMesh:true});
  const scene = {children:[mesh(town,both),man,player],environment:null,background:null};
  const at = {deep:0,trip:null}, body = {x:0,z:-2950}, up = [];
  const rest = createLakeRest({scene,renderer:{initTexture:t => up.push(t.name)},chamber:{within:() => at.deep},player:body,keep:[player],trip:() => at.trip});
  scene.children.push(mesh(chief,both)); // the guardian comes later
  return {scene,town,both,hero,chief,guard,at,body,up,walk(deep, seconds = 2) { at.deep = deep; for (let t = 0; t < seconds; t += .05) rest.update(.05); }};
}

test('deep inside only what the town alone wears goes, and it is back before the way out', () => {
  const f = floor();
  f.body.z = 0;
  f.walk(0); f.walk(27);
  assert.equal(f.town.let,0);
  f.walk(40);
  assert.deepEqual([f.town,f.both,f.hero,f.chief].map(t => t.let),[1,0,0,0]);
  f.walk(21);
  assert.deepEqual(f.up,[]);
  f.walk(19,.2);
  assert.deepEqual(f.up,['town']);
});

test('a trip puts everything back while the screen is black', () => {
  const f = floor();
  f.walk(60);
  f.at.trip = {at:[0,10],dark:false};
  f.walk(60,.1);
  assert.deepEqual(f.up.sort(),['guard','town']);
});

test('the townspeople go by the distance to the town, wherever the hero is', () => {
  const f = floor();
  f.body.z = -1215; f.walk(0);
  assert.equal(f.guard.let,0);
  f.body.z = -1460; f.walk(0);
  assert.deepEqual([f.guard,f.town,f.both].map(t => t.let),[1,0,0]);
  f.body.z = -1225; f.walk(0);
  assert.deepEqual(f.up,[]);
  f.body.z = -1215; f.walk(0,.2);
  assert.deepEqual(f.up,['guard']);
});

test('townspeople who come later than the start go as well, and monsters do not', () => {
  const f = floor(), baker = picture('Folk baker'), wolf = picture('wolf');
  f.scene.children.push(mesh(baker),Object.assign(mesh(wolf),{isSkinnedMesh:true}));
  f.body.z = -1460; f.walk(0);
  assert.deepEqual([baker,wolf].map(t => t.let),[1,0]);
});

test('a trip from the town to the guardian lets go of the townspeople as soon as the screen is black, and only of them', () => {
  const f = floor(), step = trip => { f.at.trip = trip; f.walk(0,.05); };
  f.body.z = 0; f.walk(0);
  step({at:[0,2963],dark:false});
  assert.equal(f.guard.let,0);
  step({at:[0,2963],dark:true});
  assert.deepEqual([f.guard,f.town,f.both].map(t => t.let),[1,0,0]);
  f.body.z = -2963; step({at:[0,2963],dark:true}); step(null);
  assert.deepEqual([f.guard.let,f.up],[1,[]]);
});

test('a trip inside the town, or to a spot without a name, lets go of nothing', () => {
  const f = floor();
  f.body.z = 0; f.walk(0);
  for (const at of [[40,-60],undefined]) { f.at.trip = {at,dark:true}; f.walk(0); f.at.trip = null; f.walk(0); }
  assert.deepEqual([f.guard.let,f.town.let],[0,0]);
});
