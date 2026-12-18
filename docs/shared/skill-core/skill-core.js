// 劍技執行核心：發動條件、前搖、命中段、收招硬直、冷卻、輸入緩衝與連段銜接。不含畫面、動畫、特效，不碰 DOM。
// 時間以 60 FPS 的格（step）推進，對齊 systems/skills 規格的 frames_60fps。所有數值沿用規格，標 provisional。
// 輸入與按鍵解耦：樓層把 aincrad-hud action-bridge 的動作交給 dispatch()，或直接呼叫 press()。

export const FPS = 60;
const sec = s => Math.round((s ?? 0) * FPS);

/**
 * 把 systems/skills/sword-skills/*.md 的 frontmatter（已解析成物件）轉成執行資料。
 * 有 combat_spec 時照格數；沒有時由 motion_duration_sec／post_motion_delay_sec／hits 推出，並標 derived。
 * 冷卻：全塔規格沒有冷卻（以硬直平衡），只有傳入 floor（例如 'floor_024'）且 floor_tuning 有寫時才用。
 */
export function skillFromSpec(spec, { floor } = {}) {
  if (!spec?.skill_id) throw new TypeError('技能規格缺少 skill_id');
  const c = spec.combat_spec, tune = floor ? spec.floor_tuning?.[floor] : undefined;
  let startup, active, recovery, hits, derived = false;
  if (c?.frames_60fps) {
    ({ startup, active, recovery } = c.frames_60fps);
    const mult = c.hit_multiplier ?? [];
    hits = (c.hit_frames_60fps ?? []).map(([from, to], i) => ({ from, to, multiplier: mult[i] ?? 1 }));
  } else {
    derived = true;
    const total = sec(spec.motion_duration_sec), n = Math.max(1, spec.hits ?? 1);
    recovery = sec(spec.post_motion_delay_sec);
    startup = Math.round((total - recovery) * .3);
    active = Math.max(1, total - recovery - startup);
    hits = Array.from({ length: n }, (_, i) => {
      const from = startup + Math.floor(i * active / n);
      return { from, to: Math.max(from, startup + Math.floor((i + 1) * active / n) - 1), multiplier: 1 };
    });
  }
  if (![startup, active, recovery].every(v => Number.isInteger(v) && v >= 0)) throw new TypeError(`${spec.skill_id} 的格數不正確`);
  return Object.freeze({
    id: spec.skill_id, name: spec.name_zh ?? spec.skill_id, proficiency: spec.required_proficiency ?? 0,
    startup, active, recovery, total: startup + active + recovery, hits: Object.freeze(hits),
    cooldown: sec(tune?.cooldown_sec), tags: spec.tags ?? [], provisional: c?.provisional !== false, derived,
  });
}

/**
 * @param {object} options
 * @param {object[]} options.skills skillFromSpec() 的結果
 * @param {(skill) => number} [options.proficiency] 目前熟練度，預設視為已學會
 * @param {(skill) => string} [options.allowed] 樓層額外條件（能量、武器、安全區…），回傳拒絕理由或 ''
 * @param {number} [options.buffer] 忙碌時按鍵等待的格數，預設 12（provisional）
 * @param {number} [options.connect] 收招最後幾格可直接銜接下一招，預設 0：不允許通用取消
 * @param {(from, to) => boolean} [options.canConnect] 哪些招可以銜接，預設都不行（依核心規範，Skill Connect 需符合條件）
 * @param {Record<string,string>} [options.bindings] 動作 ID → 技能 ID，例如 {'combat.skill':'sonic_leap'}
 */
export function createSkillCore({ skills, proficiency = () => Infinity, allowed = () => '', buffer = 12, connect = 0,
  canConnect = () => false, bindings = {} }) {
  const byId = new Map(skills.map(s => [s.id, s]));
  const cooling = new Map();
  let play = null, queued = null, clock = 0;

  const phaseOf = p => !p ? 'idle' : p.t < p.skill.startup ? 'startup' : p.t < p.skill.startup + p.skill.active ? 'active' : 'recovery';
  const left = p => p.skill.total - p.t;
  // 這一格能不能換成 next：閒置，或收招最後 connect 格且資料允許銜接。
  const free = next => !play || (phaseOf(play) === 'recovery' && left(play) <= connect && canConnect(play.skill, next));

  function check(id) {
    const skill = byId.get(id);
    if (!skill) return { ok: false, reason: 'unknown' };
    if (proficiency(skill) < skill.proficiency) return { ok: false, reason: 'proficiency' };
    if ((cooling.get(id) ?? 0) > 0) return { ok: false, reason: 'cooldown' };
    const extra = allowed(skill);
    if (extra) return { ok: false, reason: extra };
    return { ok: true, reason: '' };
  }
  function start(skill, events) {
    if (play) events.push({ type: 'end', skill: play.skill.id, connected: true, frame: clock });
    play = { skill, t: 0, struck: 0 };
    cooling.set(skill.id, skill.cooldown);
    events.push({ type: 'start', skill: skill.id, frame: clock });
  }

  const api = {
    /** 現在按下能不能發動：{ok, reason}。reason：unknown／proficiency／cooldown／busy 或樓層自訂。 */
    canUse(id) {
      const r = check(id);
      return r.ok && !free(byId.get(id)) ? { ok: false, reason: 'busy' } : r;
    },
    /**
     * 按下技能。可立即發動就在下一次 step() 開始；忙碌中（前搖、命中、硬直）就緩衝，只保留最新一次。
     * 回傳 'accepted'（發動或已緩衝）或 'rejected'。
     */
    press(id) {
      if (!check(id).ok) return 'rejected';
      queued = { id, left: buffer, at: clock };
      return 'accepted';
    },
    /** 給 action-bridge adapter：只處理 bindings 裡的動作的 start／fire，其他回 'unsupported'。 */
    dispatch(e) {
      const id = bindings[e?.id];
      if (!id) return 'unsupported';
      if (e.phase !== 'start' && e.phase !== 'fire') return 'accepted';
      return api.press(id);
    },
    /** 被打斷（受擊硬直、倒地、離場）：停止目前招式與緩衝，之後不再有命中。冷卻照算。 */
    interrupt(reason = 'hit') {
      const events = [];
      if (play) events.push({ type: 'interrupted', skill: play.skill.id, reason, frame: clock });
      play = null;
      queued = null;
      return events;
    },
    /** 推進一格（1/60 秒）。回傳本格事件：start／hit（含第幾擊與倍率）／end／interrupted。 */
    step() {
      const events = [];
      clock++;
      for (const [id, n] of cooling) if (n > 0) cooling.set(id, n - 1);
      if (queued) {
        const skill = byId.get(queued.id);
        if (check(queued.id).ok && free(skill)) { start(skill, events); queued = null; }
        else if (--queued.left < 0 || !check(queued.id).ok) queued = null;
      }
      if (play) {
        const { skill } = play;
        skill.hits.forEach((h, i) => {
          if (play.t === h.from) events.push({ type: 'hit', skill: skill.id, index: i, multiplier: h.multiplier, from: h.from, to: h.to, frame: clock });
        });
        play.t++;
        if (play.t >= skill.total) { events.push({ type: 'end', skill: skill.id, connected: false, frame: clock }); play = null; }
      }
      return events;
    },
    /** 目前狀態，給動畫、HUD 與判定使用。 */
    get state() {
      return {
        skill: play?.skill.id ?? null, phase: phaseOf(play), frame: play?.t ?? 0,
        hitting: Boolean(play && play.skill.hits.some(h => play.t - 1 >= h.from && play.t - 1 <= h.to)),
        queued: queued?.id ?? null,
      };
    },
    /** 剩餘冷卻格數。 */
    cooldown(id) { return cooling.get(id) ?? 0; },
    /** 離場或重生時清空。 */
    reset() { play = null; queued = null; cooling.clear(); },
  };
  return api;
}
