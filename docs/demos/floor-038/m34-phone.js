// AI-assisted（Claude Code，claude-opus-5-6）· 第 38 層 M34 手機版的省記憶體與省面數：開關與共用工具。電腦一律不啟用，輸出與原本相同。human_reviewed: false
// 觸控裝置自動開（判斷同 m3.js）；網址 phone=0 關掉、phone=1 在電腦上試，方便前後對照。
export function phone34(q) { const v = q && q.get('phone'); if (v === '0' || v === '1') return v === '1'; return (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) || (typeof navigator !== 'undefined' && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)); }

export class Grow { // 會自己長大的定長型別陣列：建城時代替一般陣列的 push，暫存只佔原本的三分之一左右
  constructor(C, n = 1 << 16) { this.C = C; this.a = new C(n); this.length = 0; }
  push(...v) { const n = this.length + v.length; if (n > this.a.length) { const b = new this.C(Math.max(n, Math.ceil(this.a.length * 1.6))); b.set(this.a); this.a = b; } for (let i = 0; i < v.length; i++) this.a[this.length + i] = v[i]; return (this.length = n); }
  take() { const r = this.a.slice(0, this.length); this.a = null; return r; }
}
export const thin34 = (P, min = 0.2) => { const d = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; return Math.min(d(P[0], P[1]), d(P[1], P[2])) < min * min; }; // 一個面是不是窄到手機上看不出來
// 位置改存 16 位元（整件等比例縮放，靠網格的位置與縮放還原，誤差約 4 公釐）、貼圖座標改存半精度
export function pack34(T, g, mesh, uv = 'uv') {
  const P = g.attributes.position, n = P.count, a = P.array, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const v = a[i * 3 + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
  const S = Math.max(1e-3, ...hi.map((v, k) => v - lo[k])), Q = new Uint16Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) Q[i * 4 + k] = Math.round(((a[i * 3 + k] - lo[k]) / S) * 65535);
  g.setAttribute('position', new T.BufferAttribute(Q, 4, true)); half34(T, g, uv); mesh.position.set(...lo); mesh.scale.setScalar(S); mesh.updateMatrix(); return { lo, S };
}
export function half34(T, g, k) { const u = g.attributes[k]; if (!u || u.array.constructor !== Float32Array) return; const H = new Uint16Array(u.array.length); for (let i = 0; i < H.length; i++) H[i] = T.DataUtils.toHalfFloat(u.array[i]); g.setAttribute(k, new T.Float16BufferAttribute(H, u.itemSize)); }
// 只留這組索引用到的頂點，回傳新的幾何
export function pick34(T, at, ix) {
  const nv = at.position.count, to = new Int32Array(nv).fill(-1), from = [], I = new Uint32Array(ix.length); for (let i = 0; i < ix.length; i++) { const v = ix[i]; if (to[v] < 0) { to[v] = from.length; from.push(v); } I[i] = to[v]; }
  const g = new T.BufferGeometry(); for (const k in at) { const z = at[k].itemSize, s = at[k].array, d = new s.constructor(from.length * z); for (let i = 0; i < from.length; i++) for (let q = 0; q < z; q++) d[i * z + q] = s[from[i] * z + q]; g.setAttribute(k, new T.BufferAttribute(d, z)); }
  g.setIndex(new T.BufferAttribute(I, 1)); return g;
}
// 已經分格（m25-cull 的 cells）的網格改短格式：格子中心跟著換到新的座標
export function slim34(T, e) { const { lo, S } = pack34(T, e.o.geometry, e.o); short34(T, e.o.geometry); for (const c of e.L) { c.c.x = (c.c.x - lo[0]) / S; c.c.y = (c.c.y - lo[1]) / S; c.c.z = (c.c.z - lo[2]) / S; } return e; }
// 法線改 8 位元、顏色改 8 位元（最大值超過 1 的改半精度）。顏色仍是三個分量，著色器不必重編
export function short34(T, g) {
  const N = g.attributes.normal, C = g.attributes.color; if (N && N.array.constructor === Float32Array && !N.isInterleavedBufferAttribute) { const n = N.count, q = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) q[i * 4 + k] = Math.round(127 * Math.max(-1, Math.min(1, N.array[i * 3 + k]))); g.setAttribute('normal', new T.BufferAttribute(q, 4, true)); }
  if (C && C.itemSize === 3 && C.array.constructor === Float32Array && !C.isInterleavedBufferAttribute) { let m = 0; const a = C.array, n = C.count; for (let i = 0; i < a.length; i++) if (a[i] > m) m = a[i]; const half = m > 1.004, q = half ? new Uint16Array(n * 4) : new Uint8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) q[i * 4 + k] = half ? T.DataUtils.toHalfFloat(a[i * 3 + k]) : Math.round(255 * Math.max(0, a[i * 3 + k])); const B = new T.InterleavedBuffer(q, 4); if (half) B.isFloat16BufferAttribute = true; g.setAttribute('color', new T.InterleavedBufferAttribute(B, 3, 0, !half)); }
}
