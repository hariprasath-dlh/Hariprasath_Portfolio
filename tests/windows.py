"""Lifecycle integration checks against the local Vite preview."""
from playwright.sync_api import sync_playwright, expect

ids="about skills works experiences toolkit resources music movies contact resume settings finder terminal".split()
with sync_playwright() as p:
    browser=p.chromium.launch(channel="chrome")
    for device,width,height in [('desktop',1440,900),('mobile',390,844),('tablet',1180,820)]:
        page=browser.new_page(viewport={'width':width,'height':height},has_touch=device!='desktop',reduced_motion='no-preference' if device=='mobile' else 'reduce',color_scheme='dark' if device=='tablet' else 'light')
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto('http://127.0.0.1:5188/')
        page.locator('.unlock').click()
        page.locator('.window-layer').wait_for(state='attached')
        def launch(id):
            page.evaluate("(id)=>dispatchEvent(new CustomEvent('portfolio:open-application',{detail:{id}}))",id)
            return page.locator('[data-window-id='+id+']')
        if device=='desktop':
            for id in ids:
                win=launch(id)
                expect(win).to_be_visible()
                win.get_by_role('button',name='Close',exact=True).click()
                expect(win).to_have_count(0)
            page.locator('.mac-dock [data-app=works]').click()
            win=page.locator('[data-window-id=works]')
            title=win.locator('header').bounding_box()
            page.mouse.move(title['x']+200,title['y']+20);page.mouse.down();page.mouse.move(title['x']+260,title['y']+48);page.mouse.up()
            moved=win.bounding_box()
            assert moved['x']>title['x']+40
            handle=win.locator('.resize-edge.se').bounding_box()
            page.mouse.move(handle['x']+4,handle['y']+4);page.mouse.down();page.mouse.move(handle['x']+44,handle['y']+34);page.mouse.up()
            bounds=win.bounding_box()
            assert bounds['width']>moved['width']+25
            win.get_by_label('Maximize',exact=True).click()
            assert win.bounding_box()['width']>bounds['width']
            win.get_by_label('Restore size',exact=True).click()
            assert win.bounding_box()==bounds
            win.locator('.window-body').evaluate("e=>{const d=document.createElement('div');d.style.height='1200px';e.append(d);e.scrollTop=73}")
            win.get_by_label('Minimize',exact=True).click()
            page.locator('.mac-dock [data-app=works]').click()
            expect(win).to_have_attribute('aria-hidden','false')
            assert win.locator('.window-body').evaluate('e=>e.scrollTop')==73
            launch('skills')
            page.keyboard.press('Alt+Shift+M')
            expect(page.locator('.window-preview')).to_have_count(2)
            page.locator('.window-cards article button').filter(has_text='My Works').click()
            launch('works')
            expect(page.locator('[data-window-id]')).to_have_count(2)
        else:
            page.locator('.handheld-dock [data-app=finder]').click()
            win=page.locator('[data-window-id=finder]')
            expect(win).to_be_visible()
            page.wait_for_timeout(350)
            assert (win.bounding_box()['width']==width)==(device=='mobile')
            background=win.locator('.window-body').evaluate('e=>getComputedStyle(e).backgroundColor')
            assert background==('rgb(0, 0, 0)' if device=='tablet' else 'rgb(255, 255, 255)')
            page.get_by_role('button',name='Recent Apps',exact=True).click()
            expect(page.locator('.window-preview')).to_have_count(1)
            page.keyboard.press('Escape')
            page.get_by_role('button',name='Home',exact=True).click()
            expect(win).to_have_attribute('aria-hidden','true')
        assert not errors,errors
        print(device,'passed',flush=True)
        page.close()
    browser.close()



