"""Run against the production build using Chrome and an isolated local server."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory='dist'))
Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as driver:
    browser = driver.chromium.launch(channel='chrome', args=['--no-proxy-server'])
    for width, height, scheme in [(1440,900,'light'),(1180,820,'dark'),(390,844,'light')]:
        page = browser.new_page(viewport=dict(width=width,height=height),has_touch=width<1440,color_scheme=scheme)
        page.set_default_timeout(5000)
        page.goto(f'http://127.0.0.1:{server.server_port}')
        page.locator('.unlock').click(timeout=15000)
        page.locator('.window-layer').wait_for(state='attached')
        if width==1440:
            page.get_by_label('Control Center',exact=True).click()
            panel=page.locator('.cc-mac')
            expect(panel).to_be_visible()
            assert panel.evaluate('e=>e.scrollWidth<=e.clientWidth && e.getBoundingClientRect().bottom<=innerHeight')
            page.get_by_label('Dismiss Control Center').click()
        page.keyboard.press('Alt+Shift+M')
        empty = page.get_by_text('No Recent Apps', exact=True)
        expect(empty).to_be_visible()
        page.wait_for_timeout(1100)
        expect(empty).to_be_visible()
        expect(page.locator('.app-switcher')).to_have_count(0, timeout=1100)
        for count, app in enumerate(['about','settings','finder','activities','toolkit','resources','skills'], 1):
            page.evaluate("(id)=>dispatchEvent(new CustomEvent('portfolio:open-application',{detail:{id}}))",app)
            page.keyboard.press('Alt+Shift+M')
            cards = page.locator('.switcher-cards > article')
            expect(cards).to_have_count(count)
            if width==1440:
                boxes=[card.bounding_box() for card in cards.all()]
                for i,a in enumerate(boxes):
                    assert all(a['x']+a['width']<=b['x']+1 or b['x']+b['width']<=a['x']+1 or a['y']+a['height']<=b['y']+1 or b['y']+b['height']<=a['y']+1 for b in boxes[i+1:])
            if count==1:
                page.wait_for_timeout(1800)
                expect(cards).to_have_count(1)
            if count<7:
                page.keyboard.press('Escape')
        if width==1440:
            page.locator('.mission-close').first.click()
        else:
            cards.first.scroll_into_view_if_needed()
            box=cards.first.bounding_box()
            x,y=box['x']+box['width']/2,box['y']+box['height']/2
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(x,y-140,steps=10);page.mouse.up()
        expect(cards).to_have_count(6)
        page.locator('.switcher-preview').first.click()
        expect(page.locator('.app-switcher')).to_have_count(0)
        page.keyboard.press('Alt+Shift+M')
        page.get_by_label('Close All Apps',exact=True).click()
        expect(page.locator('.app-switcher')).to_have_count(0)
        expect(page.locator('.safari-window')).to_have_count(0)
        page.evaluate("dispatchEvent(new CustomEvent('portfolio:open-application',{detail:{id:'about'}}))")
        page.keyboard.press('Alt+Shift+M')
        if width==1440:
            page.locator('.mission-close').click()
        else:
            card=cards.first.bounding_box()
            x,y=card['x']+card['width']/2,card['y']+card['height']/2
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(x,y-150,steps=12);page.mouse.up()
        expect(page.locator('.app-switcher')).to_have_count(0)
        expect(page.locator('.safari-window')).to_have_count(0)
        print(width,scheme,'passed',flush=True)
        page.close()
    browser.close()
server.shutdown()
server.server_close()


