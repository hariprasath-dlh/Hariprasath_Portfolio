import re
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
s=Path('portfolio content.txt').read_text(encoding='utf-8-sig')
intro=s.split('1.About Me Page content:')[1].split('---')[0].strip().replace('**','')
qa=s.split('9.# Q&A — BEYOND THE CODE')[1].split('---')[0]
def norm(s):return ' '.join(s.split())
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    for device,w,h in [('desktop',1440,900),('mobile',390,844),('tablet',820,1180)]:
        page=browser.new_page(viewport={'width':w,'height':h},has_touch=device!='desktop',color_scheme='dark' if device=='mobile' else 'light')
        page.goto('http://127.0.0.1:5188');page.locator('.unlock').click()
        page.locator('[data-app=about]').first.click()
        win=page.locator('[data-window-id=about]')
        profile=win.locator('.about-profile')
        expect(profile.locator('h1')).to_have_text('HARIPRASATH LV')
        assert norm(intro) in norm(profile.inner_text())
        assert profile.locator('.qa-entry').count()==7
        for row in profile.locator('.qa-entry').all(): assert norm(row.inner_text()) in norm(qa)
        assert profile.locator('img').evaluate('im=>im.decode().then(()=>im.naturalWidth>0)')
        assert profile.locator('a').count()==7
        for a in profile.locator('a').all():
            href=a.get_attribute('href')
            if a.get_attribute('aria-label')=='Resume': assert page.request.get(a.evaluate("el=>el.href")).body().startswith(b'%PDF')
            else: assert href.removeprefix('mailto:').removeprefix('tel:') in s
        assert win.locator('.window-body').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        if device!='desktop':
            page.get_by_role('button',name='Recent Apps',exact=True).click()
            expect(page.get_by_role('dialog',name='App Switcher')).to_be_visible()
            page.get_by_role('button',name='Back',exact=True).click()
            expect(win).to_have_attribute('aria-hidden','false')
            page.get_by_role('button',name='Home',exact=True).click()
            expect(win).to_have_attribute('aria-hidden','true')
            trigger=page.get_by_role('button',name='Notifications',exact=True)
            r=trigger.bounding_box();x=r['x']+10;y=r['y']+10
            c=page.context.new_cdp_session(page)
            def swipe(x,y,end):
                for k,points in [('touchStart',[{'x':x,'y':y}]),('touchMove',[{'x':x,'y':end}]),('touchEnd',[])]: c.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':points})
            swipe(x,y,y+85)
            expect(page.locator('.notifications[open]')).to_be_visible()
            swipe(60,105,22)
            expect(page.locator('.notifications[open]')).to_have_count(0)
        print(device,'profile passed',flush=True)
        page.close()
    browser.close()

