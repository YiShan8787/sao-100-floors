// AI-assisted（Claude Code，claude-opus-5-6）· 第 38 層 M34 手機版的純邏輯驗證（Node，不需瀏覽器與 three）。human_reviewed: false
// 用法（在 docs/demos/floor-038）：node m34-verify.mjs。離開碼 1＝有失敗。three 只用到的幾個類別以假物件代替。
const { phone34, thin34, pack34, short34, pick34, wait34 } = await import('./m34-phone.js'), { cells } = await import('./m25-cull.js'), rows = [], add = (n, ok, d) => rows.push([n, ok, d]);
class V { constructor(x = 0, y = 0, z = 0) { this.set(x, y, z); } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } setScalar(s) { return this.set(s, s, s); } copy(v) { return this.set(v.x, v.y, v.z); } applyMatrix4() { return this; } distanceTo(v) { return Math.hypot(this.x - v.x, this.y - v.y, this.z - v.z); } }
class A { constructor(array, itemSize, normalized = false) { Object.assign(this, { array, itemSize, normalized, count: array.length / itemSize }); } setUsage() { return this; } clearUpdateRanges() {} addUpdateRange() {} }
class G { constructor() { this.attributes = {}; this.index = null; this.drawRange = { start: 0, count: Infinity }; } setAttribute(k, a) { this.attributes[k] = a; } setIndex(i) { this.index = i; } setDrawRange(start, count) { this.drawRange = { start, count }; } }
const half = (h) => { const e = (h >> 10) & 31, m = h & 1023; return (h & 32768 ? -1 : 1) * (e ? 2 ** (e - 15) * (1 + m / 1024) : 2 ** -14 * (m / 1024)); }, f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
const toHalf = (v) => { f32[0] = v; const x = u32[0], e = ((x >> 23) & 255) - 112; return ((x >> 16) & 32768) | (e <= 0 ? 0 : (e << 10) | ((x >> 13) & 1023)); };
const T = { Vector3: V, BufferAttribute: A, Float16BufferAttribute: A, BufferGeometry: G, DynamicDrawUsage: 1, DataUtils: { toHalfFloat: toHalf }, Sphere: class { constructor() { this.center = new V(); this.radius = 0; } }, InterleavedBuffer: class { constructor(array, stride) { this.array = array; this.stride = stride; } }, InterleavedBufferAttribute: class { constructor(data, itemSize, offset, normalized) { Object.assign(this, { data, itemSize, offset, normalized, isInterleavedBufferAttribute: true }); } } };

// 1 開關
{ const set = (coarse, ua) => { globalThis.matchMedia = () => ({ matches: coarse }); Object.defineProperty(globalThis, 'navigator', { value: { userAgent: ua }, configurable: true }); }, bad = [];
  for (const [s, coarse, ua, w] of [['', false, 'Windows', false], ['', true, 'Windows', true], ['', false, 'iPhone', true], ['phone=0', true, 'iPhone', false], ['phone=1', false, 'Windows', true]]) { set(coarse, ua); if (phone34(new URLSearchParams(s)) !== w) bad.push(`${s || '（空）'} ${ua}`); }
  add('觸控裝置才開，網址可以指定', !bad.length, bad.join('、') || '5 種組合'); }

// 2 短格式：還原後的誤差
{ const n = 3000, P = new Float32Array(n * 3).map((_, i) => ((i * 7919) % 100003) / 100003 * 280 - 90), U = new Float32Array(n * 2).map((_, i) => (i % 97) / 12), N = new Float32Array(n * 3), C = new Float32Array(n * 3).map((_, i) => (i % 13) / 13); for (let i = 0; i < n; i++) { const a = i * 0.37, b = i * 0.11; N.set([Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)], i * 3); }
  const g = new G(); g.setAttribute('position', new A(P, 3)); g.setAttribute('uv', new A(U, 2)); g.setAttribute('normal', new A(N, 3)); g.setAttribute('color', new A(C, 3)); const m = { position: new V(), scale: new V(), updateMatrix() {} }; pack34(T, g, m); short34(T, g);
  let ep = 0, eu = 0, en = 0, ec = 0; const q = g.attributes; for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { ep = Math.max(ep, Math.abs(q.position.array[i * 4 + k] / 65535 * m.scale.x + [m.position.x, m.position.y, m.position.z][k] - P[i * 3 + k])); en = Math.max(en, Math.abs(q.normal.array[i * 4 + k] / 127 - N[i * 3 + k])); ec = Math.max(ec, Math.abs(q.color.data.array[i * 4 + k] / 255 - C[i * 3 + k])); } for (let k = 0; k < 2; k++) eu = Math.max(eu, Math.abs(half(q.uv.array[i * 2 + k]) - U[i * 2 + k])); }
  add('短格式還原：位置 5 公釐、其他 1% 以內', ep < 0.005 && eu < 0.01 && en < 0.01 && ec < 0.01, `位置 ${(ep * 1000).toFixed(1)} 公釐、貼圖座標 ${eu.toFixed(4)}、法線 ${en.toFixed(4)}、顏色 ${ec.toFixed(4)}`); }
{ const at = { position: new A(new Float32Array([0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3]), 3) }, g = pick34(T, at, [3, 1, 3]); add('只留用到的頂點，順序對得上', g.attributes.position.array.join() === '3,3,3,1,1,1' && g.index.array.join() === '0,1,0', g.index.array.join()); }
add('窄面才判為看不出來', thin34([[0, 0, 0], [5, 0, 0], [5, 0.05, 0]]) && !thin34([[0, 0, 0], [1, 0, 0], [1, 1, 0]]), '5 公分與 1 公尺');

// 3 分格與遠級索引：200 m 的細格地面，分成 40 m 的格子
{ const W = 100, P = [], I = []; for (let z = 0; z <= W; z++) for (let x = 0; x <= W; x++) P.push(x * 2, 0, z * 2); for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) { const a = z * (W + 1) + x; I.push(a, a + W + 1, a + 1, a + 1, a + W + 1, a + W + 2); }
  const mk = (o) => { const g = new G(); g.setAttribute('position', new A(new Float32Array(P), 3)); g.setIndex(new A(new Uint32Array(I), 1)); return cells(T, { geometry: g, matrixWorld: null, onBeforeShadow() {}, onAfterShadow() {} }, 40, o); }, fr = { intersectsSphere: () => true }, tri = (a) => { const s = []; for (let i = 0; i < a.length; i += 3) s.push([a[i], a[i + 1], a[i + 2]].join()); return s.sort().join(';'); }, sent = (e) => { const { start, count } = e.o.geometry.drawRange; return e.o.geometry.index.array.slice(start, start + count); };
  const area = (a) => { let s = 0; for (let i = 0; i < a.length; i += 3) { const [p, q, r] = [a[i], a[i + 1], a[i + 2]].map((v) => [P[v * 3], P[v * 3 + 2]]); s += Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / 2; } return s; }, cam = { position: new V(20, 0, 20) }, all = tri(I);
  const pc = mk({ shadow: false }); pc.cull(fr, cam); add('沒有遠級（電腦）時送出的面一個不少、一個不變', tri(sent(pc)) === all, `${sent(pc).length / 3} 面`);
  const ph = mk({ shadow: false, lod: [[60, 8, true]] }); ph.cull(fr, cam); const s = sent(ph), a = area(s); add('手機的遠格面數變少，而且沒有破洞', s.length < I.length * 0.6 && Math.abs(a / 40000 - 1) < 0.08, `${I.length / 3} → ${s.length / 3} 面，面積 ${(a / 400).toFixed(1)}%`);
  cam.position.set(100, 0, 100); const near = mk({ shadow: false, lod: [[1e6, 8, true]] }); near.cull(fr, cam); add('距離內仍送完整的一份', tri(sent(near)) === all, `${sent(near).length / 3} 面`); ph.full(); add('整件送出時回到完整的一份', tri(sent(ph)) === all, `${sent(ph).length / 3} 面`); }

// 4 等待：慢只提示，壞了才往外丟
{ let said = 0; const v = await wait34(new Promise((r) => setTimeout(() => r('好'), 130)), 40, () => said++), n = said; await new Promise((r) => setTimeout(r, 100)); add('超過時限只提示、照樣等到完成，之後不再提示', v === '好' && n >= 2 && said === n, `提示 ${n} 次`);
  let err = ''; try { await wait34(Promise.reject(new Error('貼圖缺檔')), 40, () => {}); } catch (e) { err = e.message; } add('真的失敗照樣往外丟', err === '貼圖缺檔', err || '（沒有丟出）'); }

for (const [n, ok, d] of rows) console.log(`${ok ? '✓' : '✗'} ${n}\n    ${d}`); const bad = rows.filter((r) => !r[1]).length; console.log(`\nM34 純邏輯驗證：${bad ? '不通過' : '通過'} ${rows.length - bad}／${rows.length}`); process.exit(bad ? 1 : 0);
