# PR 說明草稿：美術聖經改採 B+（怪物與守層 Boss）

> 本檔是送出前的草稿。分支 `docs/art-bible-bplus`（工作目錄 `D:/work_git/sao-art-bible`），本機提交 `e056f652`，**尚未 push**。PR 本文從下一個分隔線開始複製。勾選框一律保持空白，由使用者本人逐字讀過後自行勾選。

---

## 標題

`docs(art): 怪物與守層 Boss 改採 B+ 日系半寫實動畫風（#464）`

## 📝 本次 PR 概要（Summary）

- **關聯樓層或模組**：`ART_DIRECTION_BIBLE.md`、Issue #464
- **改動內容**：依 #464 維護者決議第五節，把怪物與守層 Boss 統一為日系半寫實動畫 3D（B+），並把第 24 層的共用怪物納入圖例。角色、裝備、場景與 UI 的既有方向不變，只動怪物相關段落。

### 與 #464 第五節的逐點對應

| #464 第五節 | 本 PR 的修改 |
| --- | --- |
| 1. 第 1 節：怪物與 Boss 統一採日系半寫實動畫造型；保留結構、剪影與材質辨識度；避免照片級動物、Q 版、粗黑描邊與結構錯亂；其他方向不變 | 第 1 節表格「怪物與守層 Boss」一列改寫：標準欄改為「日系半寫實動畫 3D（B+）」，雙色階與柔和分層明暗皆可選用、物種與生態由各層自由；禁止欄改為照片級真實動物外觀、Q 版比例、純黑粗描邊、結構錯亂。表格下加一行註明依 #464，其他對象方向不變 |
| 第五節末段：先把第 24 層的例子納入圖例，讓人看得出哪裡統一、哪裡自由 | 第 1 節新增「怪物 B+ 圖例：第 24 層共用怪物」：蘆影狼、鋸額澤蟹、裂帆鱸、鏽閘衛四張既有預覽圖（倉庫相對路徑 `docs/shared/models/previews/monster_*.webp`，6–22 KB，未新增圖檔），每張附一句「看哪裡」。下方列「全塔統一」與「各層自由」兩行，並註明預覽圖打光不一、只供對照設計 |
| 2. 第 3 節：怪物可依材質需求選用底色圖、金屬度與粗糙度參數、法線及 ORM；以實際受光驗收；遠距版可簡化 | 第 3 節第 3 點的全套貼圖要求限定為環境、建築、武器、鎧甲與角色（原要求不變）；新增第 4 點「怪物材質依需求組合」，說明可只用一張底色圖加 `metallicFactor`／`roughnessFactor`（例：蘆影狼金屬度 0、粗糙度 0.92），需要分出濕木與鏽鐵時再加分區貼圖，以實際受光驗收，`_low` 遠距版可簡化 |
| 3. 第 4 節：怪物兩套提示詞合成一套，另加物種與 Boss 補充；雙色階與柔和分層都可用；武器、防具、場景提示詞獨立 | 刪除「寫實風／動漫風」擇一的兩段，改為一套「B+ 統一」鎖定詞（含 `cel shading or soft layered shading`、`no photorealistic animal look`、`no thick black outlines`）。新增物種補充（走獸、甲殼類、魚類與水生、構造體）與 Boss 補充（重心、起手可讀、高光不得遮住起手）。武器／防具／場景與角色的鎖定詞一字未改 |
| 4. 驗收與過渡：附角色同框的日照與暗處畫面，固定鏡頭距離、曝光與光源；Boss 附起手到命中短片；舊資產照常使用，常見怪物下次改版時對齊 | 新增第 5 節「怪物與守層 Boss 驗收與過渡」四點：角色同框畫面、Boss 起手短片、建議流程（先定 2D 造型再做 3D，第 24 層五款共用怪物即依此製作）、既有資產不要求重做或下架 |

### 沒有改的部分

- 第 1 節的環境、裝備、角色、UI 四列，第 2 節尺規，第 3 節第 1、2 點，第 4 節的武器／防具／場景與角色鎖定詞。
- 沒有新增或修改任何圖片、模型檔；圖例只引用已合併（#456、#459）的預覽圖。
- 其他文件目前沒有引用「寫實或動漫風」的舊說法，不需連動修改。

### 驗證

- `python scripts/validate_floors.py`：通過（100 層、64 個樓層包）。
- `python scripts/validate_creatures.py`：通過。
- `git diff --check`：無空白問題。
- 圖例的四張圖已確認存在於 main（`git ls-tree`），大小 6,016–22,426 位元組。
- 請在 GitHub 的 Files changed 預覽確認四張圖正常顯示。

## 🤖 AI 協作聲明（AI Disclosure）

- [ ] 純人類原創
- [ ] 使用 AI 輔助發想、結構補全或翻譯，並已由本人逐字審校，符合 [`AI_COLLABORATION.md`](https://github.com/waterdolphinkiller/sao-100-floors/blob/main/AI_COLLABORATION.md)

（說明：本 PR 的文字由 Claude 依 #464 維護者決議起草，送出前須由本人逐字讀過再勾選。）

## ⚖️ 設定修改級別（如涉及他人既有設定，見 `lore/CONFLICT_AND_EDIT_POLICY.md`）

- [ ] 全新原創內容（無改動他人既有設定）
- [ ] Tier 1 無痛優化（錯字 / 翻譯 / 格式）
- [ ] Tier 2 相容擴寫（已在下方 `@原作者` 或 `@層主`）
- [ ] Tier 3 / Tier 4 實質改寫或架構變更（已取得同意或關聯 RFC Issue）
- [ ] `[Upgrade Challenge]` 品質升級覆寫挑戰（已對照 `lore/NARRATIVE_CRAFT_STANDARD.md` 六維量表說明優勢並 `@原作者` 展開 7 天切磋）

（建議：屬於全塔美術規範修改，關聯 RFC Issue #464，且維護者已在該 Issue 決議並邀請送出，可勾 Tier 3 / Tier 4。最後由本人決定。）

## ✅ 提交前檢查清單（Checklist）

- [ ] 遵守「無魔法、重物理與五感真實感」的世界觀憲章（[`lore/world-charter.md`](https://github.com/waterdolphinkiller/sao-100-floors/blob/main/lore/world-charter.md)）
- [ ] 本次提交均為非營利原創同人內容，無官方拆包素材或侵權音訊/圖片
- [ ] 已同意內容按 CC BY-SA 4.0、程式碼按 MIT 協議開源釋出
- [ ] 已執行 `python scripts/validate_floors.py` 並通過檢查（或由 GitHub Actions 自動驗證）

Closes #464

🤖 Generated with [Claude Code](https://claude.com/claude-code)

---

## 送出前提醒（不放進 PR 本文）

1. 推送：`git -C D:/work_git/sao-art-bible push fork docs/art-bible-bplus`（先確認 remote 名稱），再從 fork 開 PR 到上游 `main`。
2. `Closes #464` 會在合併時關閉 Issue；若維護者想讓 #464 保持開啟追蹤第 10、27 層跟進，改成 `Refs #464`。
3. 本機 `validate_integration.py` 會因 sparse checkout 缺 `docs/shared/avatar/kirito-anims.glb` 報錯，與本 PR 無關，CI 上是完整簽出。
4. 提交訊息寫「human review pending」，使用者讀完後如需改寫可 `git commit --amend` 再推。
