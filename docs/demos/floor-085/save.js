// 本層進度的唯一入口：任務、背包、Col、經驗值、主角與設定都存在同一份有版本的存檔（鍵 floor-085:save）。
// 做法在共用模組 docs/shared/aincrad-save/floor-save.js（和第 24 層同一份），這裡只有本層的名稱與舊鍵處理。
import { STORAGE_NOTICE, TEMP_NOTICE } from '../../shared/aincrad-save/notices.js';
import { createFloorSave, bufferSave } from '../../shared/aincrad-save/floor-save.js';

// 存檔裡的名稱。前十個是改版前直接放在 localStorage 的鍵，名稱與內容格式都不變，第一次開啟時搬進存檔。
export const KEYS = {
  quest: 'f085.quest', side: 'f085.sidequests', bag: 'f085.bag', col: 'f085.col', shop: 'f085.shop', lock: 'f085.tutorialLock',
  tools: 'f085.tools', discovered: 'f085.discovered', mute: 'f085.mute', returnSeen: 'f085.bossReturnSeen',
  growth: 'f085.growth', hero: 'f085.hero', night: 'f085.night',
};
// 設定不算進度：重新開始時保留，Boss 戰中也照常保存
const SETTINGS = [KEYS.mute, KEYS.night];
const JSON_KEYS = [KEYS.quest, KEYS.side, KEYS.bag, KEYS.shop, KEYS.lock, KEYS.tools, KEYS.discovered, KEYS.growth];
export const FILE = createFloorSave({ floor: 85, prefix: 'f085.', keep: SETTINGS, oneTab: true, adoptOnce: true });

export const NOTICE = {
  blocked: '這個瀏覽器不允許保存，關閉分頁後進度會消失',
  full: '瀏覽器的儲存空間不足，進度尚未保存；清出空間後會自動再試',
  damaged: '存檔無法讀取，原檔已保留，本次進度不會保存。可到日誌「存檔」匯入或重新開始',
  tab: '另一個分頁有較新的進度，這個分頁不再保存。重新整理即可接續',
};

// 「存檔」分頁裡的完整說明，與共用存檔同一份文字；上面的是畫面中央一閃而過的短句
const DETAIL = { ...NOTICE, blocked: STORAGE_NOTICE.zh, damaged: TEMP_NOTICE.zh + '要恢復保存，請匯入備份或重新開始。' };

/** hold()：Boss 戰進行中回 true，期間的變動等戰鬥結束才一起寫入；notify(文字) 顯示提示 */
export async function openFloorSave({ storage, now, hold, notify = () => {}, ...rest } = {}) {
  const save = await FILE.openSave({ ...(storage ? { storage } : {}), ...(now ? { now } : {}) });
  const store = bufferSave(save, { hold, always: [...SETTINGS, KEYS.hero], onProblem: (code) => notify(NOTICE[code]), ...rest });
  // 個別項目壞掉時，該項目會從頭開始；先把原文留一份在存檔裡，之後還能人工救回
  for (const k of JSON_KEYS) {
    const text = store.getItem(k); if (text === null) continue;
    let bad = false; try { const o = JSON.parse(text); bad = k === KEYS.quest && o?.v !== 1; } catch { bad = true; }
    if (bad && store.getItem(k + '.damaged') === null) store.setItem(k + '.damaged', text);
  }
  return Object.assign(store, { problem: () => { const i = store.info(), code = i.trouble || (i.damaged ? 'damaged' : ''); return code ? DETAIL[code] : ''; } });
}

/** 累積經驗值；等級由 combat.js 的 growthAt 從它算出，不另外存 */
export function loadExp(store) {
  try { const n = JSON.parse(store.getItem(KEYS.growth))?.exp; return Number.isSafeInteger(n) && n >= 0 ? n : 0; } catch { return 0; }
}
export const saveExp = (store, exp) => store.setItem(KEYS.growth, JSON.stringify({ v: 1, exp }));
