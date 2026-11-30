from playwright.sync_api import sync_playwright,expect
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
import json,re
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory='dist'))
Thread(target=server.serve_forever,daemon=True).start()
data=json.load(open('src/data/toolkit.json',encoding='utf-8'))
with sync_playwright() as p:
 browser=p.chromium.launch(channel='chrome')
 for width,height in [(1440,900),(820,1180),(390,844),(320,568)]:
  page=browser.new_page(viewport={'width':width,'height':height},has_touch=width<700)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(f'http://127.0.0.1:{server.server_port}/')
  page.locator('.unlock').click();page.locator('.window-layer').wait_for()
  page.evaluate("dispatchEvent(new CustomEvent('portfolio:open-application',{detail:{id:'toolkit'}}))")
  app=page.locator('[data-window-id=toolkit]');expect(app.locator('.toolkit-intro h1')).to_be_visible()
  rows=app.locator('.tool-row');expect(rows).to_have_count(11)
  for i,tool in enumerate(data['tools']):
   row=rows.nth(i);expect(row.locator('strong')).to_have_text(tool['name']);expect(row.locator('.tool-description')).to_have_text(tool['description'])
   assert row.get_attribute('href')==tool['url'] and row.get_attribute('target')=='_blank' and 'noopener' in row.get_attribute('rel')
   for img in row.locator('img').all(): assert img.evaluate('i=>i.complete&&i.naturalWidth>0'),(width,tool['name'])
  assert app.evaluate('e=>e.scrollWidth<=e.clientWidth')
  assert not errors,errors
  print(width,'all 11 rows, logos and links pass')
  page.close()
 browser.close()
server.shutdown()


