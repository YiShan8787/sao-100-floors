// 第 85 層主角大招特寫：停住戰鬥、結束才出招、只花一次 SP、特寫中不接受其他動作
import assert from 'node:assert/strict';
import test from 'node:test';
import { createHeroBurst, pickTurn, TURNS, LENGTH } from '../docs/demos/floor-085/burst.js';
import { PlayerCombat, SKILLS } from '../docs/demos/floor-085/combat.js';

function setup({ calm = false } = {}) {
  const log = [], pc = new PlayerCombat(), drawn = [];
  const fight = { pc, swing: null, softLock: () => null, attack: () => log.push('attack'), dodge: () => log.push('dodge'), guard: (on) => log.push('guard ' + on),
    skill(id) { const s = pc.skill(id); if (!s) return false; log.push('cast ' + id); this.swing = { kind: id }; return true; }, resolveSwing() { pc.sp += 3; } };
  const hero = { id: 'kirito', skillName: () => '音速衝擊', skillMove: () => 'sonic_leap' };
  const burst = createHeroBurst({ fight, hero, foes: { list: [] }, boss: { g: { visible: false } }, state: { x: 0, y: 0, yaw: 0 }, collider: { blocked: () => false }, heightAt: () => 0, overlay: { render: (v) => drawn.push(v) }, calm });
  const run = (steps) => { for (let i = 0; i < steps; i++) burst.update(1 / 60); };
  return { log, pc, fight, hero, burst, run, drawn };
}

test('特寫結束才出招，SP 與冷卻只算一次；特寫中不接受其他動作', () => {
  const { log, pc, fight, burst, run } = setup(), sp = pc.sp;
  assert.equal(fight.skill('leap'), true); assert.equal(burst.cutting, true); assert.equal(pc.sp, sp);
  assert.equal(burst.view().name, '音速衝擊'); assert.equal(burst.view().reading, 'ソニックリープ');
  fight.attack(); fight.dodge(); fight.guard(true); fight.guard(false); assert.equal(fight.skill('arc'), false); assert.equal(fight.skill('leap'), false);
  assert.deepEqual(log, ['guard false']);
  run(LENGTH.full + 1); assert.equal(burst.cutting, false); assert.deepEqual(log, ['guard false', 'cast leap']); assert.equal(pc.sp, sp - SKILLS.leap.sp);
  fight.resolveSwing(); assert.ok(burst.view().flash > 0 && burst.view().peak < 0.5, '命中閃光短而淡');
  fight.swing = null; run(12); assert.equal(burst.view(), null); fight.attack(); assert.equal(log.at(-1), 'attack');
});
test('同一位主角再放只播短版；換人後第一次又是完整版', () => {
  const { pc, fight, hero, burst, run } = setup(), length = () => { fight.skill('leap'); let n = 0; while (burst.cutting && n < 200) { run(1); n++; } fight.swing = null; run(12); pc.cd.leap = 0; pc.busy = 0; pc.sp = 100; return n; };
  const near = (n, want) => assert.ok(Math.abs(n - want) <= 1, `${n} 步`);
  near(length(), LENGTH.full); near(length(), LENGTH.again); hero.id = 'asuna'; near(length(), LENGTH.full); hero.id = 'kirito'; near(length(), LENGTH.again);
});
test('SP 不足、冷卻中、不能動作時沒有特寫；水平迴旋照原本直接出招', () => {
  const { log, pc, fight, burst } = setup();
  pc.sp = 10; assert.equal(fight.skill('leap'), false); pc.sp = 100; pc.cd.leap = 1; assert.equal(fight.skill('leap'), false); pc.cd.leap = 0; assert.equal(burst.cutting, false);
  assert.equal(fight.skill('arc'), true); assert.deepEqual(log, ['cast arc']); assert.equal(burst.cutting, false);
  assert.equal(fight.skill('leap'), false, '出招中'); assert.equal(burst.cutting, false);
});
test('鏡頭避開擋住臉的方向；減少動態時縮短且不閃光', () => {
  assert.equal(pickTurn(() => true), TURNS[0]); assert.equal(pickTurn((a) => a < 0), -0.6); assert.equal(pickTurn(() => false), TURNS[0]);
  const { fight, burst, run } = setup({ calm: true }); fight.skill('leap'); run(31); assert.equal(burst.cutting, false); fight.resolveSwing(); assert.equal(burst.view().flash, 0);
});
