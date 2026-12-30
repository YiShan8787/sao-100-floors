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
