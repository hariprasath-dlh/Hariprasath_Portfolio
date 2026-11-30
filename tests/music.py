from playwright.sync_api import sync_playwright,expect
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory='dist'))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 browser=p.chromium.launch(channel='chrome')
 for width,height,columns in [(1440,900,5),(820,1180,4),(390,844,2),(320,568,2)]:
  for theme in ['light','dark']:
   page=browser.new_page(viewport={'width':width,'height':height},color_scheme=theme,has_touch=width<600)
   errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(f'http://127.0.0.1:{server.server_port}/');page.locator('.unlock').click();page.locator('.window-layer').wait_for()
   page.evaluate("dispatchEvent(new CustomEvent('portfolio:open-application',{detail:{id:'music'}}))")
   app=page.locator('[data-window-id=music]');expect(app.get_by_role('heading',name='MY MUSIC')).to_be_visible()
   expect(app.get_by_role('heading',name='My Spotify Playlist')).to_be_visible()
   expect(app.get_by_role('heading',name='MY FAVOURITE MUSIC ARTISTS')).to_be_visible()
   iframe=app.locator('iframe[data-testid=embed-iframe]')
   assert iframe.get_attribute('src')=='https://open.spotify.com/embed/playlist/0fQOMxBay8ETYzgYG6ni8H?utm_source=generator&si=f85507e40f9b4055'
   assert iframe.get_attribute('loading')=='lazy' and 'autoplay=' not in iframe.get_attribute('src')
   link=app.get_by_role('link',name='Open in Spotify');assert link.get_attribute('href')=='https://open.spotify.com/playlist/0fQOMxBay8ETYzgYG6ni8H?si=4Lx4v4iOQEyZVMDoBrYZUw'
   artists=app.locator('.music-artist');expect(artists).to_have_count(10)
   assert artists.evaluate_all("es=>es.map(e=>e.innerText.split('\\n')[0])")==['Anirudh Ravichander','Sai Abhyankkar','Hiphop Tamizha','A. R. Rahman','Deva','DJ Snake','Harris Jayaraj','Devi Sri Prasad','D. Imman','Yuvan Shankar Raja']
   for artist in artists.all():
    image=artist.locator('img');image.scroll_into_view_if_needed();assert image.evaluate('i=>i.complete&&i.naturalWidth>0')
   assert artists.first.evaluate('e=>getComputedStyle(e.parentElement).gridTemplateColumns.split(" ").length')==columns
   assert app.evaluate('e=>e.scrollWidth<=e.clientWidth')
   assert not errors,errors
   page.close()
  print(width,'Music UI and theme checks passed')
 # Terminal menu launches music without changing the app ID.
 page=browser.new_page(viewport={'width':1440,'height':900})
 page.goto(f'http://127.0.0.1:{server.server_port}/');page.locator('.unlock').click();page.locator('.window-layer').wait_for()
 page.locator('.mac-menus > div > button[aria-label="Terminal"]').click();page.get_by_role('button',name='open music',exact=True).click()
 expect(page.locator('[data-window-id=music] .music-page')).to_be_visible()
 page.close();browser.close()
server.shutdown()
