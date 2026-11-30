from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for w,h in [(1440,900),(820,1180),(390,844)]:
  page=b.new_page(viewport={'width':w,'height':h},has_touch=w<1000)
  page.goto('http://127.0.0.1:5188');page.locator('.unlock').click();page.locator('[data-app=works]').first.click()
  works=page.locator('[data-window-id=works]')
  expect(works.get_by_role('heading',name='MY WORKS — Where Ideas Meet Reality')).to_be_visible()
  expect(works.locator('.project-card')).to_have_count(15)
  for cat in ['AI & Machine Learning','Full-Stack Development','Cybersecurity','Data Science & Analytics','UI/UX Design','Automation & Developer Tools']:
   works.get_by_role('button',name=cat,exact=True).click()
   assert works.locator('.project-card').count()>0
   assert all(cat in a.get_attribute('aria-label') for a in works.locator('.project-card').all())
  works.get_by_role('button',name='All Projects').click()
  assert works.locator('.project-card').evaluate_all("a=>a.every(a=>a.target==='_blank'&&a.rel.includes('noopener')&&a.href.startsWith('https://github.com/'))")
  assert works.evaluate('e=>e.scrollWidth<=e.clientWidth')
  counts=works.locator('.works-column').evaluate_all("cs=>cs.map(c=>c.querySelectorAll('.project-card').length)")
  assert counts==( [4,4,4,3] if w>600 else [8,7]), counts
  print(w,'ok',counts)
  page.close()
 b.close()
