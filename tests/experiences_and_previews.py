from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for device,w,h in [('desktop',1440,900),('tablet',820,1180),('mobile',390,844)]:
  page=b.new_page(viewport={'width':w,'height':h},has_touch=device=='mobile')
  page.goto('http://127.0.0.1:5188');page.locator('.unlock').click()
  page.evaluate("dispatchEvent(new CustomEvent('portfolio:open-application',{detail:{id:'experiences'}}))")
  exp=page.locator('[data-window-id=experiences]');expect(exp.get_by_role('heading',name='MY EXPERIENCES')).to_be_visible();expect(exp.get_by_text('Zgrow Solutions Pvt. Ltd.')).to_be_visible();expect(exp.locator('.experience-areas li')).to_have_count(8)
  assert exp.locator('.window-body').evaluate('e=>e.scrollWidth<=e.clientWidth')
  if device=='mobile': assert exp.locator('.experience-areas ul').evaluate('e=>getComputedStyle(e).gridTemplateColumns.split(" ").length')==3
  expect(exp.get_by_text('Gained practical industry exposure',exact=False)).to_be_visible()
  page.evaluate("dispatchEvent(new CustomEvent('portfolio:open-application',{detail:{id:'about'}}))")
  page.get_by_role('button',name='Recent Apps').click()
  expect(page.get_by_role('dialog',name='App Switcher')).to_be_visible()
  assert page.locator('.ios-switcher .window-preview').count()==2
  for frame in page.locator('.ios-switcher .window-preview').all():
   box=frame.bounding_box();ratio=box['width']/box['height'];assert .43<ratio<.55,(w,ratio)
   content=frame.locator('div').first.bounding_box();assert content['width']>=box['width']-1
  page.keyboard.press('Escape')
  print(device,'experience and portrait previews pass')
  page.close()
 b.close()
