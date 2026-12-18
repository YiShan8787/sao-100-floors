# feat(shared): 任務日誌共用模組（#414 作者手寫任務）

## 內容

新增不含畫面的任務日誌模組 `docs/shared/quest-log/`：

- `defineQuests(list)`：以「樓層 + 任務 ID」定義任務、步驟、前置旗標與獎勵；檢查 ID、旗標格式（`flag_fNNN_*`）與重複。
- `createQuestLog({quests, flags, storage, readOnly})`：`accept`、`advance`、`claim`、`state`、`next`、`entries`、`unknownFlags`、`exportJSON`。
- 步驟只能照順序前進；`claim` 先寫入「已領」再回傳獎勵，寫入失敗不給，重開、重進、連按都只領一次。
- 步驟可標 `floor`，換層後日誌仍顯示下一步。
- 旗標由樓層的 `flags()` 讀取；讀不到時不前進，`unknownFlags()` 列出待確認欄位（跨層旗標目前不支援，見 RFC-0006 開放問題 5）。
- 存在 `localStorage['aincrad-quest-log.v1']`，寫前讀最新合併，毀損保留原值。#386 定案前不寫入共用存檔。
- 範例資料 `example-floor-024.js`：第 24 層任務板委託「鞋帶綁好再走」，**原創補完**。
- 在 `systems/integration/README.md` 登記為 S15。

本 PR 與 #405（RFC-0007）的生成任務分開，沒有接入任何樓層。

## 驗證

- `node --test docs/shared/quest-log/tests/*.test.mjs`：7 項通過。涵蓋不能跳步、中途重開續做、交貨後重進只顯示已領獎、連按不重複領獎、分頁交錯不回退、寫入失敗不給獎勵、不同樓層同名任務不衝突、跨層取件交貨與缺旗標時的待確認欄位、前置旗標、毀損存檔、唯讀模式。
- `python scripts/validate_integration.py`、`validate_floors.py`、`validate_demos.py`：通過。

## 合併順序

本 PR 與探索紀錄（S13，#415）、互動目標選取（S14，#416）都在接入索引表加列，會互相衝突。建議依 S13 → S14 → S15 合併，後合併者只需保留三列與三段說明。

## 待討論

- 跨層旗標的存放方式（等 the-seed 的 RFC 與 #386）。
- 跨層任務由起始樓層維護整條（目前做法），或各層只維護自己的步驟。

## 🤖 AI 協作聲明

- [ ] 本 PR 由 Claude Code（Claude Opus 5.5）依第 24 層層主指示撰寫程式、測試與說明，本人已審閱。（由作者本人勾選）

🤖 Generated with [Claude Code](https://claude.com/claude-code)
