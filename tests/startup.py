from playwright.sync_api import sync_playwright
import struct
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
server = ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory="dist"))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", headless=True)
    errors = []
    for width in (320,375,390,430,768,1024,1280,1440,1920,844):
        height = 390 if width == 844 else (844 if width < 1024 else 900)
        page = browser.new_page(viewport={"width":width,"height":height},has_touch=width < 1024)
        page.on("pageerror",lambda error: errors.append(str(error)))
        page.on("console",lambda m: errors.append(m.text) if m.type == "error" else None)
        page.add_init_script("""window.values = []; new MutationObserver(() => {
            const bar = document.querySelector('[role=progressbar]');
            if (bar) window.values.push(Number(bar.getAttribute('aria-valuenow')));
        }).observe(document,{subtree:true,attributes:true,childList:true});""")
        page.goto(f"http://127.0.0.1:{server.server_port}")
        bar = page.get_by_role("progressbar")
        bar.wait_for()
        box = bar.bounding_box()
        assert abs(box["x"]+box["width"]/2-width/2)<2
        page.locator('.lock-layer').wait_for()
        assert page.locator('main').get_attribute('data-stage')=='locked'
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        values = page.evaluate("values")
        assert values[0]==0 and values[-1]==100 and values==sorted(values) and len(set(values))>4, values
        page.locator(".unlock").wait_for()
        if width==320:
            icon = page.request.get(page.locator('link[rel=icon]').evaluate('el=>el.href'))
            assert icon.ok and struct.unpack_from('<HHH',icon.body())==(0,1,4)
            page.set_viewport_size({"width":1280,"height":720})
            assert page.locator("main").get_attribute("data-stage")=="locked"
        print(width,"passed",flush=True)
        page.close()
    assert not errors,errors
    browser.close()



