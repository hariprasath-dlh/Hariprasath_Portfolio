"""Phase 03 desktop checks. Build the project before running."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import unquote
from playwright.sync_api import expect, sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


sizes = [(1024,768),(1280,720),(1366,768),(1440,900),(1536,864),(1920,1080),(2560,1440)]
ids = "about skills works experiences toolkit resources music movies contact resume settings finder terminal".split()
pinned = "finder about works terminal music settings".split()


def test_desktop(page, url, battery):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.add_init_script(
        """window.bat = Object.assign(new EventTarget(), { level: 0.61 });
        Object.defineProperty(navigator, 'getBattery', {value: async () => bat})"""
        if battery else "Object.defineProperty(navigator,'getBattery',{value:undefined})"
    )
    page.goto(url)
    page.get_by_role("button", name="Click or press Enter to unlock").click()
    expect(page.locator(".mac-desktop")).to_be_visible()
    assert 'mac wallpaper' in unquote(page.locator(".home-wallpaper").get_attribute("src"))
    assert page.locator(".app-grid button").evaluate_all("els=>els.map(el=>el.dataset.app)") == ids
    assert page.locator(".mac-dock button").evaluate_all("els=>els.map(el=>el.dataset.app)") == pinned
    if battery:
        expect(page.locator(".menu-battery")).to_have_text("61%")
        page.evaluate("bat.level=.52; bat.dispatchEvent(new Event('levelchange'))")
        expect(page.locator(".menu-battery")).to_have_text("52%")
    else:
        expect(page.locator(".menu-battery")).to_have_text("")
        assert page.locator(".mac-dock").evaluate("e=>getComputedStyle(e).animationName") == "none"
    for width,height in sizes:
        page.set_viewport_size({"width":width,"height":height})
        page.wait_for_function("() => {const b=document.querySelector('.free-board');return Math.abs(b.clientWidth-Number(b.dataset.width))<1}")
        issue = page.evaluate("""() => {
          const rect = e => e.getBoundingClientRect();
          const nodes = [...document.querySelectorAll('.app-grid button,.analog,.calendar,.mac-dock,.mac-menu')];
          const boxes = nodes.map(rect);
          for (let i=0;i<boxes.length;i++) {
            const a=boxes[i];
            if (a.left<0 || a.top<0 || a.right>innerWidth+1 || a.bottom>innerHeight+1) return 'clipped '+i+' '+JSON.stringify(a.toJSON())+' board '+JSON.stringify(rect(document.querySelector('.free-board')).toJSON());
            for(const b of boxes.slice(i+1)) {
              if(a.left<b.right-.5 && a.right>b.left+.5 && a.top<b.bottom-.5 && a.bottom>b.top+.5) return 'overlap '+i+' '+JSON.stringify(a.toJSON())+' '+JSON.stringify(b.toJSON());
            }
          }
          const dock=rect(document.querySelector('.mac-dock'));
          if(Math.abs(dock.left+dock.width/2-innerWidth/2)>1) return 'Dock alignment';
          if([...document.querySelectorAll('.app-label')].some(e=>rect(e).height>31)) return 'long label';
          if(document.documentElement.scrollWidth>innerWidth || document.documentElement.scrollHeight>innerHeight) return 'overflow';
        }""")
        assert not issue, (width, height, issue)
    month = page.get_by_label("Month", exact=True)
    year = page.get_by_label("Year", exact=True)
    month.select_option("1")
    year.fill("2024")
    year.press("Enter")
    days = page.locator(".month-grid span:not(.weekday)")
    expect(days).to_have_count(29)
    assert days.first.evaluate("e=>getComputedStyle(e).gridColumnStart") == '5'
    year.fill("2025")
    year.press("Enter")
    expect(days).to_have_count(28)
    month.select_option("11")
    page.get_by_role("button",name="Next month").click()
    expect(month).to_have_value("0")
    expect(year).to_have_value("2026")
    page.get_by_role("button",name="Previous month").click()
    expect(year).to_have_value("2025")
    page.get_by_role("button",name="Today").click()
    expect(page.locator(".month-grid [aria-current=date]")).to_have_text(str(page.evaluate("new Date().getDate()")))
    hand = page.locator(".hand.seconds")
    before = hand.evaluate("e=>getComputedStyle(e).transform")
    page.wait_for_timeout(1150)
    assert before != hand.evaluate("e=>getComputedStyle(e).transform")
    page.evaluate("window.addEventListener('portfolio:open-application',e=>window.openedId=e.detail.id)")
    button = page.locator(".mac-dock [data-app=works]")
    button.focus()
    button.press("Enter")
    assert page.evaluate("window.openedId") == "works"
    expect(page.locator('.app-grid [data-app=works]')).to_have_attribute('data-selected','true')
    page.set_viewport_size({"width":390,"height":844})
    expect(page.locator(".mac-desktop")).to_have_count(0)
    expect(page.locator("main")).to_have_attribute("data-stage","unlocked")
    assert not errors, errors


with ThreadingHTTPServer(("127.0.0.1",0), partial(Handler,directory="dist")) as server, sync_playwright() as p:
    Thread(target=server.serve_forever,daemon=True).start()
    browser = p.chromium.launch(channel="chrome")
    for theme in ("light","dark"):
        page = browser.new_page(color_scheme=theme, reduced_motion="reduce" if theme=="dark" else "no-preference")
        test_desktop(page,f"http://127.0.0.1:{server.server_port}",theme=="light")
        page.close()
        print(theme, "desktop passed at seven resolutions",flush=True)
    browser.close()
    server.shutdown()



