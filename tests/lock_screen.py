"""Run against a production build with Python Playwright and installed Chrome."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import unquote

from playwright.sync_api import expect, sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def swipe(session, start, end):
    for kind, y in [("touchStart", start), ("touchMove", end), ("touchEnd", None)]:
        points = [] if y is None else [{"x": 110, "y": y}]
        session.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": points})


def assert_layout(page, width, height, device):
    page.set_viewport_size({"width": width, "height": height})
    expect(page.locator(".device-screen")).to_have_attribute("data-device", device)
    for selector in [".clock-time", ".calendar-date", ".unlock", ".system-status"]:
        box = page.locator(selector).bounding_box()
        assert 0 <= box["x"] and box["x"] + box["width"] <= width + 1, (width, selector)
        assert 0 <= box["y"] and box["y"] + box["height"] <= height + 1, (height, selector)
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    desktop = device == "desktop"
    for selector, name in [
        (".lock-wallpaper", "mac lock screen wallpaper" if desktop else "bench-lock"),
        (".home-wallpaper", "mac wallpaper" if desktop else "iphone wallpaper"),
    ]:
        image = page.locator(selector)
        image.evaluate("el => el.decode()")
        assert name in unquote(image.get_attribute("src"))
    expect(page.locator("main")).to_have_attribute("data-stage", "locked")


def verify(browser, url, device, method, errors):
    desktop = device == "desktop"
    page = browser.new_page(has_touch=not desktop, timezone_id="Asia/Kolkata",
                            reduced_motion="reduce" if method == "keyboard" else "no-preference")
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    if desktop:
        page.add_init_script("""const battery = Object.assign(new EventTarget(), { level: 0.73 });
          window.testBattery = battery;
          Object.defineProperty(navigator, 'getBattery', {value: async () => battery});""")
    else:
        page.add_init_script("Object.defineProperty(navigator, 'getBattery', {value: undefined})")
    page.clock.install(time="2026-11-24T23:59:40+05:30")
    page.goto(url)
    page.get_by_role("button", name="unlock", exact=False).wait_for()
    if desktop:
        sizes = [(w, 900, device) for w in (1024, 1280, 1440, 1920)]
    elif device == "mobile":
        sizes = [(w, 844, device) for w in (320, 375, 390, 430)] + [(844, 390, device)]
    else:
        sizes = [(768, 1024, device), (820, 1180, device), (1180, 820, device)]
    for width, height, expected in sizes:
        assert_layout(page, width, height, expected)
    expect(page.locator(".clock-time")).to_have_text("11:59PM")
    expect(page.locator(".calendar-date")).to_have_text("Tuesday, 24 November 2026")
    page.clock.fast_forward(20000)
    expect(page.locator(".clock-time")).to_have_text("12:00AM")
    expect(page.locator(".calendar-date")).to_have_text("Wednesday, 25 November 2026")
    if desktop:
        expect(page.locator(".system-status")).to_contain_text("73%")
        page.evaluate("testBattery.level = 0.42; testBattery.dispatchEvent(new Event('levelchange'))")
        expect(page.locator(".system-status")).to_contain_text("42%")
    else:
        expect(page.locator(".system-status")).to_have_text("")
        page.touchscreen.tap(100, 150)
        expect(page.locator("main")).to_have_attribute("data-stage", "locked")
    if method == "swipe":
        session = page.context.new_cdp_session(page)
        swipe(session, 290, 270)
        page.wait_for_timeout(350)
        expect(page.locator("main")).to_have_attribute("data-stage", "locked")
        assert abs(page.locator(".lock-layer").bounding_box()["y"]) < 1
        swipe(session, 290, 95)
    elif method == "keyboard":
        page.keyboard.press("Enter")
    else:
        page.get_by_role("button", name="unlock", exact=False).click()
    expect(page.locator("main")).to_have_attribute("data-stage", "unlocked")
    expect(page.locator(".lock-layer")).to_have_count(0)
    expect(page.locator(".home-wallpaper")).to_be_visible()
    page.set_viewport_size({"width": 390, "height": 844})
    expect(page.locator("main")).to_have_attribute("data-stage", "unlocked")
    page.reload()
    expect(page.get_by_role("progressbar")).to_be_visible()
    page.close()
    print(device, method, "passed", flush=True)


with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory="dist")) as server:
    server_thread = Thread(target=server.serve_forever, daemon=True)
    server_thread.start()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        errors = []
        for device, method in [("desktop", "click"), ("desktop", "keyboard"),
                               ("mobile", "swipe"), ("tablet", "swipe"), ("mobile", "click")]:
            verify(browser, f"http://127.0.0.1:{server.server_port}", device, method, errors)
        assert not errors, errors
        browser.close()
    server.shutdown()
    server_thread.join()
