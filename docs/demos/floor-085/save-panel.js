// 日誌的「存檔」分頁：保存狀態、匯出、匯入、重新開始（要按兩次）。
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class SavePanel {
  constructor(store, { reload = () => location.reload(), busy = () => false } = {}) { Object.assign(this, { store, reload, busy, note: '', sure: false, text: '' }); }
  reset() { this.note = ''; this.sure = false; this.text = ''; }
  html() {
    if (!this.busy()) this.store.flush();
    const at = this.store.info().savedAt, problem = this.store.problem();
    return `<section class="save"><p>${problem ? `<b>${esc(problem)}</b>` : at ? `上次保存　${esc(new Date(at).toLocaleString('zh-TW', { hour12: false }))}` : '還沒有存檔'}</p>
      <p class="rw">進度會自動保存。Boss 戰中不保存，戰鬥結束後才寫入。</p>
      <textarea rows="4" aria-label="存檔文字" placeholder="匯出的文字會出現在這裡；要匯入時把文字貼上">${esc(this.text)}</textarea>
      <p><button data-save="export">匯出</button> <button data-save="import">匯入</button> <button data-save="reset">${this.sure ? '確定重新開始' : '重新開始'}</button></p>
      <p role="status">${esc(this.note)}</p></section>`;
  }
  /** 按鈕；回傳後由日誌重畫 */
  act(kind, text) {
    if (kind === 'export') { this.sure = false; this.text = this.store.exportText(); this.note = '已產生存檔文字，請全選複製保存'; return; }
    this.text = text;
    if (kind === 'reset' && !this.sure) { this.sure = true; this.note = '再按一次會清除本層全部進度（音樂與日夜設定保留）'; return; }
    this.sure = false;
    const r = kind === 'reset' ? this.store.reset() : this.store.importText(text.trim());
    this.note = r.ok ? '完成，正在重新載入' : `沒有完成：${r.reason}`;
    if (r.ok) this.reload();
  }
}
