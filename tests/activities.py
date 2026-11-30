from playwright.sync_api import sync_playwright,expect
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory='dist'))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for device,w,h in [('desktop',1440,900),('tablet',820,1180),('mobile',390,844)]:
  page=b.new_page(viewport={'width':w,'height':h},has_touch=device=='mobile',color_scheme='dark' if device=='mobile' else 'light')
  page.goto(f'http://127.0.0.1:{server.server_port}/');page.get_by_role('button',name='Click or press Enter to unlock').click()
  page.evaluate("dispatchEvent(new CustomEvent('portfolio:open-application',{detail:{id:'activities'}}))")
  app=page.locator('[data-window-id=activities]');expect(app.get_by_role('heading',name='MY ACTIVITIES')).to_be_visible()
  assert app.locator('.activity-year').evaluate_all("ys=>ys.map(y=>y.querySelector('h2').textContent)")==['2024','2025','2026']
  assert app.locator('.activity-entry').count()==4
  assert app.locator('.activity-symbol').evaluate_all("els=>els.map(e=>getComputedStyle(e).getPropertyValue('--activity-color').trim())")==['#246B65','#5946A8','#397E40','#B45C29']
  expect(app.get_by_text('Descience Open Source Club',exact=False)).to_be_visible()
  page.evaluate("dispatchEvent(new CustomEvent('portfolio:open-application',{detail:{id:'about'}}))")
  expect(page.locator('[data-window-id=about]')).to_be_visible()
  print(device,'activities and lifecycle passed')
  page.close()
 b.close()
server.shutdown()
