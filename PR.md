# feat(shared): 互動目標選取共用函式（#416「目標選取與提示」）

## 內容

依 #416 留言認領的一小塊，新增不含畫面的函式模組 `docs/shared/interact/`：

- 物件提供距離、可用條件、提示文字與 `use()`，`update()` 回傳唯一的目前目標 `{id, prompt}`。
- 目標重疊時以最近者為主；目前目標仍可用時，另一個要近 0.5 m（`margin` 可調）才切換，站在中間時提示不會來回跳。
- `dispatch(e)` 接到 S08 `action-bridge` 的 adapter：只處理 `world.interact`，目標必須是提示中的那一個。鍵盤 F（`bindKeyboard` 的 `getInteractTarget`）與觸控互動鍵走同一個動作。
- 每次 `update()` 之間最多執行一次 `use()`，連按不重複發獎。
- `blocked()`（對話、選單、輸入 ID）為真時沒有目標，按鍵一律拒絕。
- 在 `systems/integration/README.md` 登記為 S14。

寶箱、採集點、發獎與存檔不在本 PR 範圍，歡迎其他人接手。這次沒有接入任何樓層。

## 對「多個目標重疊時怎麼選」的做法

先採最近物件加遲滯。視線中心優先與玩家手動切換可以之後加在同一個選取函式上。

## 驗證

- `node --test docs/shared/interact/tests/*.test.mjs`：7 項通過。涵蓋門和寶箱並排時提示與執行一致、站在中間不跳動、目標不符被拒、連按只發一次、輸入 ID 時不觸發且回到遊戲只觸發一次、鍵盤與觸控經 action-bridge 選到相同目標。
- `node --test docs/shared/aincrad-hud/tests/action-bridge.test.mjs`：17 項通過，未修改既有模組。
- `python scripts/validate_integration.py`、`validate_floors.py`、`validate_demos.py`：通過。

## 待討論

- 若與 #415 的探索紀錄 PR 同時送出，兩者都在索引表加列（S13、S14），後合併者需解決表格衝突。
- 視線中心優先是否需要納入。

## 🤖 AI 協作聲明

本 PR 由 Claude Code（Claude Opus 5.5）依第 24 層層主指示撰寫程式、測試與說明，層主審閱後送出。授權與檢查清單由作者本人勾選。

🤖 Generated with [Claude Code](https://claude.com/claude-code)
