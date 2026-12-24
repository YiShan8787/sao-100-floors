// 層內存檔 floor-save.js：存不進去時，匯出的文字仍要帶走最新的進度。
import assert from 'node:assert/strict';
import test from 'node:test';
import { bufferSave, createFloorSave } from '../floor-save.js';

const FILE = createFloorSave({ floor: 85, prefix: 'f085.', oneTab: true, adoptOnce: true });
const box = (start = {}) => {
  const map = new Map(Object.entries(start));
  return { map, full: false, get length() { return map.size; }, key: (i) => [...map.keys()][i] ?? null, getItem: (k) => map.get(k) ?? null,
    setItem(k, v) { if (this.full) throw Object.assign(new Error('full'), { name: 'QuotaExceededError' }); map.set(k, String(v)); }, removeItem: (k) => map.delete(k) };
};
const timers = { setTimeout: () => 1 };
const text = (data) => JSON.stringify({ format: FILE.format, version: 1, floor: 85, savedAt: null, data });
const open = async (storage, o = {}) => { const told = []; return { told, store: bufferSave(await FILE.openSave({ storage }), { timers, onProblem: (code) => told.push(code), ...o }) }; };
const no = () => { throw new Error('SecurityError'); };

/** 每一種存不進去的情況：[代碼, 開好的存檔, 原本存著的內容] */
const CASES = {
  blocked: async (o) => [await open({ length: 0, key: no, getItem: no, setItem: no, removeItem: no }, o), {}],
  full: async (o) => { const s = box({ [FILE.saveKey]: text({ 'f085.col': '1', 'f085.bag': '{}' }) }), a = await open(s, o); s.full = true; return [a, { 'f085.bag': '{}' }]; },
  damaged: async (o) => [await open(box({ [FILE.saveKey]: '{broken' }), o), {}],
  tab: async (o) => { const s = box({ [FILE.saveKey]: text({ 'f085.bag': '{}' }) }), a = await open(s, o), b = await open(s); b.store.setItem('f085.col', '5'); b.store.flush(); return [a, { 'f085.bag': '{}' }]; },
};
for (const [code, make] of Object.entries(CASES)) test(`先寫入再匯出（${code}）：匯出的是最新進度，可在別處匯入，Boss 戰中尚未結算的不算`, async () => {
  let boss = false;
  const [{ store, told }, kept] = await make({ hold: () => boss });
  store.setItem('f085.col', '77'); boss = true; store.setItem('f085.quest', 'unsettled');
  const out = store.exportText();
  assert.deepEqual(told, [code]);
  assert.deepEqual(JSON.parse(out).data, { ...kept, 'f085.col': '77' });
  const other = box(); assert.deepEqual((await open(other)).store.importText(out), { ok: true });
  assert.equal(JSON.parse(other.getItem(FILE.saveKey)).data['f085.col'], '77');
  boss = false; assert.equal(JSON.parse(store.exportText()).data['f085.quest'], 'unsettled', '戰鬥結束後就算進去');
  assert.equal(store.getItem('f085.col'), '77', '匯出不影響正在玩的進度');
});
