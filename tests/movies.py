from playwright.sync_api import sync_playwright,expect
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory='dist'))
Thread(target=server.serve_forever,daemon=True).start()
movies=['3 Idiots','Kaithi','Maharaja','Panchathanthiram','Ratsasan','Sardar Udham','Shutter Island','Soorarai Pottru','The Shawshank Redemption','Tumbbad']
series=['Aspirants','Brooklyn Nine-Nine','Dark','Kota Factory','Panchayat','Rocket Boys','Suzhal The Vortex','The Family Man','The Haunting of Hill House','Vilangu']
with sync_playwright() as p:
 browser=p.chromium.launch(channel='chrome')
 for width,height,columns in [(1440,900,5),(820,1180,4),(390,844,2),(320,568,2)]:
  for theme in ['light','dark']:
   page=browser.new_page(viewport={'width':width,'height':height},color_scheme=theme,has_touch=width<600)
   errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(f'http://127.0.0.1:{server.server_port}/');page.locator('.unlock').click();page.locator('.window-layer').wait_for()
   page.evaluate("dispatchEvent(new CustomEvent('portfolio:open-application',{detail:{id:'movies'}}))")
   app=page.locator('[data-window-id=movies]');expect(app.get_by_role('heading',name='THE CINEMA VAULT')).to_be_visible()
   expect(app.get_by_role('button',name='Movies (10)')).to_have_attribute('aria-pressed','true')
   cards=app.locator('.cinema-poster');expect(cards).to_have_count(10)
   assert cards.evaluate_all('es=>es.map(e=>e.querySelector("img").alt)')==movies
   for card in cards.all():
    img=card.locator('img');img.scroll_into_view_if_needed();assert img.evaluate('i=>i.complete&&i.naturalWidth>0')
    box=card.bounding_box();assert abs(box['width']/box['height']-2/3)<.03
   assert cards.first.evaluate('e=>getComputedStyle(e.parentElement).gridTemplateColumns.split(" ").length')==columns
   app.get_by_role('button',name='Series (10)').click();expect(app.get_by_role('button',name='Series (10)')).to_have_attribute('aria-pressed','true')
   expect(cards).to_have_count(10)
   assert cards.evaluate_all('es=>es.map(e=>e.querySelector("img").alt)')==series
   for card in cards.all():
    img=card.locator('img');img.scroll_into_view_if_needed();assert img.evaluate('i=>i.complete&&i.naturalWidth>0')
   assert app.evaluate('e=>e.scrollWidth<=e.clientWidth')
   assert not errors,errors
   page.close()
  print(width,'poster, responsive, theme, and category checks passed')
 page=browser.new_page(viewport={'width':1440,'height':900})
 page.goto(f'http://127.0.0.1:{server.server_port}/');page.locator('.unlock').click();page.locator('.window-layer').wait_for()
 page.locator('.mac-menus > div > button[aria-label="Terminal"]').click();page.get_by_role('button',name='open movies',exact=True).click()
 expect(page.locator('[data-window-id=movies] .cinema-page')).to_be_visible()
 assert page.locator('[data-window-id=movies] .window-title img').get_attribute('src')
 page.close();browser.close()
server.shutdown()
