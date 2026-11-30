from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='dist'))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--no-proxy-server'])
 for width,height,theme in [(320,640,'dark'),(390,844,'light')]:
  p=b.new_page(viewport=dict(width=width,height=height),has_touch=True,color_scheme=theme)
  p.goto(f'http://127.0.0.1:{server.server_port}')
  expect(p.locator('.lock-clock')).to_be_visible(timeout=15000)
  def swipe(x,y,dx,dy):
   p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+dx,y+dy,steps=12);p.mouse.up()
  swipe(width/2,height-90,0,-180)
  expect(p.locator('.page-view')).to_have_attribute('data-count','2')
  def app_ids(index):
   return p.locator('.home-page').nth(index).locator('[data-app]').evaluate_all("els=>els.map(el=>el.dataset.app)")
  assert app_ids(0)==['about','skills','works','experiences','contact','resume','activities','toolkit']
  assert app_ids(1)==['resources','music','movies','linkedin','instagram','email','github','terminal']
  gap=p.locator('.page-dots').bounding_box()
  swipe(width-30,gap['y']+8,60-width,0)
  expect(p.locator('.page-view')).to_have_attribute('data-page','1')
  swipe(30,gap['y']+8,width-60,0)
  expect(p.locator('.page-view')).to_have_attribute('data-page','0')
  swipe(width-45,340,80-width,0)
  expect(p.locator('.page-view')).to_have_attribute('data-page','1')
  assert p.locator('.home-page').last.locator('[data-app]').count()==8
  assert p.locator('.mobile-navigation').evaluate("el=>getComputedStyle(el).backgroundColor")=='rgba(0, 0, 0, 0)'
  for trigger,panel in [('.cc-trigger','.cc-touch'),('.notification-trigger','.notifications')]:
   target=p.locator(trigger);target.click()
   expect(p.locator(panel)).not_to_be_visible()
   box=target.bounding_box();swipe(box['x']+10,box['y']+12,0,130)
   expect(p.locator(panel)).to_be_visible()
   assert p.locator(panel).bounding_box()['height']>=height-1
   if panel=='.cc-touch':
    p.get_by_label('Dark mode',exact=True).click()
    slider=p.get_by_role('slider',name='Brightness');slider.focus();slider.press('Home');slider.press('End')
    expect(slider).to_have_value('100')
   swipe(width/2,height-65,0,-140)
   expect(p.locator(panel)).not_to_be_visible()
  print(width,'passed',flush=True)
  p.close()
