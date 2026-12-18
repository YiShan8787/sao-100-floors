// node --test docs/shared/skill-core/tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createSkillCore, skillFromSpec } from '../skill-core.js';
import { createActionBridge } from '../../aincrad-hud/action-bridge.js';

// 與 systems/skills/sword-skills/*.md 的 frontmatter 相同（下方有測試核對格數）。
const sonicLeap = { skill_id: 'sonic_leap', name_zh: '音速衝擊', required_proficiency: 50, hits: 1, motion_duration_sec: .65, post_motion_delay_sec: .23,
  combat_spec: { provisional: true, frames_60fps: { startup: 10, active: 15, recovery: 14 }, hit_frames_60fps: [[19, 25]], hit_multiplier: [1.65] },
  floor_tuning: { floor_024: { provisional: true, cooldown_sec: 6.0 } } };
const square = { skill_id: 'horizontal_square', required_proficiency: 150, hits: 4, motion_duration_sec: 1.6, post_motion_delay_sec: .6,
  combat_spec: { provisional: true, frames_60fps: { startup: 18, active: 42, recovery: 36 }, hit_frames_60fps: [[18, 24], [29, 35], [40, 46], [53, 60]], hit_multiplier: [1.49, 1.49, 1.71, 3.31] } };
const plain = { skill_id: 'slant', hits: 1, motion_duration_sec: .5, post_motion_delay_sec: .2 };

const run = (core, n) => { const all = []; for (let i = 0; i < n; i++) all.push(...core.step()); return all; };
const types = list => list.map(e => e.type + (e.type === 'hit' ? e.index : '') + ':' + e.skill);

test('格數與 systems/skills 規格檔一致', () => {
  for (const [file, spec] of [['sonic-leap', sonicLeap], ['horizontal-square', square]]) {
    const md = readFileSync(new URL(`../../../../systems/skills/sword-skills/${file}.md`, import.meta.url), 'utf8');
    const f = spec.combat_spec.frames_60fps;
    assert.match(md, new RegExp(`frames_60fps: \\{ startup: ${f.startup}, active: ${f.active}, recovery: ${f.recovery} \\}`), file);
  }
  const s = skillFromSpec(sonicLeap);
  assert.equal(s.total, 39);                       // 0.65 秒
  assert.equal(s.cooldown, 0);                     // 全塔規格沒有冷卻
  assert.equal(skillFromSpec(sonicLeap, { floor: 'floor_024' }).cooldown, 360);
  const d = skillFromSpec(plain);
  assert.ok(d.derived && d.total === 30 && d.recovery === 12 && d.hits.length === 1);
});

test('階段與命中事件照格數發生', () => {
  const core = createSkillCore({ skills: [skillFromSpec(square)] });
  assert.equal(core.press('horizontal_square'), 'accepted');
  const events = run(core, 96);
  assert.deepEqual(types(events), ['start:horizontal_square', 'hit0:horizontal_square', 'hit1:horizontal_square', 'hit2:horizontal_square', 'hit3:horizontal_square', 'end:horizontal_square']);
  assert.deepEqual(events.filter(e => e.type === 'hit').map(e => e.multiplier), [1.49, 1.49, 1.71, 3.31]);
  assert.equal(core.state.phase, 'idle');
});

test('冷卻中不能發動，冷卻結束才可以', () => {
  const core = createSkillCore({ skills: [skillFromSpec(sonicLeap, { floor: 'floor_024' })] });
  core.press('sonic_leap');
  run(core, 39);
  assert.deepEqual(core.canUse('sonic_leap'), { ok: false, reason: 'cooldown' });
  assert.equal(core.press('sonic_leap'), 'rejected');
  run(core, 360 - 39 + 1);                          // 發動那一格開始算 360 格
  assert.equal(core.canUse('sonic_leap').ok, true);
});

test('硬直期間按鍵會緩衝，硬直一結束就發動；超過緩衝時間就作廢', () => {
  const skills = [skillFromSpec(sonicLeap), skillFromSpec(square)];
  const core = createSkillCore({ skills, buffer: 12 });
  core.press('sonic_leap');
  run(core, 30);                                    // 收招硬直中（25 格後）
  assert.equal(core.state.phase, 'recovery');
  assert.deepEqual(core.canUse('horizontal_square'), { ok: false, reason: 'busy' });
  assert.equal(core.press('horizontal_square'), 'accepted');
  assert.equal(core.state.queued, 'horizontal_square');
  const events = run(core, 10);                      // 第 39 格硬直結束
  assert.deepEqual(types(events).slice(0, 2), ['end:sonic_leap', 'start:horizontal_square']);
  // 太早按：前搖時按，等到硬直結束時已超過 12 格
  const late = createSkillCore({ skills, buffer: 12 });
  late.press('sonic_leap'); run(late, 2);
  late.press('horizontal_square');
  assert.ok(!types(run(late, 60)).includes('start:horizontal_square'));
});

test('連段窗口：只有資料允許的銜接才能在收招尾段直接接招', () => {
  const skills = [skillFromSpec(sonicLeap), skillFromSpec(square)];
  const open = createSkillCore({ skills, connect: 8, canConnect: (a, b) => a.id === 'sonic_leap' && b.id === 'horizontal_square' });
  open.press('sonic_leap'); run(open, 31);           // 剩 8 格
  open.press('horizontal_square');
  const e = open.step();
  assert.deepEqual(types(e), ['end:sonic_leap', 'start:horizontal_square']);
  assert.equal(e[0].connected, true);
  const shut = createSkillCore({ skills, connect: 8 });   // 預設不允許通用取消
  shut.press('sonic_leap'); run(shut, 31);
  shut.press('horizontal_square');
  assert.equal(shut.step().length, 0);
  assert.equal(shut.state.skill, 'sonic_leap');
});

test('被打斷後不再有命中，緩衝也清掉，冷卻照算', () => {
  const core = createSkillCore({ skills: [skillFromSpec(square, {}), skillFromSpec(sonicLeap, { floor: 'floor_024' })] });
  core.press('sonic_leap');
  run(core, 5);                                     // 前搖中
  core.press('horizontal_square');
  assert.deepEqual(types(core.interrupt('stagger')), ['interrupted:sonic_leap']);
  assert.deepEqual(core.state, { skill: null, phase: 'idle', frame: 0, hitting: false, queued: null });
  assert.equal(run(core, 40).filter(e => e.type === 'hit').length, 0);
  assert.equal(core.canUse('sonic_leap').reason, 'cooldown');
});

test('熟練度與樓層條件；經 action-bridge 的動作與直接呼叫相同', () => {
  const skills = [skillFromSpec(square)];
  assert.equal(createSkillCore({ skills, proficiency: () => 100 }).canUse('horizontal_square').reason, 'proficiency');
  assert.equal(createSkillCore({ skills, allowed: () => 'energy' }).press('horizontal_square'), 'rejected');
  const core = createSkillCore({ skills, bindings: { 'combat.skill': 'horizontal_square' } });
  const results = [];
  const bridge = createActionBridge({ dispatch: e => { const r = core.dispatch(e); results.push([e.id, r]); return r; }, reset() {} });
  // 觸控技能鍵（hud.js 送 role:'button'）；鍵盤 E 目前不在 bridge 的 GAME_KEYS，由樓層直接呼叫 dispatch 同一個動作。
  bridge.send({ type: 'touchstart', pointerId: 1, role: 'button', id: 'combat.skill', time: 0 });
  bridge.send({ type: 'touchend', pointerId: 1, time: 40 });
  assert.ok(results.some(([id, r]) => id === 'combat.skill' && r === 'accepted'), JSON.stringify(results));
  assert.equal(core.step()[0].type, 'start');
  assert.equal(core.dispatch({ id: 'move.forward', phase: 'start' }), 'unsupported');
});
