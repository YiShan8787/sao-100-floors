# feat(shared): 劍技執行核心（不含畫面）

## 為什麼

`systems/skills` 已有劍技規格（含 #435 補上的 `combat_spec` 格數），但沒有共用的執行程式，各層各寫一套前搖、硬直、冷卻與按鍵緩衝。本 PR 把「照規格跑一招」這段抽成不含畫面的核心，讓各層只接動畫、判定與傷害。

## 第 24 層程式的評估：哪些可以共用

| 第 24 層檔案 | 內容 | 結論 |
| --- | --- | --- |
| `skills.js` | 冷卻、能量、按鍵等待（`wait`）、格擋與彈反時窗 | **冷卻與按鍵緩衝**可共用，已抽成本模組。能量與格擋依賴本層設計與 #315 體能系統，暫不放入 |
| `strike.js` | 普攻第幾劍、緩衝、接續與回架勢、固定腳 | 緩衝與「收招後才接」的時序可共用（本模組的 `buffer`）；動作連段、固定腳與骨架相關，留在樓層 |
| `combo.js` | 連擊數與傷害加成 | 純計算、可共用，但加成數值屬本層調校，等全塔數值定案再提 |
| `combat-data.js` | 全部數字 | 屬本層調校，不共用；共用核心直接讀 `systems/skills` 規格 |
| `skill-book.js`、`learned.js`、`loadout.js` | 學會哪些、技能槽與存檔 | 依賴存檔（#386）與技能槽規則，另案 |
| `skill-system.js` | 把上述組起來 | 本層組裝，不共用 |

動畫、劍光、音效、碰撞判定（`hit.js`）都不在範圍內。

## 內容

新增 `docs/shared/skill-core/`：

- `skillFromSpec(spec, {floor})`：把規格 frontmatter 轉成執行資料。有 `combat_spec` 照格數，沒有就由 `motion_duration_sec`、`post_motion_delay_sec`、`hits` 推算並標 `derived`。冷卻只讀傳入樓層的 `floor_tuning`，全塔預設無冷卻。
- `createSkillCore({...})`：`canUse`、`press`、`dispatch`（接 S08 action-bridge 的 `combat.skill`／`combat.burst`）、`step`（每 1/60 秒，回傳 start／hit／end／interrupted 事件）、`state`、`interrupt`、`cooldown`、`reset`。
- 忙碌時按鍵緩衝（預設 12 格），只保留最新一次。
- 不允許通用取消：收招尾段只有 `canConnect` 允許的組合可以銜接，對應核心規範「Skill Connect 需符合條件」。
- 數值全部沿用規格，標 provisional。
- 在 `systems/integration/README.md` 登記為 S16。

沒有接入任何樓層。

## 驗證

- `node --test docs/shared/skill-core/tests/*.test.mjs`：7 項通過。涵蓋格數與規格檔一致、階段與命中事件、冷卻中不能發動、硬直期間緩衝與過期、連段窗口、被打斷後無命中、熟練度與樓層條件、經 action-bridge 的觸控技能鍵。
- `python scripts/validate_integration.py`、`validate_floors.py`、`validate_demos.py`：通過。

## 合併順序

探索紀錄（S13）、互動目標選取（S14）、任務日誌（S15）與本 PR（S16）都在接入索引表加列。建議依 S13 → S14 → S15 → S16 合併，後合併者保留全部列與說明段落即可。

## 待討論

- 鍵盤 E／Q 目前不在 `action-bridge` 的 `bindKeyboard` 內（RFC-0004 仍為草案），本 PR 不改 bridge。
- 冷卻是否該成為全塔規則，或維持只用硬直平衡、冷卻留在各層調校。
- 能量、體力消耗等 #315 定案後再接入 `allowed`。
- 規格 frontmatter 的 YAML 解析由樓層處理，是否要提供共用的轉 JSON 步驟。

## 🤖 AI 協作聲明

- [ ] 本 PR 由 Claude Code（Claude Opus 5.5）依第 24 層層主指示撰寫程式、測試與說明，本人已審閱。（由作者本人勾選）

🤖 Generated with [Claude Code](https://claude.com/claude-code)
