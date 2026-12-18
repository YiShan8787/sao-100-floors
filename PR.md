# feat(shared): 探索紀錄共用模組（#415 最小範圍）

## 內容

依 #415 留言認領的範圍，新增不含畫面的探索紀錄模組 `docs/shared/exploration/`：

- 以「樓層 + 區域 ID」記錄，不同樓層的同名區域不會一起解鎖。
- 三種紀錄分開：`visited` 親自到訪、`walked` 走過的道路、`charted` 看過地圖（NPC 購圖）。
- 快捷傳送只認親自到訪（`canTravel`）。
- 存在 `localStorage['aincrad-exploration.v1']`，重開後保留；寫入前讀最新值取聯集，兩個分頁不會互相覆蓋；毀損或未知版本保留原值不覆寫。
- 只寫自己的鍵。#386 共用存檔定案後再決定是否搬入（可用 `exportJSON()` 或傳入相容的 `storage`）。
- 在 `systems/integration/README.md` 登記為 S13。

這次只交模組與測試，沒有接入任何樓層。第 24 層的地圖之後再改用它。

## 對 #415 兩個問題的做法

- 買圖：模組只記 `charted`，畫面要顯示多少由樓層決定；README 建議只顯示道路與已知地標。
- 「看過地圖」與「親自到訪」分開記錄。

## 驗證

- `node --test docs/shared/exploration/tests/*.test.mjs`：9 項通過。涵蓋首次只亮主城；探索一條路再買鄰區地圖，重開後兩區都保留，迷宮深處仍隱藏；換層同名區域不連動；快捷傳送只認親自到訪；分頁交錯；毀損檔不覆寫；唯讀模式。
- `python scripts/validate_integration.py`、`validate_floors.py`、`validate_demos.py`：通過。

## 待討論

- 儲存鍵與 #386 的整合方式。
- 區域 ID 是否統一沿用各層 `sub_zones`。

## 🤖 AI 協作聲明

本 PR 由 Claude Code（Claude Opus 5.5）依第 24 層層主指示撰寫程式、測試與說明，層主審閱後送出。授權與檢查清單由作者本人勾選。

🤖 Generated with [Claude Code](https://claude.com/claude-code)
