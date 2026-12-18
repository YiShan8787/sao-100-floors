# PR 說明：共用模型「主城城門衛兵」減面（221,450 → 45,960 面）

> 本檔是送出前的草稿，含「PR 本文」與「送出用檔案清單」兩部分。PR 本文從下一個分隔線開始複製。已 commit 於分支 feat/gate-guard-lod（6e2bb9a7），尚未 push。

---

## 標題

`perf(shared-models): reduce npc_town_gate_guard from 221k to 46k triangles`

## 本文

### 摘要

共用 NPC 模型 `docs/shared/models/npcs/npc_town_gate_guard.glb`（主城城門衛兵）原本有 221,450 個三角面，比同場的轉移門（112,764 面）還重，是第 24 層轉移門廣場最重的模型。本 PR 把它減到 45,960 面，外形、貼圖與尺寸不變，直接覆蓋原檔，所有使用它的樓層都會換成新版。

### 前後數字

| 項目 | 減面前 | 減面後 | 變化 |
| --- | --- | --- | --- |
| 三角面 | 221,450 | 45,960 | −79.2% |
| 頂點 | — | 33,779 | |
| 檔案大小 | 2,746,464 B（2682 KB） | 717,712 B（701 KB） | −73.9% |
| 網格數 | 1 | 1 | 不變 |
| 貼圖 | 3 張 1024px WebP（BaseColor、Normal、MetallicRoughness） | 同一組，位元組完全相同 | 不變 |
| 高度 | 1.82 m | 1.82 m | 不變 |

減面前後的檔案都在單檔 3 MB 上限內。

### 做法

1. `scripts/build_floor_024_gateguard_lod.py`（Blender 4.5，背景模式）從提交 `ea7b837f` 取出原檔，重跑不會重複減面。
2. Blender 4.5 讀不了 `EXT_meshopt_compression`，所以先用 `scripts/floor_024_glb_tool.mjs unpack` 解開（使用倉庫內 `docs/demos/floor-010/vendor/libs/meshopt_decoder.module.js`）。
3. 原檔在每條 UV 與法線接縫都斷開，直接減面會裂開。先焊回一個封閉曲面，把 UV 接縫上的頂點標出來並加權保留，再用 collapse 減面到 5 萬面以下（目標 46,000）。
4. 匯出後用 `floor_024_glb_tool.mjs textures` 把原檔的三張 WebP 原封放回，避免經過 Blender 重新編碼而變糊或變大。
5. 輸出正、側、背三面對照圖與近看圖。

重建指令（從專案根目錄）：

```powershell
blender -b --factory-startup --python-exit-code 1 -P scripts/build_floor_024_gateguard_lod.py
```

### 對照圖

（送出時把 `.omc/floor-024-work/gateguard-lod/compare.png` 與 `compare_closeup.png` 拖進 PR 本文，GitHub 會自動上傳。）

- `compare.png`：上排是減面前，下排是減面後，由左到右是正面、側面、背面，同一機位與燈光。帽羽、披風邊紋、斜背包、皮帶扣環、靴子翻邊與手指都保留，看不出輪廓差異。
- `compare_closeup.png`：頭部與上半身的正、側、背近看，上下排同樣是前後對照。臉、髮束、帽羽、胸前繡紋與背後披肩紋路都沒有明顯差異。

### 對其他樓層的影響

- **第 34 層**：`docs/demos/floor-034/npc.js` 以同一路徑 `npcs/npc_town_gate_guard.glb` 載入，覆蓋後自動換成新版，不必改程式。第 34 層用 `getSmartGltfLoader()` 載入，新檔仍為 meshopt 壓縮，與原檔相同。
- **第 24 層**：`docs/demos/floor-024/main.js` 擺在轉移門廣場，同樣自動換新版。
- 檔名、路徑、高度、配色與授權都不變，`manifest.json` 只更新 `size_kb` 與 `triangles`。
- 原作者與維護者的同意：本樓層使用者已同意直接覆蓋共用檔，而不是另存一份低面數版本。

- **面數規範**：`systems/integration/README.md` 建議核心 NPC 15k–30k 面。本 PR 先從 221k 降到 46k（約 1/5），外觀不變；若需要再降到 30k 以內，可在後續 PR 處理。

### 測試方式

1. 檢查數字：

   ```powershell
   node scripts/floor_024_glb_tool.mjs stats docs/shared/models/npcs/npc_town_gate_guard.glb
   ```

   預期 `"triangles":45960`、`"bytes":1584788`，三張 `image/webp`。

2. 倉庫既有檢查：

   ```powershell
   python -X utf8 scripts/validate_floors.py
   python -X utf8 scripts/validate_demos.py
   ```

3. 目視：開第 24 層 demo 的轉移門廣場，以及第 34 層 demo 有城門衛兵的位置，確認衛兵站姿、位置、顏色與先前相同，主控台沒有載入錯誤。
4. 可選：照上面的重建指令在 Blender 4.5 重跑，輸出應與本 PR 的 GLB 相同。

### 注意

- 新檔沒有 `EXT_meshopt_compression`，只用 `EXT_texture_webp`；`manifest.json` 的 `compression` 欄與 `docs/shared/models/README.md` 開頭「所有模型都已啟用 `EXT_meshopt_compression`」目前與這個檔不符。見下方「送出前待決」。
- 腳本檔名帶 `floor_024` 前綴，因為是第 24 層提出的工作，但只處理共用檔。

🤖 Generated with [Claude Code](https://claude.com/claude-code)

---

## 送出前待決（不放進 PR 本文）

1. **meshopt 壓縮**：README 寫所有共用模型都啟用 `EXT_meshopt_compression`，manifest 的 `compression` 也仍寫這個值，但新檔沒有。二選一：
   - (建議) 由 modeler 用 `gltf-transform meshopt` 再壓一次（貼圖不動），檔案還會再小，之後重新量 `size_kb` 並改 manifest、兩份 README、本文數字。
   - 或保持不壓，把 manifest 這一筆的 `compression` 改成實際狀態，並在本文說明。
2. `docs/shared/models/README.md` 開頭的總計 **72.48 MB** 沒有重算，減面後約少 1.13 MB。是否一併改請維護者決定。
3. 第 34 層 demo 尚未實際開過新版衛兵，送出前要照「測試方式」第 3 點看一次。
4. 預覽圖 `docs/shared/models/previews/npc_town_gate_guard.webp` 外觀不變，不必重產；本機 sparse checkout 沒有這個檔，不要誤刪。

## 送出用檔案清單

從上游 `origin/main` 另開分支（例：`perf/shared-gateguard-lod`），只放以下 7 個檔，**不要**帶第 24 層的任何改動：

| 檔案 | 狀態 | 內容 |
| --- | --- | --- |
| `docs/shared/models/npcs/npc_town_gate_guard.glb` | 修改 | 減面後的模型（GLB 被 sparse checkout 排除，加入時用 `git add --sparse`） |
| `docs/shared/models/manifest.json` | 修改 | 此筆 `size_kb` 2682 → 1548、`triangles` 221450 → 45960 |
| `assets/models/manifest.yaml` | 修改 | 此筆 `size_kb` 2682 → 1548 |
| `docs/shared/models/README.md` | 修改 | 表格大小欄 2682 KB → 701 KB |
| `assets/README.md` | 修改 | 表格大小欄 2682 KB → 701 KB |
| `scripts/build_floor_024_gateguard_lod.py` | 新增 | Blender 減面與對照圖腳本 |
| `scripts/floor_024_glb_tool.mjs` | 新增 | meshopt 解開、貼圖回填、統計工具 |

（共 7 個檔：5 個修改、2 個新增。）

不放進 PR：`.omc/floor-024-work/gateguard-lod/` 下的中間檔（`original.glb`、`unpacked.glb`、`decimated_blender.glb`、截圖、`test.log`），對照圖只當 PR 附圖上傳；`floors/floor-024/` 的文件更新留在第 24 層自己的 PR。

注意：目前工作區這 5 個修改檔裡，只有守衛那幾行是本 PR 的改動，但 `feat/floor-024` 分支上可能還有其他未提交改動，從 `origin/main` 開新分支後請用 `git diff` 確認每個檔只差守衛那幾行。
