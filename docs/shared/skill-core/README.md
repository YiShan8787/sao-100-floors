# 劍技執行核心（skill-core）

規格：`systems/skills/`（含 `sword-skills/*.md` 的 `combat_spec`）、`systems/CORE_MECHANICS_SPEC.md` · 操作：S08 `aincrad-hud/action-bridge.js` · 狀態：**第一版，可選用，數值全為 provisional**

不含畫面的劍技執行核心：讀技能規格，處理發動條件、前搖、命中段、收招硬直、冷卻、輸入緩衝與連段銜接，以 60 FPS 的格推進並回傳事件。動畫、劍光、音效、碰撞判定與傷害計算都留給樓層。

## 規則

- 一招分三段：`startup` 前搖 → `active` 命中段 → `recovery` 收招硬直，格數直接取自規格的 `frames_60fps`。每段命中在 `hit_frames_60fps` 的第一格送出 `hit` 事件，附倍率。
- 規格沒有 `combat_spec` 時，由 `motion_duration_sec`、`post_motion_delay_sec`、`hits` 推算，並標 `derived`。
- **全塔規格沒有冷卻**（以硬直平衡）。只有傳入 `floor`、且該技能 `floor_tuning` 有寫 `cooldown_sec` 時才有冷卻，從發動那一格算起。
- 忙碌時（前搖、命中、硬直）按下的技能先緩衝 `buffer` 格（預設 12），只保留最新一次，硬直一結束就發動，過期作廢。
- **不允許通用取消**。收招最後 `connect` 格可直接接下一招，但只有 `canConnect(from, to)` 允許的組合才行（預設全部不行），對應核心規範中 Skill Connect 需符合條件的要求。
- `interrupt()`（受擊、倒地、離場）停止目前招式並清掉緩衝，之後沒有命中，冷卻照算。

## 接入

```js
import { skillFromSpec, createSkillCore } from '../../shared/skill-core/skill-core.js';
const skills = specs.map(s => skillFromSpec(s, { floor: 'floor_024' }));   // specs：規格 frontmatter 解析後的物件
const core = createSkillCore({
  skills,
  proficiency: s => save.proficiency[s.id] ?? 0,
  allowed: s => (s.tags.includes('burst') && energy < 100 ? 'energy' : ''),
  bindings: { 'combat.skill': 'sonic_leap', 'combat.burst': 'horizontal_square' },
});
// action-bridge adapter：dispatch: e => core.dispatch(e) !== 'unsupported' ? core.dispatch(e) : floorDispatch(e)
for (const e of core.step()) {           // 每 1/60 秒一次
  if (e.type === 'start') playAnimation(e.skill);
  if (e.type === 'hit') checkBladeHits(e.skill, e.index, e.multiplier);
}
if (heroStaggered) core.interrupt('stagger');
```

| 匯出 | 說明 |
| --- | --- |
| `skillFromSpec(spec, {floor})` | 規格 → 執行資料 `{id, startup, active, recovery, total, hits, cooldown, tags, provisional, derived}` |
| `createSkillCore({skills, proficiency, allowed, buffer, connect, canConnect, bindings})` | 建立核心 |
| `.canUse(id)` | `{ok, reason}`，reason：`unknown`／`proficiency`／`cooldown`／`busy` 或樓層自訂 |
| `.press(id)`、`.dispatch(e)` | 回傳 `accepted`／`rejected`（`dispatch` 對未綁定的動作回 `unsupported`） |
| `.step()` | 推進一格，回傳 `start`／`hit`／`end`／`interrupted` 事件 |
| `.state` | `{skill, phase, frame, hitting, queued}`，phase：`idle`／`startup`／`active`／`recovery` |
| `.interrupt(reason)`、`.cooldown(id)`、`.reset()` | 打斷、剩餘冷卻格數、離場清空 |

`FPS` 為 60。

## 不在範圍內

動畫、劍光、音效、命中判定（Hitbox）、傷害公式、體力與能量（#315）、熟練度累計、技能槽與學習。鍵盤 E／Q 目前不在 `action-bridge` 的 `bindKeyboard` 內，樓層可直接把同一動作交給 `dispatch`。

## 測試

```
node --test docs/shared/skill-core/tests/*.test.mjs
```

涵蓋：格數與 `systems/skills` 規格檔一致；階段與命中事件；冷卻中不能發動；硬直期間緩衝、過期作廢；連段窗口只允許資料允許的銜接；被打斷後無命中；熟練度與樓層條件；經 action-bridge 的觸控技能鍵。

_AI 協作聲明：使用 Claude Code 協助撰寫，依第 24 層層主指示，待人工審閱。_
