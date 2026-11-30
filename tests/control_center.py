"""Check Phase 07 using the local Vite preview and headless Chrome."""
from playwright.sync_api import sync_playwright,expect

def swipe(page, a,b):
    c=page.context.new_cdp_session(page)
    for kind,points in [('touchStart',[a]),('touchMove',[b]),('touchEnd',[])]:
        c.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':points})
    c.detach()

with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    for device,w,h in [('desktop',1280,720),('mobile',390,844),('tablet',820,1180)]:
        page=browser.new_page(viewport={'width':w,'height':h},has_touch=device!='desktop',color_scheme='light')
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto('http://127.0.0.1:5188')
        page.locator('.unlock').click()
        trigger=page.get_by_role('button',name='Control Center',exact=True)
        if device=='desktop':
            page.get_by_role('button',name='Go',exact=True).click()
            page.locator('.menu-drop').get_by_text('Skills').click()
            expect(page.locator('.menu-items strong')).to_have_text('Skills')
            page.get_by_role('button',name='Window',exact=True).click()
            page.locator('.menu-drop').get_by_text('Minimize').click()
            expect(page.locator('.menu-items strong')).to_have_text('Finder')
            page.get_by_role('button',name='View',exact=True).click()
            page.keyboard.press('Escape')
            expect(page.locator('.menu-drop')).to_have_count(0)
            page.get_by_role('button',name='File',exact=True).click()
            page.mouse.click(700,300)
            expect(page.locator('.menu-drop')).to_have_count(0)
            trigger.click()
        else:
            box=trigger.bounding_box()
            x,y=box['x']+10,box['y']+7
            swipe(page,{'x':x,'y':y},{'x':x,'y':y+90})
        panel=page.get_by_role('dialog',name='Control Center')
        expect(panel).to_be_visible()
        panel.get_by_role('button',name='Dark mode').click()
        expect(page.locator('[data-theme]')).to_have_attribute('data-theme','dark')
        slider=panel.get_by_role('slider',name='Brightness')
        slider.focus();page.keyboard.press('Home')
        expect(slider).to_have_value('0')
        assert float(page.locator('.screen-dim').evaluate("el=>getComputedStyle(el).getPropertyValue('--dim')"))==.65
        slider.press('ArrowRight')
        panel.get_by_role('button',name='Bluetooth').click()
        expect(panel.get_by_role('button',name='Bluetooth')).to_have_attribute('aria-pressed','true')
        if device!='desktop':
            page.set_viewport_size({'width':h,'height':w})
            box=panel.locator('header').bounding_box()
            x,y=box['x']+50,box['y']+20
            # Start on a tile lower in the panel for sufficient upward travel.
            tile=panel.get_by_role('button',name='Focus').bounding_box()
            x,y=tile['x']+12,tile['y']+12
            swipe(page,{'x':x,'y':y},{'x':x,'y':y-65})
        else: page.keyboard.press('Escape')
        expect(panel).to_have_count(0)
        page.reload();page.locator('.unlock').click()
        trigger.click()
        expect(slider).to_have_value('1')
        expect(panel.get_by_role('button',name='Dark mode')).to_have_attribute('aria-pressed','true')
        slider.press('End')
        expect(slider).to_have_value('100')
        panel.get_by_role('button',name='Dismiss Control Center').click()
        expect(panel).to_have_count(0)
        assert not errors,errors
        print(device,'passed',flush=True)
        page.close()
    browser.close()
