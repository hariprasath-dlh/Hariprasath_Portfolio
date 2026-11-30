"""Run from the project root after npm run build, with Playwright and Chrome."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import unquote

from playwright.sync_api import expect, sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


phones = [(320,568),(360,640),(375,667),(390,844),(393,852),(414,896),(430,932)]
tablets = [(768,1024),(820,1180),(834,1194),(1024,1366)]
apps = set("about skills works experiences toolkit resources music movies contact resume settings finder terminal".split())


def check_layout(page, width, height, tablet):
    page.set_viewport_size({"width":width,"height":height})
    expect(page.locator(".device-screen")).to_have_attribute("data-device", "tablet" if tablet else "mobile")
    expect(page.locator("main")).to_have_attribute("data-stage","unlocked")
    page.wait_for_timeout(260)
    columns = page.locator(".handheld-grid").first.evaluate("e=>getComputedStyle(e).gridTemplateColumns.split(' ').length")
    assert columns == (6 if tablet and width >= 960 else 5 if tablet else 4)
    buttons = page.locator(".handheld-home button[data-app]")
    assert buttons.count() == 13 and set(buttons.evaluate_all("es=>es.map(e=>e.dataset.app)")) == apps
    dock = page.get_by_role("group",name="Dock").get_by_role("button")
    expected = ["Files","About Me","My Works","Terminal","My Music","Settings"] if tablet else ["Files","Terminal","My Music","Settings"]
    assert dock.evaluate_all("es=>es.map(e=>e.ariaLabel)") == expected
    expect(page.locator(".home-island")).to_have_count(0 if tablet else 1)
    photo = page.locator(".photo-widget")
    expect(photo).to_have_count(1)
    assert photo.evaluate("e=>e.tagName === 'IMG' && !e.children.length && e.naturalWidth>0")
    assert "bench-lock" in photo.get_attribute("src")
    assert "iphone wallpaper" in unquote(page.locator(".home-wallpaper").get_attribute("src"))
    issue = page.evaluate("""() => {
      const rect=s=>document.querySelector(s).getBoundingClientRect();
      const overlap=(a,b)=>a.left<b.right-.5 && a.right>b.left+.5 && a.top<b.bottom-.5 && a.bottom>b.top+.5;
      const nodes=[...document.querySelectorAll('.handheld-grid button,.photo-widget')];
      const boxes=nodes.map(n=>n.getBoundingClientRect());
      if(boxes.some((a,i)=>boxes.slice(i+1).some(b=>overlap(a,b)))) return 'grid overlap';
      const photo=rect('.photo-widget'), first=boxes[1];
      if(photo.left<=first.right || Math.abs(photo.top-first.top)>2) return 'widget position';
      const island=document.querySelector('.home-island');
      if(island && [rect('.radios'),rect('.handheld-status time')].some(b=>overlap(island.getBoundingClientRect(),b))) return 'status overlap';
      if(document.documentElement.scrollWidth>innerWidth || rect('.handheld-dock').bottom>innerHeight) return 'overflow';
      if([...document.querySelectorAll('.handheld-grid .app-label')].some(s=>s.offsetHeight>26 || s.scrollWidth>s.clientWidth+1)) return 'label clipping';
      if(rect('.handheld-scroll').width>innerWidth) return 'grid width';
    }""")
    assert not issue, (width,height,issue)
    last = page.locator(".home-page:not([inert]) .handheld-grid button").last
    last.scroll_into_view_if_needed()
    assert last.bounding_box()["y"] + last.bounding_box()["height"] <= page.locator(".handheld-dock").bounding_box()["y"] + 1
    page.locator(".handheld-scroll").evaluate("e=>e.scrollTop=0")


def check_device(browser,url,tablet):
    sizes = tablets if tablet else phones
    width,height = sizes[-1]
    page = browser.new_page(viewport={"width":width,"height":height},has_touch=True,
                            timezone_id="Asia/Kolkata",reduced_motion="reduce" if tablet else "no-preference",
                            color_scheme="dark" if tablet else "light")
    errors = []
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
    page.add_init_script("Object.defineProperty(navigator,'getBattery',{value:undefined})" if tablet else
                         """window.bat=Object.assign(new EventTarget(),{level:.61});
                            Object.defineProperty(navigator,'getBattery',{value:async()=>bat})""")
    page.clock.install(time="2026-11-24T23:59:40+05:30")
    page.goto(url)
    name = "Welcome to Hariprasath iPad" if tablet else "Welcome to Hariprasath LV Phone"
    expect(page.get_by_role("heading")).to_have_text(name,timeout=10000)
    page.locator(".unlock").wait_for()
    session = page.context.new_cdp_session(page)
    for kind,points in [("touchStart",[{"x":100,"y":400}]),("touchMove",[{"x":100,"y":150}]),("touchEnd",[])]:
        session.send("Input.dispatchTouchEvent",{"type":kind,"touchPoints":points})
    page.locator(".handheld-home").wait_for()
    expect(page.locator(".handheld-status time")).to_contain_text("11:59 PM")
    page.clock.fast_forward(20000)
    expect(page.locator(".handheld-status time")).to_contain_text("12:00 AM")
    if tablet:
        expect(page.locator(".handheld-status time")).to_contain_text("Wed, Nov 25")
        expect(page.locator(".menu-battery")).to_have_attribute("aria-label","Battery level unavailable")
        assert page.locator(".handheld-dock").evaluate("e=>getComputedStyle(e).animationName") == "none"
    else:
        expect(page.locator(".menu-battery")).to_have_text("61%")
        page.evaluate("bat.level=.52; bat.dispatchEvent(new Event('levelchange'))")
        expect(page.locator(".menu-battery")).to_have_text("52%")
    for width,height in sizes:
        check_layout(page,width,height,tablet)
        check_layout(page,height,width,tablet)
    page.evaluate("window.addEventListener('portfolio:open-application', e=>window.opened=e.detail.id)")
    files = page.get_by_role("button",name="Files",exact=True)
    files.focus()
    files.press("Enter")
    assert page.evaluate("window.opened") == "finder"
    assert not errors,errors
    page.close()
    print("iPad" if tablet else "iPhone", len(sizes)*2, "layouts passed",flush=True)


with ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory="dist")) as server, sync_playwright() as p:
    Thread(target=server.serve_forever,daemon=True).start()
    browser = p.chromium.launch(channel="chrome")
    for tablet in (False,True):
        check_device(browser,f"http://127.0.0.1:{server.server_port}",tablet)
    browser.close()
    server.shutdown()

