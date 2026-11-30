from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
s=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='dist'))
Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--no-proxy-server'])
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
 p.goto(f'http://127.0.0.1:{s.server_port}')
 p.locator('.unlock').tap()
 v=p.locator('.page-view');v.wait_for()
 c=p.context.new_cdp_session(p)
 def touch(kind,x=0,y=0):
  c.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[] if kind in ('touchEnd','touchCancel') else [dict(x=x,y=y)]))
 def gesture(x,y,dx,target,cancel=False):
  touch('touchStart',x,y)
  for i in range(1,7):touch('touchMove',x+dx*i/6,y+i)
  p.wait_for_timeout(50)
  panel=p.locator('.home-page').first
  angle=panel.evaluate("el=>new DOMMatrix(getComputedStyle(el).transform).m13")
  strip=p.locator('.page-strip').evaluate("el=>new DOMMatrix(getComputedStyle(el).transform).m41")
  print('held',y,angle,strip,flush=True)
  assert abs(angle)>.01 and abs(strip)>4
  rendered=v.screenshot()
  flat=v.screenshot(style='.home-page{transform:none!important}')
  assert rendered!=flat
  touch('touchCancel' if cancel else 'touchEnd')
  expect(v).to_have_attribute('data-page',str(target))
  p.wait_for_timeout(550)
  settled=p.locator(".page-strip").evaluate("el=>new DOMMatrix(getComputedStyle(el).transform).m41")
  assert abs(settled+target*v.bounding_box()["width"])<1
 gesture(330,410,-150,1)
 gesture(50,410,155,0)
 gesture(330,410,-120,0,True)
 gesture(330,410,-145,1)
 p.close()
 for key in (False,True):
  p=b.new_page(viewport=dict(width=1440,height=900),reduced_motion='reduce' if key else 'no-preference')
  p.goto(f'http://127.0.0.1:{s.server_port}')
  btn=p.get_by_role('button',name='Enter Portfolio',exact=True);btn.wait_for()
  if key:p.keyboard.press('Enter')
  else:btn.click()
  expect(p.locator('.mac-desktop')).to_be_visible()
  p.close()
 b.close()
s.shutdown()

