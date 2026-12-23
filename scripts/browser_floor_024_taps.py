"""Quick double taps on a phone: every tap on the picture, the stick, the skill buttons, the menus and a text field counts as it did before the page stopped them from zooming."""
PHONE = dict(viewport={"width": 844, "height": 390}, has_touch=True, is_mobile=True)
WATCH = """() => {
  const {actions,hud} = test24, {dispatch} = actions;
  window.sent = [];
  window.stopped = [];
  actions.dispatch = e => {
    if (!/^(audio|camera)/.test(e.id)) sent.push(e.id+(e.phase ? ':'+e.phase : ''));
    return /^combat|sprint/.test(e.id) ? 'accepted' : dispatch(e);
  };
  if (test24.fight) test24.fight.view = () => ({ready:true});
  hud.render({combat:{ready:true}});
  addEventListener('touchend',e => stopped.push(e.defaultPrevented));
}"""
MENU = "document.querySelector('#menu').open"


def run(opened):
    with opened(**PHONE) as page:
        page.evaluate(WATCH)
        cdp = page.context.new_cdp_session(page)

        def finger(kind, *points, first=0):
            # touchStart lists every finger down; touchEnd only the one that lifts, or none for all.
            cdp.send("Input.dispatchTouchEvent", dict(type=kind, touchPoints=[dict(x=x, y=y, id=first + i) for i, (x, y) in enumerate(points)]))

        def middle(selector):
            box = page.locator(selector).first.bounding_box()
            return box["x"] + box["width"] / 2, box["y"] + box["height"] / 2

        def taps(at, times=2):
            for point in [at] * times:
                finger("touchStart", point)
                finger("touchEnd")
            page.wait_for_timeout(120)

        def expect_sent(want, what):
            got = page.evaluate("[sent.splice(0),stopped.splice(0)][0]")
            assert got == want, f"{what}: {got}, wanted {want}"

        # The picture: taps do nothing, a drag right after them still turns the camera.
        taps((420, 150))
        expect_sent([], "taps on the picture")
        yaw = page.evaluate("test24.actions.yaw")
        finger("touchStart", (420, 150))
        for x in (440, 470, 520):
            finger("touchMove", (x, 150))
        finger("touchEnd")
        page.wait_for_timeout(100)
        assert abs(page.evaluate("test24.actions.yaw") - yaw) > .2, "a drag no longer turns the camera"

        # Each tap on a skill button acts once.
        acts = [("attack", "combat.attack"), ("dodge", "move.sprint"), ("dash", "combat.dash"), ("main", "combat.skill"), ("burst", "combat.burst")]
        for act, event in acts:
            if page.locator(f"[data-act={act}]").is_visible():
                taps(middle(f"[data-act={act}]"), 3)
                expect_sent([event] * 3, act)
        taps(middle("[data-act=guard]"))
        expect_sent(["combat.parry:start", "combat.parry:stop"] * 2, "guard")

        # The stick still holds after a quick tap, also while the other thumb attacks.
        x, y = middle("#stick")
        taps((x, y))
        page.evaluate("sent.length = 0")
        finger("touchStart", (x, y))
        finger("touchMove", (x, y - 36))
        page.wait_for_timeout(100)
        moved = page.evaluate("sent.splice(0)")
        assert "move.forward:start" in moved, moved
        for _ in range(2):
            finger("touchStart", (x, y - 36), middle("[data-act=attack]"))
            finger("touchEnd", middle("[data-act=attack]"), first=1)
        page.wait_for_timeout(100)
        expect_sent(["combat.attack"] * 2, "attack while running")
        finger("touchEnd")
        page.wait_for_timeout(100)
        assert "move.forward:stop" in page.evaluate("sent.splice(0)"), "the stick was not let go"

        # Buttons that use click get both taps: the sound goes off and on again, also from the picture beside its text.
        for spot in ("#sound", "label.round svg"):
            if page.locator(spot).first.is_visible():
                taps(middle(spot))
                expect_sent(["sound.toggle"] * 2, spot)

        # The menu: two tabs in quick succession, and the text field keeps its own double tap.
        page.locator("#openMenu").tap()
        page.wait_for_function(MENU)
        page.wait_for_selector("#bagFilter")
        page.wait_for_timeout(500)
        page.evaluate("sent.length = 0")
        for i in (1, 2):
            box = page.locator(".mtab").nth(i).bounding_box()
            taps((box["x"] + box["width"] / 2, box["y"] + box["height"] / 2), 1)
        got = page.evaluate("sent.splice(0)")
        assert got == ["menu.tab"] * 2, got
        page.wait_for_timeout(400)
        page.evaluate("stopped.length = 0")
        taps(middle("#bagFilter"))
        assert page.evaluate("stopped.splice(0)") == [False, False], "a text field lost its double tap"
        assert page.evaluate("document.activeElement.id") == "bagFilter"
        page.keyboard.type("bun")
        assert page.locator("#bagFilter").input_value() == "bun"
        page.wait_for_timeout(400)
        # Two quick taps on "less" lower the volume twice.
        page.locator("#rail-settings").tap()
        page.wait_for_selector("#menu[data-page=settings]")
        page.wait_for_timeout(500)
        page.evaluate("sent.length = 0")
        taps(middle("#menu [data-key=music] .mstep"))
        expect_sent(["menu.setting"] * 2, "two quick taps on the music volume")
