"""What the browser checks of Floor 24 read from its save and put there, whether the shared save is used (save-adapter.js SHARED) or the floor's own."""
import json

# The floor's names and texts as they were last written. The shared save may copy itself to sao_save_state after every write; where it does not,
# the game itself says what it holds, and only a look after a reload shows what was kept.
KV = ("((JSON.parse(localStorage.getItem('sao_save_state')||'{}').floor024_world||{}).kv||(window.test24?.store?JSON.parse(test24.store.exportText()).data:null)"
      "||JSON.parse(localStorage.getItem('floor-024:save')||'{}').data||{})")
# The Col of all floors in the shared save; with the floor's own save, its record.
COL = "(JSON.parse(localStorage.getItem('sao_save_state')||'{}').player?.col ?? JSON.parse(" + KV + "['floor-024:wallet']||'{}').col ?? 0)"
SETTLE = "window.test24?.store?.flush?.()"
EMPTY = """async items => {
  localStorage.clear();
  await new Promise((done, fail) => { const r = indexedDB.deleteDatabase('aincrad-save'); r.onsuccess = done; r.onerror = () => fail(r.error); setTimeout(() => fail(new Error('the save is still open')),10000); });
  for (const [name, text] of Object.entries(items)) localStorage.setItem(name,text);
}"""


def record(name):
    """The JavaScript for one record, read as JSON."""
    return f"JSON.parse({KV}['{name}']||'{{}}')"


def look(page, code):
    """Reads after what the game has changed so far is written: the shared save is written in the background."""
    page.evaluate(SETTLE)
    return page.evaluate(code)


def seed(page, items):
    """Begins again as a browser that holds only `items`, set before the game opens: progress of before is moved into the shared save once, at the first opening.
    Done from a page of the same site without the game, which would write its own save on leaving. The caller waits for the game."""
    url = page.url
    page.goto(url.split("/demos/")[0] + "/demos/floor-024/minigame-flag.js")
    page.evaluate(EMPTY, {name: text if isinstance(text, str) else json.dumps(text) for name, text in items.items()})
    page.goto(url)
