from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='dist'))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--no-proxy-server'])
 for width,height in [(1536,720),(390,844)]:
  p=b.new_page(viewport=dict(width=width,height=height),has_touch=width<400,reduced_motion='reduce')
  p.goto(f'http://127.0.0.1:{server.server_port}')
  p.locator('.unlock').click()
  if width>400:
   icons=p.locator('.free-board [data-app]')
   expect(icons).to_have_count(18)
   boxes=[el.bounding_box() for el in icons.all()+p.locator('[data-widget]').all()]
   assert boxes[0]['x']<width*.1 and boxes[-1]['x']>width*.7
   for i,a in enumerate(boxes):
    for c in boxes[i+1:]:
     assert a['x']+a['width']<=c['x']+1 or c['x']+c['width']<=a['x']+1 or a['y']+a['height']<=c['y']+1 or c['y']+c['height']<=a['y']+1
   widget=p.locator('[data-widget=identity]')
   btn=widget.get_by_role('button')
   expect(btn).to_have_attribute('data-motion','off')
   btn.click()
   win=p.locator('[data-window-id=about]')
   expect(win).to_be_visible()
   win.get_by_role('button',name='Close',exact=True).click()
   rect=widget.bounding_box()
   x,y=rect['x']+40,rect['y']+40
   p.mouse.move(x,y);p.mouse.down();p.mouse.move(x-140,y-50,steps=12);p.mouse.up()
   expect(win).to_have_count(0)
   moved=widget.bounding_box()
   assert moved['x']<rect['x']-100
   p.reload();p.locator('.unlock').click()
   expect(btn).to_be_visible()
   assert abs(widget.bounding_box()['x']-moved['x'])<2
   p.emulate_media(reduced_motion='no-preference')
   btn.hover()
   expect(btn).to_have_attribute('data-motion','on')
   assert btn.evaluate("e=>getComputedStyle(e,'::after').animationName")=='identity-reflect'
  else:
   view=p.locator('.page-view')
   expect(view).to_have_attribute('data-count','2')
   for start,end,target in [(340,60,'1'),(60,340,'0')]:
    p.mouse.move(start,400);p.mouse.down();p.mouse.move(end,400,steps=10);p.mouse.up()
    expect(view).to_have_attribute('data-page',target)
   app=p.locator('.home-page').first.locator('[data-app]').first
   id=app.get_attribute('data-app');box=app.bounding_box()
   p.mouse.move(box['x']+16,box['y']+16);p.mouse.down();p.wait_for_timeout(550)
   p.mouse.move(385,260,steps=8);expect(view).to_have_attribute('data-page','1')
   cell=p.locator('.home-page').nth(1).locator('.home-cell').first.bounding_box()
   p.wait_for_timeout(300);p.mouse.move(cell['x']+20,cell['y']+20);p.mouse.up()
   p.reload();p.locator('.unlock').click()
   expect(p.locator('.home-page').nth(1).locator(f'[data-app="{id}"]')).to_have_count(1)
  print(width,'passed',flush=True)
  p.close()
