from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from tempfile import gettempdir
from playwright.sync_api import sync_playwright,expect
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='dist'))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--no-proxy-server'])
 for width,scheme in [(1280,'light'),(1440,'dark')]:
  p=b.new_page(viewport=dict(width=width,height=800),color_scheme=scheme)
  p.goto(f'http://127.0.0.1:{server.server_port}')
  p.locator('.unlock').click()
  bar=p.locator('.mac-menu')
  for name in ['Apple','Finder','File','Terminal','Edit','View','Go','Window','Help']:
   trigger=bar.get_by_role('button',name=name,exact=True)
   trigger.click()
   expect(bar.locator('.menu-drop')).to_be_visible()
   assert bar.locator('.menu-drop').evaluate("el=>getComputedStyle(el).animationName")=='menuFadeIn'
   p.keyboard.press('Escape')
  boxes=[el.bounding_box() for el in bar.locator('.mac-menus>div>button').all()]
  centers=[r['y']+r['height']/2 for r in boxes]
  assert max(centers)-min(centers)<1
  assert bar.locator('.menu-battery').inner_text()==p.evaluate("async()=>navigator.getBattery?Math.round((await navigator.getBattery()).level*100)+'%':''")
  expect(bar.get_by_role('img',name='Wi-Fi')).to_be_visible()
  assert bar.locator('time').evaluate("el=>Math.abs(Date.now()-Date.parse(el.dateTime))<65000")
  for name,selector in [('Control Center','.cc-mac'),('Notifications','#desktop-notifications')]:
   bar.get_by_label(name,exact=True).filter(visible=True).first.click()
   panel=p.locator(selector)
   expect(panel).to_be_visible()
   assert panel.evaluate("e=>{let r=e.getBoundingClientRect();return r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&e.scrollWidth<=e.clientWidth}")
   if name=='Control Center':
    p.screenshot(path=str(Path(gettempdir())/f'menu-restored-{scheme}.png'),clip=dict(x=0,y=0,width=width,height=450))
    p.get_by_label('Dark mode',exact=True).click()
   p.keyboard.press('Escape')
  def select(menu,item):
   bar.get_by_role('button',name=menu,exact=True).click()
   bar.locator('.menu-drop').get_by_role('button',name=item,exact=True).click()
  for command in ['Sleep','Lock Screen','Restart...']:
   select('Apple',command)
   expect(p.locator('.unlock')).to_be_visible(timeout=15000)
   p.locator('.unlock').click()
  for menu,item,id in [('Apple','About This Mac','about'),('Apple','System Settings','settings'),('Finder','Open Finder','finder'),('Terminal','Open Terminal','terminal'),('Help','Contact Support','contact'),('Go','Skills','skills')]:
   select(menu,item)
   expect(p.locator('[data-window-id='+id+']')).to_be_visible()
   select('Window','Restore size')
   select('Window','Maximize')
   select('File','Close Window')
  select('View','Dark appearance')
  select('View','Light appearance')
  select('Apple','Recent Items')
  p.keyboard.press('Escape')
  bar.get_by_role('button',name='View',exact=True).click()
  expect(bar.get_by_text('Edit layout',exact=True)).to_have_count(0)
  p.keyboard.press('Escape')
  bar.get_by_role('button',name='Terminal',exact=True).click()
  p.get_by_role('button',name='open settings',exact=True).click()
  expect(p.locator('[data-window-id=settings]')).to_be_visible()
  bar.get_by_label('Recent apps').click()
  expect(p.get_by_role('dialog',name='Mission Control')).to_be_visible()
  expect(p.locator('.switcher-preview')).to_have_count(1)
  p.get_by_role('button',name='Close All Apps').click()
  expect(p.locator('.app-switcher')).to_have_count(0)
  print(width,scheme,'passed',flush=True)
  p.close()
 b.close()
server.shutdown()
