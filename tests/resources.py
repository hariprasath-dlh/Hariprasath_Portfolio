from playwright.sync_api import sync_playwright,expect
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
import json
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory='dist'))
Thread(target=server.serve_forever,daemon=True).start()
data=json.load(open('src/data/resources.json',encoding='utf-8'))
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for width,height in [(1440,900),(820,1180),(390,844),(320,568)]:
  for theme in ['light','dark']:
   page=b.new_page(viewport={'width':width,'height':height},color_scheme=theme,has_touch=width<700)
   page.goto(f'http://127.0.0.1:{server.server_port}/');page.locator('.unlock').click();page.locator('.window-layer').wait_for()
   page.evaluate("dispatchEvent(new CustomEvent('portfolio:open-application',{detail:{id:'resources'}}))")
   app=page.locator('[data-window-id=resources]');expect(app.locator('.resources-intro h1')).to_be_visible()
   cards=app.locator('.resource-card');expect(cards).to_have_count(7)
   for index,item in enumerate(data['resources']):
    card=cards.nth(index);expect(card.locator('.resource-title-line strong')).to_have_text(item['name']);expect(card.locator('.resource-description')).to_have_text(item['description'])
    assert card.get_attribute('href')==item['url'] and card.get_attribute('target')=='_blank' and 'noopener' in card.get_attribute('rel')
    image=card.locator('img');assert image.evaluate('i=>i.complete&&i.naturalWidth>0')
   cols=cards.first.evaluate('e=>getComputedStyle(e.parentElement).gridTemplateColumns.split(" ").length')
   assert cols==(2 if width<=700 else 3),(width,cols)
   assert app.evaluate('e=>e.scrollWidth<=e.clientWidth')
   page.evaluate("dispatchEvent(new CustomEvent('portfolio:open-application',{detail:{id:'toolkit'}}))")
   page.wait_for_timeout(450)
   kit=page.locator('[data-window-id=toolkit]');expect(kit.locator('.tool-row')).to_have_count(11)
   pair=kit.locator('.tool-row').filter(has_text='Lovable AI & Bolt AI').locator('.tool-logos')
   gap=pair.evaluate("e=>{const a=e.children[0].getBoundingClientRect(),b=e.children[1].getBoundingClientRect();return b.left-a.right}")
   assert 8<=gap<=12,(width,gap)
   assert pair.locator('img').evaluate_all('imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)')
   assert pair.locator('img').evaluate_all("imgs=>imgs.every(i=>getComputedStyle(i).backgroundColor==='rgb(255, 255, 255)')")
   assert app.locator('.resource-logo-disc').first.evaluate("e=>getComputedStyle(e).backgroundColor==='rgb(255, 255, 255)'")
   assert kit.evaluate('e=>e.scrollWidth<=e.clientWidth')
   page.close()
  print(width,'resource and toolkit checks passed')
 b.close()
server.shutdown()
